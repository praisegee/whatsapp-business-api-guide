/**
 * Google Sheets Integration for WhatsApp
 * 
 * Features:
 * - Log conversations
 * - Track leads
 * - Store customer data
 * - Update inventory
 * - Generate reports
 */

const { google } = require('googleapis');
const fs = require('fs');
require('dotenv').config();

// Google Sheets configuration
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;
const CREDENTIALS_PATH = process.env.GOOGLE_CREDENTIALS_PATH || './credentials.json';

/**
 * Initialize Google Sheets API
 */
async function initializeGoogleSheets() {
    try {
        // Load credentials
        const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
        
        // Create auth client
        const auth = new google.auth.GoogleAuth({
            credentials: credentials,
            scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });

        const authClient = await auth.getClient();
        
        // Initialize Sheets API
        const sheets = google.sheets({ version: 'v4', auth: authClient });
        
        return sheets;
    } catch (error) {
        console.error('Error initializing Google Sheets:', error);
        throw error;
    }
}

/**
 * Log message to Google Sheets
 */
async function logMessage(customerPhone, customerName, message, direction = 'incoming') {
    try {
        const sheets = await initializeGoogleSheets();
        
        const timestamp = new Date().toISOString();
        const values = [[
            timestamp,
            customerPhone,
            customerName || 'Unknown',
            direction,
            message
        ]];

        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Messages!A:E',
            valueInputOption: 'USER_ENTERED',
            resource: { values }
        });

        console.log('Message logged to Google Sheets');
    } catch (error) {
        console.error('Error logging message:', error);
    }
}

/**
 * Log new lead to Google Sheets
 */
async function logLead(leadData) {
    try {
        const sheets = await initializeGoogleSheets();
        
        const timestamp = new Date().toISOString();
        const values = [[
            timestamp,
            leadData.phone,
            leadData.name || '',
            leadData.email || '',
            leadData.interest || '',
            leadData.source || 'WhatsApp',
            leadData.status || 'New',
            leadData.notes || ''
        ]];

        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Leads!A:H',
            valueInputOption: 'USER_ENTERED',
            resource: { values }
        });

        console.log('Lead logged to Google Sheets');
        return { success: true };
    } catch (error) {
        console.error('Error logging lead:', error);
        throw error;
    }
}

/**
 * Update lead status
 */
async function updateLeadStatus(phone, newStatus) {
    try {
        const sheets = await initializeGoogleSheets();
        
        // Find the lead
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Leads!A:H'
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return { success: false, message: 'No leads found' };
        }

        // Find row with matching phone
        let rowIndex = -1;
        for (let i = 1; i < rows.length; i++) {
            if (rows[i][1] === phone) {
                rowIndex = i + 1; // +1 because sheets are 1-indexed
                break;
            }
        }

        if (rowIndex === -1) {
            return { success: false, message: 'Lead not found' };
        }

        // Update status
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: `Leads!G${rowIndex}`,
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [[newStatus]]
            }
        });

        return { success: true, message: 'Status updated' };
    } catch (error) {
        console.error('Error updating lead status:', error);
        throw error;
    }
}

/**
 * Get customer data from sheet
 */
async function getCustomerData(phone) {
    try {
        const sheets = await initializeGoogleSheets();
        
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Customers!A:F'
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return null;
        }

        // Find customer
        for (let i = 1; i < rows.length; i++) {
            if (rows[i][1] === phone) {
                return {
                    name: rows[i][0],
                    phone: rows[i][1],
                    email: rows[i][2],
                    totalOrders: rows[i][3] || 0,
                    totalSpent: rows[i][4] || 0,
                    lastOrder: rows[i][5] || null
                };
            }
        }

        return null;
    } catch (error) {
        console.error('Error getting customer data:', error);
        return null;
    }
}

/**
 * Check inventory from Google Sheets
 */
async function checkInventory(productName) {
    try {
        const sheets = await initializeGoogleSheets();
        
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Inventory!A:D'
        });

        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return null;
        }

        // Find product
        for (let i = 1; i < rows.length; i++) {
            if (rows[i][0].toLowerCase() === productName.toLowerCase()) {
                return {
                    product: rows[i][0],
                    sku: rows[i][1],
                    quantity: parseInt(rows[i][2]) || 0,
                    price: parseFloat(rows[i][3]) || 0
                };
            }
        }

        return null;
    } catch (error) {
        console.error('Error checking inventory:', error);
        return null;
    }
}

/**
 * Update inventory quantity
 */
async function updateInventory(productName, quantity) {
    try {
        const sheets = await initializeGoogleSheets();
        
        // Find product
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Inventory!A:D'
        });

        const rows = response.data.values;
        let rowIndex = -1;

        for (let i = 1; i < rows.length; i++) {
            if (rows[i][0].toLowerCase() === productName.toLowerCase()) {
                rowIndex = i + 1;
                break;
            }
        }

        if (rowIndex === -1) {
            return { success: false, message: 'Product not found' };
        }

        // Update quantity
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: `Inventory!C${rowIndex}`,
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [[quantity]]
            }
        });

        return { success: true, message: 'Inventory updated' };
    } catch (error) {
        console.error('Error updating inventory:', error);
        throw error;
    }
}

/**
 * Log order to Google Sheets
 */
async function logOrder(orderData) {
    try {
        const sheets = await initializeGoogleSheets();
        
        const timestamp = new Date().toISOString();
        const values = [[
            orderData.orderId || generateOrderId(),
            timestamp,
            orderData.customerPhone,
            orderData.customerName || '',
            orderData.items || '',
            orderData.total || 0,
            orderData.status || 'Pending',
            orderData.paymentMethod || ''
        ]];

        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Orders!A:H',
            valueInputOption: 'USER_ENTERED',
            resource: { values }
        });

        console.log('Order logged to Google Sheets');
        return { success: true, orderId: values[0][0] };
    } catch (error) {
        console.error('Error logging order:', error);
        throw error;
    }
}

/**
 * Get analytics from sheet
 */
async function getAnalytics(dateFrom, dateTo) {
    try {
        const sheets = await initializeGoogleSheets();
        
        // Get messages
        const messagesResponse = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Messages!A:E'
        });

        // Get leads
        const leadsResponse = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Leads!A:H'
        });

        // Get orders
        const ordersResponse = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Orders!A:H'
        });

        const messages = messagesResponse.data.values || [];
        const leads = leadsResponse.data.values || [];
        const orders = ordersResponse.data.values || [];

        // Calculate analytics
        return {
            totalMessages: messages.length - 1, // Exclude header
            totalLeads: leads.length - 1,
            totalOrders: orders.length - 1,
            conversionRate: leads.length > 1 ? 
                ((orders.length - 1) / (leads.length - 1) * 100).toFixed(2) : 0
        };
    } catch (error) {
        console.error('Error getting analytics:', error);
        return null;
    }
}

/**
 * Create new sheet if doesn't exist
 */
async function createSheetIfNotExists(sheetName) {
    try {
        const sheets = await initializeGoogleSheets();
        
        // Get existing sheets
        const response = await sheets.spreadsheets.get({
            spreadsheetId: SPREADSHEET_ID
        });

        const existingSheets = response.data.sheets.map(s => s.properties.title);

        if (!existingSheets.includes(sheetName)) {
            // Create new sheet
            await sheets.spreadsheets.batchUpdate({
                spreadsheetId: SPREADSHEET_ID,
                resource: {
                    requests: [{
                        addSheet: {
                            properties: {
                                title: sheetName
                            }
                        }
                    }]
                }
            });

            console.log(`Created new sheet: ${sheetName}`);
        }
    } catch (error) {
        console.error('Error creating sheet:', error);
    }
}

/**
 * Setup initial spreadsheet structure
 */
async function setupSpreadsheet() {
    try {
        // Create sheets
        await createSheetIfNotExists('Messages');
        await createSheetIfNotExists('Leads');
        await createSheetIfNotExists('Customers');
        await createSheetIfNotExists('Inventory');
        await createSheetIfNotExists('Orders');

        const sheets = await initializeGoogleSheets();

        // Add headers to Messages sheet
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Messages!A1:E1',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [['Timestamp', 'Phone', 'Name', 'Direction', 'Message']]
            }
        });

        // Add headers to Leads sheet
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Leads!A1:H1',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [['Timestamp', 'Phone', 'Name', 'Email', 'Interest', 'Source', 'Status', 'Notes']]
            }
        });

        // Add headers to Orders sheet
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Orders!A1:H1',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [['Order ID', 'Timestamp', 'Phone', 'Name', 'Items', 'Total', 'Status', 'Payment']]
            }
        });

        console.log('Spreadsheet setup complete!');
    } catch (error) {
        console.error('Error setting up spreadsheet:', error);
    }
}

/**
 * Generate order ID
 */
function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substring(7).toUpperCase();
}

// Export functions
module.exports = {
    logMessage,
    logLead,
    updateLeadStatus,
    getCustomerData,
    checkInventory,
    updateInventory,
    logOrder,
    getAnalytics,
    setupSpreadsheet
};

/**
 * Example Usage:
 * 
 * // Log incoming message
 * await logMessage('+1234567890', 'John Doe', 'Hello!', 'incoming');
 * 
 * // Log new lead
 * await logLead({
 *     phone: '+1234567890',
 *     name: 'John Doe',
 *     email: 'john@example.com',
 *     interest: 'Premium Plan',
 *     status: 'New'
 * });
 * 
 * // Update lead status
 * await updateLeadStatus('+1234567890', 'Contacted');
 * 
 * // Check inventory
 * const product = await checkInventory('iPhone 15');
 * console.log(`Stock: ${product.quantity}`);
 * 
 * // Log order
 * await logOrder({
 *     customerPhone: '+1234567890',
 *     customerName: 'John Doe',
 *     items: '1x iPhone 15',
 *     total: 999,
 *     status: 'Paid'
 * });
 * 
 * // Setup spreadsheet (run once)
 * await setupSpreadsheet();
 */
