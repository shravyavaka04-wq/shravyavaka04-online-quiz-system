/**
 * Admin Management Module: Quiz CRUD, Question Bank CRUD, and Analytics
 */

const { DEFAULT_QUESTIONS, DEFAULT_QUIZZES } = require("./defaultQuestions");

class AdminManager {
  constructor(quizEngine, authManager = null) {
    this.quizEngine = quizEngine;
    this.authManager = authManager;
  }

  // ==================== QUESTION MANAGEMENT ====================

  validateQuestionData(data) {
    const errors = [];
    if (!data.question || typeof data.question !== "string" || data.question.trim().length < 5) {
      errors.push("Question title must be at least 5 characters long.");
    }

    if (!Array.isArray(data.options) || data.options.length < 2) {
      errors.push("At least 2 options are required.");
    } else {
      const validOptions = data.options.filter(opt => opt && typeof opt === "string" && opt.trim().length > 0);
      if (validOptions.length !== data.options.length) {
        errors.push("All options must be non-empty strings.");
      }
    }

    const correctIndex = Number(data.correctAnswer);
    if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= (data.options ? data.options.length : 0)) {
      errors.push("Please select a valid correct answer option.");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  addQuestion(questionData) {
    const validation = this.validateQuestionData(questionData);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors[0],
        errors: validation.errors
      };
    }

    const newId = this.quizEngine.questions.length > 0
      ? Math.max(...this.quizEngine.questions.map(q => q.id)) + 1
      : 1;

    const newQuestion = {
      id: newId,
      question: questionData.question.trim(),
      options: questionData.options.map(opt => opt.trim()),
      correctAnswer: Number(questionData.correctAnswer),
      explanation: (questionData.explanation || "No explanation provided.").trim(),
      category: (questionData.category || "General").trim(),
      difficulty: (questionData.difficulty || "Medium").trim()
    };

    this.quizEngine.questions.push(newQuestion);

    return {
      success: true,
      message: "Question added successfully!",
      question: newQuestion
    };
  }

  updateQuestion(id, updatedData) {
    const numId = Number(id);
    const index = this.quizEngine.questions.findIndex(q => q.id === numId);

    if (index === -1) {
      return {
        success: false,
        error: `Question with ID ${id} not found.`
      };
    }

    const mergedData = {
      ...this.quizEngine.questions[index],
      ...updatedData
    };

    const validation = this.validateQuestionData(mergedData);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors[0],
        errors: validation.errors
      };
    }

    const updated = {
      id: numId,
      question: mergedData.question.trim(),
      options: mergedData.options.map(opt => (typeof opt === "string" ? opt.trim() : opt)),
      correctAnswer: Number(mergedData.correctAnswer),
      explanation: (mergedData.explanation || "").trim(),
      category: (mergedData.category || "General").trim(),
      difficulty: (mergedData.difficulty || "Medium").trim()
    };

    this.quizEngine.questions[index] = updated;

    return {
      success: true,
      message: "Question updated successfully!",
      question: updated
    };
  }

  deleteQuestion(id) {
    const numId = Number(id);
    const initialLen = this.quizEngine.questions.length;
    this.quizEngine.questions = this.quizEngine.questions.filter(q => q.id !== numId);

    if (this.quizEngine.questions.length === initialLen) {
      return {
        success: false,
        error: `Question with ID ${id} not found.`
      };
    }

    return {
      success: true,
      message: `Question #${id} deleted successfully.`
    };
  }

  // ==================== QUIZ MANAGEMENT ====================

  addQuiz(quizData) {
    if (!quizData.title || quizData.title.trim().length < 3) {
      return { success: false, error: "Quiz title must be at least 3 characters." };
    }

    const newQuiz = {
      id: `quiz-${Date.now().toString(36)}`,
      title: quizData.title.trim(),
      category: quizData.category || "All",
      difficulty: quizData.difficulty || "Medium",
      durationMinutes: Number(quizData.durationMinutes) || 5,
      questionCount: Number(quizData.questionCount) || 5,
      isActive: quizData.isActive !== false,
      description: quizData.description ? quizData.description.trim() : `Assessment covering ${quizData.category || "Computer Science"}.`
    };

    this.quizEngine.quizzes.push(newQuiz);

    return {
      success: true,
      message: "Quiz created successfully!",
      quiz: newQuiz
    };
  }

  updateQuiz(id, quizData) {
    const index = this.quizEngine.quizzes.findIndex(q => q.id === id);
    if (index === -1) {
      return { success: false, error: "Quiz not found." };
    }

    const current = this.quizEngine.quizzes[index];
    const updated = {
      ...current,
      ...quizData,
      title: quizData.title ? quizData.title.trim() : current.title,
      durationMinutes: quizData.durationMinutes !== undefined ? Number(quizData.durationMinutes) : current.durationMinutes,
      questionCount: quizData.questionCount !== undefined ? Number(quizData.questionCount) : current.questionCount,
      isActive: quizData.isActive !== undefined ? Boolean(quizData.isActive) : current.isActive
    };

    this.quizEngine.quizzes[index] = updated;

    return {
      success: true,
      message: "Quiz updated successfully!",
      quiz: updated
    };
  }

  toggleQuizStatus(id) {
    const quiz = this.quizEngine.quizzes.find(q => q.id === id);
    if (!quiz) {
      return { success: false, error: "Quiz not found." };
    }

    quiz.isActive = !quiz.isActive;
    return {
      success: true,
      message: `Quiz "${quiz.title}" is now ${quiz.isActive ? "Active" : "Inactive"}.`,
      isActive: quiz.isActive
    };
  }

  deleteQuiz(id) {
    const initialLen = this.quizEngine.quizzes.length;
    this.quizEngine.quizzes = this.quizEngine.quizzes.filter(q => q.id !== id);

    if (this.quizEngine.quizzes.length === initialLen) {
      return { success: false, error: "Quiz not found." };
    }

    return { success: true, message: "Quiz deleted successfully." };
  }

  // ==================== DASHBOARD STATS & RESET ====================

  resetToDefaults() {
    this.quizEngine.initializeData(DEFAULT_QUESTIONS, DEFAULT_QUIZZES);
    return {
      success: true,
      message: `Restored ${DEFAULT_QUESTIONS.length} questions and ${DEFAULT_QUIZZES.length} quizzes.`,
      questionCount: this.quizEngine.questions.length,
      quizCount: this.quizEngine.quizzes.length
    };
  }

  getDashboardStats() {
    const questions = this.quizEngine.questions;
    const attempts = this.quizEngine.attempts;
    const quizzes = this.quizEngine.quizzes;
    const totalStudents = this.authManager ? this.authManager.getStudentCount() : 1;

    const totalQuestions = questions.length;
    const totalQuizzes = quizzes.length;
    const totalAttempts = attempts.length;
    
    let averageScore = 0;
    let passCount = 0;

    if (totalAttempts > 0) {
      const sumPercentage = attempts.reduce((acc, att) => acc + att.summary.percentage, 0);
      averageScore = Number((sumPercentage / totalAttempts).toFixed(1));
      passCount = attempts.filter(att => att.summary.isPassed).length;
    }

    const categoryBreakdown = {};
    questions.forEach(q => {
      categoryBreakdown[q.category] = (categoryBreakdown[q.category] || 0) + 1;
    });

    return {
      totalStudents,
      totalQuizzes,
      totalQuestions,
      totalAttempts,
      averageScore,
      passRate: totalAttempts > 0 ? Number(((passCount / totalAttempts) * 100).toFixed(1)) : 0,
      categoryBreakdown,
      recentAttempts: attempts.slice(0, 8)
    };
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { AdminManager };
}
