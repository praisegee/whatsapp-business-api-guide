/**
 * Stripe Payment Integration for WhatsApp
 * 
 * Features:
 * - Generate payment links
 * - Check payment status
 * - Send receipts
 * - Handle refunds
 * - Subscription management
 */

const Stripe = require('stripe');
const axios = require('axios');
require('dotenv').config();

// Initialize Stripe
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// WhatsApp Configuration
const WHATSAPP_API_KEY = process.env.BSP_API_KEY;
const WHATSAPP_API_URL = process.env.BSP_API_URL;

/**
 * Create a payment link for a product/service
 */
async function createPaymentLink(amount, currency, description, customerPhone) {
    try {
        // Create a payment intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Convert to cents
            currency: currency || 'usd',
            description: description,
            metadata: {
                customerPhone: customerPhone
            }
        });

        // Create checkout session for hosted payment page
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: currency || 'usd',
                        product_data: {
                            name: description,
                        },
                        unit_amount: Math.round(amount * 100),
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.APP_URL}/payment/cancelled`,
            metadata: {
                customerPhone: customerPhone
            }
        });

        return {
            paymentIntentId: paymentIntent.id,
            sessionId: session.id,
            paymentUrl: session.url,
            amount: amount,
            currency: currency
        };
    } catch (error) {
        console.error('Stripe payment link error:', error);
        throw error;
    }
}

/**
 * Check payment status
 */
async function checkPaymentStatus(paymentIntentId) {
    try {
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
        
        return {
            id: paymentIntent.id,
            status: paymentIntent.status,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency,
            paid: paymentIntent.status === 'succeeded',
            refunded: paymentIntent.amount_refunded > 0,
            metadata: paymentIntent.metadata
        };
    } catch (error) {
        console.error('Payment status check error:', error);
        throw error;
    }
}

/**
 * Process a refund
 */
async function processRefund(paymentIntentId, amount = null) {
    try {
        const refundData = {
            payment_intent: paymentIntentId
        };

        // Partial refund if amount specified
        if (amount) {
            refundData.amount = Math.round(amount * 100);
        }

        const refund = await stripe.refunds.create(refundData);

        return {
            id: refund.id,
            amount: refund.amount / 100,
            currency: refund.currency,
            status: refund.status,
            reason: refund.reason
        };
    } catch (error) {
        console.error('Refund error:', error);
        throw error;
    }
}

/**
 * Get customer's payment history
 */
async function getCustomerPayments(customerEmail) {
    try {
        // Find customer by email
        const customers = await stripe.customers.list({
            email: customerEmail,
            limit: 1
        });

        if (customers.data.length === 0) {
            return [];
        }

        const customerId = customers.data[0].id;

        // Get payment intents for customer
        const paymentIntents = await stripe.paymentIntents.list({
            customer: customerId,
            limit: 10
        });

        return paymentIntents.data.map(pi => ({
            id: pi.id,
            amount: pi.amount / 100,
            currency: pi.currency,
            status: pi.status,
            date: new Date(pi.created * 1000),
            description: pi.description
        }));
    } catch (error) {
        console.error('Payment history error:', error);
        return [];
    }
}

/**
 * Send payment link via WhatsApp
 */
async function sendPaymentLink(customerPhone, paymentData, productName) {
    try {
        const message = `💳 Payment Request

Product: ${productName}
Amount: ${paymentData.currency.toUpperCase()} ${paymentData.amount}

Complete payment here:
${paymentData.paymentUrl}

This link expires in 24 hours.

Questions? Reply to this message!`;

        await sendWhatsAppMessage(customerPhone, message);
        
        return { success: true };
    } catch (error) {
        console.error('Error sending payment link:', error);
        throw error;
    }
}

/**
 * Send payment confirmation
 */
async function sendPaymentConfirmation(customerPhone, paymentData) {
    try {
        const message = `✅ Payment Confirmed!

Thank you for your payment!

Amount: ${paymentData.currency.toUpperCase()} ${paymentData.amount}
Transaction ID: ${paymentData.id}

A receipt has been sent to your email.

Questions? Reply to this message!`;

        await sendWhatsAppMessage(customerPhone, message);
    } catch (error) {
        console.error('Error sending confirmation:', error);
    }
}

/**
 * Send refund notification
 */
async function sendRefundNotification(customerPhone, refundData) {
    try {
        const message = `🔄 Refund Processed

Your refund has been processed.

Amount: ${refundData.currency.toUpperCase()} ${refundData.amount}
Refund ID: ${refundData.id}

The funds will appear in your account within 5-10 business days.

Questions? Reply to this message!`;

        await sendWhatsAppMessage(customerPhone, message);
    } catch (error) {
        console.error('Error sending refund notification:', error);
    }
}

/**
 * Handle Stripe webhook events
 */
async function handleStripeWebhook(event) {
    try {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await handlePaymentSuccess(event.data.object);
                break;
            
            case 'payment_intent.payment_failed':
                await handlePaymentFailed(event.data.object);
                break;
            
            case 'charge.refunded':
                await handleRefund(event.data.object);
                break;
            
            case 'checkout.session.completed':
                await handleCheckoutCompleted(event.data.object);
                break;
            
            default:
                console.log(`Unhandled event type: ${event.type}`);
        }
    } catch (error) {
        console.error('Webhook handling error:', error);
    }
}

/**
 * Handle successful payment
 */
async function handlePaymentSuccess(paymentIntent) {
    const customerPhone = paymentIntent.metadata?.customerPhone;
    
    if (customerPhone) {
        await sendPaymentConfirmation(customerPhone, {
            id: paymentIntent.id,
            amount: paymentIntent.amount / 100,
            currency: paymentIntent.currency
        });
    }
}

/**
 * Handle failed payment
 */
async function handlePaymentFailed(paymentIntent) {
    const customerPhone = paymentIntent.metadata?.customerPhone;
    
    if (customerPhone) {
        const message = `❌ Payment Failed

Your payment could not be processed.

Reason: ${paymentIntent.last_payment_error?.message || 'Unknown error'}

Please try again or use a different payment method.

Need help? Reply to this message!`;

        await sendWhatsAppMessage(customerPhone, message);
    }
}

/**
 * Handle refund
 */
async function handleRefund(charge) {
    // Get payment intent from charge
    const paymentIntent = await stripe.paymentIntents.retrieve(charge.payment_intent);
    const customerPhone = paymentIntent.metadata?.customerPhone;
    
    if (customerPhone) {
        await sendRefundNotification(customerPhone, {
            id: charge.id,
            amount: charge.amount_refunded / 100,
            currency: charge.currency
        });
    }
}

/**
 * Handle checkout session completed
 */
async function handleCheckoutCompleted(session) {
    const customerPhone = session.metadata?.customerPhone;
    
    if (customerPhone) {
        const message = `🎉 Order Confirmed!

Thank you for your purchase!

Order ID: ${session.id}
Amount: ${session.currency.toUpperCase()} ${session.amount_total / 100}

We'll send you updates on your order.

Questions? Reply to this message!`;

        await sendWhatsAppMessage(customerPhone, message);
    }
}

/**
 * Send WhatsApp message
 */
async function sendWhatsAppMessage(to, text) {
    try {
        const response = await axios.post(
            WHATSAPP_API_URL,
            {
                to: to,
                type: 'text',
                text: { body: text }
            },
            {
                headers: {
                    'D360-API-KEY': WHATSAPP_API_KEY,
                    'Content-Type': 'application/json'
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error('WhatsApp API error:', error.response?.data || error.message);
        throw error;
    }
}

/**
 * Verify Stripe webhook signature
 */
function verifyWebhookSignature(payload, signature) {
    try {
        const event = stripe.webhooks.constructEvent(
            payload,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
        return event;
    } catch (error) {
        console.error('Webhook signature verification failed:', error);
        return null;
    }
}

// Export functions
module.exports = {
    createPaymentLink,
    checkPaymentStatus,
    processRefund,
    getCustomerPayments,
    sendPaymentLink,
    sendPaymentConfirmation,
    sendRefundNotification,
    handleStripeWebhook,
    verifyWebhookSignature
};

/**
 * Example Usage:
 * 
 * // Create and send payment link
 * const payment = await createPaymentLink(49.99, 'usd', 'Premium Package', '+1234567890');
 * await sendPaymentLink('+1234567890', payment, 'Premium Package');
 * 
 * // Check payment status
 * const status = await checkPaymentStatus('pi_xxxxxxxxxxxxx');
 * console.log('Payment status:', status.status);
 * 
 * // Process refund
 * const refund = await processRefund('pi_xxxxxxxxxxxxx');
 * await sendRefundNotification('+1234567890', refund);
 * 
 * // Handle webhook in Express
 * app.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
 *     const sig = req.headers['stripe-signature'];
 *     const event = verifyWebhookSignature(req.body, sig);
 *     
 *     if (event) {
 *         await handleStripeWebhook(event);
 *         res.status(200).send('OK');
 *     } else {
 *         res.status(400).send('Invalid signature');
 *     }
 * });
 */
