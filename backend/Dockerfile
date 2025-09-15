FROM python:3.11-slim

# Set the working directory in the container
WORKDIR /app

# Copy the requirements file and install dependencies
# This is a key optimization: Docker caches this layer if requirements.txt doesn't change
COPY ./requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir --upgrade -r /app/requirements.txt

# Copy the rest of the application code
COPY ./app /app/app

# Expose port 8000 for the FastAPI application
EXPOSE 8000

# Command to run the application using Uvicorn
# The --host 0.0.0.0 is crucial to make the server accessible from outside the container
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]