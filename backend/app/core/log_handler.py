# In log_handler.py
import logging
import asyncio
import json
from app.api.websocket_endpoint import manager

class WebSocketHandler(logging.Handler):
    def __init__(self, loop: asyncio.AbstractEventLoop):
        super().__init__()
        self.loop = loop
        self.formatter = logging.Formatter(
            '{"timestamp": "%(asctime)s", "level": "%(levelname)s", "message": "%(message)s", '
            '"name": "%(name)s", "pathname": "%(pathname)s", "lineno": %(lineno)d}'
        )
        self.datefmt = "%Y-%m-%d %H:%M:%S"

    def emit(self, record: logging.LogRecord):
        try:
            if not self.loop or not self.loop.is_running():
                print("Event loop not running, cannot send log")
                return
                
            log_data = {
                "timestamp": self.formatter.formatTime(record, self.datefmt),
                "level": record.levelname,
                "message": record.getMessage(),
                "name": record.name,
                "pathname": record.pathname,
                "lineno": record.lineno
            }
            
            if hasattr(record, 'endpoint'):
                log_data["endpoint"] = record.endpoint
            if hasattr(record, 'method'):
                log_data["method"] = record.method
            if hasattr(record, 'status_code'):
                log_data["status_code"] = record.status_code
            
            print(f"Attempting to send log: {log_data}")  # Debug print
            
            async def send_log():
                try:
                    print("Sending log via WebSocket...")  # Debug print
                    await manager.broadcast(json.dumps(log_data))
                    print("Log sent successfully")  # Debug print
                except Exception as e:
                    print(f"Error in send_log: {e}")  # Debug print

            # Schedule the coroutine to be run in the main event loop
            asyncio.run_coroutine_threadsafe(send_log(), self.loop)
            
        except Exception as e:
            print(f"Error in WebSocketHandler.emit: {e}")  # Debug print