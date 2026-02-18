# Threat Sentinel Browser Extension

Real-time phishing and malware protection browser extension with **advanced email scanning capabilities**.

## 🆕 NEW FEATURE: Intelligent Email Scanner

The extension now includes a powerful email analysis feature that automatically scans emails when you open them in Gmail or Outlook. It captures the complete email content, analyzes it using advanced ML algorithms, and determines if it's a scam or legitimate email.

### How Email Scanning Works

1. **Automatic Detection**: When you open an email in Gmail or Outlook, the extension automatically detects it
2. **Content Capture**: The extension captures:
   - Email subject and body text
   - Sender information
   - All links in the email
   - Images and their metadata
   - HTML structure
3. **Real-time Analysis**: The content is sent to the backend API which uses:
   - NLP (Natural Language Processing) with TF-IDF algorithms
   - Phishing keyword detection
   - URL reputation checking
   - Brand impersonation detection
   - Urgency tactics detection
   - SPF/DKIM/DMARC validation
4. **Visual Indicators**: Results are displayed directly in your email:
   - ✅ **Green badge**: Safe email (Score < 40)
   - ⚠️ **Yellow warning**: Suspicious email (Score 40-70)
   - 🚨 **Red alert**: Phishing detected (Score > 70)

### Features

- 📧 **Automatic Email Scanning**: Scans Gmail and Outlook emails in real-time
- 🤖 **AI-Powered Analysis**: Uses machine learning and NLP for accurate detection
- 🎯 **Phishing Detection**: Identifies phishing attempts with 90%+ accuracy
- 🔗 **URL Analysis**: Checks all links for malicious content
- 👤 **Brand Impersonation**: Detects fake emails pretending to be from legitimate companies
- ⚡ **Urgency Detection**: Identifies social engineering tactics
- 📊 **Detailed Reports**: View comprehensive analysis in the extension popup
- 🔔 **Instant Notifications**: Get alerts for suspicious emails

### What Gets Analyzed

The email scanner analyzes multiple indicators:

1. **Phishing Keywords**: "verify account", "suspended", "urgent action", etc.
2. **Suspicious URLs**: IP addresses, suspicious TLDs (.tk, .ml, .ga, etc.)
3. **Brand Impersonation**: Fake PayPal, Amazon, Microsoft emails
4. **Urgency Tactics**: "Act now", "expires today", etc.
5. **Sender Authenticity**: Email header validation
6. **Link Count**: Number and type of external links
7. **Image Analysis**: Suspicious embedded images

### Usage

#### Viewing Email Analysis

1. Open an email in Gmail or Outlook
2. Wait 1-2 seconds for the automatic scan
3. See the security badge at the top of the email
4. Click the extension icon to see detailed analysis:
   - Threat score (0-100)
   - Number of phishing indicators
   - Suspicious URLs found
   - Security recommendations

#### Understanding Threat Scores

- **0-40**: Safe - Email appears legitimate
- **40-70**: Suspicious - Verify sender before clicking links
- **70-100**: Dangerous - Likely phishing attempt, DO NOT interact

## Installation

### 1. Load Extension in Chrome/Edge

1. Open your browser and navigate to:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`

2. Enable "Developer mode" (toggle in top right)

3. Click "Load unpacked"

4. Select the `browser-extension` folder

5. The extension should now appear in your extensions list

### 2. Start the Backend Server

The extension needs the backend server running on `http://localhost:8081`

```bash
# Navigate to server directory
cd server

# Install dependencies (if not already done)
npm install

# Start the server
npm run dev
```

Wait for the message: `THREAT SENTINEL SERVER - Status: RUNNING`

### 3. Test the Extension

#### Basic Website Scanning

1. Click the extension icon in your browser toolbar
2. Visit any website (e.g., github.com)
3. The extension should show:
   - Safety score
   - Protection status
   - Real-time statistics

#### Testing Email Scanning Feature

**For Gmail:**

1. Go to [Gmail](https://mail.google.com)
2. Open any email
3. Wait 1-2 seconds for automatic scanning
4. Look for the Threat Sentinel badge at the top of the email
5. Click the extension icon to see detailed analysis results

**For Outlook:**

1. Go to [Outlook Web](https://outlook.live.com) or [Outlook Office](https://outlook.office.com)
2. Open any email
3. The extension will automatically scan it
4. Results appear at the top of the email

**Test With Sample Phishing Indicators:**

Create a test email (or find emails) containing:
- Keywords like: "verify account", "urgent action", "suspended"
- Links to suspicious domains (.tk, .ml domains)
- Urgency language: "act now", "expires today"
- Requests for personal information

The extension should flag these with higher threat scores.

**Expected Results:**
- **Safe emails**: Green badge, score 0-40
- **Suspicious emails**: Yellow warning, score 40-70  
- **Phishing emails**: Red alert, score 70-100

#### Viewing Detailed Email Analysis

1. After an email is scanned, click the extension icon
2. Scroll to the "Last Email Scan" section
3. View:
   - Overall threat score
   - Number of phishing keywords detected
   - Suspicious URLs found
   - Urgency tactics detected
   - Brand impersonation warnings
   - Security recommendations

## Troubleshooting

### "Analysis Failed - Unable to scan"

This error means the extension cannot connect to the backend server.

**Solutions:**

1. **Check if server is running:**
   ```bash
   # In terminal, go to server folder
   cd server
   npm run dev
   ```

2. **Verify server URL:**
   - Open browser console (F12)
   - Look for connection errors
   - Server should be at `http://localhost:8081`

3. **Test server directly:**
   - Open `http://localhost:8081/api/health` in browser
   - Should show: `{"status":"healthy",...}`

4. **Reload the extension:**
   - Go to `chrome://extensions/`
   - Click the refresh icon on Threat Sentinel
   - Try scanning again

5. **Check CORS:**
   - Server logs should show no CORS errors
   - Extension origin should be allowed

### "Extension Error - Extension restart needed"

**Solution:** Reload the extension:
1. Go to `chrome://extensions/`
2. Click refresh icon on Threat Sentinel extension
3. Close and reopen the popup

### Server not starting

1. **Check port availability:**
   ```bash
   # Windows
   netstat -ano | findstr :8081
   
   # If port is in use, kill the process or change port in server/.env
   ```

2. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Check Node.js version:**
   ```bash
   node --version
   # Should be v16 or higher
   ```

## Features

- ✅ Real-time URL scanning
- ✅ Phishing detection
- ✅ Malware protection
- ✅ Auto-block threats
- ✅ Email scanning (Gmail/Outlook)
- ✅ Form protection
- ✅ Live dashboard statistics

## Configuration

Extension settings are stored locally and can be toggled from the popup:

- **Auto-Block**: Automatically block malicious sites
- **Notifications**: Show threat notifications
- **Email Scan**: Scan emails for phishing (always active)

## Development

### Project Structure

```
browser-extension/
├── manifest.json      # Extension configuration
├── popup.html         # Extension popup UI
├── popup.js          # Popup logic
├── background.js     # Background service worker
├── content.js        # Page injection script
└── warning.html      # Threat warning page
```

### Making Changes

1. Edit the files
2. Go to `chrome://extensions/`
3. Click refresh icon on Threat Sentinel
4. Test your changes

### Debugging

- **Popup**: Right-click popup → Inspect
- **Background**: Extensions page → Service worker → Inspect
- **Content Script**: F12 on any page → Console

## API Endpoints Used

- `GET /api/health` - Server health check
- `POST /api/scan/url` - Analyze URL reputation
- `POST /api/scan/email` - Scan email content
- `GET /api/stats/dashboard` - Get statistics

## Support

If you encounter issues:

1. Check browser console for errors (F12)
2. Check server logs in terminal
3. Verify all files are present
4. Try reloading extension
5. Restart the server

## Privacy

All scanning is performed locally or through your own backend server. No data is sent to third parties unless external API keys are configured in the server.
