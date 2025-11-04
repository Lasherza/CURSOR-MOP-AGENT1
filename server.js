/**
 * Telco MOP Analysis Agent - Server Proxy
 * 
 * This is a minimal Node/Express server that proxies requests to the Tavily API.
 * This keeps API keys secure on the server-side and handles CORS issues.
 * 
 * PRODUCTION SETUP:
 * 1. Set TAVILY_API_KEY environment variable
 * 2. Configure proper CORS policies for your domain
 * 3. Add rate limiting and authentication
 * 4. Add request validation and sanitization
 * 5. Set up logging and monitoring
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // PRODUCTION: Configure specific origins
app.use(express.json({ limit: '10mb' }));
app.use(express.static('.')); // Serve static files including index.html

// Configuration
const TAVILY_API_KEY = process.env.TAVILY_API_KEY;

// Validate API key on startup
if (!TAVILY_API_KEY) {
    console.warn('⚠️  WARNING: TAVILY_API_KEY not set. API calls will fail.');
    console.warn('   Set it in .env file or environment variable.');
}

/**
 * POST /api/browse
 * 
 * Proxies browse/search requests to Tavily API
 * 
 * Request body:
 * {
 *   "query": "string",
 *   "max_results": 6
 * }
 * 
 * Response:
 * {
 *   "results": [
 *     {
 *       "url": "string",
 *       "title": "string", 
 *       "snippet": "string",
 *       "source_type": "string"
 *     }
 *   ]
 * }
 */
app.post('/api/browse', async (req, res) => {
    try {
        console.log('📡 Browse request received:', req.body.query);
        
        if (!TAVILY_API_KEY) {
            return res.status(500).json({ 
                error: 'TAVILY_API_KEY not configured on server' 
            });
        }
        
        const { query, max_results = 6 } = req.body;
        
        if (!query) {
            return res.status(400).json({ error: 'Query is required' });
        }
        
        // PRODUCTION: Replace this with actual Tavily browse/search endpoint
        // This is a placeholder using Tavily's search API
        const tavilyResponse = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TAVILY_API_KEY}`
            },
            body: JSON.stringify({
                query: query,
                search_depth: 'advanced',
                max_results: max_results,
                include_domains: [],
                exclude_domains: []
            })
        });
        
        if (!tavilyResponse.ok) {
            const errorText = await tavilyResponse.text();
            console.error('Tavily API error:', tavilyResponse.status, errorText);
            
            // Return mock data for development
            return res.json({
                results: [
                    {
                        url: 'https://www.tmforum.org/oda/',
                        title: 'TM Forum Open Digital Architecture',
                        snippet: 'Best practices for telecommunications operations and change management',
                        source_type: 'industry'
                    },
                    {
                        url: 'https://www.etsi.org/technologies/nfv',
                        title: 'ETSI NFV - Network Functions Virtualisation',
                        snippet: 'Standards for virtualized network operations and procedures',
                        source_type: 'standards'
                    },
                    {
                        url: 'https://www.axelos.com/certifications/itil-service-management',
                        title: 'ITIL 4 Service Management',
                        snippet: 'ITIL 4 change enablement and best practices',
                        source_type: 'framework'
                    }
                ],
                _mock: true,
                _note: 'Using mock data - configure TAVILY_API_KEY for real results'
            });
        }
        
        const data = await tavilyResponse.json();
        
        // Transform to expected format if needed
        const results = data.results || [];
        
        console.log(`✅ Found ${results.length} references`);
        
        res.json({ results });
        
    } catch (error) {
        console.error('Browse endpoint error:', error);
        res.status(500).json({ 
            error: 'Failed to fetch references',
            message: error.message 
        });
    }
});

/**
 * POST /api/evaluate
 * 
 * Proxies LLM evaluation requests to Tavily API
 * 
 * Request body:
 * {
 *   "domain": "string",
 *   "sections": {
 *     "prechecks": "string",
 *     "operation": "string", 
 *     "rollback": "string"
 *   },
 *   "references": ["url1", "url2"],
 *   "instructions": "string (scoring rubric)"
 * }
 * 
 * Response:
 * {
 *   "scores": {
 *     "prechecks": 0-10,
 *     "operation": 0-10,
 *     "rollback": 0-10
 *   },
 *   "recommendations": "string (HTML)",
 *   "explanation": "string",
 *   "references": ["url1", "url2"],
 *   "confidence": "high|medium|low"
 * }
 */
app.post('/api/evaluate', async (req, res) => {
    try {
        console.log('🔍 Evaluation request received for domain:', req.body.domain);
        
        if (!TAVILY_API_KEY) {
            return res.status(500).json({ 
                error: 'TAVILY_API_KEY not configured on server' 
            });
        }
        
        const { domain, sections, references, instructions } = req.body;
        
        if (!domain || !sections || !instructions) {
            return res.status(400).json({ 
                error: 'Domain, sections, and instructions are required' 
            });
        }
        
        // Construct the prompt for the LLM
        const prompt = `
${instructions}

DOMAIN: ${domain}

SECTIONS TO EVALUATE:

=== PRE-CHECKS ===
${sections.prechecks}

=== OPERATION STEPS ===
${sections.operation}

=== ROLLBACK STEPS ===
${sections.rollback}

REFERENCE MATERIALS:
${references.map((url, i) => `${i + 1}. ${url}`).join('\n')}

Please analyze these sections according to the scoring rubric and return ONLY valid JSON with the specified structure.
`;
        
        // PRODUCTION: Replace with actual Tavily LLM/extract endpoint
        // This uses Tavily's extract endpoint with GPT-4
        const tavilyResponse = await fetch('https://api.tavily.com/extract', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${TAVILY_API_KEY}`
            },
            body: JSON.stringify({
                prompt: prompt,
                model: 'gpt-4', // or appropriate model
                response_format: 'json'
            })
        });
        
        if (!tavilyResponse.ok) {
            const errorText = await tavilyResponse.text();
            console.error('Tavily evaluate API error:', tavilyResponse.status, errorText);
            
            // Return mock evaluation for development
            return res.json({
                scores: {
                    prechecks: 7,
                    operation: 6,
                    rollback: 5
                },
                recommendations: `
                    <ul>
                        <li><strong>Pre-Checks:</strong> Add explicit risk assessment matrix and stakeholder approval chain</li>
                        <li><strong>Operation:</strong> Include verification steps after each major action; add timing windows</li>
                        <li><strong>Rollback:</strong> Document specific rollback triggers; add estimated RTO; include post-rollback validation</li>
                        <li>Enhance contact/escalation procedures across all sections</li>
                        <li>Add automation hooks and idempotency checks to operation steps</li>
                    </ul>
                `,
                explanation: `The MOP for ${domain} shows good foundational structure but needs enhancement in several areas. Pre-checks are reasonably comprehensive (7/10) but lack explicit risk matrices. Operation steps (6/10) need better verification cadence and timing guidance. Rollback procedures (5/10) require clearer trigger conditions and RTO estimates per ITIL 4 change enablement standards.`,
                references: references || [],
                confidence: 'medium',
                _mock: true,
                _note: 'Using mock evaluation - configure TAVILY_API_KEY for real LLM analysis'
            });
        }
        
        const data = await tavilyResponse.json();
        
        // Parse the LLM response (may need adjustment based on actual API)
        let evaluation;
        if (typeof data.response === 'string') {
            evaluation = JSON.parse(data.response);
        } else {
            evaluation = data;
        }
        
        console.log('✅ Evaluation complete');
        
        res.json(evaluation);
        
    } catch (error) {
        console.error('Evaluate endpoint error:', error);
        res.status(500).json({ 
            error: 'Failed to evaluate MOP',
            message: error.message 
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok',
        apiKeyConfigured: !!TAVILY_API_KEY,
        timestamp: new Date().toISOString()
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 Telco MOP Analysis Server running');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🔑 API Key configured: ${TAVILY_API_KEY ? 'YES' : 'NO'}`);
    console.log('');
    console.log('Endpoints:');
    console.log('  GET  /              → Frontend UI');
    console.log('  POST /api/browse    → Best practice search');
    console.log('  POST /api/evaluate  → MOP evaluation');
    console.log('  GET  /health        → Health check');
    console.log('');
    if (!TAVILY_API_KEY) {
        console.log('⚠️  Set TAVILY_API_KEY environment variable for full functionality');
    }
});

module.exports = app; // For testing
