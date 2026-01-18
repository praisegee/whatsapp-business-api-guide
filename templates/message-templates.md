# WhatsApp Message Templates Library

Pre-approved message templates for common business use cases.

## Order & E-commerce Templates

### Order Confirmation
```
Hi {{1}},

Your order #{{2}} has been confirmed! ✅

Items: {{3}}
Total: ${{4}}
Expected delivery: {{5}}

Track your order: {{6}}

Thank you for shopping with us!
```

**Variables:**
1. Customer name
2. Order number
3. Items description
4. Total amount
5. Delivery date
6. Tracking URL

---

### Shipping Notification
```
Good news, {{1}}! 📦

Your order #{{2}} has shipped!

Tracking: {{3}}
Carrier: {{4}}
Estimated delivery: {{5}}

Track here: {{6}}
```

**Variables:**
1. Customer name
2. Order number
3. Tracking number
4. Carrier name
5. Delivery date
6. Tracking link

---

### Delivery Confirmation
```
Hi {{1}}! 🎉

Your order #{{2}} was delivered successfully!

Delivered on: {{3}}

We hope you love your purchase!

Questions? Reply to this message or visit {{4}}
```

---

### Order Cancelled
```
Hi {{1}},

Your order #{{2}} has been cancelled as requested.

Refund amount: ${{3}}
Refund timeline: {{4}}

If this was a mistake, please contact us at {{5}}
```

---

## Appointment & Booking Templates

### Appointment Confirmation
```
Hi {{1}},

Your appointment is confirmed! ✅

📅 Date: {{2}}
🕐 Time: {{3}}
📍 Location: {{4}}
👤 With: {{5}}

Reply CONFIRM to confirm or RESCHEDULE to change.
```

---

### Appointment Reminder
```
Reminder! ⏰

Hi {{1}}, your appointment is coming up:

📅 Tomorrow at {{2}}
📍 {{3}}

See you there! Reply YES to confirm.
```

---

### Appointment Rescheduled
```
Hi {{1}},

Your appointment has been rescheduled:

Old time: {{2}}
New time: {{3}}

📍 Location: {{4}}

Reply CONFIRM or call us at {{5}}
```

---

## Customer Service Templates

### Welcome Message
```
Welcome to {{1}}! 👋

We're thrilled to have you.

{{2}}

How can we help you today?

Reply:
1 - Track order
2 - Products
3 - Support
```

---

### Support Ticket Created
```
Hi {{1}},

We've received your inquiry (Ticket #{{2}})

Subject: {{3}}

Our team will respond within {{4}}.

Need urgent help? Call {{5}}
```

---

### Issue Resolved
```
Hi {{1}},

Great news! Your issue (Ticket #{{2}}) has been resolved.

Solution: {{3}}

Still having trouble? Reply to reopen this ticket.

Thanks for your patience!
```

---

## Payment & Billing Templates

### Payment Received
```
Payment confirmed! ✅

Hi {{1}},

We've received your payment of ${{2}}

Transaction ID: {{3}}
Date: {{4}}

Receipt: {{5}}

Thank you!
```

---

### Payment Failed
```
Hi {{1}},

Your payment of ${{2}} could not be processed.

Reason: {{3}}

Please update your payment method at {{4}}

Questions? Reply to this message.
```

---

### Invoice Reminder
```
Payment reminder 📋

Hi {{1}},

Invoice #{{2}} for ${{3}} is due on {{4}}.

Pay now: {{5}}

Questions? Contact {{6}}
```

---

## Promotional Templates (Use Sparingly)

### New Product Launch
```
Introducing {{1}}! 🎉

{{2}}

Features:
{{3}}

Pre-order now: {{4}}

Limited time offer!
```

---

### Sale Announcement
```
SALE ALERT! 🔥

{{1}}

{{2}}% OFF on {{3}}

Valid until: {{4}}

Shop now: {{5}}
```

---

## Feedback & Review Templates

### Review Request
```
Hi {{1}}!

How was your experience with {{2}}?

We'd love your feedback!

Rate us: {{3}}

Your opinion helps us improve! ⭐
```

---

### Thank You for Review
```
Thank you, {{1}}! 🙏

We appreciate your {{2}}-star review!

{{3}}

We're glad you had a great experience!
```

---

## Template Guidelines

### DO's ✅

- Keep messages clear and concise
- Use proper grammar and punctuation
- Personalize with variables
- Include clear call-to-action
- Provide value to customer
- Test before submitting
- Use emojis sparingly

### DON'Ts ❌

- Use ALL CAPS excessively
- Include spam or promotional language
- Make false claims
- Use threatening language
- Include too many emojis
- Send without customer consent
- Violate WhatsApp policies

## Variable Best Practices

1. **Name variables clearly:** {{customer_name}}, not {{1}}
2. **Validate data:** Ensure variables won't be empty
3. **Format properly:** Dates, currency, phone numbers
4. **Fallback values:** Have defaults for missing data
5. **Test thoroughly:** Send test messages first

## Template Approval Tips

**High Approval Rate:**
- Transactional messages (orders, appointments)
- Customer service responses
- Account notifications
- Delivery updates

**Low Approval Rate:**
- Pure promotional content
- Unsolicited marketing
- Misleading offers
- Non-business communication

## Submission Process

1. **Create template** in BSP dashboard
2. **Choose category:** Utility, Marketing, or Authentication
3. **Write clear content** following guidelines
4. **Add variables** where needed
5. **Submit for review**
6. **Wait 1-3 days** for approval
7. **Fix and resubmit** if rejected

## Testing Templates

Before using in production:

1. Send to your own number
2. Check all variables display correctly
3. Verify links work
4. Test on different devices
5. Confirm formatting is preserved
6. Check character limits

## Character Limits

- **Header:** 60 characters
- **Body:** 1,024 characters
- **Footer:** 60 characters
- **Button text:** 20 characters

## Need More Templates?

- Check `/examples/` for code implementations
- See `/docs/template-best-practices.md`
- Visit BSP dashboard for examples
- Join discussions for community templates

---

**Remember:** Always get customer opt-in before sending messages!
