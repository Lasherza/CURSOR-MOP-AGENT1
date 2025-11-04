/**
 * Simple endpoint tests for the MOP Analysis Agent
 * 
 * Run with: node test-endpoints.js
 * 
 * This tests the server endpoints with sample data
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Test data
const browseRequest = {
    query: 'Find authoritative best-practice guidelines for IPCORE change MOPs. Return 6 URLs and 3-5 bullet key expectations for Pre-Checks, Operation Steps, Rollback Steps.',
    max_results: 6
};

const evaluateRequest = {
    domain: 'IPCORE',
    sections: {
        prechecks: `
            1. Verify backup completion
            2. Check system health
            3. Notify stakeholders
        `,
        operation: `
            1. Stop service
            2. Apply configuration
            3. Start service
            4. Verify operation
        `,
        rollback: `
            1. Restore previous configuration
            2. Restart service
            3. Verify rollback success
        `
    },
    references: [
        'https://www.tmforum.org/oda/',
        'https://www.etsi.org/technologies/nfv'
    ],
    instructions: 'Evaluate according to ITIL 4 standards'
};

// Helper function to make HTTP requests
function makeRequest(path, data) {
    return new Promise((resolve, reject) => {
        const postData = JSON.stringify(data);
        
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };
        
        const req = http.request(options, (res) => {
            let body = '';
            
            res.on('data', (chunk) => {
                body += chunk;
            });
            
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({ status: res.statusCode, data: response });
                } catch (e) {
                    reject(new Error('Invalid JSON response'));
                }
            });
        });
        
        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}

// Run tests
async function runTests() {
    console.log('🧪 Testing Telco MOP Analysis Agent Endpoints\n');
    console.log('Make sure the server is running: npm start\n');
    
    // Test 1: Health check
    console.log('Test 1: Health Check');
    try {
        const response = await new Promise((resolve, reject) => {
            http.get(`${BASE_URL}/health`, (res) => {
                let body = '';
                res.on('data', chunk => body += chunk);
                res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(body) }));
            }).on('error', reject);
        });
        
        console.log(`✅ Status: ${response.status}`);
        console.log(`   API Key configured: ${response.data.apiKeyConfigured}`);
        console.log('');
    } catch (error) {
        console.log('❌ Failed:', error.message);
        console.log('   Is the server running?\n');
        return;
    }
    
    // Test 2: Browse endpoint
    console.log('Test 2: Browse Endpoint (/api/browse)');
    try {
        const response = await makeRequest('/api/browse', browseRequest);
        console.log(`✅ Status: ${response.status}`);
        console.log(`   Results found: ${response.data.results?.length || 0}`);
        if (response.data._mock) {
            console.log('   ⚠️  Using mock data (TAVILY_API_KEY not configured)');
        }
        if (response.data.results?.length > 0) {
            console.log(`   Sample URL: ${response.data.results[0].url}`);
        }
        console.log('');
    } catch (error) {
        console.log('❌ Failed:', error.message);
        console.log('');
    }
    
    // Test 3: Evaluate endpoint
    console.log('Test 3: Evaluate Endpoint (/api/evaluate)');
    try {
        const response = await makeRequest('/api/evaluate', evaluateRequest);
        console.log(`✅ Status: ${response.status}`);
        console.log(`   Scores received:`);
        console.log(`     Pre-checks: ${response.data.scores?.prechecks}/10`);
        console.log(`     Operation: ${response.data.scores?.operation}/10`);
        console.log(`     Rollback: ${response.data.scores?.rollback}/10`);
        if (response.data._mock) {
            console.log('   ⚠️  Using mock data (TAVILY_API_KEY not configured)');
        }
        console.log('');
    } catch (error) {
        console.log('❌ Failed:', error.message);
        console.log('');
    }
    
    console.log('✨ Tests complete!\n');
    console.log('Expected behavior:');
    console.log('  - Without TAVILY_API_KEY: Returns mock data (development mode)');
    console.log('  - With TAVILY_API_KEY: Returns real AI-powered analysis');
}

// Run the tests
runTests().catch(console.error);
