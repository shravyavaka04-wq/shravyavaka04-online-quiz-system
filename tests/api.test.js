/**
 * Automated Integration Tests: REST API Endpoints
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("http");
const { server } = require("../server");

const TEST_PORT = 3456;

function httpRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, res => {
      let data = "";
      res.on("data", chunk => { data += chunk; });
      res.on("end", () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on("error", reject);
    if (postData) {
      req.write(typeof postData === "string" ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

test("API Integration Test Suite", async (t) => {
  // Start server on test port
  await new Promise(resolve => server.listen(TEST_PORT, resolve));

  await t.test("GET /api/health returns 200 OK", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/health",
      method: "GET"
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.status, "ok");
  });

  await t.test("POST /api/auth/login authenticates demo student", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/auth/login",
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }, {
      email: "student@quiz.com",
      password: "password123"
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.user.role, "student");
  });

  await t.test("GET /api/quiz/questions delivers sanitized questions", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/questions",
      method: "GET"
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(Array.isArray(res.body.questions), true);
    assert.strictEqual(res.body.questions.length > 0, true);
  });

  await t.test("POST /api/quiz/submit returns calculated score & breakdown", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/submit",
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }, {
      answers: { 1: 0, 2: 1 },
      timeSpentSeconds: 45,
      student: { name: "Integration Tester", email: "tester@quiz.com" }
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(typeof res.body.result.summary.score, "number");
    assert.strictEqual(typeof res.body.result.summary.percentage, "number");
  });

  await t.test("GET /api/admin/stats returns metrics", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/admin/stats",
      method: "GET"
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(typeof res.body.stats.totalQuestions, "number");
  });

  // Close server after tests
  await new Promise(resolve => server.close(resolve));
});
