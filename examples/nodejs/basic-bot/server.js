/**
 * WhatsApp Business API - Basic Bot
 * Simple menu-based chatbot for customer service
 * 
 * This example demonstrates:
 * - Receiving messages via webhook
 * - Processing customer messages
 * - Sending automated responses
 * - Menu-based navigation
 * - Interactive buttons
 */

const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.BSP_API_KEY;
const API_URL = process.env.BSP_API_URL || 'https://api.360dialog.com/v1/messages';

// Simple in-memory conversation state storage
// For production, use a database (see /examples/nodejs/with-database/)
const conversationStates = {};

/**
 * Webhook endpoint to receive messages from WhatsApp
 */
app.post('/webhook', async (req, res) => {
    try {
        console.log('Webhook received:', JSON.stringify(req.body, null, 2));
        
        // Validate webhook payload
        if (!req.body.messages || !Array.isArray(req.body.messages)) {
            return res.status(200).send('OK');
        }

        const message = req.body.messages[0];
        
        // Extract message details
        const from = message.from;
        const messageId = message.id;
        const messageType = message.type;
        
        // Handle different message types
        if (messageType === 'text') {
            const messageBody = message.text.body;
            console.log(`Message from ${from}: ${messageBody}`);
            
            // Process the message
            await handleMessage(from, messageBody);
        }
        else if (messageType === 'interactive') {
            // Handle button/list responses
            const buttonReply = message.interactive.button_reply?.id || 
                               message.interactive.list_reply?.id;
            if (buttonReply) {
                await handleButtonResponse(from, buttonReply);
            }
        }
        
        // Acknowledge receipt
        res.status(200).send('OK');
        
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).send('Error');
    }
});

/**
 * Webhook verification endpoint (required by some BSPs)
 */
app.get('/webhook', (req, res) => {
    const verifyToken = process.env.WEBHOOK_VERIFY_TOKEN;
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token === verifyToken) {
        res.status(200).send(challenge);
    } else {
        res.status(403).send('Forbidden');
    }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
    res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString() 
    });
});

/**
 * Main message handler - routes messages to appropriate functions
 */
async function handleMessage(customerNumber, messageText) {
    const text = messageText.toLowerCase().trim();
    const currentState = getConversationState(customerNumber);
    
    // Check if waiting for specific input
    if (currentState.state === 'awaiting_order_number') {
        await handleOrderNumberInput(customerNumber, messageText);
        return;
    }
    
    // Greeting detection
    if (isGreeting(text)) {
        await sendWelcomeMessage(customerNumber);
        return;
    }
    
    // Menu option detection
    if (text === '1') {
        await sendTrackingFlow(customerNumber);
        return;
    }
    
    if (text === '2') {
        await sendProductInfo(customerNumber);
        return;
    }
    
    if (text === '3') {
        await sendReturnInfo(customerNumber);
        return;
    }
    
    if (text === '4') {
        await transferToAgent(customerNumber);
        return;
    }
    
    // Order number detection (format: TS-12345 or similar)
    if (text.match(/[a-z]{2}-\d{5}/i)) {
        const orderNumber = text.match(/[a-z]{2}-\d{5}/i)[0].toUpperCase();
        await sendOrderStatus(customerNumber, orderNumber);
        return;
    }
    
    // Default response for unrecognized input
    await sendDefaultMessage(customerNumber);
}

/**
 * Handle button click responses
 */
async function handleButtonResponse(customerNumber, buttonId) {
    switch(buttonId) {
        case 'track_order':
            await sendTrackingFlow(customerNumber);
            break;
        case 'product_info':
            await sendProductInfo(customerNumber);
            break;
        case 'speak_agent':
            await transferToAgent(customerNumber);
            break;
        default:
            await sendDefaultMessage(customerNumber);
    }
}

/**
 * Check if message is a greeting
 */
function isGreeting(text) {
    const greetings = ['hi', 'hello', 'hey', 'start', 'help', 'hola', 'greetings'];
    return greetings.some(greeting => text.includes(greeting));
}

/**
 * Send welcome message with main menu
 */
async function sendWelcomeMessage(to) {
    const message = {
        to: to,
        type: 'interactive',
        interactive: {
            type: 'button',
            body: {
                text: `Welcome to TechStore! 👋

How can I help you today?`
            },
            action: {
                buttons: [
                    {
                        type: 'reply',
                        reply: {
                            id: 'track_order',
                            title: '📦 Track Order'
                        }
                    },
                    {
                        type: 'reply',
                        reply: {
                            id: 'product_info',
                            title: '📱 Products'
                        }
                    },
                    {
                        type: 'reply',
                        reply: {
                            id: 'speak_agent',
                            title: '👤 Speak to Agent'
                        }
                    }
                ]
            }
        }
    };
    
    await sendMessage(message);
    setConversationState(to, 'main_menu', null);
}

/**
 * Send order tracking flow
 */
async function sendTrackingFlow(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `I can help track your order! 📦

Please provide your order number
(Format: TS-12345)

Or reply *menu* to return to main menu.`
        }
    };
    
    await sendMessage(message);
    setConversationState(to, 'awaiting_order_number', null);
}

/**
 * Handle order number input and lookup
 */
async function handleOrderNumberInput(to, orderNumber) {
    const cleanedOrderNumber = orderNumber.trim().toUpperCase();
    
    // Validate order number format
    if (!cleanedOrderNumber.match(/[A-Z]{2}-\d{5}/)) {
        const message = {
            to: to,
            type: 'text',
            text: {
                body: `Invalid order number format. 

Please use format: TS-12345

Or reply *menu* to return to main menu.`
            }
        };
        await sendMessage(message);
        return;
    }
    
    await sendOrderStatus(to, cleanedOrderNumber);
}

/**
 * Send order status (with mock data - replace with real lookup)
 */
async function sendOrderStatus(to, orderNumber) {
    // In production, query your database or API here
    const orderData = await lookupOrder(orderNumber);
    
    if (!orderData) {
        const message = {
            to: to,
            type: 'text',
            text: {
                body: `I couldn't find order ${orderNumber}. 😕

Please check the order number and try again, or reply *4* to speak with an agent.`
            }
        };
        await sendMessage(message);
        setConversationState(to, 'main_menu', null);
        return;
    }
    
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `📦 Order ${orderNumber}

Status: ${orderData.status}
Tracking: ${orderData.trackingNumber}
Expected Delivery: ${orderData.expectedDelivery}

Track here: ${orderData.trackingLink}

───────────────────
Need anything else?

1️⃣ Track another order
2️⃣ Product info
3️⃣ Returns
4️⃣ Speak to agent

Or reply *menu* for main menu.`
        }
    };
    
    await sendMessage(message);
    setConversationState(to, 'main_menu', null);
}

/**
 * Send product information
 */
async function sendProductInfo(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `📱 Our Products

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

Or reply *menu* for main menu.`
        }
    };
    
    await sendMessage(message);
}

/**
 * Send return/exchange information
 */
async function sendReturnInfo(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `🔄 Returns & Exchanges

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
4️⃣ Speak to agent`
        }
    };
    
    await sendMessage(message);
}

/**
 * Transfer conversation to human agent
 */
async function transferToAgent(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `Connecting you to our support team... 👤

An agent will respond within 5 minutes.

Feel free to describe your issue while you wait, and our team will assist you shortly!`
        }
    };
    
    await sendMessage(message);
    
    // Mark conversation as with agent (stops bot responses)
    setConversationState(to, 'with_agent', { transferredAt: new Date() });
    
    // In production, notify your agent dashboard/system here
    console.log(`Agent transfer requested for customer: ${to}`);
}

/**
 * Send default message for unrecognized input
 */
async function sendDefaultMessage(to) {
    const message = {
        to: to,
        type: 'text',
        text: {
            body: `I didn't quite understand that. 🤔

Here's what I can help you with:

1️⃣ Track my order
2️⃣ Product information
3️⃣ Return/Exchange
4️⃣ Speak to agent

Please reply with a number (1-4) or type *menu*.`
        }
    };
    
    await sendMessage(message);
}

/**
 * Generic message sender
 */
async function sendMessage(messageData) {
    try {
        const response = await axios.post(API_URL, messageData, {
            headers: {
                'D360-API-KEY': API_KEY,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Message sent successfully:', response.data.messages?.[0]?.id);
        return response.data;
    } catch (error) {
        console.error('Error sending message:', {
            error: error.response?.data || error.message,
            messageData
        });
        throw error;
    }
}

/**
 * Mock order lookup function
 * In production, replace with actual database/API query
 */
async function lookupOrder(orderNumber) {
    // Simulate database lookup delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock data - replace with real data source
    const mockOrders = {
        'TS-12345': {
            orderNumber: 'TS-12345',
            status: 'Shipped ✅',
            trackingNumber: '1Z999AA1234567890',
            expectedDelivery: 'Dec 15',
            trackingLink: 'https://track.example.com/1Z999AA1234567890'
        },
        'TS-54321': {
            orderNumber: 'TS-54321',
            status: 'Processing ⏳',
            trackingNumber: 'Pending',
            expectedDelivery: 'Dec 18',
            trackingLink: 'https://yourstore.com/orders/TS-54321'
        }
    };
    
    return mockOrders[orderNumber] || null;
}

/**
 * Conversation state management
 */
function setConversationState(customerNumber, state, data) {
    conversationStates[customerNumber] = {
        state: state,
        data: data,
        timestamp: Date.now()
    };
}

function getConversationState(customerNumber) {
    return conversationStates[customerNumber] || { state: 'initial', data: null };
}

/**
 * Cleanup old conversation states (runs every 10 minutes)
 */
function cleanupOldStates() {
    const TIMEOUT = 30 * 60 * 1000; // 30 minutes
    const now = Date.now();
    
    let cleaned = 0;
    for (let number in conversationStates) {
        if (now - conversationStates[number].timestamp > TIMEOUT) {
            delete conversationStates[number];
            cleaned++;
        }
    }
    
    if (cleaned > 0) {
        console.log(`Cleaned up ${cleaned} old conversation states`);
    }
}

setInterval(cleanupOldStates, 10 * 60 * 1000); // Run every 10 minutes

/**
 * Start the server
 */
app.listen(PORT, () => {
    console.log(`✅ WhatsApp Bot running on port ${PORT}`);
    console.log(`📍 Webhook endpoint: http://localhost:${PORT}/webhook`);
    console.log(`🏥 Health check: http://localhost:${PORT}/health`);
});
