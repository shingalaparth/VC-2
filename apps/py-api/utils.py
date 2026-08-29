import datetime, time
from logger import log_request, log_error

def run_with_retries(func, max_retries=3, *args, **kwargs):
    last_result = None
    step = kwargs.get("step")
    user_uuid = kwargs.get("user_uuid")
    driver = kwargs.get("driver")
    reset_url = kwargs.get("reset_url")

    for attempt in range(1, max_retries + 1):
        print(f"Attempt {attempt} for {step}")
        
        if attempt > 1 and driver and reset_url:
            try:
                driver.get(reset_url)
                time.sleep(2)
            except Exception as e:
                log_error(user_uuid, step, f"Retry page reset failed for URL: {reset_url} | Error: {str(e)}")

        #result = func(*args, **kwargs)
        filtered_kwargs = {k: v for k, v in kwargs.items() if k not in ['reset_url']}
        result = func(*args, **filtered_kwargs)

        if not result.get("error"):
            return result
        else:
            log_error(user_uuid, step, f"Attempt {attempt} failed: {result['details']}")
            last_result = result
            time.sleep(2)

    return last_result

def process_payload(user_uuid:str, payload:dict, step:str, existing_payload:dict = None) -> dict:
    """Processes incoming payload and structures data for each step."""
    try:
        if existing_payload: 
            processed_payload = existing_payload

            processed_payload["step_3"]["ssn"] = payload.get("ssn")
            processed_payload["step_3"]["street_add"] = payload.get("street_add")
            processed_payload["step_3"]["city"] = payload.get("city")
            processed_payload["step_3"]["email"] = payload.get("email")
            processed_payload["step_3"]["phone"] = payload.get("phone")

            if payload.get("dependants"):
                dependants = payload["dependants"]

                spouse_data = dependants.get("spouse")
                if spouse_data:
                    processed_payload["step_3"]["spouse"] = spouse_data

                kids_data = dependants.get("kids", [])
                if isinstance(kids_data, list):
                    processed_payload["step_3"]["dependants"] = kids_data

            processed_payload["step_4"]["email"] = payload.get("email")
            
        else:    
            processed_payload = {}
            step_1_payload = {}
            step_2_payload = {}
            step_3_payload = {}
            step_4_payload = {}

            dob = payload.get("dob")
            dob_date = datetime.datetime.strptime(dob, "%Y-%m-%d")
            formatted_dob = dob_date.strftime("%m/%d/%Y")
            payload["dob"] = formatted_dob

            today = datetime.datetime.today()
            age = today.year - dob_date.year - ((today.month, today.day) < (dob_date.month, dob_date.day))
            payload["age"] = age

            rough_plan_expiry_date = (today + datetime.timedelta(days=2)).strftime("%m/%d/%Y")
            payload["rough_plan_expiry_date"] = rough_plan_expiry_date 

            gender = payload.get("gender", "").lower()
            if gender in ["m", "male"]:
                payload["gender"] = "male"
                payload["gender_2"] = "Male"
            elif gender in ["f", "female"]:
                payload["gender"] = "female"
                payload["gender_2"] = "Female"

            step_1_payload["age"] = payload.get("age")
            step_1_payload["income"] = payload.get("income")
            step_1_payload["zip_code"] = payload.get("zip_code")
            step_1_payload["gender"] = payload.get("gender")

            step_3_payload["dob"] = payload.get("dob")
            step_3_payload["gender_2"] = payload.get("gender_2")
            step_3_payload["first_name"] = payload.get("first_name", "").strip()
            step_3_payload["middle_name"] = payload.get("middle_name", "").strip()
            step_3_payload["last_name"] = payload.get("last_name", "").strip()

            step_3_payload["signature"] = f"{step_3_payload.get('first_name', '')} {step_3_payload.get('last_name', '')}".strip()

            step_3_payload["signature_1"] = step_3_payload["signature"] 

            processed_payload = {
                "step_1": step_1_payload,
                "step_2": step_2_payload,
                "step_3": step_3_payload,
                "step_4": step_4_payload
            }        

        return processed_payload

    except Exception as e:
        log_error(user_uuid, step, f"Error processing payload: {e}")
        return {"error": "Error processing payload", "details": str(e)}
