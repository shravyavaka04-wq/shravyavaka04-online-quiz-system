/**
 * Automated Unit Tests: Admin Question Management & Analytics
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const { QuizEngine } = require("../src/quizEngine");
const { AdminManager } = require("../src/adminManager");

test("AdminManager - Add New Question", () => {
  const quizEngine = new QuizEngine([]);
  const admin = new AdminManager(quizEngine);

  const addRes = admin.addQuestion({
    question: "What is Git?",
    options: ["Distributed Version Control System", "Email Client", "Game Engine", "Text Editor"],
    correctAnswer: 0,
    category: "DevOps",
    difficulty: "Easy",
    explanation: "Git tracks changes in source code during software development."
  });

  assert.strictEqual(addRes.success, true);
  assert.strictEqual(quizEngine.questions.length, 1);
  assert.strictEqual(quizEngine.questions[0].question, "What is Git?");
  assert.strictEqual(quizEngine.questions[0].correctAnswer, 0);
});

test("AdminManager - Update Question", () => {
  const quizEngine = new QuizEngine([]);
  const admin = new AdminManager(quizEngine);

  const addRes = admin.addQuestion({
    question: "Initial Question Title",
    options: ["Opt 1", "Opt 2", "Opt 3", "Opt 4"],
    correctAnswer: 1
  });

  const questionId = addRes.question.id;

  const updateRes = admin.updateQuestion(questionId, {
    question: "Updated Question Title",
    correctAnswer: 2
  });

  assert.strictEqual(updateRes.success, true);
  assert.strictEqual(quizEngine.questions[0].question, "Updated Question Title");
  assert.strictEqual(quizEngine.questions[0].correctAnswer, 2);
});

test("AdminManager - Delete Question & Error Handling", () => {
  const quizEngine = new QuizEngine([]);
  const admin = new AdminManager(quizEngine);

  const addRes = admin.addQuestion({
    question: "To Be Deleted",
    options: ["A", "B", "C", "D"],
    correctAnswer: 0
  });

  const questionId = addRes.question.id;
  assert.strictEqual(quizEngine.questions.length, 1);

  // Delete
  const delRes = admin.deleteQuestion(questionId);
  assert.strictEqual(delRes.success, true);
  assert.strictEqual(quizEngine.questions.length, 0);

  // Delete non-existent ID
  const delNonExistent = admin.deleteQuestion(9999);
  assert.strictEqual(delNonExistent.success, false);
});

test("AdminManager - Reset to Defaults and Dashboard Stats", () => {
  const quizEngine = new QuizEngine([]);
  const admin = new AdminManager(quizEngine);

  // Initially empty
  let stats = admin.getDashboardStats();
  assert.strictEqual(stats.totalQuestions, 0);
  assert.strictEqual(stats.totalAttempts, 0);

  // Reset to default questions
  const resetRes = admin.resetToDefaults();
  assert.strictEqual(resetRes.success, true);
  assert.strictEqual(quizEngine.questions.length > 0, true);

  // Add an attempt to verify stat calculation
  quizEngine.evaluateSubmission({
    answers: { 1: 0, 2: 1 },
    timeSpentSeconds: 50,
    student: { name: "Test Student" }
  });

  stats = admin.getDashboardStats();
  assert.strictEqual(stats.totalAttempts, 1);
});
