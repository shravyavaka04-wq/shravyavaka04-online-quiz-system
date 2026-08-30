/**
 * Automated Unit Tests: Quiz Engine, Scoring, and Analytics
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const { QuizEngine } = require("../src/quizEngine");

const SAMPLE_QUESTIONS = [
  {
    id: 101,
    question: "What is Jenkins?",
    options: ["CI/CD Tool", "Database", "Browser", "Game"],
    correctAnswer: 0,
    explanation: "Jenkins is a CI/CD automation server.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 102,
    question: "What is Docker?",
    options: ["Car", "Containerization Platform", "IDE", "Language"],
    correctAnswer: 1,
    explanation: "Docker delivers software in containers.",
    category: "DevOps",
    difficulty: "Easy"
  },
  {
    id: 103,
    question: "What is SQL?",
    options: ["Style Sheet", "Query Language", "Protocol", "Hardware"],
    correctAnswer: 1,
    explanation: "Structured Query Language for managing relational databases.",
    category: "DBMS",
    difficulty: "Easy"
  },
  {
    id: 104,
    question: "What is Node.js?",
    options: ["JavaScript Runtime", "Database", "Text Editor", "Operating System"],
    correctAnswer: 0,
    explanation: "Node.js is an open-source, cross-platform JavaScript runtime environment.",
    category: "JavaScript",
    difficulty: "Easy"
  }
];

test("QuizEngine - Sanitized Question Delivery", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);
  const studentQuestions = engine.getStudentQuestions();

  assert.strictEqual(studentQuestions.length, 4);

  // Ensure answers and explanations are hidden
  studentQuestions.forEach(q => {
    assert.strictEqual(q.correctAnswer, undefined, "correctAnswer must NOT be exposed to students");
    assert.strictEqual(q.explanation, undefined, "explanation must NOT be exposed to students");
    assert.strictEqual(q.options.length, 4);
  });
});

test("QuizEngine - Perfect Score Evaluation (100%)", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  const submission = {
    answers: {
      101: 0,
      102: 1,
      103: 1,
      104: 0
    },
    timeSpentSeconds: 95,
    student: { name: "Top Performer", email: "pro@quiz.com" }
  };

  const result = engine.evaluateSubmission(submission);
  const s = result.summary;

  assert.strictEqual(s.totalQuestions, 4);
  assert.strictEqual(s.correctCount, 4);
  assert.strictEqual(s.wrongCount, 0);
  assert.strictEqual(s.unattemptedCount, 0);
  assert.strictEqual(s.score, 4);
  assert.strictEqual(s.percentage, 100);
  assert.strictEqual(s.isPassed, true);
  assert.strictEqual(s.grade, "A+");
  assert.strictEqual(s.timeSpentFormatted, "01:35");
});

test("QuizEngine - Partial Score and Grade Assignment", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  const submission = {
    answers: {
      101: 0, // Correct
      102: 1, // Correct
      103: 0, // Wrong (correct is 1)
      104: 3  // Wrong (correct is 0)
    },
    timeSpentSeconds: 120,
    student: { name: "Alice", email: "alice@quiz.com" }
  };

  const result = engine.evaluateSubmission(submission);
  const s = result.summary;

  assert.strictEqual(s.score, 2);
  assert.strictEqual(s.percentage, 50);
  assert.strictEqual(s.isPassed, false, "50% is below 60% threshold");
  assert.strictEqual(s.grade, "F");
  assert.strictEqual(s.correctCount, 2);
  assert.strictEqual(s.wrongCount, 2);
});

test("QuizEngine - Unattempted Questions and Leaderboard Ranking", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Attempt 1: 3/4 correct in 60s
  engine.evaluateSubmission({
    answers: { 101: 0, 102: 1, 103: 1 }, // 104 unattempted
    timeSpentSeconds: 60,
    student: { name: "Speedy Student", email: "speedy@test.com" }
  });

  // Attempt 2: 4/4 correct in 120s
  engine.evaluateSubmission({
    answers: { 101: 0, 102: 1, 103: 1, 104: 0 },
    timeSpentSeconds: 120,
    student: { name: "Perfect Student", email: "perfect@test.com" }
  });

  const leaderboard = engine.getLeaderboard();
  assert.strictEqual(leaderboard.length, 2);
  assert.strictEqual(leaderboard[0].student.name, "Perfect Student", "Highest percentage ranks first");
  assert.strictEqual(leaderboard[1].student.name, "Speedy Student");
});

test("QuizEngine - Category and Search Filtering", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Filter by category
  const devopsQuestions = engine.getStudentQuestions({ category: "DevOps" });
  assert.strictEqual(devopsQuestions.length, 2);
  assert.strictEqual(devopsQuestions.every(q => q.category === "DevOps"), true);

  // Search by keyword
  const searchResults = engine.getStudentQuestions({ search: "Docker" });
  assert.strictEqual(searchResults.length, 1);
  assert.strictEqual(searchResults[0].id, 102);
});
