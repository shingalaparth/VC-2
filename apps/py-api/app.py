import os
import uuid
import time
from typing import Dict

from flask import Flask, request, jsonify
from selenium_handler import (
    run_selenium_automation,
    extract_text_from_xpath,
    fetch_plans,
    scrape_verification_questions,
    automate_verification
)
from session_manager import SessionManager
from logger import log_request, log_error
from utils import process_payload, run_with_retries
from config import VALID_STEPS ,RESPONSE_MESSAGES, LOG_MESSAGES, NEGETIVES_RESPONSES#, PAYMENT_SUCCESS_MESSAGE

app = Flask(__name__)
session_manager = SessionManager()

class AutomationError(Exception):
    def __init__(self, message: str, step: str, details: str = None):
        self.message = message
        self.step = step
        self.details = details
        super().__init__(self.message)

class SessionError(AutomationError): pass
class ValidationError(AutomationError): pass
class PaymentError(AutomationError): pass

def create_error_response(error_msg: str, step: str, details: str = None, user_id: str = None) -> tuple:
    response = {
        "error": error_msg,
        "step": step,
        "description": RESPONSE_MESSAGES["TECHINICAL_REASON"]
    }
    if details:
        response["details"] = details
    if user_id:
        response["user_id"] = user_id
    return jsonify(response), 400

def create_success_response(user_uuid: str, step: str, description: str, additional_data: Dict = None) -> dict:
    response = {
        "uuid": user_uuid,
        "step": step,
        "description": description
    }
    if additional_data:
        response.update(additional_data)
    return jsonify(response)

def validate_session_and_driver(step: str, user_uuid: str):
    if not session_manager.is_session_active(user_uuid):
        raise SessionError("Session expired", step, "User session is no longer active")
    driver = session_manager.get_driver(step, user_uuid)
    if driver is None:
        raise SessionError("Session expired or driver missing", step, "WebDriver instance not found")
    return driver

def handle_automation_error(result: dict, step: str, user_uuid: str):
    if 'error' in result:
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Automation failed", step, result['details'], user_uuid)
    return None

@app.route('/process_forms', methods=['POST'])
def process_data():
    request_data = request.json
    step = request_data.get("action")
    user_uuid = request_data.get("user_id")

    try:
        if step == "step_1":
            return handle_step_1(request_data, step)
        elif step in VALID_STEPS:
            if not user_uuid:
                return create_error_response("User ID is required.", step, "user_id not provided.")
            step_handlers = {
                "step_2": handle_step_2,
                "step_3": handle_step_3,
                "step_4": handle_step_4,
            }

            handler = step_handlers.get(step)
            if handler:
                return handler(request_data, step, user_uuid)
        else:
            return create_error_response("Invalid step", step, "Invalid step provided.")
    except AutomationError as ae:
        log_error(user_uuid or "unknown", step, str(ae))
        session_manager.cleanup_session(step, user_uuid or "unknown")
        return create_error_response(ae.message, ae.step, ae.details, user_uuid)
    except Exception as e:
        log_error(user_uuid or "unknown", step, str(e))
        session_manager.cleanup_session(step, user_uuid or "unknown")
        return create_error_response("Automation failed", step, str(e), user_uuid)

def handle_step_1(request_data: Dict, step: str) -> tuple:
    user_uuid = str(uuid.uuid4())
    try:
        session_manager.create_session(user_uuid)
        driver = session_manager.get_driver(step, user_uuid)
        if driver is None:
            raise SessionError("Failed to start WebDriver", step, "WebDriver was not initialized")

        current_step_reset_url = os.getenv("BASE_URL")
        log_request(user_uuid, step, LOG_MESSAGES["SESSION_CREATED"])
        processed_data = process_payload(user_uuid, request_data.get("user_data"), step)
        session_manager.update_session_data(user_uuid, processed_data)
        session_data = session_manager.get_session_data(user_uuid)

        #automation_result = run_selenium_automation(step, session_data, user_uuid, driver)
        automation_result = run_with_retries(
            run_selenium_automation,
            max_retries=3,
            step=step,
            session_data=session_data,
            user_uuid=user_uuid,
            reset_url = current_step_reset_url,
            driver=driver
        )
        time.sleep(10)

        error_response = handle_automation_error(automation_result, step, user_uuid)
        if error_response:
            return error_response

        savings = extract_text_from_xpath(driver, step, user_uuid)
        if 'error' in savings:
            return handle_automation_error(savings, step, user_uuid)

        return jsonify({
            "uuid": user_uuid,
            "step": step,
            "description": RESPONSE_MESSAGES["ESTIMATED_SAVINGS"].format(savings=str(savings))
        })
    except Exception as e:
        log_error(user_uuid, step, str(e))
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Step 1 failed", step, str(e), user_uuid)

def handle_step_2(request_data: Dict, step: str, user_uuid: str) -> tuple:
    try:
        driver = validate_session_and_driver(step, user_uuid)

        consent = request_data.get("user_data", {}).get("consent")
        if consent.lower() in NEGETIVES_RESPONSES:
            session_manager.cleanup_session(step, user_uuid)
            return create_success_response(
                user_uuid,
                step,
                RESPONSE_MESSAGES["PROCESS_STOPPED_BY_USER"],
                {"user_id": user_uuid}
            )

        current_step_reset_url = driver.current_url

        session_data = session_manager.get_session_data(user_uuid)
        processed_data = process_payload(user_uuid, request_data.get("user_data"), step, session_data)
        session_manager.update_session_data(user_uuid, processed_data)
        session_data = session_manager.get_session_data(user_uuid)

        log_request(user_uuid, step, LOG_MESSAGES["SESSION_UPDATED"])

        #automation_result = run_selenium_automation(step, session_data, user_uuid, driver)
        automation_result = run_with_retries(
            run_selenium_automation,
            max_retries=3,
            step=step,
            session_data=session_data,
            user_uuid=user_uuid,
            reset_url = current_step_reset_url,
            driver=driver
        )
        error_response = handle_automation_error(automation_result, step, user_uuid)
        if error_response:
            return error_response

        plans = fetch_plans(driver, user_uuid)
        error_response = handle_automation_error(plans, step, user_uuid)
        if error_response:
            return error_response

        if not plans:
            session_manager.cleanup_session(step, user_uuid)
            return create_success_response(
                user_uuid,
                step,
                RESPONSE_MESSAGES["NO_PLANS_AVAILABLE"],
                {"user_id": user_uuid}
            )

        session_data = session_manager.get_session_data(user_uuid)
        session_data["step_3"]["available_plans"] = plans
        session_manager.update_session_data(user_uuid, session_data)
        
        
        plan_list_str = "\n".join(
            [f"{i+1}. Carrier: {plan['carrier']}, Name: {plan['name']}, Premium: ${plan['premium']}" for i, plan in enumerate(plans)]
        )

        return create_success_response(
            user_uuid,
            step,
            RESPONSE_MESSAGES["AVAILABLE_PLANS"].format(count=len(plans), plans=plan_list_str)
        )
    except Exception as e:
        log_error(user_uuid, step, str(e))
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Step 2 failed", step, str(e), user_uuid)

def handle_step_3(request_data: Dict, step: str, user_uuid: str) -> tuple:
    try:
        driver = validate_session_and_driver(step, user_uuid)
        current_step_reset_url = driver.current_url

        session_data = session_manager.get_session_data(user_uuid)
        available_plans = session_data["step_3"]["available_plans"]

        selected_plan_number = int(request_data.get("user_data", {}).get("selected_plan_number"))
        selected_plan = available_plans[selected_plan_number-1]
        
        session_data = session_manager.get_session_data(user_uuid)
        session_data["step_4"]["selected_carrier"] = selected_plan["carrier"]
        session_manager.update_session_data(user_uuid, session_data)

        session_data[step]["selected_plan"] = selected_plan["name"].rsplit(' (', 1)[0]
        session_manager.update_session_data(user_uuid, session_data)

        log_request(user_uuid, step, "Running automation for Step 3.")

        #automation_result = run_selenium_automation(step, session_data, user_uuid, driver)
        automation_result = run_with_retries(
            run_selenium_automation,
            max_retries=3,
            step=step,
            session_data=session_data,
            user_uuid=user_uuid,
            reset_url = current_step_reset_url,
            driver=driver
        )
        error_response = handle_automation_error(automation_result, step, user_uuid)
        if error_response:
            return error_response

        log_request(user_uuid, step, LOG_MESSAGES["WAITING_VERIFICATION"])
        time.sleep(10)

        """verification_questions = scrape_verification_questions(driver, user_uuid)
        if 'error' in verification_questions:
            return handle_automation_error(verification_questions, step, user_uuid)

        message_parts = []
        for key, value in verification_questions.items():
            question_number = key.upper()
            question_text = value["question"]
            options_text = ", ".join([f'"{opt}"' for opt in value["options"]])
            message_parts.append(f"{question_number}: {question_text}. Options are: {options_text}.")

        return jsonify({
            "uuid": user_uuid,
            "step": step,
            "description": RESPONSE_MESSAGES["VERIFICATION_QUESTIONS"].format(questions="\n".join(message_parts))
        })"""

        """verification_questions = scrape_verification_questions(driver, user_uuid)
        if 'error' in verification_questions:
            return handle_automation_error(verification_questions, step, user_uuid)

        message_parts = []
        for key, value in verification_questions.items():
            question_number = key.upper()
            question_text = value["question"]
            # Escape quotes in options
            escaped_options = [opt.replace('"', '\\"') for opt in value["options"]]
            options_text = ", ".join([f'"{opt}"' for opt in escaped_options])
            message_parts.append(f"{question_number}: {question_text}. Options are: {options_text}.")

        description = RESPONSE_MESSAGES["VERIFICATION_QUESTIONS"].format(
            questions="\n".join(message_parts)
        )

        # Escape any remaining quotes in description (if needed)
        escaped_description = description.replace('"', '\\"')"""

        """return jsonify({
            "uuid": user_uuid,
            "step": step,
            "description": escaped_description
        })"""
        return create_success_response(
            user_uuid,
            step,
            RESPONSE_MESSAGES["VERIFICATION_SUCCESS"]
        )
    except Exception as e:
        log_error(user_uuid, step, str(e))
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Step 3 failed", step, str(e), user_uuid)

"""def handle_step_4(request_data: Dict, step: str, user_uuid: str) -> tuple:
    try:
        driver = validate_session_and_driver(step, user_uuid)
        current_step_reset_url = driver.current_url

        verification_answers = request_data.get("user_data", {}).get("verification_answers")
        if not verification_answers:
            raise ValidationError("Missing verification answers", step, "Verification answers not provided in request")

        verified = automate_verification(driver, verification_answers, user_uuid)
        if 'error' in verified:
            if verified['error'] == WRONG_ANSWERS_ERROR:
                raise ValidationError(RESPONSE_MESSAGES["WRONG_ANSWERS"], step, verified['details'])
            raise AutomationError(RESPONSE_MESSAGES["TECHINICAL_REASON"], step, verified['details'])

        session_data = session_manager.get_session_data(user_uuid)
        log_request(user_uuid, step, "Running automation for Step 4.")

        #automation_result = run_selenium_automation(step, session_data, user_uuid, driver)
        automation_result = run_with_retries(
            run_selenium_automation,
            max_retries=3,
            step=step,
            session_data=session_data,
            user_uuid=user_uuid,
            reset_url = current_step_reset_url,
            driver=driver
        )
        error_response = handle_automation_error(automation_result, step, user_uuid)
        if error_response:
            return error_response

        return create_success_response(
            user_uuid,
            step,
            RESPONSE_MESSAGES["VERIFICATION_SUCCESS"]
        )

    except Exception as e:
        log_error(user_uuid, step, str(e))
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Step 4 failed", step, str(e), user_uuid)"""

def handle_step_4(request_data: Dict, step: str, user_uuid: str) -> tuple:
    try:
        driver = validate_session_and_driver(step, user_uuid)
        current_step_reset_url = driver.current_url

        payment_details = request_data.get("user_data", {}).get("payment_details")
        session_data = session_manager.get_session_data(user_uuid)
        session_data[step] = {"payment_details": payment_details}
        session_manager.update_session_data(user_uuid, session_data)

        log_request(user_uuid, step, LOG_MESSAGES["RUNNING_PAYMENT"])

        #automation_result = run_selenium_automation(step, session_data, user_uuid, driver)
        automation_result = run_with_retries(
            run_selenium_automation,
            max_retries=3,
            step=step,
            session_data=session_data,
            user_uuid=user_uuid,
            reset_url = current_step_reset_url,
            driver=driver
        )
        error_response = handle_automation_error(automation_result, step, user_uuid)
        if error_response:
            return error_response

        post_payment_success = extract_text_from_xpath(driver, step, user_uuid)
        if 'error' in post_payment_success: # or post_payment_success != PAYMENT_SUCCESS_MESSAGE:
            session_manager.cleanup_session(step, user_uuid)
            return create_error_response(
                "Payment verification failed",
                step,
                post_payment_success.get('details', 'Payment result was not successful') if isinstance(post_payment_success, dict) else str(post_payment_success),
                user_uuid
            )

        session_manager.cleanup_session(step, user_uuid)
        description = RESPONSE_MESSAGES["PAYMENT_SUCCESS"].format(selected_plan=session_data['step_3']['selected_plan'])
        return create_success_response(
            user_uuid,
            step,
            description
        )

    except Exception as e:
        log_error(user_uuid, step, str(e))
        session_manager.cleanup_session(step, user_uuid)
        return create_error_response("Step 5 failed", step, str(e), user_uuid)

if __name__ == '__main__':
    app.run(debug=os.getenv("DEBUG", "False").lower() in ["true", "1"])