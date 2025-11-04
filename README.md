# 🔧 Telco MOP Analysis Agent (ITIL 4)

> **Production-ready web agent for analyzing telecommunications Maintenance and Operations Procedures (MOPs) for change enablement compliance**

This tool helps telecom operators evaluate their change procedures against ITIL 4 best practices and industry standards, providing automated scoring and actionable recommendations.

## 📋 Features

- **📄 Document Upload**: Extract text from Word documents (.docx) using browser-based parsing
- **🎯 Domain-Specific Analysis**: Tailored evaluation for 9 telco domains (IPCORE, Packet Core, Radio Network, etc.)
- **🤖 AI-Powered Evaluation**: Integration with Tavily API for intelligent MOP analysis
- **📊 Comprehensive Scoring**: Automated 0-10 scoring across three critical sections:
  - Pre-Checks (prerequisites, validations, risk assessment)
  - Operation Steps (execution, verification, safety)
  - Rollback Steps (recovery procedures, RTO, validation)
- **💡 Actionable Recommendations**: Specific improvement suggestions based on best practices
- **🔗 Reference Materials**: Curated industry standards and guidelines
- **🛡️ Fallback Scoring**: Local heuristic algorithm when API is unavailable
- **📱 Mobile-First UI**: Clean, accessible, responsive design

## 🚀 Quick Start

### Option 1: Frontend Only (No Server)

Open `index.html` directly in a modern browser:

```bash
# Simple HTTP server
python3 -m http.server 8000
# Then navigate to http://localhost:8000
```

**Note**: Without the server proxy, you'll need to provide your Tavily API key in the UI (development only).

### Option 2: Full Stack (Recommended)

1. **Install Dependencies**

```bash
npm install
```

2. **Configure Environment**

```bash
cp .env.example .env
# Edit .env and add your Tavily API key
```

3. **Start Server**

```bash
npm start
# Server runs on http://localhost:3000
```

4. **Access Application**

Navigate to `http://localhost:3000` in your browser.

## 📁 Project Structure

```
.
├── index.html              # Single-file frontend (standalone)
├── server.js              # Optional Express server proxy
├── package.json           # Node dependencies
├── .env.example           # Environment configuration template
├── test-endpoints.js      # Endpoint testing utility
├── example-mop.docx       # Sample MOP document
└── README.md             # This file
```

## 🔑 API Configuration

### Getting a Tavily API Key

1. Visit [https://tavily.com](https://tavily.com)
2. Sign up for an account
3. Generate an API key from your dashboard
4. Add to `.env` file:

```env
TAVILY_API_KEY=tvly-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### API Endpoints Used

The application uses two Tavily endpoints:

#### 1. Browse/Search Endpoint
**Purpose**: Find best practice references for the selected domain

**Request**:
```json
{
  "query": "Find authoritative best-practice guidelines for IPCORE change MOPs...",
  "max_results": 6
}
```

**Response**:
```json
{
  "results": [
    {
      "url": "https://example.com/guideline",
      "title": "MOP Best Practices",
      "snippet": "...",
      "source_type": "vendor"
    }
  ]
}
```

#### 2. Evaluate/Extract Endpoint
**Purpose**: LLM-powered evaluation of MOP sections

**Request**:
```json
{
  "domain": "IPCORE",
  "sections": {
    "prechecks": "...",
    "operation": "...",
    "rollback": "..."
  },
  "references": ["url1", "url2"],
  "instructions": "<scoring rubric>"
}
```

**Response**:
```json
{
  "scores": {
    "prechecks": 8,
    "operation": 6,
    "rollback": 5
  },
  "recommendations": "<HTML string with suggestions>",
  "explanation": "Detailed analysis...",
  "references": ["url1", "url2"],
  "confidence": "high"
}
```

## 🧪 Testing

### Test Server Endpoints

```bash
# Start the server in one terminal
npm start

# Run endpoint tests in another terminal
npm run test:endpoints
```

Expected output:
```
✅ Health Check: OK
✅ Browse Endpoint: 6 results found
✅ Evaluate Endpoint: Scores received
```

### Manual Testing

Use the included `example-mop.docx` document to test the complete workflow:

1. Upload the example document
2. Select "IPCORE" domain
3. Review extracted sections
4. Click "Analyze MOP"
5. Review scores and recommendations

## 🏗️ Architecture

### Frontend (`index.html`)

- **Single-file design**: All HTML, CSS, and JavaScript in one file for easy deployment
- **No build step required**: Works directly in the browser
- **Libraries**: mammoth.js (CDN) for Word document parsing
- **API Integration**: Configurable to use either direct Tavily API or server proxy

### Backend (`server.js`)

- **Framework**: Express.js
- **Purpose**: 
  - Secure API key management
  - CORS handling
  - Request validation
  - Mock data fallback for development
- **Endpoints**:
  - `GET /` - Serves frontend
  - `POST /api/browse` - Proxies to Tavily search
  - `POST /api/evaluate` - Proxies to Tavily LLM
  - `GET /health` - Health check

### Section Parsing Algorithm

The tool uses intelligent heading detection with multiple patterns:

**Pre-Checks** matches:
- "Pre-Checks", "Prerequisites", "Pre-Conditions", "Validations", "Before You Begin"

**Operation Steps** matches:
- "Operation Steps", "Procedure", "Steps", "Implementation", "Execution", "Instructions"

**Rollback Steps** matches:
- "Rollback Steps", "Backout Plan", "Recovery Steps", "Contingency Plan", "Reversion Steps"

**Fallback**: If no headings match, divides document into thirds.

### Fallback Scoring Algorithm

When Tavily API is unavailable, uses heuristic scoring based on:
- Content length (more detailed = better)
- Keyword presence (domain-specific terms)
- Structure indicators (numbered lists, bullets)
- Completeness checks

## 🔒 Security Considerations

### Development vs. Production

| Feature | Development | Production |
|---------|-------------|------------|
| API Keys | Client-side input (testing only) | Server-side environment variables |
| CORS | Open (`cors()`) | Restricted origins |
| Authentication | None | Required (OAuth, API keys) |
| Rate Limiting | None | Required (express-rate-limit) |
| Input Validation | Basic | Comprehensive (joi, express-validator) |
| Logging | Console | Structured logging (winston, pino) |

### Production Checklist

- [ ] Move all API keys to server-side environment variables
- [ ] Configure CORS for specific allowed origins
- [ ] Add authentication/authorization middleware
- [ ] Implement rate limiting (e.g., 100 requests/hour per user)
- [ ] Add input validation and sanitization
- [ ] Set up structured logging and monitoring
- [ ] Enable HTTPS/TLS
- [ ] Add request size limits
- [ ] Implement API key rotation policy
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Add audit logging for compliance
- [ ] Regular security audits and dependency updates

### CORS Configuration Example

```javascript
// In server.js - replace basic cors() with:
const corsOptions = {
  origin: ['https://yourdomain.com', 'https://app.yourdomain.com'],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
  credentials: true,
  maxAge: 86400
};
app.use(cors(corsOptions));
```

### Rate Limiting Example

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);
```

## 📊 Scoring Rubric

### Pre-Checks (0-10)
- **8-10**: Comprehensive prerequisites, risk assessment, approvals, contact lists, pre-validation
- **6-7**: Good coverage but missing some elements (e.g., no escalation list)
- **4-5**: Basic checks present but incomplete
- **0-3**: Critical gaps in pre-change validation

**Key Requirements**:
- Prerequisites and validations
- Risk assessment and impact analysis
- Contact/escalation list
- Approval chain
- Pre-change verification steps
- Backout trigger conditions

### Operation Steps (0-10)
- **8-10**: Clear, sequential, verified steps with timing, safety checks, automation hooks
- **6-7**: Good procedure but missing verification or timing details
- **4-5**: Steps present but ambiguous or poorly ordered
- **0-3**: Unclear or incomplete procedure

**Key Requirements**:
- Clear sequential ordering
- Verification after critical actions
- Idempotency considerations
- Safety checks and validations
- Timing windows
- Automation hooks
- Impact mitigation

### Rollback Steps (0-10)
- **8-10**: Detailed, tested rollback with triggers, RTO, validation, communication plan
- **6-7**: Rollback procedure exists but missing some details
- **4-5**: Basic rollback but unclear or incomplete
- **0-3**: No clear rollback procedure

**Key Requirements**:
- Trigger conditions
- Clear rollback steps
- Automation/runbook availability
- Post-rollback verification
- Estimated RTO
- Dependency considerations
- Communication plan

## 🌐 Domain Coverage

The tool supports analysis for these telco domains:

1. **IPCORE** - IP/MPLS core network infrastructure
2. **Packet Core** - EPC, 5GC packet core elements
3. **Billing and Revenue → Charging/Revenue Management** - Charging systems, revenue assurance
4. **Radio Network** - RAN, base stations, radio controllers
5. **Transmission Network** - Microwave, fiber transport
6. **DevOps and Systems (OSS and BSS)** - Operational/business support systems
7. **IT** - Enterprise IT infrastructure
8. **Cyber Security** - Security infrastructure and controls
9. **Data Engineering** - Data platforms, analytics

## 🛠️ Development

### Adding New Domains

Edit `index.html`, find the domain selector:

```html
<select id="domain">
  <!-- Add your new domain here -->
  <option value="New Domain">New Domain</option>
</select>
```

### Customizing Scoring Rubric

Edit the `SCORING_RUBRIC` constant in `index.html`:

```javascript
const SCORING_RUBRIC = `
Your custom scoring instructions...
`;
```

### Customizing Section Patterns

Edit the `parseMOPSections()` function patterns:

```javascript
const patterns = {
  prechecks: [
    /^your[-\s]?custom[-\s]?pattern$/i,
    // Add more patterns
  ],
  // ...
};
```

## 🐛 Troubleshooting

### Document Upload Issues

**Problem**: Document won't parse
- **Solution**: Ensure file is `.docx` format (not `.doc`)
- **Solution**: Check browser console for errors
- **Solution**: Try re-saving document in Word

### API Connection Issues

**Problem**: "API error" messages
- **Solution**: Verify `TAVILY_API_KEY` is set correctly
- **Solution**: Check API key has sufficient credits
- **Solution**: Review browser console for CORS errors

### Server Won't Start

**Problem**: Port already in use
- **Solution**: Change `PORT` in `.env` file
- **Solution**: Kill process using port 3000: `lsof -ti:3000 | xargs kill`

**Problem**: Dependencies missing
- **Solution**: Run `npm install`
- **Solution**: Delete `node_modules` and run `npm install` again

### Fallback Mode Always Active

**Problem**: Always seeing "Using mock data"
- **Solution**: Verify `.env` file exists and has correct key
- **Solution**: Restart server after adding API key
- **Solution**: Check server logs for API errors

## 📝 Example MOP Document

An example MOP document (`example-mop.docx`) is included with:
- Pre-Checks section with prerequisites and validations
- Operation Steps with numbered procedures
- Rollback Steps with recovery instructions

Use this to test the system and understand expected document structure.

## 🤝 Contributing

Contributions welcome! Areas for enhancement:
- Additional domain-specific rubrics
- Multi-language support
- PDF document support
- Automated MOP template generation
- Integration with ITSM tools (ServiceNow, Jira)
- Historical analysis and trending

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- ITIL 4 Framework by Axelos
- TM Forum for telecommunications best practices
- ETSI for NFV standards
- Tavily for AI-powered search and analysis

## 📞 Support

For issues, questions, or feature requests, please open an issue on the repository.

---

**Built for Telecommunications Change Enablement** • **ITIL 4 Compliant** • **Production-Ready**
