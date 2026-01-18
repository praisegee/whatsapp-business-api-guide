"""
WhatsApp Business API - Basic Bot (Python/Flask)
Simple menu-based chatbot for customer service

This example demonstrates:
- Receiving messages via webhook
- Processing customer messages
- Sending automated responses
- Menu-based navigation
"""

from flask import Flask, request, jsonify
import requests
import os
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# Configuration
API_KEY = os.getenv('BSP_API_KEY')
API_URL = os.getenv('BSP_API_URL', 'https://api.360dialog.com/v1/messages')
WEBHOOK_VERIFY_TOKEN = os.getenv('WEBHOOK_VERIFY_TOKEN')

# Simple in-memory conversation state storage
# For production, use Redis or database
conversation_states = {}


@app.route('/webhook', methods=['POST'])
def webhook():
    """Webhook endpoint to receive messages from WhatsApp"""
    try:
        data = request.json
        print(f"Webhook received: {data}")
        
        # Validate payload
        if not data.get('messages'):
            return jsonify({'status': 'ok'}), 200
        
        message = data['messages'][0]
        from_number = message['from']
        message_type = message['type']
        
        # Handle different message types
        if message_type == 'text':
            text = message['text']['body']
            print(f"Message from {from_number}: {text}")
            handle_message(from_number, text)
        
        elif message_type == 'interactive':
            # Handle button/list responses
            if 'button_reply' in message['interactive']:
                button_id = message['interactive']['button_reply']['id']
                handle_button_response(from_number, button_id)
            elif 'list_reply' in message['interactive']:
                list_id = message['interactive']['list_reply']['id']
                handle_button_response(from_number, list_id)
        
        return jsonify({'status': 'ok'}), 200
        
    except Exception as e:
        print(f"Webhook error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/webhook', methods=['GET'])
def webhook_verify():
    """Webhook verification endpoint"""
    mode = request.args.get('hub.mode')
    token = request.args.get('hub.verify_token')
    challenge = request.args.get('hub.challenge')
    
    if mode and token == WEBHOOK_VERIFY_TOKEN:
        return challenge, 200
    else:
        return 'Forbidden', 403


@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    }), 200


def handle_message(customer_number, text):
    """Main message handler - routes messages to appropriate functions"""
    text_lower = text.lower().strip()
    current_state = get_conversation_state(customer_number)
    
    # Check if waiting for specific input
    if current_state.get('state') == 'awaiting_order_number':
        handle_order_number_input(customer_number, text)
        return
    
    # Greeting detection
    if is_greeting(text_lower):
        send_welcome_message(customer_number)
        return
    
    # Menu options
    if text_lower == '1':
        send_tracking_flow(customer_number)
        return
    
    if text_lower == '2':
        send_product_info(customer_number)
        return
    
    if text_lower == '3':
        send_return_info(customer_number)
        return
    
    if text_lower == '4':
        transfer_to_agent(customer_number)
        return
    
    # Order number detection (format: TS-12345)
    import re
    order_match = re.search(r'[a-z]{2}-\d{5}', text_lower)
    if order_match:
        order_number = order_match.group(0).upper()
        send_order_status(customer_number, order_number)
        return
    
    # Default response
    send_default_message(customer_number)


def handle_button_response(customer_number, button_id):
    """Handle button click responses"""
    button_handlers = {
        'track_order': send_tracking_flow,
        'product_info': send_product_info,
        'speak_agent': transfer_to_agent
    }
    
    handler = button_handlers.get(button_id, send_default_message)
    handler(customer_number)


def is_greeting(text):
    """Check if message is a greeting"""
    greetings = ['hi', 'hello', 'hey', 'start', 'help', 'hola']
    return any(greeting in text for greeting in greetings)


def send_welcome_message(to):
    """Send welcome message with main menu"""
    message = {
        'to': to,
        'type': 'interactive',
        'interactive': {
            'type': 'button',
            'body': {
                'text': 'Welcome to TechStore! 👋\n\nHow can I help you today?'
            },
            'action': {
                'buttons': [
                    {
                        'type': 'reply',
                        'reply': {
                            'id': 'track_order',
                            'title': '📦 Track Order'
                        }
                    },
                    {
                        'type': 'reply',
                        'reply': {
                            'id': 'product_info',
                            'title': '📱 Products'
                        }
                    },
                    {
                        'type': 'reply',
                        'reply': {
                            'id': 'speak_agent',
                            'title': '👤 Speak to Agent'
                        }
                    }
                ]
            }
        }
    }
    
    send_message(message)
    set_conversation_state(to, 'main_menu', None)


def send_tracking_flow(to):
    """Send order tracking flow"""
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': '''I can help track your order! 📦

Please provide your order number
(Format: TS-12345)

Or reply *menu* to return to main menu.'''
        }
    }
    
    send_message(message)
    set_conversation_state(to, 'awaiting_order_number', None)


def handle_order_number_input(to, order_number):
    """Handle order number input and lookup"""
    import re
    cleaned = order_number.strip().upper()
    
    # Validate format
    if not re.match(r'[A-Z]{2}-\d{5}', cleaned):
        message = {
            'to': to,
            'type': 'text',
            'text': {
                'body': '''Invalid order number format.

Please use format: TS-12345

Or reply *menu* to return to main menu.'''
            }
        }
        send_message(message)
        return
    
    send_order_status(to, cleaned)


def send_order_status(to, order_number):
    """Send order status (with mock data)"""
    order_data = lookup_order(order_number)
    
    if not order_data:
        message = {
            'to': to,
            'type': 'text',
            'text': {
                'body': f'''I couldn't find order {order_number}. 😕

Please check the order number and try again, or reply *4* to speak with an agent.'''
            }
        }
        send_message(message)
        set_conversation_state(to, 'main_menu', None)
        return
    
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': f'''📦 Order {order_number}

Status: {order_data['status']}
Tracking: {order_data['tracking_number']}
Expected Delivery: {order_data['expected_delivery']}

Track here: {order_data['tracking_link']}

───────────────────
Need anything else?

1️⃣ Track another order
2️⃣ Product info
3️⃣ Returns
4️⃣ Speak to agent

Or reply *menu* for main menu.'''
        }
    }
    
    send_message(message)
    set_conversation_state(to, 'main_menu', None)


def send_product_info(to):
    """Send product information"""
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': '''📱 Our Products

We offer:
• Smartphones & Tablets
• Laptops & Computers
• Audio & Accessories
• Smart Home Devices

Visit our catalog: https://yourstore.com/products

───────────────────
Reply with:
1️⃣ Track order
3️⃣ Returns
4️⃣ Speak to agent

Or reply *menu* for main menu.'''
        }
    }
    
    send_message(message)


def send_return_info(to):
    """Send return/exchange information"""
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': '''🔄 Returns & Exchanges

We offer 30-day returns on most items!

To start a return:
1. Have your order number ready
2. Reply *4* to speak with our team
3. They'll guide you through the process

Questions? Our team is here to help!

───────────────────
Reply with:
1️⃣ Track order
2️⃣ Product info
4️⃣ Speak to agent'''
        }
    }
    
    send_message(message)


def transfer_to_agent(to):
    """Transfer conversation to human agent"""
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': '''Connecting you to our support team... 👤

An agent will respond within 5 minutes.

Feel free to describe your issue while you wait, and our team will assist you shortly!'''
        }
    }
    
    send_message(message)
    set_conversation_state(to, 'with_agent', {'transferred_at': datetime.now().isoformat()})
    print(f"Agent transfer requested for customer: {to}")


def send_default_message(to):
    """Send default message for unrecognized input"""
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': '''I didn't quite understand that. 🤔

Here's what I can help you with:

1️⃣ Track my order
2️⃣ Product information
3️⃣ Return/Exchange
4️⃣ Speak to agent

Please reply with a number (1-4) or type *menu*.'''
        }
    }
    
    send_message(message)


def send_message(message_data):
    """Generic message sender"""
    try:
        headers = {
            'D360-API-KEY': API_KEY,
            'Content-Type': 'application/json'
        }
        
        response = requests.post(API_URL, json=message_data, headers=headers)
        response.raise_for_status()
        
        print(f"Message sent successfully: {response.json()}")
        return response.json()
        
    except requests.exceptions.RequestException as e:
        print(f"Error sending message: {e}")
        if hasattr(e, 'response') and e.response is not None:
            print(f"Response: {e.response.text}")
        raise


def lookup_order(order_number):
    """
    Mock order lookup function
    In production, replace with actual database/API query
    """
    # Mock data
    mock_orders = {
        'TS-12345': {
            'order_number': 'TS-12345',
            'status': 'Shipped ✅',
            'tracking_number': '1Z999AA1234567890',
            'expected_delivery': 'Dec 15',
            'tracking_link': 'https://track.example.com/1Z999AA1234567890'
        },
        'TS-54321': {
            'order_number': 'TS-54321',
            'status': 'Processing ⏳',
            'tracking_number': 'Pending',
            'expected_delivery': 'Dec 18',
            'tracking_link': 'https://yourstore.com/orders/TS-54321'
        }
    }
    
    return mock_orders.get(order_number)


def set_conversation_state(customer_number, state, data):
    """Store conversation state"""
    conversation_states[customer_number] = {
        'state': state,
        'data': data,
        'timestamp': datetime.now().timestamp()
    }


def get_conversation_state(customer_number):
    """Retrieve conversation state"""
    return conversation_states.get(customer_number, {'state': 'initial', 'data': None})


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    
    print(f"✅ WhatsApp Bot running on port {port}")
    print(f"📍 Webhook endpoint: http://localhost:{port}/webhook")
    print(f"🏥 Health check: http://localhost:{port}/health")
    
    app.run(host='0.0.0.0', port=port, debug=debug)
