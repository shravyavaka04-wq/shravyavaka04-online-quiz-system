/**
 * Quiz Engine: Auto-scoring, Timer validation, Option/Question Randomization, Attempts History, and Leaderboard
 */

const { DEFAULT_QUESTIONS, DEFAULT_QUIZZES } = require("./defaultQuestions");

class QuizEngine {
  constructor(initialQuestions = null, initialQuizzes = null) {
    this.questions = [];
    this.quizzes = [];
    this.attempts = [];
    this.defaultDurationSeconds = 300; // 5 minutes default
    this.passThresholdPercentage = 60; // 60% passing mark
    this.initializeData(initialQuestions || DEFAULT_QUESTIONS, initialQuizzes || DEFAULT_QUIZZES);
  }

  initializeData(questionList, quizList) {
    this.questions = JSON.parse(JSON.stringify(questionList || []));
    this.quizzes = JSON.parse(JSON.stringify(quizList || []));
  }

  getAllQuestions() {
    return JSON.parse(JSON.stringify(this.questions));
  }

  getAllQuizzes() {
    return JSON.parse(JSON.stringify(this.quizzes));
  }

  /**
   * Sanitizes and randomizes questions for students
   * @param {Object} options - { category, difficulty, limit, shuffle, shuffleOptions, search }
   */
  getStudentQuestions(options = {}) {
    const { category, difficulty, limit, shuffle = true, shuffleOptions = true, search = "" } = options;
    let pool = [...this.questions];

    // Filter by Category
    if (category && category !== "All") {
      pool = pool.filter(q => q.category.toLowerCase() === category.toLowerCase());
    }

    // Filter by Difficulty
    if (difficulty && difficulty !== "All") {
      pool = pool.filter(q => q.difficulty.toLowerCase() === difficulty.toLowerCase());
    }

    // Filter by Search Query
    if (search && typeof search === "string" && search.trim().length > 0) {
      const qLower = search.trim().toLowerCase();
      pool = pool.filter(q =>
        q.question.toLowerCase().includes(qLower) ||
        q.category.toLowerCase().includes(qLower) ||
        q.difficulty.toLowerCase().includes(qLower) ||
        (q.options && q.options.some(opt => opt.toLowerCase().includes(qLower)))
      );
    }

    // Randomize Questions Order (Fisher-Yates Shuffle)
    if (shuffle) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }

    // Limit Question Count
    if (limit && limit > 0) {
      pool = pool.slice(0, limit);
    }

    // Sanitize: Hide correctAnswer and explanation; optionally shuffle options
    return pool.map(q => {
      let optionsList = [...q.options];
      let optionMapping = [0, 1, 2, 3]; // original indices

      if (shuffleOptions) {
        // Create indexed pairs to scramble options
        const pairs = optionsList.map((opt, originalIdx) => ({ opt, originalIdx }));
        for (let i = pairs.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
        }
        optionsList = pairs.map(p => p.opt);
        optionMapping = pairs.map(p => p.originalIdx);
      }

      return {
        id: q.id,
        question: q.question,
        options: optionsList,
        optionMapping: optionMapping, // map from shuffled index -> original index
        category: q.category,
        difficulty: q.difficulty
      };
    });
  }

  /**
   * Evaluates student submitted answers against question bank
   * @param {Object} submission - { answers: { [qId]: selectedIndex }, optionMappings, timeSpentSeconds, student, quizTitle, category }
   */
  evaluateSubmission(submission) {
    const {
      answers = {},
      optionMappings = {},
      timeSpentSeconds = 0,
      student = { name: "Anonymous Student", email: "student@quiz.com" },
      questionIds = null,
      quizTitle = "General Assessment",
      category = "All"
    } = submission;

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
      const submittedValue = answers[q.id];
      const hasAnswer = submittedValue !== undefined && submittedValue !== null;

      let selectedOriginalIndex = null;

      if (hasAnswer) {
        const submittedIndex = Number(submittedValue);
        // If option mapping exists for this question, map shuffled index to original index
        if (optionMappings && optionMappings[q.id] && Array.isArray(optionMappings[q.id])) {
          selectedOriginalIndex = optionMappings[q.id][submittedIndex] !== undefined
            ? optionMappings[q.id][submittedIndex]
            : submittedIndex;
        } else {
          selectedOriginalIndex = submittedIndex;
        }
      }

      const isAttempted = selectedOriginalIndex !== null && selectedOriginalIndex >= 0 && selectedOriginalIndex < q.options.length;
      const isCorrect = isAttempted && selectedOriginalIndex === q.correctAnswer;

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
        selectedAnswerIndex: isAttempted ? selectedOriginalIndex : null,
        correctAnswerIndex: q.correctAnswer,
        isCorrect: isCorrect,
        isAttempted: isAttempted,
        explanation: q.explanation,
        category: q.category,
        difficulty: q.difficulty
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
      quizTitle: quizTitle || (category !== "All" ? `${category} Quiz` : "Full Assessment"),
      category: category || "Computer Science",
      student: {
        name: student.name || "Student",
        email: student.email ? student.email.trim().toLowerCase() : "student@quiz.com",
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

  getStudentAttempts(studentEmail) {
    if (!studentEmail) return this.attempts;
    const normalizedEmail = studentEmail.trim().toLowerCase();
    return this.attempts.filter(a => a.student && a.student.email === normalizedEmail);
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
