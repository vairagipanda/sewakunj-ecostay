# 🔐 Admin Panel Access Guide

## 🚀 How to Access Admin Panel

### URL
After deploying your site, go to:
```
https://your-site-name.netlify.app/admin
```

Or locally:
```
http://localhost:3000/admin
```

### Login Credentials
- **Password:** `sewakunj2024@secure`

**⚠️ IMPORTANT:** Change this password in your Google Apps Script!

## 🔧 If Admin Panel Not Opening

### Quick Fixes:

1. **Clear Browser Cache**
   - Press `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - Or clear browser cache manually

2. **Check URL**
   - Make sure you're going to `/admin` (with the slash)
   - Example: `https://yoursite.netlify.app/admin`

3. **Build & Redeploy**
   ```bash
   npm run build
   ```
   Then upload the new `dist` folder to Netlify

4. **Check Browser Console**
   - Press F12
   - Go to Console tab
   - Look for any error messages

## ✅ What You Should See

When you go to `/admin`:
- **Before Login:** Login form with password field
- **After Login:** Dashboard with statistics and quick links

## 🎯 Admin Panel Features

### Dashboard Shows:
- ✅ Total Rooms count
- ✅ Gallery Images count
- ✅ Testimonials count
- ✅ Quick action cards

### Quick Links:
- 📝 Manage content in Google Sheets
- 📊 View statistics
- 🖼️ Upload images to imgbb
- 📧 View contact submissions

## 📊 Managing Content

### From Admin Dashboard:
1. Click on any "Quick Action" card
2. You'll be directed to your Google Sheet
3. Edit directly in the sheet
4. Changes appear on website instantly!

### Google Sheet Tabs:
- **Rooms** - Add/edit room listings
- **Gallery** - Manage photos
- **Testimonials** - Add reviews
- **Settings** - Update site info
- **Contacts** - View form submissions

## 🔑 Changing Admin Password

1. Open your Google Apps Script
2. Find this line near the top:
   ```javascript
   const CONFIG = {
     ADMIN_PASSWORD: 'sewakunj2024@secure',
   ```
3. Change the password
4. Save and redeploy the script

## 💡 Pro Tips

- **Stay Logged In:** Your login session persists in browser
- **Logout:** Click the "Logout" button in dashboard
- **Multiple Devices:** Login works on all devices
- **Security:** Keep your password private!

## 🐛 Troubleshooting

### Admin Panel Shows Blank Page
- Check browser console for errors
- Clear cache and refresh
- Rebuild and redeploy

### Can't Login
- Check password (case-sensitive)
- Verify Google Script is deployed
- Check browser console

### Redirects to Home
- Make sure `/admin` route is working
- Check netlify.toml has redirects configured

### Data Not Loading
- Verify Google Script URL in `src/config/index.ts`
- Check Google Script deployment is active
- Check browser network tab for API calls

## 📞 Need Help?

- Email: himadridaskol@gmail.com
- Phone: 9874178324

---

**Your admin panel is ready!** Just go to `/admin` and login! 🎉
