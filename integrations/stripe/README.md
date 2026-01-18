# Stripe Payment Integration for WhatsApp

Accept payments directly through WhatsApp using Stripe's secure payment processing.

## Features

✅ Generate payment links  
✅ Check payment status  
✅ Send receipts automatically  
✅ Process refunds  
✅ Handle webhooks  
✅ Subscription management  

## Prerequisites

- Stripe account
- WhatsApp Business API bot
- HTTPS endpoint for webhooks
- Node.js application

## Setup

### 1. Get Stripe API Keys

1. **Sign up for Stripe**
   - Go to stripe.com
   - Create account

2. **Get API Keys**
   - Dashboard → Developers → API keys
   - Copy Secret key (starts with `sk_`)
   - Copy Publishable key (starts with `pk_`)

### 2. Install Dependencies

```bash
npm install stripe axios dotenv
```

### 3. Configure Environment

Create `.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# WhatsApp Configuration
BSP_API_KEY=your_whatsapp_api_key
BSP_API_URL=https://api.360dialog.com/v1/messages

# Application URL
APP_URL=https://yourdomain.com
```

### 4. Set Up Webhooks

1. **Stripe Dashboard**
   - Developers → Webhooks → Add endpoint
   - Endpoint URL: `https://yourdomain.com/stripe/webhook`
   - Events to listen:
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `charge.refunded`
     - `checkout.session.completed`

2. **Copy webhook secret**
   - After creating webhook, copy signing secret
   - Add to `.env` as `STRIPE_WEBHOOK_SECRET`

## Usage

### Create Payment Link

```javascript
const stripe = require('./stripe-integration');

// Create payment for product
const payment = await stripe.createPaymentLink(
    49.99,           // amount
    'usd',           // currency
    'Premium Plan',  // description
    '+1234567890'    // customer phone
);

// Send link to customer
await stripe.sendPaymentLink(
    '+1234567890',
    payment,
    'Premium Plan'
);
```

### Check Payment Status

```javascript
const status = await stripe.checkPaymentStatus('pi_xxxxxxxxxxxxx');

if (status.paid) {
    console.log('Payment successful!');
} else {
    console.log('Payment status:', status.status);
}
```

### Process Refund

```javascript
// Full refund
const refund = await stripe.processRefund('pi_xxxxxxxxxxxxx');

// Partial refund
const partialRefund = await stripe.processRefund('pi_xxxxxxxxxxxxx', 25.00);

// Notify customer
await stripe.sendRefundNotification('+1234567890', refund);
```

### Integration with WhatsApp Bot

```javascript
const stripe = require('./stripe-integration');

async function handleMessage(customerPhone, messageText) {
    const text = messageText.toLowerCase();
    
    // Customer wants to make payment
    if (text.includes('buy') || text.includes('purchase')) {
        // Create payment link
        const payment = await stripe.createPaymentLink(
            99.99,
            'usd',
            'Product Name',
            customerPhone
        );
        
        // Send to customer
        await stripe.sendPaymentLink(
            customerPhone,
            payment,
            'Product Name'
        );
    }
    
    // Check payment status
    if (text.includes('payment status')) {
        // Extract payment ID from user's previous messages
        const paymentId = extractPaymentId(messageText);
        
        const status = await stripe.checkPaymentStatus(paymentId);
        
        let message = `Payment Status: ${status.status}\n`;
        message += `Amount: ${status.currency.toUpperCase()} ${status.amount}`;
        
        // Send status to customer
        await sendWhatsAppMessage(customerPhone, message);
    }
}
```

### Handle Webhooks

```javascript
const express = require('express');
const stripe = require('./stripe-integration');

const app = express();

// Important: Use raw body for signature verification
app.post(
    '/stripe/webhook',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
        const sig = req.headers['stripe-signature'];
        
        // Verify webhook signature
        const event = stripe.verifyWebhookSignature(req.body, sig);
        
        if (!event) {
            return res.status(400).send('Invalid signature');
        }
        
        // Handle the event
        await stripe.handleStripeWebhook(event);
        
        res.status(200).send('OK');
    }
);
```

## Payment Flow

```
Customer: "I want to buy Premium Plan"
    ↓
Bot creates Stripe payment link
    ↓
Bot sends link via WhatsApp
    ↓
Customer clicks link
    ↓
Customer enters card details on Stripe
    ↓
Payment processed
    ↓
Stripe webhook triggers
    ↓
Bot receives payment confirmation
    ↓
Bot sends confirmation to customer
```

## Security Best Practices

### 1. Never Store Card Details

❌ Never ask for card details via WhatsApp  
✅ Always use Stripe-hosted checkout page

### 2. Verify Webhooks

```javascript
// Always verify webhook signatures
const event = stripe.verifyWebhookSignature(req.body, signature);

if (!event) {
    return res.status(400).send('Invalid signature');
}
```

### 3. Use HTTPS Only

- All webhook endpoints must use HTTPS
- Development: Use ngrok for local testing

### 4. Secure API Keys

- Never commit API keys to Git
- Use environment variables
- Rotate keys regularly
- Use test keys for development

### 5. Validate Amounts

```javascript
// Validate payment amounts
function validateAmount(amount) {
    if (amount < 0.50) {
        throw new Error('Minimum payment is $0.50');
    }
    if (amount > 999999.99) {
        throw new Error('Maximum payment is $999,999.99');
    }
    return true;
}
```

## Testing

### Use Test Mode

Stripe provides test mode:
- Test API key starts with `sk_test_`
- Use test card numbers
- No real charges

### Test Card Numbers

```
Success: 4242 4242 4242 4242
Decline: 4000 0000 0000 0002
Requires Auth: 4000 0025 0000 3155

Expiry: Any future date
CVC: Any 3 digits
ZIP: Any 5 digits
```

### Test Webhook Locally

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/stripe/webhook

# Trigger test events
stripe trigger payment_intent.succeeded
```

## Pricing

Stripe fees:
- **Online payments**: 2.9% + $0.30 per transaction
- **International cards**: +1.5%
- **Currency conversion**: +1%

**Example:**
- Sale: $100
- Stripe fee: $3.20
- You receive: $96.80

## Common Issues

### Issue: Webhook not received

**Solutions:**
- Verify endpoint URL is correct
- Check HTTPS is enabled
- Review Stripe dashboard logs
- Test with Stripe CLI

### Issue: Payment failed

**Common reasons:**
- Insufficient funds
- Card declined
- Expired card
- Incorrect CVC

**Solution:**
```javascript
// Provide clear error messages
async function handlePaymentFailed(paymentIntent) {
    const errorMessage = paymentIntent.last_payment_error?.message || 
        'Payment failed. Please try a different card.';
    
    await sendWhatsAppMessage(customerPhone, errorMessage);
}
```

### Issue: Refund not processing

**Check:**
- Payment must be captured (not just authorized)
- Refund amount ≤ original payment
- Payment not already refunded

## Advanced Features

### Recurring Payments (Subscriptions)

```javascript
// Create subscription
const subscription = await stripe.subscriptions.create({
    customer: customerId,
    items: [{ price: 'price_xxxxxxxxxxxxx' }],
    metadata: {
        customerPhone: '+1234567890'
    }
});
```

### Save Payment Method

```javascript
// Save card for future use
const paymentMethod = await stripe.paymentMethods.attach(
    'pm_xxxxxxxxxxxxx',
    { customer: customerId }
);
```

### Payment Intents with Manual Confirmation

```javascript
// For custom payment flows
const paymentIntent = await stripe.paymentIntents.create({
    amount: 5000,
    currency: 'usd',
    confirmation_method: 'manual',
    confirm: false
});
```

## Compliance

### PCI Compliance

✅ Stripe handles PCI compliance  
✅ Never touch card data  
✅ Use Stripe.js or Checkout  
✅ All card data goes directly to Stripe  

### GDPR

- Store minimal customer data
- Allow data deletion
- Provide data export
- Get explicit consent

## Support

- Stripe Docs: https://stripe.com/docs
- Stripe Support: https://support.stripe.com
- WhatsApp Integration: See main repository

## License

MIT
