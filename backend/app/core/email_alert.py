import os
import logging
import asyncio
from typing import Optional
import redis.exceptions
import resend

# --- Email Template ---

EMAIL_BODY_TEMPLATE = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nas Gateway Alert</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background-color: #f8f9fa; color: #212529; line-height: 1.6; }}
        .container {{ max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #dee2e6; border-radius: 8px; background-color: #ffffff; }}
        .header {{ background-color: #dc3545; color: #ffffff; padding: 15px; border-radius: 8px 8px 0 0; text-align: center; font-size: 24px; font-weight: bold; }}
        .content {{ padding: 20px; }}
        h2 {{ color: #dc3545; border-bottom: 2px solid #dee2e6; padding-bottom: 10px; }}
        strong {{ color: #495057; }}
        .details {{ margin-top: 20px; padding: 15px; background-color: #e9ecef; border-left: 5px solid #dc3545; border-radius: 4px; }}
        pre {{ white-space: pre-wrap; word-wrap: break-word; font-size: 14px; color: #343a40; margin: 0; }}
        .footer {{ text-align: center; margin-top: 20px; font-size: 12px; color: #6c757d; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            Nas Gateway Alert
        </div>
        <div class="content">
            <h2>{{subject}}</h2>
            <p>Hello team,</p>
            <p><strong>{{message}}</strong></p>
            <div class="details">
                <strong>Details:</strong>
                <p><strong>Endpoint Path:</strong> {{endpoint_path}}</p>
                <p><strong>Target URL:</strong> {{target_url}}</p>
                <p><strong>Error Details:</strong></p>
                <pre>{{error_details}}</pre>
            </div>
        </div>
        <div class="footer">
            This email was sent automatically by the Nas Gateway.
        </div>
    </div>
</body>
</html>
"""

# --- Email Sending Function ---

async def send_alert_email(
    r_client: redis.Redis,
    subject: str,
    message: str,
    to_email: str,
    endpoint_path: Optional[str] = None,
    target_url: Optional[str] = None,
    error_details: Optional[str] = None,
):
    """Sends a styled email alert asynchronously, rate-limited by Redis."""
    resend_api_key = os.environ.get("RESEND_API_KEY")
    if not resend_api_key or not to_email:
        logging.warning("Resend API key or recipient email not configured. Skipping email alert.")
        return

    if r_client:
        try:
            alert_key = f"alert:{endpoint_path}:{target_url}"
            alert_sent_recently = r_client.set(alert_key, "sent", ex=300, nx=True)
            if not alert_sent_recently:
                logging.info(f"Email alert for '{alert_key}' was recently sent. Skipping this one.")
                return
            logging.info(f"Sending first email alert for '{alert_key}'.")
        except redis.exceptions.ConnectionError as e:
            logging.warning(f"Failed to apply email rate limiting with Redis: {e}. Sending email anyway.")

    resend.api_key = resend_api_key
    
    email_body = EMAIL_BODY_TEMPLATE.format(
        subject=subject,
        message=message,
        endpoint_path=endpoint_path,
        target_url=target_url,
        error_details=error_details,
    )

    params = {
        "from": "onboarding@resend.dev",
        "to": [to_email],
        "subject": subject,
        "html": email_body,
    }

    try:
        email = await asyncio.to_thread(resend.Emails.send, params)
        logging.info(f"Email alert sent successfully: {email}")
    except Exception as e:
        logging.error(f"Failed to send email alert: {e}")