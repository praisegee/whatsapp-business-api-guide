# Google Sheets Integration for WhatsApp

Log conversations, track leads, and manage data using Google Sheets as your database.

## Features

✅ Log all messages  
✅ Track leads automatically  
✅ Store customer data  
✅ Check inventory  
✅ Log orders  
✅ Generate analytics  
✅ Free and easy to use  

## Prerequisites

- Google account
- Google Cloud Console access
- Service account credentials
- WhatsApp bot running

## Setup

### 1. Create Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Create new spreadsheet
3. Name it "WhatsApp Bot Data"
4. Copy the Spreadsheet ID from URL
   - URL: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`
   - Copy the `SPREADSHEET_ID` part

### 2. Enable Google Sheets API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Enable Google Sheets API:
   - APIs & Services → Library
   - Search "Google Sheets API"
   - Click Enable

### 3. Create Service Account

1. **APIs & Services → Credentials**
2. **Create Credentials → Service Account**
3. Fill in details:
   - Name: "WhatsApp Bot"
   - Description: "Service account for WhatsApp integration"
4. Click **Create and Continue**
5. Skip optional steps → **Done**

### 4. Generate Credentials

1. Click on created service account
2. **Keys** tab → **Add Key → Create new key**
3. Choose **JSON**
4. Download file
5. Rename to `credentials.json`
6. Place in your project directory

### 5. Share Sheet with Service Account

1. Open the downloaded `credentials.json`
2. Find `client_email` (looks like: `xxx@xxx.iam.gserviceaccount.com`)
3. Open your Google Sheet
4. Click **Share**
5. Paste the service account email
6. Give **Editor** access
7. **Uncheck** "Notify people"
8. Click **Share**

### 6. Install Dependencies

```bash
npm install googleapis dotenv
```

### 7. Configure Environment

Create `.env`:

```env
GOOGLE_SHEET_ID=your_spreadsheet_id_here
GOOGLE_CREDENTIALS_PATH=./credentials.json
```

### 8. Setup Spreadsheet Structure

Run once to create sheets and headers:

```javascript
const sheets = require('./sheets-integration');

// Setup spreadsheet (run once)
await sheets.setupSpreadsheet();
```

This creates sheets:
- Messages (conversation log)
- Leads (potential customers)
- Customers (customer database)
- Inventory (product stock)
- Orders (order tracking)

## Usage

### Log Messages

```javascript
const sheets = require('./sheets-integration');

// Log incoming message
await sheets.logMessage(
    '+1234567890',    // customer phone
    'John Doe',       // customer name
    'Hello!',         // message
    'incoming'        // direction
);

// Log outgoing message
await sheets.logMessage(
    '+1234567890',
    'John Doe',
    'Hi! How can I help?',
    'outgoing'
);
```

### Track Leads

```javascript
// New lead inquiry
await sheets.logLead({
    phone: '+1234567890',
    name: 'Jane Smith',
    email: 'jane@example.com',
    interest: 'Premium Package',
    source: 'WhatsApp',
    status: 'New',
    notes: 'Interested in pricing'
});

// Update lead status
await sheets.updateLeadStatus('+1234567890', 'Contacted');
await sheets.updateLeadStatus('+1234567890', 'Qualified');
await sheets.updateLeadStatus('+1234567890', 'Converted');
```

### Manage Customer Data

```javascript
// Get customer info
const customer = await sheets.getCustomerData('+1234567890');

if (customer) {
    console.log(`Name: ${customer.name}`);
    console.log(`Total Orders: ${customer.totalOrders}`);
    console.log(`Total Spent: $${customer.totalSpent}`);
}
```

### Check Inventory

```javascript
// Check product availability
const product = await sheets.checkInventory('iPhone 15');

if (product) {
    console.log(`Product: ${product.product}`);
    console.log(`Stock: ${product.quantity}`);
    console.log(`Price: $${product.price}`);
}

// Update inventory
await sheets.updateInventory('iPhone 15', 45); // Set to 45 units
```

### Log Orders

```javascript
// New order
const order = await sheets.logOrder({
    customerPhone: '+1234567890',
    customerName: 'John Doe',
    items: '2x iPhone 15, 1x AirPods',
    total: 2499.99,
    status: 'Paid',
    paymentMethod: 'Credit Card'
});

console.log(`Order ID: ${order.orderId}`);
```

### Get Analytics

```javascript
// Get bot analytics
const analytics = await sheets.getAnalytics();

console.log(`Total Messages: ${analytics.totalMessages}`);
console.log(`Total Leads: ${analytics.totalLeads}`);
console.log(`Total Orders: ${analytics.totalOrders}`);
console.log(`Conversion Rate: ${analytics.conversionRate}%`);
```

## Integration with WhatsApp Bot

### Complete Example

```javascript
const sheets = require('./sheets-integration');

async function handleMessage(customerPhone, customerName, messageText) {
    // Log the incoming message
    await sheets.logMessage(customerPhone, customerName, messageText, 'incoming');
    
    const text = messageText.toLowerCase();
    
    // New lead inquiry
    if (text.includes('interested') || text.includes('info')) {
        await sheets.logLead({
            phone: customerPhone,
            name: customerName,
            interest: 'General Inquiry',
            status: 'New'
        });
    }
    
    // Product inquiry
    if (text.includes('stock') || text.includes('available')) {
        const productName = extractProductName(messageText);
        const product = await sheets.checkInventory(productName);
        
        if (product && product.quantity > 0) {
            const response = `${product.product} is in stock!\nPrice: $${product.price}\nAvailable: ${product.quantity} units`;
            await sendWhatsAppMessage(customerPhone, response);
            
            // Log outgoing message
            await sheets.logMessage(customerPhone, customerName, response, 'outgoing');
        }
    }
    
    // Order placement
    if (text.includes('order') || text.includes('buy')) {
        // Process order and log
        await sheets.logOrder({
            customerPhone: customerPhone,
            customerName: customerName,
            items: extractOrderItems(messageText),
            total: calculateTotal(messageText),
            status: 'Pending'
        });
    }
}
```

## Sheet Structure

### Messages Sheet
| Timestamp | Phone | Name | Direction | Message |
|-----------|-------|------|-----------|---------|
| 2024-01-15 10:30:00 | +1234567890 | John | incoming | Hello! |

### Leads Sheet
| Timestamp | Phone | Name | Email | Interest | Source | Status | Notes |
|-----------|-------|------|-------|----------|--------|--------|-------|
| 2024-01-15 | +1234567890 | John | john@email.com | Premium | WhatsApp | New | Interested |

### Orders Sheet
| Order ID | Timestamp | Phone | Name | Items | Total | Status | Payment |
|----------|-----------|-------|------|-------|-------|--------|---------|
| ORD-123 | 2024-01-15 | +1234567890 | John | 2x iPhone | 1998 | Paid | Card |

### Inventory Sheet
| Product | SKU | Quantity | Price |
|---------|-----|----------|-------|
| iPhone 15 | IPH15 | 50 | 999.00 |

## Advanced Features

### Automated Reports

```javascript
// Generate daily report
async function generateDailyReport() {
    const analytics = await sheets.getAnalytics();
    
    const report = `📊 Daily Report
    
Messages: ${analytics.totalMessages}
Leads: ${analytics.totalLeads}
Orders: ${analytics.totalOrders}
Conversion: ${analytics.conversionRate}%`;
    
    // Send to admin
    await sendWhatsAppMessage(ADMIN_PHONE, report);
}

// Run daily at 6 PM
const cron = require('node-cron');
cron.schedule('0 18 * * *', generateDailyReport);
```

### Conditional Logic

```javascript
// VIP customer check
const customer = await sheets.getCustomerData(phone);

if (customer && customer.totalSpent > 1000) {
    // Send to priority queue
    await sendWhatsAppMessage(phone, "Thank you valued customer! Priority support activated.");
}
```

## Troubleshooting

### Error: "The caller does not have permission"

**Solution:**
- Verify service account email is shared with sheet
- Check Editor permission is granted
- Ensure correct Spreadsheet ID in `.env`

### Error: "Requested entity was not found"

**Solution:**
- Check `GOOGLE_SHEET_ID` is correct
- Verify sheet name in code matches actual sheet

### Slow Performance

**Solutions:**
- Batch operations when possible
- Use caching for frequently accessed data
- Consider database for >10,000 rows

### Rate Limiting

Google Sheets API limits:
- 300 requests per 60 seconds per project
- 100 requests per 100 seconds per user

**Solution:**
```javascript
// Implement rate limiting
const rateLimit = require('express-rate-limit');

const sheetsLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 100
});
```

## Best Practices

### 1. Batch Updates

```javascript
// Instead of multiple single updates
await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: SPREADSHEET_ID,
    resource: {
        data: [
            { range: 'A1', values: [[value1]] },
            { range: 'B1', values: [[value2]] }
        ],
        valueInputOption: 'USER_ENTERED'
    }
});
```

### 2. Error Handling

```javascript
try {
    await sheets.logMessage(phone, name, message);
} catch (error) {
    console.error('Failed to log message:', error);
    // Don't let logging errors break bot
}
```

### 3. Data Validation

```javascript
function validatePhone(phone) {
    return /^\+\d{10,15}$/.test(phone);
}

if (!validatePhone(customerPhone)) {
    throw new Error('Invalid phone number');
}
```

## Limitations

- Not for high-frequency updates (>100/min)
- Max 10 million cells per spreadsheet
- Formula recalculation can be slow
- Not suitable for real-time applications

**For high volume, consider:**
- PostgreSQL
- MongoDB
- Firebase
- Redis

## Security

### Secure Credentials

```bash
# Never commit credentials.json
echo "credentials.json" >> .gitignore

# Use environment variables in production
export GOOGLE_CREDENTIALS='{"type":"service_account",...}'
```

### Minimal Permissions

- Only grant Editor access (not Owner)
- Use separate service accounts per environment
- Rotate credentials regularly

## License

MIT
