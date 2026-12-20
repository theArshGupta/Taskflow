import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../index.js';
describe('Company scaffold routes', function() {
    it('GET / returns original health message', async function() {
        const res = await request(app).get('/');
        assert.equal(res.status,200);
        assert.equal(res.text,'API is running...');
        assert.match(res.headers['content-type'],/text\/html/);
        assert.ok(res.headers['x-request-id']);
    });
    it('Unknown route returns JSON 404', async function() {
        const res = await request(app).get('/unknown-route');
        assert.equal(res.status,404);
        assert.equal(res.body.error.code,'NOT_FOUND');
    });
    it('Serves OpenAPI and static assets', async function() {
        assert.equal((await request(app).get('/openapi.yaml')).status,200);
        assert.equal((await request(app).get('/static/index.html')).status,200);
    });
});
