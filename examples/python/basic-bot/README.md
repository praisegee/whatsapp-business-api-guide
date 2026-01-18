# WhatsApp Basic Bot - Python (Flask)

A simple, production-ready WhatsApp chatbot built with Python and Flask.

## Features

✅ Menu-based navigation  
✅ Order tracking  
✅ Product information  
✅ Interactive buttons  
✅ Clean Python code  
✅ Easy to customize  

## Prerequisites

- Python 3.8 or higher
- pip package manager
- WhatsApp Business API account
- BSP account (360dialog, Twilio, etc.)

## Quick Start

### 1. Create Virtual Environment

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
BSP_API_KEY=your_actual_api_key
BSP_API_URL=https://api.360dialog.com/v1/messages
WEBHOOK_VERIFY_TOKEN=any_random_string
PORT=5000
```

### 4. Run the Application

```bash
# Development mode
python app.py

# Production mode with Gunicorn
gunicorn app:app --bind 0.0.0.0:5000
```

### 5. Expose Webhook (for local development)

```bash
# Using ngrok
ngrok http 5000

# Using localtunnel
npx localtunnel --port 5000
```

Configure webhook URL in your BSP dashboard:
`https://your-url.ngrok.io/webhook`

## Project Structure

```
basic-bot/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── .env.example        # Environment template
├── .env               # Your credentials (git-ignored)
└── README.md          # This file
```

## Customization

### Add New Menu Option

```python
# 1. Handle in message router
if text_lower == '5':
    send_custom_option(customer_number)
    return

# 2. Create response function
def send_custom_option(to):
    message = {
        'to': to,
        'type': 'text',
        'text': {
            'body': 'Your custom message here!'
        }
    }
    send_message(message)
```

### Connect to Database

```python
# Using PostgreSQL with psycopg2
import psycopg2

def lookup_order(order_number):
    conn = psycopg2.connect(os.getenv('DATABASE_URL'))
    cur = conn.cursor()
    cur.execute("SELECT * FROM orders WHERE order_number = %s", (order_number,))
    order = cur.fetchone()
    cur.close()
    conn.close()
    return order
```

## Deployment

### Deploy to Heroku

1. Create `Procfile`:
```
web: gunicorn app:app
```

2. Deploy:
```bash
heroku create your-bot-name
heroku config:set BSP_API_KEY=your_key
heroku config:set BSP_API_URL=https://api.360dialog.com/v1/messages
git push heroku main
```

### Deploy to PythonAnywhere

See `/docs/deploy-to-pythonanywhere.md`

## Troubleshooting

**ImportError: No module named 'flask'**
- Make sure virtual environment is activated
- Run `pip install -r requirements.txt`

**Connection errors**
- Verify API_KEY is correct
- Check API_URL matches your BSP
- Ensure internet connection is active

**Messages not received**
- Check webhook URL is publicly accessible
- Verify webhook in BSP dashboard
- Check Flask logs for errors

## Next Steps

- Add database → `/examples/python/with-database/`
- Integrate AI → `/examples/python/with-ai/`
- See integrations → `/integrations/`

## License

MIT License
