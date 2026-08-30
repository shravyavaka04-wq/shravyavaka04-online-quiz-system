/**
 * Quiz Engine: Auto-scoring, Timer validation, and Result Analytics
 */

const { DEFAULT_QUESTIONS } = require("./defaultQuestions");

class QuizEngine {
  constructor(initialQuestions = null) {
    this.questions = [];
    this.attempts = [];
    this.defaultDurationSeconds = 300; // 5 minutes default
    this.passThresholdPercentage = 60; // 60% passing mark
    this.initializeQuestions(initialQuestions || DEFAULT_QUESTIONS);
  }

  initializeQuestions(questionList) {
    this.questions = JSON.parse(JSON.stringify(questionList));
  }

  getAllQuestions() {
    return JSON.parse(JSON.stringify(this.questions));
  }

  /**
   * Sanitizes questions for students by hiding correct answers & explanations
   */
  getStudentQuestions(options = {}) {
    const { category, limit, shuffle = false, search = "" } = options;
    let pool = [...this.questions];

    if (category && category !== "All") {
      pool = pool.filter(q => q.category.toLowerCase() === category.toLowerCase());
    }

    if (search && typeof search === "string" && search.trim().length > 0) {
      const qLower = search.trim().toLowerCase();
      pool = pool.filter(q =>
        q.question.toLowerCase().includes(qLower) ||
        q.category.toLowerCase().includes(qLower) ||
        (q.options && q.options.some(opt => opt.toLowerCase().includes(qLower)))
      );
    }

    if (shuffle) {
      pool.sort(() => Math.random() - 0.5);
    }

    if (limit && limit > 0) {
      pool = pool.slice(0, limit);
    }

    return pool.map(q => ({
      id: q.id,
      question: q.question,
      options: [...q.options],
      category: q.category,
      difficulty: q.difficulty
    }));
  }

  /**
   * Evaluates student submitted answers against question bank
   * @param {Object} submission - { answers: { [qId]: selectedIndex }, timeSpentSeconds, student }
   */
  evaluateSubmission(submission) {
    const {
      answers = {},
      timeSpentSeconds = 0,
      student = { name: "Anonymous Student", email: "student@quiz.com" },
      questionIds = null
    } = submission;

    // Use specific questions subset if provided, else all questions
    let targetQuestions = this.questions;
    if (Array.isArray(questionIds) && questionIds.length > 0) {
      const idSet = new Set(questionIds.map(Number));
      targetQuestions = this.questions.filter(q => idSet.has(Number(q.id)));
    }

    const totalQuestions = targetQuestions.length;
    let correctCount = 0;
    let wrongCount = 0;
    let attemptedCount = 0;
    let unattemptedCount = 0;

    const questionReview = targetQuestions.map(q => {
      const selectedIndex = answers[q.id] !== undefined && answers[q.id] !== null ? Number(answers[q.id]) : null;
      const isAttempted = selectedIndex !== null && selectedIndex >= 0 && selectedIndex < q.options.length;
      const isCorrect = isAttempted && selectedIndex === q.correctAnswer;

      if (isAttempted) {
        attemptedCount++;
        if (isCorrect) {
          correctCount++;
        } else {
          wrongCount++;
        }
      } else {
        unattemptedCount++;
      }

      return {
        questionId: q.id,
        question: q.question,
        options: [...q.options],
        selectedAnswerIndex: isAttempted ? selectedIndex : null,
        correctAnswerIndex: q.correctAnswer,
        isCorrect: isCorrect,
        isAttempted: isAttempted,
        explanation: q.explanation,
        category: q.category
      };
    });

    const score = correctCount;
    const maxScore = totalQuestions;
    const percentage = totalQuestions > 0 ? Number(((score / maxScore) * 100).toFixed(1)) : 0;
    const isPassed = percentage >= this.passThresholdPercentage;

    let grade = "F";
    let badgeText = "Needs Improvement";
    let badgeColor = "danger";

    if (percentage >= 90) {
      grade = "A+";
      badgeText = "Outstanding!";
      badgeColor = "success";
    } else if (percentage >= 80) {
      grade = "A";
      badgeText = "Excellent!";
      badgeColor = "success";
    } else if (percentage >= 70) {
      grade = "B";
      badgeText = "Good Job!";
      badgeColor = "info";
    } else if (percentage >= 60) {
      grade = "C";
      badgeText = "Passed";
      badgeColor = "warning";
    }

    const mins = Math.floor(timeSpentSeconds / 60);
    const secs = timeSpentSeconds % 60;
    const timeSpentFormatted = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

    const result = {
      attemptId: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      student: {
        name: student.name || "Student",
        email: student.email || "student@quiz.com",
        studentId: student.studentId || "STU-1001"
      },
      summary: {
        totalQuestions,
        attemptedCount,
        unattemptedCount,
        correctCount,
        wrongCount,
        score,
        maxScore,
        percentage,
        isPassed,
        grade,
        badgeText,
        badgeColor,
        timeSpentSeconds,
        timeSpentFormatted
      },
      questionReview
    };

    this.attempts.unshift(result);
    return result;
  }

  getLeaderboard(limit = 10) {
    return [...this.attempts]
      .sort((a, b) => {
        if (b.summary.percentage !== a.summary.percentage) {
          return b.summary.percentage - a.summary.percentage;
        }
        return a.summary.timeSpentSeconds - b.summary.timeSpentSeconds;
      })
      .slice(0, limit);
  }

  getAttempts() {
    return this.attempts;
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { QuizEngine };
}
