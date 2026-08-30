/**
 * Automated Unit Tests: Admin Question Bank & Quiz Management CRUD
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const { QuizEngine } = require("../src/quizEngine");
const { AuthManager } = require("../src/authManager");
const { AdminManager } = require("../src/adminManager");

test("AdminManager - Question Bank Management (Add, Edit, Delete)", () => {
  const quizEngine = new QuizEngine([]);
  const auth = new AuthManager();
  const admin = new AdminManager(quizEngine, auth);

  // Add Question
  const addRes = admin.addQuestion({
    question: "What is an abstract class in Java?",
    options: ["Class that cannot be instantiated", "Final class", "Interface", "Static class"],
    correctAnswer: 0,
    category: "Java",
    difficulty: "Medium",
    explanation: "Abstract classes cannot be directly instantiated with new."
  });

  assert.strictEqual(addRes.success, true);
  assert.strictEqual(quizEngine.questions.length, 1);

  const qId = addRes.question.id;

  // Edit Question
  const editRes = admin.updateQuestion(qId, {
    difficulty: "Hard"
  });
  assert.strictEqual(editRes.success, true);
  assert.strictEqual(quizEngine.questions[0].difficulty, "Hard");

  // Delete Question
  const delRes = admin.deleteQuestion(qId);
  assert.strictEqual(delRes.success, true);
  assert.strictEqual(quizEngine.questions.length, 0);
});

test("AdminManager - Quiz Management (Create, Edit, Toggle, Delete)", () => {
  const quizEngine = new QuizEngine([], []);
  const auth = new AuthManager();
  const admin = new AdminManager(quizEngine, auth);

  // Create Quiz
  const createRes = admin.addQuiz({
    title: "Advanced Java Certification",
    category: "Java",
    difficulty: "Hard",
    durationMinutes: 10,
    questionCount: 8,
    description: "Certification level test."
  });

  assert.strictEqual(createRes.success, true);
  assert.strictEqual(quizEngine.quizzes.length, 1);

  const quizId = createRes.quiz.id;

  // Toggle Quiz Active Status
  const toggleRes = admin.toggleQuizStatus(quizId);
  assert.strictEqual(toggleRes.success, true);
  assert.strictEqual(toggleRes.isActive, false);

  // Update Quiz
  const updateRes = admin.updateQuiz(quizId, { durationMinutes: 15 });
  assert.strictEqual(updateRes.success, true);
  assert.strictEqual(quizEngine.quizzes[0].durationMinutes, 15);

  // Delete Quiz
  const delRes = admin.deleteQuiz(quizId);
  assert.strictEqual(delRes.success, true);
  assert.strictEqual(quizEngine.quizzes.length, 0);
});

test("AdminManager - KPI Dashboard Stats and Default Reset", () => {
  const quizEngine = new QuizEngine([]);
  const auth = new AuthManager();
  const admin = new AdminManager(quizEngine, auth);

  // Reset to Defaults
  const resetRes = admin.resetToDefaults();
  assert.strictEqual(resetRes.success, true);
  assert.strictEqual(quizEngine.questions.length > 20, true, "Should load 30+ default questions");
  assert.strictEqual(quizEngine.quizzes.length > 5, true, "Should load default quiz catalog");

  // Stats
  const stats = admin.getDashboardStats();
  assert.strictEqual(typeof stats.totalStudents, "number");
  assert.strictEqual(typeof stats.totalQuizzes, "number");
  assert.strictEqual(typeof stats.totalQuestions, "number");
});
