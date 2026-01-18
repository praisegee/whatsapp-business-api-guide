/**
 * Shopify WhatsApp Integration
 * 
 * This integration enables:
 * - Order tracking via WhatsApp
 * - Automated shipping notifications
 * - Product search
 * - Customer support with order context
 */

const axios = require('axios');
require('dotenv').config();

// Shopify Configuration
const SHOPIFY_SHOP_NAME = process.env.SHOPIFY_SHOP_NAME; // e.g., 'yourstore'
const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY;
const SHOPIFY_API_PASSWORD = process.env.SHOPIFY_API_PASSWORD;
const SHOPIFY_API_VERSION = '2024-01';

// Base URL for Shopify API
const SHOPIFY_BASE_URL = `https://${SHOPIFY_SHOP_NAME}.myshopify.com/admin/api/${SHOPIFY_API_VERSION}`;

// Authentication
const shopifyAuth = {
    username: SHOPIFY_API_KEY,
    password: SHOPIFY_API_PASSWORD
};

/**
 * Look up order by order number
 * @param {string} orderNumber - Order number or ID
 * @returns {Promise<Object>} Order details
 */
async function lookupOrder(orderNumber) {
    try {
        // Shopify uses order ID, but we'll search by order number
        const response = await axios.get(`${SHOPIFY_BASE_URL}/orders.json`, {
            auth: shopifyAuth,
            params: {
                name: orderNumber, // Order number (e.g., #1001)
                status: 'any',
                limit: 1
            }
        });

        if (response.data.orders && response.data.orders.length > 0) {
            const order = response.data.orders[0];
            
            return {
                orderNumber: order.name,
                orderId: order.id,
                status: getOrderStatus(order),
                totalPrice: order.total_price,
                currency: order.currency,
                createdAt: order.created_at,
                customerEmail: order.email,
                shippingAddress: order.shipping_address,
                lineItems: order.line_items.map(item => ({
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price
                })),
                fulfillmentStatus: order.fulfillment_status,
                trackingNumber: getTrackingNumber(order),
                trackingUrl: getTrackingUrl(order)
            };
        }

        return null;
    } catch (error) {
        console.error('Shopify API Error:', error.response?.data || error.message);
        throw error;
    }
}

/**
 * Get human-readable order status
 * @param {Object} order - Shopify order object
 * @returns {string} Status description
 */
function getOrderStatus(order) {
    if (order.cancelled_at) {
        return 'Cancelled';
    }
    
    if (order.fulfillment_status === 'fulfilled') {
        return 'Delivered';
    }
    
    if (order.fulfillment_status === 'partial') {
        return 'Partially Shipped';
    }
    
    if (order.fulfillment_status === null) {
        if (order.financial_status === 'paid') {
            return 'Processing';
        }
        return 'Payment Pending';
    }
    
    return 'In Progress';
}

/**
 * Extract tracking number from order
 * @param {Object} order - Shopify order object
 * @returns {string|null} Tracking number
 */
function getTrackingNumber(order) {
    if (order.fulfillments && order.fulfillments.length > 0) {
        const fulfillment = order.fulfillments[0];
        if (fulfillment.tracking_number) {
            return fulfillment.tracking_number;
        }
    }
    return null;
}

/**
 * Get tracking URL from order
 * @param {Object} order - Shopify order object
 * @returns {string|null} Tracking URL
 */
function getTrackingUrl(order) {
    if (order.fulfillments && order.fulfillments.length > 0) {
        const fulfillment = order.fulfillments[0];
        if (fulfillment.tracking_url) {
            return fulfillment.tracking_url;
        }
    }
    return null;
}

/**
 * Search products by title or SKU
 * @param {string} query - Search term
 * @returns {Promise<Array>} List of products
 */
async function searchProducts(query) {
    try {
        const response = await axios.get(`${SHOPIFY_BASE_URL}/products.json`, {
            auth: shopifyAuth,
            params: {
                title: query,
                limit: 5,
                published_status: 'published'
            }
        });

        return response.data.products.map(product => ({
            id: product.id,
            title: product.title,
            description: product.body_html?.replace(/<[^>]*>/g, '').substring(0, 200),
            price: product.variants[0]?.price || 'N/A',
            currency: 'USD',
            image: product.images[0]?.src || null,
            url: `https://${SHOPIFY_SHOP_NAME}.myshopify.com/products/${product.handle}`,
            inStock: product.variants[0]?.inventory_quantity > 0
        }));
    } catch (error) {
        console.error('Product Search Error:', error.response?.data || error.message);
        throw error;
    }
}

/**
 * Get product inventory
 * @param {string} productId - Shopify product ID
 * @returns {Promise<Object>} Inventory details
 */
async function getProductInventory(productId) {
    try {
        const response = await axios.get(`${SHOPIFY_BASE_URL}/products/${productId}.json`, {
            auth: shopifyAuth
        });

        const product = response.data.product;
        const variants = product.variants.map(variant => ({
            id: variant.id,
            title: variant.title,
            price: variant.price,
            sku: variant.sku,
            inventoryQuantity: variant.inventory_quantity,
            available: variant.inventory_quantity > 0
        }));

        return {
            productId: product.id,
            title: product.title,
            totalInventory: variants.reduce((sum, v) => sum + (v.inventoryQuantity || 0), 0),
            variants: variants
        };
    } catch (error) {
        console.error('Inventory Check Error:', error.response?.data || error.message);
        throw error;
    }
}

/**
 * Format order details for WhatsApp message
 * @param {Object} order - Order details
 * @returns {string} Formatted message
 */
function formatOrderMessage(order) {
    let message = `📦 Order ${order.orderNumber}\n\n`;
    message += `Status: ${order.status}\n`;
    message += `Total: ${order.currency} ${order.totalPrice}\n\n`;
    
    message += `Items:\n`;
    order.lineItems.forEach((item, index) => {
        message += `${index + 1}. ${item.name} (×${item.quantity}) - ${order.currency} ${item.price}\n`;
    });
    
    if (order.trackingNumber) {
        message += `\nTracking: ${order.trackingNumber}\n`;
    }
    
    if (order.trackingUrl) {
        message += `Track here: ${order.trackingUrl}\n`;
    }
    
    if (order.shippingAddress) {
        message += `\nShipping to:\n${order.shippingAddress.address1}\n`;
        message += `${order.shippingAddress.city}, ${order.shippingAddress.province} ${order.shippingAddress.zip}\n`;
    }
    
    return message;
}

/**
 * Format product search results for WhatsApp
 * @param {Array} products - Product list
 * @returns {string} Formatted message
 */
function formatProductMessage(products) {
    if (products.length === 0) {
        return "Sorry, no products found matching your search.";
    }
    
    let message = `Found ${products.length} product(s):\n\n`;
    
    products.forEach((product, index) => {
        message += `${index + 1}. ${product.title}\n`;
        message += `   Price: ${product.currency} ${product.price}\n`;
        message += `   ${product.inStock ? '✅ In Stock' : '❌ Out of Stock'}\n`;
        message += `   ${product.url}\n\n`;
    });
    
    return message;
}

/**
 * Handle Shopify webhook (order created, fulfilled, etc.)
 * @param {Object} webhookData - Shopify webhook payload
 * @param {string} topic - Webhook topic
 * @returns {Object} Processing result
 */
async function handleShopifyWebhook(webhookData, topic) {
    console.log(`Received Shopify webhook: ${topic}`);
    
    switch(topic) {
        case 'orders/create':
            return await handleOrderCreated(webhookData);
        
        case 'orders/fulfilled':
            return await handleOrderFulfilled(webhookData);
        
        case 'orders/cancelled':
            return await handleOrderCancelled(webhookData);
        
        default:
            console.log(`Unhandled webhook topic: ${topic}`);
            return { status: 'ignored' };
    }
}

/**
 * Handle order created webhook
 * @param {Object} order - Order data from webhook
 */
async function handleOrderCreated(order) {
    // Send order confirmation to customer via WhatsApp
    const customerPhone = order.customer?.phone;
    
    if (customerPhone) {
        const message = `Thank you for your order! 🎉\n\n` +
            `Order ${order.name} has been confirmed.\n` +
            `Total: ${order.currency} ${order.total_price}\n\n` +
            `We'll notify you when it ships!`;
        
        // Send WhatsApp message (implement with your bot)
        // await sendWhatsAppMessage(customerPhone, message);
        
        return { status: 'processed', action: 'confirmation_sent' };
    }
    
    return { status: 'processed', action: 'no_phone' };
}

/**
 * Handle order fulfilled webhook
 * @param {Object} order - Order data from webhook
 */
async function handleOrderFulfilled(order) {
    const customerPhone = order.customer?.phone;
    
    if (customerPhone) {
        const trackingNumber = getTrackingNumber(order);
        const trackingUrl = getTrackingUrl(order);
        
        let message = `Great news! Your order ${order.name} has shipped! 📦\n\n`;
        
        if (trackingNumber) {
            message += `Tracking: ${trackingNumber}\n`;
        }
        
        if (trackingUrl) {
            message += `Track here: ${trackingUrl}\n`;
        }
        
        // Send WhatsApp message
        // await sendWhatsAppMessage(customerPhone, message);
        
        return { status: 'processed', action: 'shipping_notification_sent' };
    }
    
    return { status: 'processed', action: 'no_phone' };
}

/**
 * Handle order cancelled webhook
 * @param {Object} order - Order data from webhook
 */
async function handleOrderCancelled(order) {
    const customerPhone = order.customer?.phone;
    
    if (customerPhone) {
        const message = `Your order ${order.name} has been cancelled.\n\n` +
            `Refund amount: ${order.currency} ${order.total_price}\n` +
            `Refund will be processed within 5-7 business days.\n\n` +
            `Questions? Reply to this message.`;
        
        // Send WhatsApp message
        // await sendWhatsAppMessage(customerPhone, message);
        
        return { status: 'processed', action: 'cancellation_notification_sent' };
    }
    
    return { status: 'processed', action: 'no_phone' };
}

// Export functions
module.exports = {
    lookupOrder,
    searchProducts,
    getProductInventory,
    formatOrderMessage,
    formatProductMessage,
    handleShopifyWebhook
};

// Example usage
if (require.main === module) {
    // Test order lookup
    (async () => {
        try {
            const order = await lookupOrder('#1001');
            if (order) {
                console.log(formatOrderMessage(order));
            } else {
                console.log('Order not found');
            }
        } catch (error) {
            console.error('Error:', error.message);
        }
    })();
}
