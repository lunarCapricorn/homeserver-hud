import json

from tinytuya import OutletDevice

class SmartPlugOrPowerSwitch:
    def __init__(self, dev_id, address, local_key, version):
        self._device = OutletDevice(dev_id=dev_id,
                                    address=address,
                                    local_key=local_key,
                                    version=version)


#     def cur_current(self):
#         return f'{self._status["dps"]["18"]}A'
#
#     def cur_power(self):
#         return f'{self._status["dps"]["19"]}W'
#
#     def cur_voltage(self):
#         return f'{self._status["dps"]["20"]}V'

    def status(self):
        self._status = self._device.status()
        return self._status

    def to_json(self):
        return json.dumps(self.status())
