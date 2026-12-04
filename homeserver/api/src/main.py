from flask import Flask
from api.device_info import SmartPlugOrPowerSwitch
from dotenv import load_dotenv
import os

load_dotenv()

device_info = SmartPlugOrPowerSwitch(
    os.getenv('DEV_ID'),
    os.getenv('ADDRESS'),
    os.getenv('LOCAL_KEY'),
    os.getenv('VERSION'),
)

main = Flask(__name__)

@main.route('/api/device_info')
def get_device_info():
    return device_info.to_json()
