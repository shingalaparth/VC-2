import logging
import os
from logging.handlers import RotatingFileHandler

# Change log directory to be within the python user's home directory
log_dir = "/home/python/app/apps/py-api/logs"

if not os.path.exists(log_dir):
    os.makedirs(log_dir, exist_ok=True)

# Create logger
logger = logging.getLogger("py_api")
logger.setLevel(logging.INFO)

# Console handler
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)

# File handler
file_handler = RotatingFileHandler(
    os.path.join(log_dir, "py_api.log"),
    maxBytes=10485760,  # 10MB
    backupCount=10
)
file_handler.setLevel(logging.INFO)

# Formatter
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
console_handler.setFormatter(formatter)
file_handler.setFormatter(formatter)

# Add handlers to logger
logger.addHandler(console_handler)
logger.addHandler(file_handler)

def log_request(uuid, step, message):
    """Logs successful request processing events."""
    logging.info(f"UUID: {uuid} | Step: {step} | {message}")

def log_error(uuid, step, error_message):
    """Logs errors and exceptions that occur during processing."""
    logging.error(f"UUID: {uuid} | Step: {step} | ERROR: {error_message}")

def log_session_cleanup(uuid):
    """Logs session cleanup events."""
    logging.info(f"Session cleanup completed for UUID: {uuid}")
