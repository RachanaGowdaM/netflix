import mysql.connector
import os

def get_db_connection():
    config = {
        'user': os.environ.get('DB_USER', 'avnadmin'),
        'password': os.environ.get('DB_PASSWORD', 'your_password_here'),
        'host': os.environ.get('DB_HOST', 'mysql-2b9f3795-rachanagowdarachana4-1a56.c.aivencloud.com'),
        'port': int(os.environ.get('DB_PORT', 27785)),
        'database': os.environ.get('DB_NAME', 'defaultdb'),
        'ssl_disabled': False 
    }
    
    # Aiven requires SSL certificate verification usually, but for simplicity we might need to skip or handle it.
    # The default 'ssl_disabled': False should try to connect securely. 
    # If connection fails due to SSL, we might need to download the CA cert or use 'ssl_disabled': True (not recommended for prod but ok for quick prototype if strict).
    
    return mysql.connector.connect(**config)
