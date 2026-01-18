# Zapier Integration Templates for WhatsApp Bot

No-code automation templates to connect WhatsApp with 5,000+ apps.

## What is Zapier?

Zapier is a no-code automation platform that connects apps and automates workflows ("Zaps").

**Perfect for:**
- Non-technical users
- Quick integrations
- Multi-step workflows
- Popular business apps

## Prerequisites

- Zapier account (free tier available)
- WhatsApp Business API account
- BSP that supports webhooks (360dialog, Twilio, etc.)
- Accounts for apps you want to connect

## Setup

### 1. Connect WhatsApp to Zapier

**Using Webhooks by Zapier:**

1. Create new Zap
2. Choose trigger: **Webhooks by Zapier**
3. Event: **Catch Hook**
4. Copy webhook URL
5. Configure in your BSP dashboard
6. Test by sending WhatsApp message
7. Zapier catches the message

### 2. Configure Actions

Choose what happens when you receive a WhatsApp message.

## Popular Zap Templates

### Template 1: WhatsApp → Gmail

**Trigger:** New WhatsApp message  
**Action:** Send email to support team

**Use Case:** Alert team about important messages

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Only continue if message contains "urgent" or "help"
3. **Action:** Gmail - Send Email
   - To: support@yourcompany.com
   - Subject: Urgent WhatsApp Message
   - Body: From: {{phone}} Message: {{message}}

**Zapier Steps:**
```
Webhook (Catch) 
    ↓
Filter (If urgent)
    ↓
Gmail (Send Email)
```

---

### Template 2: WhatsApp → Google Sheets

**Trigger:** New WhatsApp message  
**Action:** Log to Google Sheets

**Use Case:** Track all conversations

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Action:** Google Sheets - Create Spreadsheet Row
   - Spreadsheet: WhatsApp Messages
   - Worksheet: Messages
   - Timestamp: {{timestamp}}
   - Phone: {{from}}
   - Message: {{body}}

**Zapier Steps:**
```
Webhook (Catch)
    ↓
Google Sheets (Add Row)
```

---

### Template 3: WhatsApp → Slack

**Trigger:** New WhatsApp message  
**Action:** Post to Slack channel

**Use Case:** Team collaboration

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Message contains keyword
3. **Action:** Slack - Send Channel Message
   - Channel: #customer-support
   - Message: New WhatsApp inquiry from {{phone}}: {{message}}

**Zapier Steps:**
```
Webhook (Catch)
    ↓
Filter (Keywords)
    ↓
Slack (Post Message)
```

---

### Template 4: WhatsApp → Salesforce

**Trigger:** New WhatsApp message  
**Action:** Create lead in Salesforce

**Use Case:** Lead capture

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Message contains "interested" or "quote"
3. **Action:** Salesforce - Create Record
   - Record Type: Lead
   - Phone: {{phone}}
   - Description: {{message}}
   - Lead Source: WhatsApp

**Zapier Steps:**
```
Webhook (Catch)
    ↓
Filter (Lead Intent)
    ↓
Salesforce (Create Lead)
```

---

### Template 5: WhatsApp → Mailchimp

**Trigger:** Customer opts in  
**Action:** Add to email list

**Use Case:** Email marketing

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Message = "subscribe" or "join"
3. **Action:** Mailchimp - Add/Update Subscriber
   - List: Newsletter
   - Email: {{email}}
   - Phone: {{phone}}
   - Tags: WhatsApp-Subscriber

**Zapier Steps:**
```
Webhook (Catch)
    ↓
Filter (Opt-in)
    ↓
Mailchimp (Subscribe)
```

---

### Template 6: WhatsApp → Trello

**Trigger:** New support ticket  
**Action:** Create Trello card

**Use Case:** Task management

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Message contains "issue" or "problem"
3. **Action:** Trello - Create Card
   - Board: Support
   - List: New Tickets
   - Name: Support request from {{phone}}
   - Description: {{message}}

---

### Template 7: WhatsApp → Calendar

**Trigger:** Appointment request  
**Action:** Create Google Calendar event

**Use Case:** Appointment booking

**Setup:**
1. **Trigger:** Webhooks by Zapier - Catch Hook
2. **Filter:** Message contains "appointment" or "book"
3. **Action:** Google Calendar - Create Event
   - Calendar: Appointments
   - Title: Meeting with {{name}}
   - Description: Phone: {{phone}}
   - Start Time: {{requested_time}}

---

### Template 8: Multi-Step Lead Nurturing

**Complex workflow with multiple actions**

**Setup:**
1. **Trigger:** Webhooks - Catch Hook
2. **Filter:** New lead inquiry
3. **Action 1:** Google Sheets - Log lead
4. **Action 2:** Salesforce - Create lead
5. **Action 3:** Gmail - Notify sales team
6. **Action 4:** Slack - Post to #sales
7. **Delay:** Wait 24 hours
8. **Action 5:** Send follow-up (requires custom webhook)

**Zapier Steps:**
```
Webhook (Catch)
    ↓
Filter (Is Lead)
    ↓
Google Sheets (Log)
    ↓
Salesforce (Create)
    ↓
Gmail (Notify)
    ↓
Slack (Alert)
    ↓
Delay (24 hours)
    ↓
Webhook (Follow-up)
```

---

### Template 9: Order Notification

**Shopify → WhatsApp notification**

**Setup:**
1. **Trigger:** Shopify - New Order
2. **Action:** Webhooks - POST to your WhatsApp bot
   - URL: https://your-bot.com/send-notification
   - Payload:
     ```json
     {
       "phone": "{{customer_phone}}",
       "message": "Order {{order_number}} confirmed!"
     }
     ```

---

### Template 10: Payment Alert

**Stripe → WhatsApp notification**

**Setup:**
1. **Trigger:** Stripe - New Payment
2. **Action:** Webhooks - POST
   - Send WhatsApp notification about payment
   - Include receipt details

---

## Advanced Techniques

### Using Paths (Zapier Paid)

Split workflow based on conditions:

```
Webhook (Catch)
    ↓
Paths:
    Path A (VIP Customer)
        ↓
        Slack #vip-customers
    Path B (New Customer)
        ↓
        Google Sheets + Email
    Path C (Support Issue)
        ↓
        Trello + Slack #support
```

### Using Filters Effectively

**Filter Examples:**

**1. Message contains keyword:**
- `(Text) Contains "help"`

**2. Phone from specific country:**
- `(Text) Starts with "+1"`

**3. Business hours only:**
- `(Date/Time) Hour is between 9 and 17`

**4. Combine conditions (AND):**
- `Message contains "urgent"` AND `Hour is between 9 and 17`

**5. Multiple keywords (OR):**
- `Message contains "help" OR "support" OR "issue"`

### Using Formatter

Transform data before sending:

**Extract phone number:**
```
Input: "My number is +1234567890"
Formatter: Text → Extract Number
Output: +1234567890
```

**Format date:**
```
Input: 2024-01-15T10:30:00Z
Formatter: Date/Time → Format
Output: Jan 15, 2024 at 10:30 AM
```

**Text to uppercase:**
```
Input: john doe
Formatter: Text → Uppercase
Output: JOHN DOE
```

## Sending Messages from Zapier

To send WhatsApp messages:

### Method 1: Using Webhooks

1. Create webhook endpoint in your bot:
```javascript
app.post('/zapier/send', async (req, res) => {
    const { phone, message } = req.body;
    await sendWhatsAppMessage(phone, message);
    res.status(200).send('Sent');
});
```

2. In Zapier, use **Webhooks by Zapier - POST**:
   - URL: `https://your-bot.com/zapier/send`
   - Payload Type: JSON
   - Data:
     ```json
     {
       "phone": "{{phone}}",
       "message": "{{message}}"
     }
     ```

### Method 2: Using BSP API

If BSP has Zapier integration (like Twilio):

1. Use Twilio integration
2. Action: Send Message
3. Configure phone and message

## Webhook Payload Structure

When Zapier receives WhatsApp messages:

```json
{
  "from": "+1234567890",
  "to": "+0987654321",
  "timestamp": "2024-01-15T10:30:00Z",
  "type": "text",
  "text": {
    "body": "Hello, I need help!"
  },
  "id": "message_id_here"
}
```

**Accessing in Zapier:**
- Customer Phone: `{{from}}`
- Message Text: `{{text__body}}`
- Timestamp: `{{timestamp}}`

## Pricing

**Zapier Plans:**
- **Free:** 100 tasks/month, 5 Zaps
- **Starter:** $19.99/mo, 750 tasks
- **Professional:** $49/mo, 2,000 tasks
- **Team:** $299/mo, 50,000 tasks

**Task = One action executed**

Example: WhatsApp → Gmail = 1 task per message

## Troubleshooting

### Zap not triggering

**Check:**
1. Webhook URL correctly configured
2. Test message sent
3. Zapier is ON (not paused)
4. Filter not blocking all messages

### Data not mapping correctly

**Solution:**
1. Test trigger again
2. Refresh fields
3. Use Formatter to transform data
4. Check field names (case-sensitive)

### Rate limits exceeded

**Solution:**
1. Upgrade Zapier plan
2. Batch operations
3. Use filters to reduce tasks
4. Consider direct integration

## Best Practices

1. **Name Zaps clearly:** "WhatsApp → Slack: Urgent Messages"
2. **Use folders:** Organize by function
3. **Test thoroughly:** Send test messages
4. **Monitor usage:** Check task consumption
5. **Add error notifications:** Get alerted on failures
6. **Document workflows:** Note what each Zap does

## Limitations

- Real-time only (no scheduled checks)
- 1-2 minute delay possible
- Rate limits on free plan
- Some apps require paid Zapier plan
- Limited error handling

## Alternatives

- **Make.com (Integromat):** More powerful, better pricing
- **n8n:** Open-source, self-hosted
- **Automate.io:** Similar to Zapier
- **Microsoft Power Automate:** For Microsoft ecosystem

## Resources

- Zapier Help Center: https://help.zapier.com
- Zapier Community: https://community.zapier.com
- Template Library: https://zapier.com/apps/whatsapp/integrations

## Support

- Test Zaps before going live
- Monitor task usage
- Set up error notifications
- Keep webhook URL secure

---

**Ready to automate? Start with simple Zaps and expand gradually!**
