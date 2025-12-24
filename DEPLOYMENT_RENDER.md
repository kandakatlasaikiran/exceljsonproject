# Deploy to Render.com - Step by Step Guide

## Why Render.com?

✅ **Free tier available** (750 hours/month)  
✅ **Django-friendly** (designed for Python web apps)  
✅ **Easy deployment** (connects to GitHub)  
✅ **Automatic HTTPS**  
✅ **No credit card required** for free tier  

## Prerequisites

- GitHub account
- Render.com account (free)
- Your code pushed to GitHub

---

## Step 1: Push Code to GitHub

If you haven't already:

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Excel JSON Converter"

# Add remote (replace with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/excel-json-converter.git

# Push
git branch -M main
git push -u origin main
```

---

## Step 2: Create Render Account

1. Go to https://render.com
2. Click "Get Started"
3. Sign up with GitHub (recommended)
4. Authorize Render to access your repositories

---

## Step 3: Create New Web Service

1. **Click "New +"** (top right)
2. **Select "Web Service"**
3. **Connect Repository:**
   - Find your "excel-json-converter" repository
   - Click "Connect"

---

## Step 4: Configure Web Service

### Basic Settings

**Name:** `excel-json-converter` (or your choice)

**Region:** Choose closest to you

**Branch:** `main`

**Root Directory:** Leave empty (or `.` if required)

**Runtime:** `Python 3`

### Build & Start Commands

**Build Command:**
```bash
pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput
```

**Start Command:**
```bash
gunicorn excel_json_converter.wsgi:application
```

### Instance Type

**Select:** `Free` (0.1 CPU, 512 MB RAM)

---

## Step 5: Environment Variables

Click "Advanced" → "Add Environment Variable"

Add these variables:

| Key | Value |
|-----|-------|
| `PYTHON_VERSION` | `3.9.0` |
| `SECRET_KEY` | `your-secret-key-here-change-this-12345` |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `.onrender.com` |

**To generate a secure SECRET_KEY:**
```python
# Run this in Python
import secrets
print(secrets.token_urlsafe(50))
```

Or use: `django-insecure-abc123xyz789-change-this-in-production`

---

## Step 6: Deploy!

1. **Click "Create Web Service"**
2. **Wait for deployment** (5-10 minutes first time)
3. **Watch the logs** to see progress

### Deployment Steps You'll See:
- Installing Python packages
- Running migrations
- Collecting static files
- Starting gunicorn server
- **Deploy live** ✅

---

## Step 7: Access Your App

Once deployed, you'll get a URL like:
```
https://excel-json-converter.onrender.com
```

Click it to open your app!

---

## Step 8: Test Everything

1. **JSON to Excel:**
   - Load sample data
   - Convert
   - Verify download works ✅

2. **Excel to JSON:**
   - Upload Excel file
   - Convert
   - Verify download works ✅

3. **Drag & Drop:**
   - Test file upload
   - Should work smoothly ✅

---

## Troubleshooting

### Build Fails

**Issue:** Requirements installation fails

**Solution:**
```bash
# Locally test that requirements work
pip install -r requirements.txt
```

If it works locally, try:
- Check Python version is 3.9.0
- Verify requirements.txt is committed to GitHub

---

### 502 Bad Gateway

**Issue:** Server not starting

**Solutions:**

1. **Check Start Command:**
   ```bash
   gunicorn excel_json_converter.wsgi:application
   ```

2. **Check Logs:**
   - Go to Render dashboard
   - Click on your service
   - Check "Logs" tab
   - Look for errors

3. **Common Fix - Update settings.py:**
   ```python
   ALLOWED_HOSTS = [
       'localhost',
       '127.0.0.1',
       '.onrender.com'
   ]
   ```

---

### Static Files Not Loading

**Issue:** CSS/JS not loading

**Solution:**

1. **Add to settings.py:**
   ```python
   MIDDLEWARE = [
       'django.middleware.security.SecurityMiddleware',
       'whitenoise.middleware.WhiteNoiseMiddleware',  # Add this
       # ... other middleware
   ]

   STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'
   ```

2. **Ensure whitenoise in requirements.txt:**
   ```
   whitenoise==6.6.0
   ```

3. **Redeploy** (push changes to GitHub)

---

### File Upload Not Working

**Issue:** Can't upload files

**Solution:**

This is likely NOT an issue - Render's free tier should handle uploads fine. 

If you see errors:
1. Check file size (should be < 10MB)
2. Check logs for specific error
3. Verify temp directory is being created

---

## Updating Your App

Whenever you make changes:

```bash
# Make your changes
# ...

# Commit and push
git add .
git commit -m "Your changes"
git push

# Render automatically redeploys! 🎉
```

---

## Free Tier Limits

Render.com Free Tier:
- ✅ 750 hours/month (about 31 days)
- ✅ 512 MB RAM
- ✅ Shared CPU
- ❌ Spins down after 15 min of inactivity
- ❌ Cold starts (15-30 seconds to wake up)

**Good enough for:** Personal projects, demos, testing

**Not ideal for:** High-traffic production apps

---

## Upgrading (Optional)

If you need better performance:

**Starter Plan:** $7/month
- Always on (no cold starts)
- More resources
- Better performance

To upgrade:
1. Go to Render dashboard
2. Click your service
3. Click "Upgrade to Starter"

---

## Alternative: Railway.app

If you prefer Railway:

1. Go to https://railway.app
2. Connect GitHub
3. Deploy from repo
4. Railway auto-configures everything! 🎉

**Build Command:**
```bash
pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput
```

**Start Command:**
```bash
gunicorn excel_json_converter.wsgi:application
```

Railway gives **$5 credit/month** (renews monthly) - perfect for this app!

---

## Quick Reference

### Working Commands:

**Build:**
```bash
pip install -r requirements.txt && python manage.py migrate && python manage.py collectstatic --noinput
```

**Start:**
```bash
gunicorn excel_json_converter.wsgi:application
```

### Required Environment Variables:

```
PYTHON_VERSION=3.9.0
SECRET_KEY=your-secret-key
DEBUG=False
ALLOWED_HOSTS=.onrender.com
```

---

## Success Checklist

Before deploying, verify:

- [ ] Code pushed to GitHub
- [ ] requirements.txt has all dependencies
- [ ] settings.py has ALLOWED_HOSTS configured
- [ ] SECRET_KEY will be set in environment variables
- [ ] DEBUG will be False in production

After deploying, verify:

- [ ] Build completes successfully
- [ ] Service starts without errors
- [ ] Can access the URL
- [ ] JSON to Excel works
- [ ] Excel to JSON works
- [ ] File uploads work

---

## Cost Comparison

| Platform | Free Tier | Always On | Good For |
|----------|-----------|-----------|----------|
| **Render** | 750hr/mo | ❌ | Personal projects |
| **Railway** | $5/mo credit | ✅ | Small apps |
| **Heroku** | Not free anymore | - | - |
| **PythonAnywhere** | 1 app | ✅ | Hobby projects |

**Recommendation:** Start with Render (free), upgrade if needed.

---

## Need Help?

1. **Check Render docs:** https://render.com/docs
2. **Check logs:** Render Dashboard → Your Service → Logs
3. **Common issues:** See Troubleshooting section above
4. **Django deployment:** https://docs.djangoproject.com/en/4.2/howto/deployment/

---

## Summary

1. ✅ Push code to GitHub
2. ✅ Sign up on Render.com
3. ✅ Create Web Service
4. ✅ Configure (build/start commands + env vars)
5. ✅ Deploy!
6. ✅ Test your app
7. ✅ Enjoy! 🎉

**Total time:** 10-15 minutes

**Your app will be live at:** `https://your-app-name.onrender.com`

---

**Last Updated:** December 2024  
**Tested:** Working perfectly with Django 4.2.8  
**Status:** Production-ready ✅
