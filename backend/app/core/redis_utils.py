import redis
import time
import logging
from fastapi import Request

# This function is used by the lifespan handler to create the client once per process.
def get_redis_client_with_retry(max_retries: int = 5, delay: int = 5):
    retries = 0
    while retries < max_retries:
        try:
            r = redis.Redis(host="redis", port=6379, db=0, decode_responses=True)
            r.ping()
            logging.info("Successfully connected to Redis.")
            return r
        except redis.exceptions.ConnectionError as e:
            retries += 1
            logging.error(f"Connection attempt {retries}/{max_retries} failed: {e}. Retrying in {delay} seconds...")
            time.sleep(delay)
    logging.error("Could not connect to Redis after multiple retries. Caching will be disabled.")
    return None

def get_redis_client_dependency(request: Request):
    return request.app.state.redis_client