import os
import time
from dotenv import load_dotenv

from config import steps, plan_filtering_xpaths, savings, post_payment_success, dependant_xpaths, cookie_dialogue, carrier_payment_mapping
from logger import log_request, log_error

from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException, StaleElementReferenceException, WebDriverException

load_dotenv()
BASE_URL = os.getenv("URL")
MAX_PLANS = int(os.getenv("MAX_PLANS"))


def _xpath_candidates(details):
    if isinstance(details, dict):
        if details.get("xpaths"):
            return details["xpaths"]
        if details.get("xpath"):
            return [details["xpath"]]
    if isinstance(details, str):
        return [details]
    return []


def _find_element_by_xpaths(driver, xpaths, timeout=20, clickable=False):
    last_err = None
    for xp in xpaths:
        try:
            if clickable:
                return WebDriverWait(driver, timeout).until(
                    EC.element_to_be_clickable((By.XPATH, xp))
                )
            return WebDriverWait(driver, timeout).until(
                EC.presence_of_element_located((By.XPATH, xp))
            )
        except Exception as e:
            last_err = e
            continue
    return None


def check_cookie_dialogue(step, user_uuid, driver):
    try:
        xpaths = _xpath_candidates(cookie_dialogue)
        element = _find_element_by_xpaths(driver, xpaths, timeout=5, clickable=True)
        if element:
            driver.execute_script("arguments[0].click();", element)
            log_request(user_uuid, step, "Cookie dialog dismissed.")
        else:
            # Optional; do not fail the flow if the banner is not present.
            log_request(user_uuid, step, "Cookie dialog not found; continuing.")
    except Exception:
        log_request(user_uuid, step, "Cookie dialog check failed; continuing.")


def run_dependant_automation(data, xpath_name, user_uuid, driver):
    """Executes Selenium actions using dependant data in step 4."""
    try:
        actions = dependant_xpaths.get(xpath_name, {})

        for field, details in actions.items():
            xpath = details.get("xpath","")            
            action = details.get("action","")
            value = data.get(field)

            try:
                element = WebDriverWait(driver, 20).until(
                    EC.presence_of_element_located((By.XPATH, xpath))
                )
            except Exception as e:
                log_error(user_uuid, "step 4(dependants addition)", f"Element not found for {field} at {xpath}")
                return {"error": "Element not found", "details": f"Missing {field} at {xpath}"}
            
            try:
                if action == "fill" and value:
                    element.clear()
                    element.click()
                    element.send_keys(value)
                elif action == "click":
                    driver.execute_script("arguments[0].click();", element)
                elif action == "click and wait":
                    driver.execute_script("arguments[0].click();", element)
                    time.sleep(5)
                    
            except Exception as e:
                log_error(user_uuid, "step 4(dependants addition)", f"Error interacting with element {field} at {xpath} ")
                return {"error": "Element interaction failed", "details": f"Failed {action} at {xpath}"}

        return {"status": "step 4(dependants addition) completed"}

    except Exception as e:
        log_error(user_uuid, "step 4(dependants addition)", f"Critical error in Selenium automation.")
        return {"error": "Automation failed", "details": str(e)}

def run_selenium_automation(step, session_data, user_uuid, driver):
    """Executes Selenium actions using stored session data."""
    try:
        step_data = session_data.get(step)        
            
        if step == "step_1":
            driver.get(BASE_URL)
            time.sleep(5)                   
        
        check_cookie_dialogue(step, user_uuid, driver)

        actions = steps.get(step, {})
        if step == "step_3":
            actions["add_to_cart"]["xpath"] = actions["add_to_cart"]["xpath"].replace("selected_plan", step_data.get('selected_plan')) # add in handle step_3

        if step == "step_4":
            #add carrier specific payment xpaths/steps
            carrier_payment_xpaths = carrier_payment_mapping[session_data['step_4']["carrier_name"]]
            actions.update(carrier_payment_xpaths)
        
        for field, details in actions.items():
            xpaths = _xpath_candidates(details)
            action = details.get("action","")
            subject = details.get("subject",None)
            value = step_data.get(field)

            if subject is not None:
                #check if spouse exists
                if subject == "spouse" and session_data["step_4"]["spouse"]:
                    automation_status = run_dependant_automation(session_data["step_4"]["spouse"], xpath, user_uuid,driver)
                    if "error" in automation_status:
                        return automation_status
                #check if dependants exists
                if subject == "dependant" and session_data["step_4"]["dependants"]:
                    for dependant in session_data["step_4"]["dependants"]:
                        automation_status = run_dependant_automation(dependant, xpath, user_uuid, driver)
                        if "error" in automation_status:
                            return automation_status                

            if field == 'gender' or field == 'gender_2':
                xpaths = [xp.replace('gender', value.capitalize()) for xp in xpaths]

            try:
                element = _find_element_by_xpaths(driver, xpaths, timeout=30)
            except Exception as e:
                log_error(user_uuid, step, f"Element not found for {field} at {xpaths}")
                if field in ['members_page','renew_reason', 'prefered_providers_form', 'address_check_continue', 'county_choice_button']:
                    continue
                return {"error": "Element not found", "details": f"Missing {field} at {xpaths}--{str(e)}"}
            
            try:
                if action == "fill" and value:
                    element.clear()
                    element.click()
                    element.send_keys(value)
                elif action == "click":
                    driver.execute_script("arguments[0].click();", element)
                elif action == "click and wait":
                    driver.execute_script("arguments[0].click();", element)
                    
            except Exception as e:
                log_error(user_uuid, step, f"Error interacting with element {field} at {xpath} ")
                if field in ['members_page','renew_reason', 'prefered_providers_form']:
                    continue
                return {"error": "Element interaction failed", "details": f"Failed {action} at {xpath}"}

        return {"status": f"{step} completed"}

    except Exception as e:
        log_error(user_uuid, step, f"Critical error in Selenium automation.{str(e)}")
        return {"error": "Automation failed", "details": str(e)}

def extract_text_from_xpath(driver, step,user_uuid):
    """Extracts text from a given XPath with proper error handling."""
    try:
        if step == "step_1":
            log_request(user_uuid, step, "Scraping savings amount.")
            xpath = savings.get("xpath")
        else:
            log_request(user_uuid, step, "Scraping post payment result.")
            xpath = post_payment_success.get("xpath")
        
        element = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, xpath))
        )
        return element.text

    except TimeoutException:
        log_error(user_uuid, step,f"Timeout: Element not found at {xpath}.")
        return {"error": "Text extraction failed", "details": f"Timeout: Element not found at {xpath}."}
    except NoSuchElementException:
        log_error(user_uuid, step,f"NoSuchElement: Element not found at {xpath}.")
        return {"error": "Text extraction failed", "details": f"NoSuchElement: Element not found at {xpath}."}
    except StaleElementReferenceException:
        log_error(user_uuid, step,f"StaleElement: Element at {xpath} is not attached to the DOM.")
        return {"error": "Text extraction failed", "details": f"StaleElement: Element at {xpath} is not attached to the DOM."}
    except WebDriverException as e:
        log_error(user_uuid, step,f"WebDriver error: {str(e)}")
        return {"error": "Text extraction failed", "details": f"WebDriver error: {str(e)}"}

def scrape_verification_questions(driver, user_uuid):
    """Scrapes verification questions and options from the form."""
    try:
        log_request(user_uuid, "step_3", "Starting to scrape verification questions.")
        questions = {}
        labels = ["q01", "q02", "q03", "q04", "q05"]

        for q in labels:
            try:
                element = WebDriverWait(driver, 10).until(
                    EC.presence_of_element_located((By.XPATH, f'//input[@name="{q}"]'))
                )
                question = element.get_attribute('prompt')

                options = WebDriverWait(driver, 10).until(
                    EC.presence_of_all_elements_located((By.XPATH, f'//input[@name="{q}"]//preceding-sibling::span/span'))
                )
                option_values = [option.text.strip() for option in options]
                questions[q] = {"question": question, "options": option_values}
                log_request(user_uuid, "step_3", f"Scraped question: {question} with options: {option_values}")
            except NoSuchElementException:
                log_error(user_uuid, "step_3",f"NoSuchElement: Element not found at {xpath}.")
                return {"error": "Verification questions extraction failed", "details": f"WebDriver error: NoSuchElement: Element not found at {xpath}."}
            except Exception as e:
                log_error(user_uuid, "step_3",f"Could not scrape question or options for label {q}: {str(e)}")
                return {"error": "Verification questions extraction failed", "details": f"WebDriver error: Could not scrape question or options"}

        log_request(user_uuid, "step_3","Verification questions scraped successfully.")
        return questions
    
    except Exception as e:
        log_error(user_uuid, "step_3",f"Error scraping verification questions: {str(e)}")
        return {"error": "Verification questions extraction failed", "details": f"WebDriver error: {str(e)}"}

def automate_verification(driver, verification_answers, user_uuid):
    """Automates filling of verification answers."""
    try:
        log_request(user_uuid, "step_4", "Filling in verification answers.")
        for option in verification_answers:
            try:
                element = WebDriverWait(driver, 10).until(
                    EC.element_to_be_clickable((By.XPATH, f'//*[text() = "{option}"]'))
                )
                element.click()
            except (TimeoutException, NoSuchElementException):
                log_error(user_uuid, "step_4",f"Option element not found or took too long to appear.")
                return {"error": "Try again and check answers.", "uuid": user_uuid, "details": "Automating verification failed due to timeout or wrong answers."}
        
        log_request(user_uuid, "step_4","Verification completed successfully")
        return True
    except Exception as e:
        log_error(user_uuid, "step_4",f"Technical issue during verification | Error: {str(e)}")
        return {"error": "Technical issue. Please contact support.", "uuid": user_uuid, 'details':str(e)}

def fetch_plans(driver, user_uuid):
    """Returns listed plans' carrier name, plan name, and premium."""
    try:
        log_request(user_uuid, "step_2", "Fetching plans for user.")        
        time.sleep(10)  # wait for filtering and plans listing to finish
        plan_list = []

        try:
            count_text = WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.XPATH, plan_filtering_xpaths.get("count_xpath")))
            ).text
            plan_count = int(count_text.split(" ")[0].strip())
        except Exception as e:
            log_error(user_uuid, "step_2", f"Error scraping plan count: {str(e)}")
            return {"error": "Plan count extraction failed", "details": f"WebDriver error: {str(e)}"}

        if plan_count == 0:
            log_error(user_uuid, "step_2", "No plans found as per user requirements.")
            return []
        
        # Extract carrier names
        try:
            carrier_elements = driver.find_elements(By.XPATH, plan_filtering_xpaths.get("carrier_name_xpath"))
            carrier_names = [elem.get_attribute("title") for elem in carrier_elements[:MAX_PLANS]]
            
        except NoSuchElementException as e:
            log_error(user_uuid, "step_2", "Carrier name elements not found")
            return {"error": "Carrier names extraction failed", "details": f"WebDriver error: {str(e)}"}
        
        # Extract plan names
        try:
            plan_elements = driver.find_elements(By.XPATH, plan_filtering_xpaths.get("plan_name_xpath"))
            plan_names = [elem.text for elem in plan_elements[:MAX_PLANS]]
        except NoSuchElementException as e:
            log_error(user_uuid, "step_2", "Plan names elements not found")
            return {"error": "Plan names extraction failed", "details": f"WebDriver error: {str(e)}"}
        
        # Extract premium s
        try:
            premium_elements = driver.find_elements(By.XPATH, plan_filtering_xpaths.get("premium_xpath"))
            premiums = [elem.text for elem in premium_elements[:MAX_PLANS]]
        except NoSuchElementException as e:
            log_error(user_uuid, "step_2", "Premium elements not found")
            return {"error": "Plan premiums extraction failed", "details": f"WebDriver error: {str(e)}"}
     
        # Compose plan list
        for i in range(min(plan_count, len(carrier_names), len(plan_names), len(premiums))):
            plan_list.append({
                "carrier": carrier_names[i],
                "name": plan_names[i],
                "premium": premiums[i]
            })

        log_request(user_uuid, "step_2", "Plans filtered successfully.")
        return plan_list

    except Exception as e:
        log_error(user_uuid, "step_2", f"Error filtering plans: {str(e)}")
        return {"error": "Plan filtering failed", "details": f"WebDriver error: {str(e)}"}
