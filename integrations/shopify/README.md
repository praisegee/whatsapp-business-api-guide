# Shopify Integration for WhatsApp Bot

Connect your WhatsApp bot to Shopify for automated order tracking, shipping notifications, and customer support.

## Features

✅ Order tracking by order number  
✅ Automated shipping notifications  
✅ Product search  
✅ Inventory checking  
✅ Order status updates  
✅ Webhook handling  

## Prerequisites

- Shopify store
- Shopify Admin API access
- WhatsApp Business API bot
- Node.js application

## Setup

### 1. Create Shopify Custom App

1. **Login to Shopify Admin**
   - Go to your Shopify admin panel

2. **Navigate to Apps**
   - Settings → Apps and sales channels → Develop apps

3. **Create App**
   - Click "Create an app"
   - Name: "WhatsApp Integration"
   - Click "Create app"

4. **Configure API Scopes**
   - Click "Configure Admin API scopes"
   - Select these scopes:
     - `read_orders`
     - `write_orders` (if you want to update orders)
     - `read_products`
     - `read_customers`
     - `read_fulfillments`

5. **Install App**
   - Click "Install app"
   - Confirm installation

6. **Get API Credentials**
   - You'll see:
     - Admin API access token (this is your API password)
     - API key
   - **Save these securely!**

### 2. Configure Environment Variables

Create `.env` file:

```env
# Shopify Configuration
SHOPIFY_SHOP_NAME=your-store-name
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_PASSWORD=your_admin_api_token
```

### 3. Install Dependencies

```bash
npm install axios dotenv
```

### 4. Use in Your Bot

```javascript
const shopify = require('./shopify-integration');

// In your message handler
async function handleMessage(customerNumber, messageText) {
    // Check if message contains order number
    const orderMatch = messageText.match(/#\d+/);
    
    if (orderMatch) {
        const orderNumber = orderMatch[0];
        
        try {
            const order = await shopify.lookupOrder(orderNumber);
            
            if (order) {
                const message = shopify.formatOrderMessage(order);
                await sendWhatsAppMessage(customerNumber, message);
            } else {
                await sendWhatsAppMessage(
                    customerNumber, 
                    `Order ${orderNumber} not found. Please check the order number.`
                );
            }
        } catch (error) {
            console.error('Shopify error:', error);
            await sendWhatsAppMessage(
                customerNumber,
                'Sorry, unable to check order status right now. Please try again later.'
            );
        }
    }
}
```

## Webhook Setup

To receive real-time updates when orders are created, fulfilled, or cancelled:

### 1. Create Webhook Endpoint

Add to your bot server:

```javascript
const shopify = require('./shopify-integration');

app.post('/webhooks/shopify', async (req, res) => {
    try {
        const topic = req.headers['x-shopify-topic'];
        const webhookData = req.body;
        
        // Verify webhook (recommended)
        // const hmac = req.headers['x-shopify-hmac-sha256'];
        // if (!verifyShopifyWebhook(req.body, hmac)) {
        //     return res.status(401).send('Unauthorized');
        // }
        
        await shopify.handleShopifyWebhook(webhookData, topic);
        
        res.status(200).send('OK');
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).send('Error');
    }
});
```

### 2. Register Webhooks in Shopify

**Via Shopify Admin:**
1. Settings → Notifications → Webhooks
2. Create webhook
3. Event: Choose event (Orders created, Orders fulfilled, etc.)
4. Format: JSON
5. URL: `https://your-domain.com/webhooks/shopify`
6. Save

**Via API:**
```javascript
// Create webhook programmatically
const createWebhook = async () => {
    await axios.post(
        `https://${SHOPIFY_SHOP_NAME}.myshopify.com/admin/api/2024-01/webhooks.json`,
        {
            webhook: {
                topic: 'orders/create',
                address: 'https://your-domain.com/webhooks/shopify',
                format: 'json'
            }
        },
        { auth: shopifyAuth }
    );
};
```

## Usage Examples

### Order Tracking

```javascript
const order = await shopify.lookupOrder('#1001');
console.log(shopify.formatOrderMessage(order));
```

### Product Search

```javascript
const products = await shopify.searchProducts('iPhone');
console.log(shopify.formatProductMessage(products));
```

### Check Inventory

```javascript
const inventory = await shopify.getProductInventory('123456789');
console.log(`Total stock: ${inventory.totalInventory}`);
```

## Message Flow Examples

### Customer Initiates Order Tracking

```
Customer: "Track order #1001"
    ↓
Bot extracts order number
    ↓
Calls lookupOrder('#1001')
    ↓
Formats response
    ↓
Bot: "📦 Order #1001
     Status: Shipped
     Tracking: 1Z999AA10123456784
     ..."
```

### Automated Shipping Notification

```
Order ships in Shopify
    ↓
Shopify webhook triggered
    ↓
Bot receives webhook
    ↓
Extracts customer phone
    ↓
Sends WhatsApp notification
    ↓
Customer: "Great news! Your order #1001 has shipped! 📦"
```

## Testing

### Test Order Lookup

```bash
node shopify-integration.js
```

### Test with Mock Data

```javascript
// test.js
const shopify = require('./shopify-integration');

async function test() {
    try {
        // Test order lookup
        const order = await shopify.lookupOrder('#1001');
        console.log('Order:', order);
        
        // Test product search
        const products = await shopify.searchProducts('t-shirt');
        console.log('Products:', products);
        
    } catch (error) {
        console.error('Test failed:', error);
    }
}

test();
```

## Troubleshooting

### Error: "API credentials invalid"

- Verify SHOPIFY_API_KEY and SHOPIFY_API_PASSWORD
- Check that app is installed
- Ensure API scopes are configured

### Error: "Order not found"

- Verify order number format (include #)
- Check order exists in Shopify
- Ensure order is not archived

### Webhook not receiving data

- Verify webhook URL is publicly accessible
- Check HTTPS is enabled
- Review Shopify webhook logs (Settings → Notifications)
- Test webhook with webhook.site

### Rate Limiting

Shopify API limits:
- Standard: 2 requests/second
- Plus: 4 requests/second

**Solution:**
```javascript
// Implement rate limiting
const rateLimit = require('express-rate-limit');

const shopifyLimiter = rateLimit({
    windowMs: 1000,
    max: 2 // 2 requests per second
});

app.use('/api/shopify', shopifyLimiter);
```

## Security Best Practices

### 1. Verify Webhooks

```javascript
const crypto = require('crypto');

function verifyShopifyWebhook(data, hmac) {
    const hash = crypto
        .createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET)
        .update(data, 'utf8')
        .digest('base64');
    
    return hash === hmac;
}
```

### 2. Secure Credentials

- Never commit `.env` to Git
- Use environment variables in production
- Rotate API keys regularly

### 3. Validate Input

```javascript
function validateOrderNumber(orderNumber) {
    return /^#\d+$/.test(orderNumber);
}
```

## Advanced Features

### Abandoned Cart Recovery

```javascript
// Handle abandoned checkouts
async function handleAbandonedCart(checkout) {
    const customerPhone = checkout.customer?.phone;
    
    if (customerPhone) {
        const message = `You left items in your cart! 🛒\n\n` +
            `Complete your purchase: ${checkout.abandoned_checkout_url}\n\n` +
            `Need help? Reply to this message.`;
        
        await sendWhatsAppMessage(customerPhone, message);
    }
}
```

### Customer Order History

```javascript
async function getCustomerOrders(customerId) {
    const response = await axios.get(
        `${SHOPIFY_BASE_URL}/customers/${customerId}/orders.json`,
        { auth: shopifyAuth }
    );
    
    return response.data.orders;
}
```

## Performance Optimization

### Caching

```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes

async function lookupOrderCached(orderNumber) {
    const cacheKey = `order_${orderNumber}`;
    const cached = cache.get(cacheKey);
    
    if (cached) {
        return cached;
    }
    
    const order = await lookupOrder(orderNumber);
    cache.set(cacheKey, order);
    return order;
}
```

## Next Steps

- Add abandoned cart recovery
- Implement customer order history
- Add product recommendations
- Create custom order forms
- Build loyalty program integration

## Support

- Shopify API Docs: https://shopify.dev/api/admin-rest
- WhatsApp Business API: See main repository docs
- Issues: Open issue on GitHub

## License

MIT
