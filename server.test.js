/**
 * Jest tests for Telco MOP Analysis Agent server
 * 
 * Run with: npm test
 */

const request = require('supertest');
const app = require('./server');

describe('Telco MOP Analysis Agent API', () => {
  
  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200)
        .expect('Content-Type', /json/);
      
      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('apiKeyConfigured');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('POST /api/browse', () => {
    it('should reject requests without query', async () => {
      const response = await request(app)
        .post('/api/browse')
        .send({})
        .expect(400);
      
      expect(response.body).toHaveProperty('error');
    });

    it('should accept valid browse request', async () => {
      const response = await request(app)
        .post('/api/browse')
        .send({
          query: 'Find best practices for IPCORE MOPs',
          max_results: 6
        })
        .expect(200);
      
      expect(response.body).toHaveProperty('results');
      expect(Array.isArray(response.body.results)).toBe(true);
    });

    it('should return results with required fields', async () => {
      const response = await request(app)
        .post('/api/browse')
        .send({
          query: 'Telco MOP best practices',
          max_results: 3
        })
        .expect(200);
      
      if (response.body.results.length > 0) {
        const firstResult = response.body.results[0];
        expect(firstResult).toHaveProperty('url');
        expect(firstResult).toHaveProperty('title');
      }
    });
  });

  describe('POST /api/evaluate', () => {
    const validEvaluateRequest = {
      domain: 'IPCORE',
      sections: {
        prechecks: 'Verify backups and system health',
        operation: 'Apply configuration changes step by step',
        rollback: 'Restore previous configuration if needed'
      },
      references: ['https://example.com/standard'],
      instructions: 'Evaluate this MOP'
    };

    it('should reject requests without required fields', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send({})
        .expect(400);
      
      expect(response.body).toHaveProperty('error');
    });

    it('should accept valid evaluation request', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(validEvaluateRequest)
        .expect(200);
      
      expect(response.body).toHaveProperty('scores');
      expect(response.body.scores).toHaveProperty('prechecks');
      expect(response.body.scores).toHaveProperty('operation');
      expect(response.body.scores).toHaveProperty('rollback');
    });

    it('should return scores in valid range', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(validEvaluateRequest)
        .expect(200);
      
      const { prechecks, operation, rollback } = response.body.scores;
      
      expect(prechecks).toBeGreaterThanOrEqual(0);
      expect(prechecks).toBeLessThanOrEqual(10);
      expect(operation).toBeGreaterThanOrEqual(0);
      expect(operation).toBeLessThanOrEqual(10);
      expect(rollback).toBeGreaterThanOrEqual(0);
      expect(rollback).toBeLessThanOrEqual(10);
    });

    it('should return recommendations and explanation', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(validEvaluateRequest)
        .expect(200);
      
      expect(response.body).toHaveProperty('recommendations');
      expect(response.body).toHaveProperty('explanation');
      expect(typeof response.body.recommendations).toBe('string');
      expect(typeof response.body.explanation).toBe('string');
    });
  });

  describe('Static file serving', () => {
    it('should serve index.html', async () => {
      const response = await request(app)
        .get('/')
        .expect(200)
        .expect('Content-Type', /html/);
      
      expect(response.text).toContain('Telco MOP Analysis');
    });
  });

  describe('Error handling', () => {
    it('should handle invalid JSON', async () => {
      const response = await request(app)
        .post('/api/browse')
        .send('invalid json')
        .set('Content-Type', 'application/json')
        .expect(400);
    });

    it('should handle missing Content-Type', async () => {
      const response = await request(app)
        .post('/api/evaluate')
        .send(JSON.stringify({ domain: 'test' }))
        .expect(400);
    });
  });
});

describe('Input validation', () => {
  it('should sanitize SQL injection attempts', async () => {
    const response = await request(app)
      .post('/api/browse')
      .send({
        query: "'; DROP TABLE users; --",
        max_results: 6
      })
      .expect(200);
    
    // Should not crash, returns results or error
    expect(response.body).toBeDefined();
  });

  it('should handle extremely long queries', async () => {
    const longQuery = 'a'.repeat(10000);
    const response = await request(app)
      .post('/api/browse')
      .send({
        query: longQuery,
        max_results: 6
      });
    
    // Should either accept or reject gracefully (not crash)
    expect([200, 400, 413]).toContain(response.status);
  });
});
