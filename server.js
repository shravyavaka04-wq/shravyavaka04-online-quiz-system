/**
 * Online Quiz System - HTTP REST API Server
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const { AuthManager } = require("./src/authManager");
const { QuizEngine } = require("./src/quizEngine");
const { AdminManager } = require("./src/adminManager");

const authManager = new AuthManager();
const quizEngine = new QuizEngine();
const adminManager = new AdminManager(quizEngine);

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => {
      body += chunk.toString();
    });
    req.on("end", () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error("Invalid JSON body"));
      }
    });
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  });
  res.end(JSON.stringify(data));
}

function serveStaticFile(req, res, filePath) {
  let resolvedPath = path.join(PUBLIC_DIR, filePath === "/" ? "index.html" : filePath);

  if (!resolvedPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html for SPA routes
      const indexPath = path.join(PUBLIC_DIR, "index.html");
      fs.readFile(indexPath, (readErr, content) => {
        if (readErr) {
          res.writeHead(404, { "Content-Type": "text/plain" });
          return res.end("File Not Found");
        }
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(content);
      });
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    fs.readFile(resolvedPath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        return res.end("Server Error");
      }
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    });
  });
}

const server = http.createServer(async (req, res) => {
  // CORS Preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    });
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  try {
    // Health Check
    if (pathname === "/api/health" && method === "GET") {
      return sendJson(res, 200, {
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      });
    }

    // Auth Routes
    if (pathname === "/api/auth/register" && method === "POST") {
      const body = await parseJsonBody(req);
      const result = authManager.register(body);
      return sendJson(res, result.success ? 201 : 400, result);
    }

    if (pathname === "/api/auth/login" && method === "POST") {
      const body = await parseJsonBody(req);
      const result = authManager.login(body.email, body.password);
      return sendJson(res, result.success ? 200 : 401, result);
    }

    // Quiz Routes
    if (pathname === "/api/quiz/questions" && method === "GET") {
      const category = parsedUrl.searchParams.get("category");
      const search = parsedUrl.searchParams.get("search") || "";
      const limit = parsedUrl.searchParams.get("limit") ? Number(parsedUrl.searchParams.get("limit")) : null;
      const shuffle = parsedUrl.searchParams.get("shuffle") === "true";
      const questions = quizEngine.getStudentQuestions({ category, limit, shuffle, search });
      const durationSeconds = Math.max(120, questions.length * 60); // 1 minute per question or min 2 mins
      return sendJson(res, 200, {
        success: true,
        count: questions.length,
        durationSeconds,
        questions
      });
    }

    if (pathname === "/api/quiz/submit" && method === "POST") {
      const body = await parseJsonBody(req);
      const result = quizEngine.evaluateSubmission(body);
      return sendJson(res, 200, {
        success: true,
        result
      });
    }

    if (pathname === "/api/quiz/leaderboard" && method === "GET") {
      const leaderboard = quizEngine.getLeaderboard(10);
      return sendJson(res, 200, {
        success: true,
        leaderboard
      });
    }

    // Admin Routes
    if (pathname === "/api/admin/questions" && method === "GET") {
      const questions = quizEngine.getAllQuestions();
      return sendJson(res, 200, {
        success: true,
        count: questions.length,
        questions
      });
    }

    if (pathname === "/api/admin/questions" && method === "POST") {
      const body = await parseJsonBody(req);
      const result = adminManager.addQuestion(body);
      return sendJson(res, result.success ? 201 : 400, result);
    }

    if (pathname.startsWith("/api/admin/questions/") && method === "PUT") {
      const id = pathname.replace("/api/admin/questions/", "");
      const body = await parseJsonBody(req);
      const result = adminManager.updateQuestion(id, body);
      return sendJson(res, result.success ? 200 : 400, result);
    }

    if (pathname.startsWith("/api/admin/questions/") && method === "DELETE") {
      const id = pathname.replace("/api/admin/questions/", "");
      const result = adminManager.deleteQuestion(id);
      return sendJson(res, result.success ? 200 : 404, result);
    }

    if (pathname === "/api/admin/stats" && method === "GET") {
      const stats = adminManager.getDashboardStats();
      return sendJson(res, 200, {
        success: true,
        stats
      });
    }

    if (pathname === "/api/admin/reset" && method === "POST") {
      const result = adminManager.resetToDefaults();
      return sendJson(res, 200, result);
    }

    // Static Assets
    if (!pathname.startsWith("/api/")) {
      return serveStaticFile(req, res, pathname);
    }

    sendJson(res, 404, { success: false, error: "Endpoint not found" });
  } catch (err) {
    sendJson(res, 500, { success: false, error: err.message || "Internal Server Error" });
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 Online Quiz System Server is running!`);
    console.log(`🌐 Web App & API URL: http://localhost:${PORT}`);
    console.log(`📋 Health Check:       http://localhost:${PORT}/api/health`);
    console.log(`=======================================================`);
  });
}

module.exports = { server, authManager, quizEngine, adminManager };
