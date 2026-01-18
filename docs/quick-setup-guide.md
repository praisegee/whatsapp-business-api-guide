# Quick Setup Guide

Get your WhatsApp bot running in 15 minutes!

## 🎯 Choose Your Path

### Path 1: No-Code (Non-Technical Users)
**Time: 10 minutes**

1. **Get WhatsApp API Access**
   - Sign up with a BSP (360dialog, WATI, or Respond.io)
   - Verify your business with Facebook
   - Register your phone number

2. **Use Built-In Bot Builder**
   - Most BSPs have visual bot builders
   - Drag and drop conversation flows
   - No coding required

3. **See Examples**
   - Check `/examples/no-code/` for templates
   - Follow `/docs/no-code-setup-guide.md`

---

### Path 2: Code-Based (Developers)
**Time: 15 minutes**

1. **Clone Repository**
   ```bash
   git clone https://github.com/yourusername/whatsapp-api-guide.git
   cd whatsapp-api-guide
   ```

2. **Choose Language**
   ```bash
   # Node.js
   cd examples/nodejs/basic-bot
   
   # Python
   cd examples/python/basic-bot
   ```

3. **Install & Configure**
   ```bash
   # Node.js
   npm install
   cp .env.example .env
   # Edit .env with your API key
   
   # Python
   pip install -r requirements.txt
   cp .env.example .env
   # Edit .env with your API key
   ```

4. **Run Locally**
   ```bash
   # Node.js
   npm start
   
   # Python
   python app.py
   ```

5. **Expose Webhook**
   ```bash
   ngrok http 3000    # For Node.js
   ngrok http 5000    # For Python
   ```

6. **Configure in BSP**
   - Copy ngrok URL
   - Add `/webhook` to end
   - Paste in BSP dashboard

---

## ✅ Pre-Setup Checklist

Before starting, make sure you have:

- [ ] Business registered legally
- [ ] Facebook Business Manager account
- [ ] BSP account (360dialog, Twilio, etc.)
- [ ] Phone number not on WhatsApp
- [ ] Credit card for BSP (if required)
- [ ] Business verification documents ready

---

## 📋 What You Need

### Business Documents
- Business registration certificate
- Tax ID or business license
- Proof of address (utility bill)
- Business bank statement
- Business website (recommended)

### Technical Requirements

**For No-Code:**
- Just a computer and internet
- No programming knowledge needed

**For Code-Based:**
- Code editor (VS Code recommended)
- Git installed
- Node.js 14+ OR Python 3.8+
- Terminal/command line basics

---

## 🚀 Step-by-Step Setup

### Step 1: Get API Access (30 minutes)

1. **Sign up with BSP**
   - Recommended for beginners: 360dialog or WATI
   - Create account at their website
   - Complete business verification

2. **Facebook Business Manager**
   - Go to business.facebook.com
   - Create Business Manager account
   - Add business details
   - Create/link Facebook Business Page

3. **Verify Business**
   - Upload required documents
   - Wait 1-3 business days for approval

4. **Get API Credentials**
   - Once approved, get your API key from BSP
   - Save it securely

### Step 2: Register Phone Number (10 minutes)

1. **Prepare Phone Number**
   - Get new number (recommended)
   - OR use existing business landline
   - Make sure it's NOT on WhatsApp currently

2. **Register in BSP Dashboard**
   - Enter phone number
   - Verify via SMS or voice call
   - Set display name
   - Add business profile

### Step 3: Choose Implementation (5 minutes)

**Option A: No-Code**
- Use BSP's built-in bot builder
- Visual interface
- Drag-and-drop flows
- See `/docs/no-code-setup-guide.md`

**Option B: Basic Code**
- Clone this repository
- Use ready-made examples
- Minimal customization
- See example READMEs

**Option C: Custom Development**
- Build from scratch
- Full control
- Advanced features
- See `/docs/` for guides

### Step 4: Create Bot (20 minutes - 2 hours)

**No-Code:**
1. Open BSP bot builder
2. Create welcome message
3. Add menu options
4. Set up responses
5. Test with your number
6. Deploy

**Code-Based:**
1. Choose example (Node.js/Python)
2. Install dependencies
3. Configure .env file
4. Customize messages
5. Run locally
6. Test thoroughly
7. Deploy to production

### Step 5: Test Thoroughly (15 minutes)

**Test Checklist:**
- [ ] Send "hi" - get welcome message
- [ ] Try menu option 1
- [ ] Try menu option 2
- [ ] Send invalid input
- [ ] Test buttons (if using)
- [ ] Test agent transfer
- [ ] Check response time
- [ ] Verify state management

### Step 6: Deploy (30 minutes - 2 hours)

**No-Code:**
- Already deployed via BSP
- Just activate in dashboard

**Code-Based:**
- Choose platform (Heroku, DigitalOcean, etc.)
- Follow `/docs/deployment-guide.md`
- Configure environment variables
- Set up monitoring
- Configure webhook URL

### Step 7: Go Live! (5 minutes)

1. **Final Checks**
   - Webhook configured correctly
   - Environment variables set
   - Monitoring active
   - Team trained

2. **Soft Launch**
   - Test with small group
   - Monitor closely
   - Fix any issues

3. **Full Launch**
   - Announce to customers
   - Monitor performance
   - Gather feedback
   - Iterate and improve

---

## 💡 Quick Tips

### For Success

✅ Start simple - add features gradually  
✅ Test everything thoroughly  
✅ Monitor closely after launch  
✅ Respond to issues quickly  
✅ Gather user feedback  
✅ Document everything  
✅ Have backup plan for outages  

### Common Mistakes to Avoid

❌ Not testing thoroughly  
❌ Complicated initial bot  
❌ Missing error handling  
❌ Not monitoring logs  
❌ Unclear bot responses  
❌ No human fallback option  
❌ Forgetting to scale  

---

## 📚 Next Steps After Setup

1. **Monitor Performance**
   - Track message volume
   - Response times
   - Error rates
   - User satisfaction

2. **Optimize Bot**
   - Add new responses based on common questions
   - Improve unclear messages
   - Simplify complex flows
   - Add shortcuts

3. **Add Integrations**
   - Connect to CRM
   - Link to e-commerce platform
   - Add payment processing
   - Integrate calendar

4. **Scale Up**
   - Increase server capacity
   - Add more features
   - Expand to more languages
   - Train more agents

---

## 🆘 Getting Help

### Documentation
- `/docs/` - Complete guides
- Example READMEs - Step-by-step for each example
- `/templates/` - Message templates

### Community
- GitHub Issues - Report bugs
- GitHub Discussions - Ask questions
- Discord/Slack - Real-time chat (if available)

### Support
- Email: support@yourdomain.com
- BSP Support - For API issues
- Facebook - For verification issues

---

## ⏱️ Time Estimates

**Total Time to Launch:**

| Path | Setup | Development | Testing | Deployment | Total |
|------|-------|-------------|---------|------------|-------|
| **No-Code** | 45min | 30min | 15min | 5min | ~2 hours |
| **Basic Code** | 45min | 1hour | 20min | 30min | ~3 hours |
| **Custom** | 45min | 4-8hours | 1hour | 1hour | ~1-2 days |

**Note:** Times exclude business verification wait (1-3 days)

---

## ✅ Success Checklist

Before considering setup complete:

- [ ] Bot responds to greetings
- [ ] All menu options work
- [ ] Invalid inputs handled gracefully
- [ ] Agent transfer works
- [ ] Webhook configured in production
- [ ] HTTPS/SSL enabled
- [ ] Environment variables secured
- [ ] Monitoring/logging active
- [ ] Team trained
- [ ] Documentation updated
- [ ] Backup plan in place
- [ ] Customer announcement ready

---

**Congratulations! You're ready to launch your WhatsApp bot! 🚀**

Need help? Check the documentation or open an issue on GitHub.
