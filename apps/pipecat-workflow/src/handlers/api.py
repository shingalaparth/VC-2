import asyncio
import json
import os

import aiohttp
from dotenv import load_dotenv
from loguru import logger
from pipecat.frames.frames import TTSSpeakFrame
from pipecat.services.llm_service import FunctionCallParams
from src.handlers.redis import RedisDB

load_dotenv(override=True)


# MY_NEW_BRAND: Internal requests require one owner-supplied token and never use seller token names or defaults.
def required_internal_token() -> str:
    token = os.getenv("INTERNAL_ACCESS_TOKEN", "").strip()
    if not token:
        raise RuntimeError("INTERNAL_ACCESS_TOKEN is required and must not be blank")
    return token


class ApiHandler:
    """Handles multiple API calls similar to the Node.js implementation"""

    def __init__(self, redis_db: RedisDB):
        self.session = aiohttp.ClientSession()
        self.redis_db = redis_db

        # MY_NEW_BRAND: These service addresses now default only to local Docker services and can be overridden in .env.
        self.api_config_base_url = os.getenv(
            "SYSTEM_API_BASE_URL", "http://system-api-v2:7022"
        )
        self.api_token = required_internal_token()
        self.job_scheduler_url = os.getenv(
            "JOB_SCHEDULER_BASE_URL", "http://job-scheduler-service:7024"
        )
        self.job_scheduler_token = self.api_token

    async def execute_api_call(self, params: FunctionCallParams):
        """Execute API call with Redis conversation tracking"""
        function_name = params.function_name
        tool_call_id = params.tool_call_id
        arguments = params.arguments

        function_logs = {
            "function_name": function_name,
            "tool_call_id": tool_call_id,
            "arguments": arguments,
        }

        try:
            print("\n===== Tool Call - Start =====", flush=True)
            print(json.dumps(function_logs, indent=4), flush=True)
            print("===== Tool Call - Initiated =====\n", flush=True)

            await params.llm.push_frame(
                TTSSpeakFrame("Please wait while we process your information.")
            )

            logger.info(f"Starting function execution: {function_name}")

            # STEP 1: Store function call in Redis
            await self.redis_db.add_function_call(
                function_name, arguments, tool_call_id
            )

            # STEP 2: Fetch API configuration
            api_config = await self.fetch_function_config(function_name)

            if not api_config:
                error_result = {
                    "error": f"No configuration found for function: {function_name}"
                }
                await self.redis_db.add_function_result(tool_call_id, error_result)
                await params.llm.push_frame(
                    TTSSpeakFrame("Sorry, I encountered an issue.")
                )
                await params.result_callback(error_result)
                return

            # STEP 3: Store call information (audit trail)
            await self.store_call_info(tool_call_id, function_name, arguments)

            # STEP 4: Execute the actual business API
            business_result = await self.call_business_api(
                api_config, arguments, function_name
            )

            print("\n===== Tool Call - Completed =====", flush=True)
            print(json.dumps(business_result, indent=4), flush=True)
            print("===== Tool Call - End =====\n", flush=True)

            # STEP 5: Store function result in Redis
            await self.redis_db.add_function_result(tool_call_id, business_result)

            # STEP 6: Create background job if needed
            if function_name.lower() == "e123":
                await self.create_background_job(business_result, arguments)

            await params.llm.push_frame(
                TTSSpeakFrame("Great! I have finish processing.")
            )

            # Return result to LLM
            await params.result_callback(business_result)

        except Exception as e:
            logger.error(f"Error in function execution: {e}")
            error_result = {"error": f"Function execution failed: {str(e)}"}
            await self.redis_db.add_function_result(tool_call_id, error_result)
            await params.llm.push_frame(TTSSpeakFrame("Sorry, I encountered an issue."))
            await params.result_callback(error_result)

    async def fetch_function_config(self, function_slug: str):
        """API CALL #1: Fetch function configuration"""
        try:
            url = f"{self.api_config_base_url}/api/v1/functions/slug/{function_slug}"
            headers = {
                "Authorization": self.api_token,
                "Content-Type": "application/json",
            }

            async with self.session.get(url, headers=headers) as response:
                if response.status == 200:
                    data = await response.json()
                    logger.debug(f"Fetched config for {function_slug}")
                    return data.get("data", {})
                else:
                    logger.error(f"Failed to fetch config: {response.status}")
                    return None

        except Exception as e:
            logger.error(f"Error fetching function config: {e}")
            return None

    async def store_call_info(
        self, tool_call_id: str, function_name: str, arguments: dict
    ):
        """Store call information for audit trail.

        Keyed by the real call UUID (redis_db.call_id) so these function-audit
        rows are joinable to the call; the LLM tool-call id is demoted into data.
        """
        try:
            url = f"{self.api_config_base_url}/api/v1/call-info"
            call_id = self.redis_db.call_id

            headers = {
                "Authorization": self.api_token,
                "Content-Type": "application/json",
            }
            payload = {
                "callId": call_id,
                "data": {
                    "type": "function_call",
                    "functionName": function_name,
                    "toolCallId": tool_call_id,
                    "arguments": arguments,
                },
            }

            async with self.session.post(
                url, headers=headers, json=payload
            ) as response:
                if response.status == 200 or response.status == 201:
                    logger.debug(f"Stored call info for call {call_id}")
                else:
                    logger.warning(f"Failed to store call info: {response.status}")

        except Exception as e:
            logger.error(f"Error storing call info: {e}")

    async def call_business_api(
        self, api_config: dict, arguments: dict, function_slug: str
    ):
        """API CALL #2: Execute the actual business logic API"""
        try:
            # MY_NEW_BRAND: Former tenant integrations are disabled by default and require explicit owner opt-in.
            integration_flag = {
                "e123": "E123_ENABLED",
                "healthsherpa": "HEALTHSHERPA_ENABLED",
            }.get(function_slug.lower())
            if integration_flag and os.getenv(integration_flag, "false").lower() != "true":
                raise RuntimeError(
                    f"{function_slug} integration is disabled; set {integration_flag}=true to enable it"
                )
            api_data = api_config.get("apiConfig", {})
            api_endpoint = api_data.get("apiEndPoint")
            method = api_data.get("method", "POST")

            # Build request based on configuration
            url = api_endpoint
            headers = {"Content-Type": "application/json"}

            # Handle special authentication for different APIs
            if function_slug.lower() == "e123":
                # MY_NEW_BRAND: E123 credentials are supplied only at runtime when the integration is enabled.
                auth = aiohttp.BasicAuth(
                    os.getenv("E123_USERNAME", ""),
                    os.getenv("E123_PASSWORD", ""),
                )
            else:
                auth = None

            logger.info(f"Calling business API: {method} {url}")

            async with self.session.request(
                method, url, json=arguments, headers=headers, auth=auth
            ) as response:
                if response.status in [200, 201]:
                    result = await response.json()
                    logger.info(f"Business API call successful: {function_slug}")
                    # logger.info(f"JSON returned: {result}")

                    return result
                else:
                    error_text = await response.text()
                    logger.error(
                        f"Business API call failed: {response.status} - {error_text}"
                    )
                    return {"error": f"API call failed with status {response.status}"}

        except Exception as e:
            logger.error(f"Error calling business API: {e}")
            return {"error": f"Business API call failed: {str(e)}"}

    async def create_background_job(self, api_result: dict, original_arguments: dict):
        """API CALL #3: Create background monitoring job"""
        try:
            url = f"{self.job_scheduler_url}/api/v1/jobs"
            headers = {
                "Authorization": self.job_scheduler_token,
                "Content-Type": "application/json",
            }

            # Extract data from API result (similar to Node.js E123 example)
            member_id = api_result.get("MEMBER", {}).get("ID", "")
            policy_number = ""
            if api_result.get("PRODUCT") and len(api_result["PRODUCT"]) > 0:
                policy_number = api_result["PRODUCT"][0].get("POLICYNUMBER", "")

            job_payload = {
                "name": "E123_CHECK_SIGNATURE_STATUS",
                "description": f"Check signature status for {member_id}",
                "type": "COUNT_LIMIT",
                "status": "PENDING",
                "payload": {
                    "corpID": original_arguments.get("CORPID"),
                    "agentID": original_arguments.get("AGENT"),
                    "productID": original_arguments.get("PRODUCTS", [{}])[0].get(
                        "PDID", ""
                    ),
                    "createdMemberID": member_id,
                    "policyNumber": policy_number,
                },
                "executionTimestamp": asyncio.get_event_loop().time() * 1000,
                "executionFrequency": 60 * 60 * 1000,  # 1 hour
                "limit": 10,  # Maximum 10 executions
            }

            async with self.session.post(
                url, headers=headers, json=job_payload
            ) as response:
                if response.status in [200, 201]:
                    logger.info(f"Background job created successfully for {member_id}")
                else:
                    logger.error(f"Failed to create background job: {response.status}")

        except Exception as e:
            logger.error(f"Error creating background job: {e}")
