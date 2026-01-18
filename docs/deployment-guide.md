# Deployment Guide

Complete guide to deploying your WhatsApp bot to production.

## Table of Contents

1. [Heroku Deployment](#heroku-deployment)
2. [DigitalOcean Deployment](#digitalocean-deployment)
3. [AWS Lambda Deployment](#aws-lambda-deployment)
4. [Railway Deployment](#railway-deployment)
5. [Environment Variables](#environment-variables)
6. [SSL/HTTPS Setup](#ssl-https-setup)
7. [Monitoring](#monitoring)

---

## Heroku Deployment

### Prerequisites
- Heroku account (free tier available)
- Heroku CLI installed
- Git initialized in your project

### Step-by-Step

**1. Install Heroku CLI**
```bash
# macOS
brew install heroku/brew/heroku

# Windows
# Download from https://devcenter.heroku.com/articles/heroku-cli

# Linux
curl https://cli-assets.heroku.com/install.sh | sh
```

**2. Login to Heroku**
```bash
heroku login
```

**3. Create Heroku App**
```bash
cd your-bot-directory
heroku create your-bot-name
```

**4. Add Buildpack (for Node.js)**
```bash
heroku buildpacks:set heroku/nodejs
```

**5. Set Environment Variables**
```bash
heroku config:set BSP_API_KEY=your_api_key
heroku config:set BSP_API_URL=https://api.360dialog.com/v1/messages
heroku config:set WEBHOOK_VERIFY_TOKEN=your_token
heroku config:set NODE_ENV=production
```

**6. Deploy**
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

**7. Scale Dynos**
```bash
heroku ps:scale web=1
```

**8. View Logs**
```bash
heroku logs --tail
```

**9. Configure Webhook**
Your webhook URL: `https://your-bot-name.herokuapp.com/webhook`

Add this URL in your BSP dashboard.

### Heroku Pricing
- **Free Tier:** Good for testing (sleeps after 30 min inactivity)
- **Hobby:** $7/month (no sleep, basic)
- **Standard:** $25-50/month (production-ready)

---

## DigitalOcean Deployment

### Prerequisites
- DigitalOcean account
- SSH key configured
- Domain name (optional but recommended)

### Step-by-Step

**1. Create Droplet**
- Login to DigitalOcean
- Create → Droplets
- Choose Ubuntu 22.04
- Select plan ($5/month minimum)
- Add SSH key
- Create droplet

**2. Connect via SSH**
```bash
ssh root@your_droplet_ip
```

**3. Update System**
```bash
apt update && apt upgrade -y
```

**4. Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs
```

**5. Install Git**
```bash
apt install -y git
```

**6. Clone Your Repository**
```bash
cd /var/www
git clone your_repository_url
cd your-repository
```

**7. Install Dependencies**
```bash
npm install --production
```

**8. Set Up Environment**
```bash
nano .env
# Add your environment variables
# Save: Ctrl+X, Y, Enter
```

**9. Install PM2 (Process Manager)**
```bash
npm install -g pm2
```

**10. Start Application**
```bash
pm2 start server.js --name whatsapp-bot
pm2 save
pm2 startup
```

**11. Install Nginx (Reverse Proxy)**
```bash
apt install -y nginx
```

**12. Configure Nginx**
```bash
nano /etc/nginx/sites-available/whatsapp-bot
```

Add:
```nginx
server {
    listen 80;
    server_name your_domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**13. Enable Site**
```bash
ln -s /etc/nginx/sites-available/whatsapp-bot /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

**14. Install SSL Certificate (Let's Encrypt)**
```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d your_domain.com
```

**15. Configure Webhook**
Your webhook URL: `https://your_domain.com/webhook`

### DigitalOcean Pricing
- **Basic Droplet:** $5/month (1GB RAM)
- **Recommended:** $10/month (2GB RAM)
- **Production:** $20/month+ (4GB RAM)

---

## AWS Lambda Deployment

### Prerequisites
- AWS account
- AWS CLI installed
- Serverless Framework (optional)

### Using Serverless Framework

**1. Install Serverless**
```bash
npm install -g serverless
```

**2. Configure AWS Credentials**
```bash
serverless config credentials --provider aws --key YOUR_KEY --secret YOUR_SECRET
```

**3. Create serverless.yml**
```yaml
service: whatsapp-bot

provider:
  name: aws
  runtime: nodejs18.x
  region: us-east-1
  environment:
    BSP_API_KEY: ${env:BSP_API_KEY}
    BSP_API_URL: ${env:BSP_API_URL}

functions:
  webhook:
    handler: handler.webhook
    events:
      - http:
          path: webhook
          method: post
          cors: true
```

**4. Deploy**
```bash
serverless deploy
```

**5. Get Endpoint URL**
Output will show: `https://xxxxx.execute-api.us-east-1.amazonaws.com/dev/webhook`

### AWS Lambda Pricing
- **Free Tier:** 1M requests/month free
- **Paid:** $0.20 per 1M requests
- Very cost-effective for low-medium traffic

---

## Railway Deployment

### Modern, Simple Alternative to Heroku

**1. Connect GitHub**
- Go to railway.app
- Sign in with GitHub
- Select repository

**2. Configure**
- Railway auto-detects Node.js/Python
- Add environment variables in dashboard
- Deploy automatically

**3. Get URL**
Railway provides: `https://your-app.railway.app/webhook`

### Railway Pricing
- **Free Trial:** $5 credit
- **Hobby:** $5/month
- **Pro:** $20/month

---

## Environment Variables

### Required Variables

```env
# BSP Configuration
BSP_API_KEY=your_api_key_here
BSP_API_URL=https://api.360dialog.com/v1/messages

# Webhook Security
WEBHOOK_VERIFY_TOKEN=random_secure_string

# Server Configuration
PORT=3000
NODE_ENV=production

# Optional: Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# Optional: Redis
REDIS_URL=redis://localhost:6379
```

### Security Best Practices

1. **Never commit .env to Git**
```bash
echo ".env" >> .gitignore
```

2. **Use strong tokens**
```bash
# Generate secure token
openssl rand -hex 32
```

3. **Rotate keys regularly**
- Change API keys every 90 days
- Update webhook tokens quarterly

4. **Use environment-specific configs**
- .env.development
- .env.production
- .env.test

---

## SSL/HTTPS Setup

### Why HTTPS is Required
- WhatsApp requires HTTPS webhooks
- Encrypts data in transit
- Required for production

### Options

**1. Let's Encrypt (Free)**
```bash
certbot --nginx -d yourdomain.com
```

**2. Cloudflare (Free)**
- Add domain to Cloudflare
- Enable "Full" SSL
- Automatic HTTPS

**3. Platform-provided (Heroku, Railway)**
- Automatic HTTPS included
- No configuration needed

---

## Monitoring

### Application Monitoring

**1. Logging**
```javascript
// Use winston for production logging
const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.File({ filename: 'error.log', level: 'error' }),
        new winston.transports.File({ filename: 'combined.log' })
    ]
});
```

**2. Error Tracking**
- Sentry (free tier available)
- Rollbar
- Bugsnag

**3. Uptime Monitoring**
- UptimeRobot (free)
- Pingdom
- StatusCake

**4. Performance Monitoring**
- New Relic
- Datadog
- PM2 Plus

### Health Checks

Add health check endpoint:
```javascript
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        uptime: process.uptime(),
        timestamp: Date.now()
    });
});
```

Monitor with:
```bash
curl https://your-domain.com/health
```

---

## Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Find process
lsof -i :3000

# Kill process
kill -9 PID
```

**2. Memory Issues**
```bash
# Increase Node.js memory
node --max-old-space-size=2048 server.js
```

**3. SSL Certificate Errors**
```bash
# Renew Let's Encrypt
certbot renew
```

**4. Webhook Not Receiving Messages**
- Check firewall rules
- Verify HTTPS is working
- Test webhook manually
- Check BSP dashboard logs

---

## Backup & Recovery

### Database Backups

**Daily Backups:**
```bash
# PostgreSQL
pg_dump dbname > backup_$(date +%Y%m%d).sql

# MongoDB
mongodump --db dbname --out /backup/
```

**Automated Backups:**
- Heroku: `heroku pg:backups:schedule`
- DigitalOcean: Enable automatic backups
- AWS: Use RDS automated backups

### Code Backups
- Use Git for version control
- Push to GitHub/GitLab
- Tag releases
- Document deployment process

---

## Scaling

### Horizontal Scaling

**Heroku:**
```bash
heroku ps:scale web=3
```

**DigitalOcean:**
- Add more droplets
- Use load balancer

**AWS:**
- Auto-scaling groups
- ELB/ALB

### Vertical Scaling

- Upgrade server RAM/CPU
- Increase dyno size
- Optimize code performance

---

## Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Webhook token verified
- [ ] Rate limiting implemented
- [ ] Input validation active
- [ ] Error messages sanitized
- [ ] Logs don't contain sensitive data
- [ ] Dependencies updated
- [ ] Security headers set
- [ ] CORS configured properly

---

## Next Steps

- Set up monitoring alerts
- Configure backup automation
- Implement CI/CD pipeline
- Load test your application
- Document runbook for incidents

---

**Need Help?**

- Check platform-specific docs
- Open issue on GitHub
- Join community discussions
