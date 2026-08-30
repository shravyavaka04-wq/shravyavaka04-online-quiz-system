# 🎓 Online Quiz System — DevOps & Jenkins CI/CD Project

An interactive, responsive **Online Quiz System** built with Node.js and modern Web technologies, featuring automated test suites and a complete Declarative Jenkins CI/CD pipeline.

---

## 🌟 Key Features

1. **Student Login & Authentication**
   - Registration with email validation & password confirmation.
   - Student and Admin role authentication.
   - **1-Click Demo Login** buttons for fast live demonstrations.

2. **Multiple-Choice Questions Engine**
   - Diverse question categories (DevOps, JavaScript, DBMS, Web Development).
   - Sanitized question delivery (answers and explanations hidden from students during test).

3. **Real-Time Countdown Timer**
   - Live timer with dynamic color alerts (Normal $\rightarrow$ Amber Warning $\rightarrow$ Red Critical Pulse).
   - Automatic quiz submission when timer reaches `00:00`.

4. **Automatic Score Calculation & Analytics**
   - Instant server-side grading.
   - Comprehensive score breakdown: Correct, Incorrect, Unattempted, Score Percentage, and Grade (A+, A, B, C, F).

5. **Rich Result Page**
   - Circular score gauge with Pass/Fail status (60% threshold).
   - Question-by-question review showing selected choice vs correct answer and explanatory notes.

6. **Admin Question Management Panel**
   - Real-time quiz statistics dashboard (Total questions, student attempts, average score, pass rate).
   - Add new questions with custom options, correct answer index, and explanations.
   - Edit and delete existing questions.
   - One-click reset to default question bank.

7. **DevOps & Automated Testing**
   - 17 unit and API integration tests running with native `node:test` in under 150ms with zero external test dependencies.
   - Complete `Jenkinsfile` for automated pipeline execution on every Git push.

---

## 🚀 Quick Start Guide

### 1. Run Locally
```bash
# Start the server
node server.js
```
Open your browser and navigate to: **`http://localhost:3000`**

### 2. Run Automated Tests
```bash
# Execute all unit and API tests
npm test
# OR directly with Node:
node --test tests/auth.test.js tests/quizEngine.test.js tests/admin.test.js tests/api.test.js
```

---

## 🔑 Demo Accounts (Pre-configured)

| Role | Email | Password | Purpose |
| :--- | :--- | :--- | :--- |
| **Student** | `student@quiz.com` | `password123` | Student test taking & result evaluation |
| **Admin** | `admin@quiz.com` | `adminpassword` | Question bank CRUD & analytics dashboard |

*(Or click the 1-Click Demo buttons on the login page)*

---

## 🌿 Git Branching Strategy

| Branch Name | Feature Description |
| :--- | :--- |
| `feature/login` | Student & Admin authentication, input validation, session management. |
| `feature/quiz-api` | REST API endpoints, question pool, and auto-scoring calculation engine. |
| `feature/quiz-interface` | Interactive MCQ interface, live countdown timer, and result page. |
| `feature/admin-panel` | Admin question CRUD, analytics dashboard, and question bank manager. |
| `master` | Main integrated branch with Jenkins declarative pipeline and all test suites. |

---

## ⚡ Jenkins CI/CD Setup

1. Open Jenkins Dashboard (`http://localhost:8080`).
2. Click **New Item** $\rightarrow$ Select **Pipeline** $\rightarrow$ Enter Name `online-quiz-pipeline`.
3. Under **Pipeline Definition**, select **Pipeline script from SCM** (or paste the contents of `Jenkinsfile`).
4. Set SCM to **Git** and enter your repository URL.
5. Click **Save** and **Build Now** to watch Jenkins automatically checkout code, run tests, and report results!
