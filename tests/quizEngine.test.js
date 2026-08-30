/**
 * Automated Unit Tests: Quiz Engine, Option Shuffling, Scoring, Attempt History, and Leaderboard
 */

const test = require("node:test");
const assert = require("node:assert/strict");
const { QuizEngine } = require("../src/quizEngine");

const SAMPLE_QUESTIONS = [
  {
    id: 101,
    question: "What is Java bytecode executed by?",
    options: ["JVM", "CPU Directly", "Browser", "Compiler"],
    correctAnswer: 0,
    explanation: "Java bytecode is executed by the Java Virtual Machine (JVM).",
    category: "Java",
    difficulty: "Easy"
  },
  {
    id: 102,
    question: "What is Python's list mutability?",
    options: ["Immutable", "Mutable", "Static", "Fixed"],
    correctAnswer: 1,
    explanation: "Lists in Python are mutable sequences.",
    category: "Python",
    difficulty: "Easy"
  },
  {
    id: 103,
    question: "What is SQL?",
    options: ["Style Sheet", "Query Language", "Protocol", "Hardware"],
    correctAnswer: 1,
    explanation: "Structured Query Language.",
    category: "DBMS",
    difficulty: "Medium"
  },
  {
    id: 104,
    question: "What is Virtual Memory?",
    options: ["RAM on GPU", "Address abstraction combining RAM & swap", "CPU Register", "Cloud Drive"],
    correctAnswer: 1,
    explanation: "Virtual memory maps virtual to physical addresses.",
    category: "Operating Systems",
    difficulty: "Hard"
  }
];

test("QuizEngine - Sanitized Question Delivery & Shuffling", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);
  const studentQuestions = engine.getStudentQuestions({ shuffle: false, shuffleOptions: true });

  assert.strictEqual(studentQuestions.length, 4);

  studentQuestions.forEach(q => {
    assert.strictEqual(q.correctAnswer, undefined, "correctAnswer must NOT be exposed");
    assert.strictEqual(q.explanation, undefined, "explanation must NOT be exposed");
    assert.strictEqual(q.options.length, 4);
    assert.strictEqual(Array.isArray(q.optionMapping), true);
  });
});

test("QuizEngine - Category and Difficulty Filtering", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Filter by category
  const javaQuestions = engine.getStudentQuestions({ category: "Java" });
  assert.strictEqual(javaQuestions.length, 1);
  assert.strictEqual(javaQuestions[0].category, "Java");

  // Filter by difficulty
  const hardQuestions = engine.getStudentQuestions({ difficulty: "Hard" });
  assert.strictEqual(hardQuestions.length, 1);
  assert.strictEqual(hardQuestions[0].difficulty, "Hard");
});

test("QuizEngine - Perfect Score Evaluation with Option Mapping", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Question 101: options are [JVM (orig 0), CPU (orig 1), Browser (orig 2), Compiler (orig 3)]
  // Suppose student picked option index 0, which corresponds to original index 0 (correct)
  const submission = {
    answers: { 101: 0, 102: 1, 103: 1, 104: 1 },
    optionMappings: {
      101: [0, 1, 2, 3],
      102: [0, 1, 2, 3],
      103: [0, 1, 2, 3],
      104: [0, 1, 2, 3]
    },
    timeSpentSeconds: 85,
    student: { name: "Alice Top", email: "alice@test.com" },
    quizTitle: "CS Exam"
  };

  const result = engine.evaluateSubmission(submission);
  const s = result.summary;

  assert.strictEqual(s.score, 4);
  assert.strictEqual(s.percentage, 100);
  assert.strictEqual(s.isPassed, true);
  assert.strictEqual(s.grade, "A+");
  assert.strictEqual(result.quizTitle, "CS Exam");
});

test("QuizEngine - Student Attempt History and Retakes", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Attempt 1 for Bob
  engine.evaluateSubmission({
    answers: { 101: 0 },
    timeSpentSeconds: 30,
    student: { name: "Bob", email: "bob@test.com" },
    quizTitle: "Java Quiz"
  });

  // Attempt 2 (Retake) for Bob
  engine.evaluateSubmission({
    answers: { 101: 0, 102: 1 },
    timeSpentSeconds: 55,
    student: { name: "Bob", email: "bob@test.com" },
    quizTitle: "Java Quiz Retake"
  });

  const bobHistory = engine.getStudentAttempts("bob@test.com");
  assert.strictEqual(bobHistory.length, 2, "Both initial and retake attempts must be saved");
});

test("QuizEngine - Leaderboard Ranking", () => {
  const engine = new QuizEngine(SAMPLE_QUESTIONS);

  // Fast score 50%
  engine.evaluateSubmission({
    answers: { 101: 0, 102: 1 },
    timeSpentSeconds: 40,
    student: { name: "Student 1", email: "s1@test.com" }
  });

  // Top score 100%
  engine.evaluateSubmission({
    answers: { 101: 0, 102: 1, 103: 1, 104: 1 },
    timeSpentSeconds: 60,
    student: { name: "Top Student", email: "top@test.com" }
  });

  const leaderboard = engine.getLeaderboard(5);
  assert.strictEqual(leaderboard.length, 2);
  assert.strictEqual(leaderboard[0].student.name, "Top Student", "100% ranks ahead of 50%");
});
