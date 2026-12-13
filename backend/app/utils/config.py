import os
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parents[2] / ".env"

load_dotenv(ENV_PATH)

def validate_config():
    required_variables = [
        "CYBER_SENTINEL_API_KEY"
    ]
    
    missing_variables = [
        variable
        for variable in required_variables
        if not os.getenv(variable)
    ]
    
    if missing_variables:
        raise RuntimeError(
            f"Missing environment variables: {','.join(missing_variables)}"
        )
    
    return True