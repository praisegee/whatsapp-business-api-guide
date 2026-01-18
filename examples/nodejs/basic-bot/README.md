# WhatsApp Basic Bot - Node.js

A simple, production-ready WhatsApp chatbot built with Node.js and Express.

## Features

✅ Menu-based navigation  
✅ Order tracking simulation  
✅ Product information  
✅ Returns handling  
✅ Agent transfer  
✅ Interactive buttons  
✅ Conversation state management  
✅ Easy to customize  

## Prerequisites

- Node.js 14+ and npm
- WhatsApp Business API account via a BSP (360dialog, Twilio, etc.)
- Facebook Business Manager account
- Verified phone number for WhatsApp

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
BSP_API_KEY=your_actual_api_key
BSP_API_URL=https://api.360dialog.com/v1/messages
WEBHOOK_VERIFY_TOKEN=any_random_string_here
PORT=3000
```

### 3. Run Locally

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

### 4. Set Up Webhook

For local development, you need to expose your local server to the internet. Use one of these tools:

**Using ngrok (recommended):**
```bash
# Install ngrok
npm install -g ngrok

# Expose your local server
ngrok http 3000
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`) and configure it in your BSP dashboard:
- Webhook URL: `https://abc123.ngrok.io/webhook`

**Using localtunnel:**
```bash
npx localtunnel --port 3000
```

### 5. Test the Bot

Send a message to your WhatsApp Business number:
- "Hi" - Get welcome message
- "1" - Track order
- "2" - Product info
- "3" - Returns info
- "4" - Speak to agent

## Project Structure

```
basic-bot/
├── server.js           # Main application file
├── package.json        # Dependencies and scripts
├── .env.example        # Environment variables template
├── .env               # Your actual environment variables (git-ignored)
└── README.md          # This file
```

## Understanding the Code

### Main Components

**Webhook Endpoint** (`POST /webhook`)
- Receives messages from WhatsApp
- Validates and processes incoming data
- Routes messages to appropriate handlers

**Message Handler** (`handleMessage()`)
- Parses customer messages
- Determines intent
- Calls appropriate response function

**Response Functions**
- `sendWelcomeMessage()` - Main menu
- `sendTrackingFlow()` - Order tracking
- `sendOrderStatus()` - Display order details
- `sendProductInfo()` - Product catalog
- `transferToAgent()` - Human handoff

**State Management**
- `setConversationState()` - Store conversation state
- `getConversationState()` - Retrieve conversation state
- Uses in-memory storage (for production, use database)

### Adding Custom Responses

To add a new menu option:

1. **Add button in welcome message:**
```javascript
{
    type: 'reply',
    reply: {
        id: 'new_option',
        title: 'New Option'
    }
}
```

2. **Handle the button click:**
```javascript
async function handleButtonResponse(customerNumber, buttonId) {
    switch(buttonId) {
        case 'new_option':
            await sendNewOptionMessage(customerNumber);
            break;
        // ... other cases
    }
}
```

3. **Create the response function:**
```javascript
async function sendNewOptionMessage(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: 'Your custom message here!'
        }
    };
    await sendMessage(message);
}
```

### Connecting to Real Data

Replace the mock `lookupOrder()` function with your actual data source:

**Example with MongoDB:**
```javascript
async function lookupOrder(orderNumber) {
    const db = await connectToDatabase();
    const order = await db.collection('orders').findOne({ orderNumber });
    return order;
}
```

**Example with REST API:**
```javascript
async function lookupOrder(orderNumber) {
    const response = await axios.get(`https://yourapi.com/orders/${orderNumber}`);
    return response.data;
}
```

## Deployment

### Deploy to Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku app**
```bash
heroku create your-bot-name
```

4. **Set environment variables**
```bash
heroku config:set BSP_API_KEY=your_api_key
heroku config:set BSP_API_URL=https://api.360dialog.com/v1/messages
heroku config:set WEBHOOK_VERIFY_TOKEN=your_token
```

5. **Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

6. **Configure webhook**
- Your webhook URL: `https://your-bot-name.herokuapp.com/webhook`
- Add this to your BSP dashboard

### Deploy to DigitalOcean

See `/docs/deploy-to-digitalocean.md` for detailed instructions.

### Deploy to AWS

See `/docs/deploy-to-aws.md` for detailed instructions.

## Troubleshooting

### Bot not responding to messages

1. Check your webhook is configured correctly
2. Verify your API key is correct
3. Check server logs for errors
4. Ensure phone number is registered with API

### Messages sending but not receiving

1. Verify webhook URL is publicly accessible
2. Check webhook verification token matches
3. Test webhook with curl:
```bash
curl -X POST https://your-url/webhook \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"from":"1234567890","text":{"body":"test"}}]}'
```

### Conversation state not persisting

- In-memory storage resets on server restart
- For production, implement database storage
- See `/examples/nodejs/with-database/` for database example

## Next Steps

- Add database for persistent state → `/examples/nodejs/with-database/`
- Integrate with your CRM → `/integrations/`
- Add AI-powered responses → `/examples/nodejs/with-ai/`
- Implement analytics → `/docs/analytics-guide.md`

## Support

- 📖 Full Documentation: `/docs/`
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/whatsapp-api-guide/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/whatsapp-api-guide/discussions)

## License

MIT License - see LICENSE file for details
