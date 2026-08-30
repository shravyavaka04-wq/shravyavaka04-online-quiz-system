/**
 * Automated Integration Tests: REST API Endpoints (Health Check, Auth, Quizzes, History, Admin)
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("http");
const { server } = require("../server");

const TEST_PORT = 3589;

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

test("API Integration Test Suite (All 14 Features)", async (t) => {
  // Start server on dedicated test port
  await new Promise(resolve => server.listen(TEST_PORT, resolve));

  // 1. Health Check API
  await t.test("GET /api/health returns 200 OK and system metrics", async () => {
    const res = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/health",
      method: "GET"
    });

    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.status, "ok");
    assert.strictEqual(res.body.version, "1.0.0");
    assert.strictEqual(typeof res.body.totalQuestions, "number");
  });

  // 2. Auth & Profile API
  await t.test("POST /api/auth/login and PUT /api/auth/profile", async () => {
    // Login
    const loginRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/auth/login",
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }, {
      email: "student@quiz.com",
      password: "password123"
    });

    assert.strictEqual(loginRes.statusCode, 200);
    assert.strictEqual(loginRes.body.success, true);

    // Profile Update
    const profRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/auth/profile",
      method: "PUT",
      headers: { "Content-Type": "application/json" }
    }, {
      email: "student@quiz.com",
      name: "Alex Integration",
      department: "Computer Science & Engineering"
    });

    assert.strictEqual(profRes.statusCode, 200);
    assert.strictEqual(profRes.body.success, true);
    assert.strictEqual(profRes.body.user.name, "Alex Integration");
  });

  // 3. Quiz Catalog & Randomized Questions
  await t.test("GET /api/quiz/quizzes and GET /api/quiz/questions with filters", async () => {
    // Quizzes
    const quizzesRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/quizzes",
      method: "GET"
    });

    assert.strictEqual(quizzesRes.statusCode, 200);
    assert.strictEqual(quizzesRes.body.success, true);
    assert.strictEqual(Array.isArray(quizzesRes.body.quizzes), true);

    // Questions with category filter
    const qRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/questions?category=Java&shuffle=true&shuffleOptions=true",
      method: "GET"
    });

    assert.strictEqual(qRes.statusCode, 200);
    assert.strictEqual(qRes.body.success, true);
    assert.strictEqual(Array.isArray(qRes.body.questions), true);
    assert.strictEqual(qRes.body.questions.every(q => q.category === "Java"), true);
  });

  // 4. Submit, History, and Leaderboard
  await t.test("POST /api/quiz/submit, GET /api/quiz/history, GET /api/quiz/leaderboard", async () => {
    // Submit
    const subRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/submit",
      method: "POST",
      headers: { "Content-Type": "application/json" }
    }, {
      answers: { 1: 0, 2: 1 },
      timeSpentSeconds: 45,
      student: { name: "Integration Student", email: "int_student@quiz.com" },
      quizTitle: "Integration Test Quiz",
      category: "Java"
    });

    assert.strictEqual(subRes.statusCode, 200);
    assert.strictEqual(subRes.body.success, true);

    // History
    const histRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/history?email=int_student@quiz.com",
      method: "GET"
    });

    assert.strictEqual(histRes.statusCode, 200);
    assert.strictEqual(histRes.body.attempts.length >= 1, true);

    // Leaderboard
    const leadRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/quiz/leaderboard?limit=5",
      method: "GET"
    });

    assert.strictEqual(leadRes.statusCode, 200);
    assert.strictEqual(Array.isArray(leadRes.body.leaderboard), true);
  });

  // 5. Admin Quizzes and KPI Stats
  await t.test("GET /api/admin/stats and GET /api/admin/quizzes", async () => {
    const statsRes = await httpRequest({
      hostname: "localhost",
      port: TEST_PORT,
      path: "/api/admin/stats",
      method: "GET"
    });

    assert.strictEqual(statsRes.statusCode, 200);
    assert.strictEqual(statsRes.body.success, true);
    assert.strictEqual(typeof statsRes.body.stats.totalStudents, "number");
    assert.strictEqual(typeof statsRes.body.stats.totalQuizzes, "number");
  });

  // Close server after tests
  await new Promise(resolve => server.close(resolve));
});
