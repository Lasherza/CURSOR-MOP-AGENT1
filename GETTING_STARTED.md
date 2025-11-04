# 🚀 Getting Started with Telco MOP Analysis Agent

This guide will help you get the MOP Analysis Agent running in 5 minutes.

## Prerequisites

- Node.js 14+ (for server mode) or any modern web browser (for frontend-only)
- A Tavily API key (optional for testing - will use mock data without it)
- Word document (.docx) with your MOP

## Quick Start Options

### Option A: Browser-Only Mode (Fastest)

1. **Open the frontend**
   ```bash
   # Start a simple HTTP server
   python3 -m http.server 8000
   ```

2. **Navigate to** `http://localhost:8000`

3. **Use the tool**
   - Upload your .docx MOP file
   - Select domain (e.g., "IPCORE")
   - Leave API key blank (uses fallback scoring)
   - Click "Analyze MOP"

**Result**: Get basic heuristic scoring without AI analysis

---

### Option B: Full Stack Mode (Recommended)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment** (optional for mock mode)
   ```bash
   cp .env.example .env
   # Edit .env if you have a Tavily API key
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open browser**
   Navigate to `http://localhost:3000`

5. **Test with example**
   - Convert `example-mop.txt` to .docx (see below)
   - Upload the document
   - Select "IPCORE" domain
   - Click "Analyze MOP"

**Result**: Get AI-powered analysis (or mock data if no API key)

---

## Creating Test Document

Convert the example MOP to Word format:

### Method 1: Manual (Word/LibreOffice)
1. Open `example-mop.txt`
2. Copy all text
3. Paste into Microsoft Word or LibreOffice Writer
4. Save as `example-mop.docx`

### Method 2: Command Line (macOS/Linux with LibreOffice)
```bash
libreoffice --headless --convert-to docx example-mop.txt
```

### Method 3: Online Converter
1. Go to https://convertio.co/txt-docx/
2. Upload `example-mop.txt`
3. Download as `example-mop.docx`

---

## Understanding the Results

### Score Interpretation

| Score | Rating | Meaning |
|-------|--------|---------|
| 8-10  | 🟢 Excellent | MOP meets or exceeds best practices |
| 6-7   | 🔵 Good | Minor improvements needed |
| 4-5   | 🟡 Fair | Significant gaps to address |
| 0-3   | 🔴 Poor | Critical issues requiring immediate attention |

### What to Look For

**Pre-Checks Section** should include:
- Prerequisites and validations
- Risk assessment
- Contact/escalation lists
- Approval chain
- Backout trigger conditions

**Operation Steps** should have:
- Clear sequential steps
- Verification after each critical action
- Timing windows
- Safety checks
- Rollback decision points

**Rollback Steps** must contain:
- Clear trigger conditions
- Detailed recovery procedure
- RTO (Recovery Time Objective)
- Post-rollback verification
- Communication plan

---

## Testing the Server

Run the endpoint tests:

```bash
# Terminal 1: Start server
npm start

# Terminal 2: Run tests
npm run test:endpoints
```

Expected output:
```
✅ Health Check: OK
✅ Browse Endpoint: Results found
✅ Evaluate Endpoint: Scores received
```

---

## With Tavily API Key

### Get API Key
1. Visit https://tavily.com
2. Sign up for free tier
3. Copy API key (starts with `tvly-`)

### Configure
Add to `.env`:
```env
TAVILY_API_KEY=tvly-your-actual-key-here
```

### Restart Server
```bash
npm start
```

### Verify
Check server output:
```
🔑 API Key configured: YES
```

---

## Troubleshooting

### "Cannot upload document"
- Ensure file is `.docx` (not `.doc`)
- Check file size (<10MB)
- Try re-saving in Word

### "Mock data" always showing
- Verify `.env` file exists
- Check API key format (starts with `tvly-`)
- Restart server after adding key

### Port 3000 in use
Change port in `.env`:
```env
PORT=3001
```

### Dependencies won't install
```bash
rm -rf node_modules package-lock.json
npm install
```

---

## Next Steps

1. **Test with your own MOPs**: Upload real procedures to identify gaps
2. **Customize domains**: Add your specific network domains
3. **Tune scoring**: Adjust the rubric for your organization's standards
4. **Integrate**: Connect to your ITSM tools (ServiceNow, Jira)

---

## Common Workflows

### Workflow 1: Quick MOP Check
```
Upload .docx → Select domain → Analyze → Review scores
```
⏱️ Takes ~2 minutes

### Workflow 2: Detailed Analysis
```
Upload .docx → Review parsed sections → Edit if needed → 
Add API key → Analyze → Review recommendations → Export results
```
⏱️ Takes ~5-10 minutes

### Workflow 3: Batch Analysis
```
For each MOP:
  Upload → Analyze → Save scores to spreadsheet
Compare scores across MOPs
```
⏱️ Depends on MOP count

---

## Production Deployment

Before deploying to production:

1. ✅ Set up HTTPS/TLS
2. ✅ Configure CORS for your domain
3. ✅ Add authentication
4. ✅ Implement rate limiting
5. ✅ Set up monitoring/logging
6. ✅ Review security checklist in README.md

See `README.md` for detailed production guidance.

---

## Support

- 📖 Full documentation: `README.md`
- 🐛 Issues: Create an issue on the repository
- 💡 Feature requests: Open a discussion

---

**You're all set!** Start analyzing your MOPs for ITIL 4 compliance. 🎉
