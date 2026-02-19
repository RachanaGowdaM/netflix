from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
import bcrypt
from db_config import get_db_connection
import os

app = Flask(__name__, static_url_path='', static_folder='.')
CORS(app) # Enable CORS for all routes (useful if frontend served separately, but here we serve static too)

# Serve the main landing page (landing.html) as the root
@app.route('/')
def home():
    return send_from_directory('.', 'landing.html')

# Serve the logged-in home page (index.html)
# Ideally this would be protected by a session check, but for this demo we'll rely on frontend flow
@app.route('/browse')
def browse():
    return send_from_directory('.', 'index.html')

# Serve other static files (css, js, images)
@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    pno = data.get('pno')

    if not all([username, email, password]):
        return jsonify({'error': 'Missing required fields'}), 400

    hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())

    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        insert_query = "INSERT INTO users (username, email, password, pno) VALUES (%s, %s, %s, %s)"
        cursor.execute(insert_query, (username, email, hashed_password, pno))
        conn.commit()
        
        return jsonify({'message': 'User registered successfully'}), 201
    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    if not all([email, password]):
        return jsonify({'error': 'Missing email or password'}), 400

    conn = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        query = "SELECT * FROM users WHERE email = %s"
        cursor.execute(query, (email,))
        user = cursor.fetchone()

        if user and bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
            return jsonify({'message': 'Login successful', 'username': user['username']}), 200
        else:
            return jsonify({'error': 'Invalid credentials'}), 401
    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500
    finally:
        if conn and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == '__main__':
    app.run(debug=True, port=5000)
