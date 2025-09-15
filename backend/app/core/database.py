from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models import Base
import time

SQLALCHEMY_DATABASE_URL = "postgresql://user:password@db:5432/gateway_db" 

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables(max_retries: int = 10, delay: int = 5):
    """
    Creates database tables with a retry mechanism.
    """
    retries = 0
    while retries < max_retries:
        try:
            print(f"Attempting to create database tables... (Attempt {retries + 1}/{max_retries})")
            Base.metadata.create_all(bind=engine)
            print("Database tables created successfully.")
            return
        except Exception as e:
            retries += 1
            print(f"Database connection failed: {e}. Retrying in {delay} seconds...")
            time.sleep(delay)
    
    print("Failed to create database tables after multiple retries. Exiting.")
    exit(1) 