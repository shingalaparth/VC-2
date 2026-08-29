import os
import time
from dotenv import load_dotenv
from logger import log_request, log_error

from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.common.desired_capabilities import DesiredCapabilities

from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options

load_dotenv()
SESSION_TIMEOUT = float(os.getenv("SESSION_TIMEOUT_SECONDS"))

class SessionManager:
    def __init__(self):
        self.sessions = {}  
        self.active_drivers = {}  
        self.session_data = {}  

    def create_session(self, user_uuid):
        """Creates a new session, initializes WebDriver, and sets up session storage."""
        try:
            self.sessions[user_uuid] = time.time()
            self.active_drivers[user_uuid] = self.start_driver()
            self.session_data[user_uuid] = {} #session storage
            log_request(user_uuid, "step_1","Session created.")
        except Exception as e:
            log_error(user_uuid, "step_1", f"Failed to create session: {str(e)}")
            raise Exception(f"Session creation failed: {str(e)}")

    def start_driver(self):
        """Initializes and returns a Selenium WebDriver instance from the Selenium container."""
        try:
            selenium_url = os.getenv("SELENIUM_GRID_URL", "http://selenium:4444/wd/hub")
            options = webdriver.ChromeOptions()
            options.add_argument("--incognito")
            options.add_argument("--disable-gpu")  
            options.add_argument("--no-sandbox")  
            options.add_argument("--disable-dev-shm-usage")
            options.add_argument("--window-size=1920,1080")  

            driver = webdriver.Remote(
                command_executor=selenium_url,
                options=options
            )

            log_request("", "step_1","WebDriver started successfully.")
            return driver

        except Exception as e:
            log_error("", "step_1", f"Failed to start WebDriver: {str(e)}")
            raise Exception(f"WebDriver initialization failed: {str(e)}")

    def get_driver(self, step, user_uuid):
        """Returns the active WebDriver for the given session UUID."""
        try:
            driver = self.active_drivers.get(user_uuid)
            if driver is None:
                raise Exception("No active WebDriver found for this session.")
            return driver
        except Exception as e:
            log_error(user_uuid, step, f"Error retrieving WebDriver : {str(e)}")
            return None

    def update_session_data(self, user_uuid, new_data):
        """Updates session data for the given user UUID."""
        if user_uuid in self.session_data:
            self.session_data[user_uuid].update(new_data)
        else:
            self.session_data[user_uuid] = new_data

    def get_session_data(self, user_uuid):
        """Retrieves session data for the given user UUID."""
        return self.session_data.get(user_uuid, {})

    def is_session_active(self, user_uuid):
        """Checks if a session is still active based on timeout."""
        if user_uuid in self.sessions:
            elapsed_time = time.time() - self.sessions[user_uuid]
            return elapsed_time < SESSION_TIMEOUT
        return False

    def cleanup_session(self, step,user_uuid):
        """Closes WebDriver and removes session data."""
        try:
            if user_uuid in self.sessions:
                del self.sessions[user_uuid]

            if user_uuid in self.active_drivers:
                log_request(user_uuid, step, "Closing WebDriver.")
                self.active_drivers[user_uuid].quit()
                del self.active_drivers[user_uuid]

            if user_uuid in self.session_data:
                del self.session_data[user_uuid]

            log_request(user_uuid, step,"Session cleaned up")
        except Exception as e:
            log_error(user_uuid, step,f"Error cleaning up session: {str(e)}")
