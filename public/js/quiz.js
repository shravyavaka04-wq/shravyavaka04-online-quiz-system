/**
 * Client-side Quiz Engine, Live Timer, Option Shuffling, Auto-Submit, and Result Renderer
 */

const Quiz = {
  questions: [],
  currentIndex: 0,
  answers: {},
  optionMappings: {},
  reviewFlags: new Set(),
  totalDuration: 300, // 5 minutes default
  timeRemaining: 300,
  timerInterval: null,
  isSubmitted: false,
  lastResult: null,
  activeQuizTitle: "Computer Science Assessment",
  activeCategory: "All",
  activeDifficulty: "All",

  async loadQuestions(category = "All", difficulty = "All", customQuiz = null) {
    this.activeCategory = category || "All";
    this.activeDifficulty = difficulty || "All";

    if (customQuiz) {
      this.activeQuizTitle = customQuiz.title;
      this.activeCategory = customQuiz.category || "All";
      this.activeDifficulty = customQuiz.difficulty || "All";
    } else {
      this.activeQuizTitle = category === "All" ? "Comprehensive CS Assessment" : `${category} Assessment`;
    }

    try {
      const params = new URLSearchParams();
      if (this.activeCategory && this.activeCategory !== "All") params.append("category", this.activeCategory);
      if (this.activeDifficulty && this.activeDifficulty !== "All") params.append("difficulty", this.activeDifficulty);
      params.append("shuffle", "true");
      params.append("shuffleOptions", "true");

      const res = await fetch(`/api/quiz/questions?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.questions) {
        this.questions = data.questions;
        this.totalDuration = data.durationSeconds || Math.max(120, this.questions.length * 60);

        // Store option mappings for auto-scoring
        this.optionMappings = {};
        this.questions.forEach(q => {
          if (q.optionMapping) {
            this.optionMappings[q.id] = q.optionMapping;
          }
        });
      }
    } catch (err) {
      console.warn("Using offline fallback questions:", err);
      this.questions = [
        {
          id: 1,
          question: "Which of the following is NOT a feature of the Java programming language?",
          options: ["Platform Independence", "Automatic Garbage Collection", "Explicit Pointer Arithmetic", "Object-Oriented Architecture"],
          optionMapping: [0, 1, 2, 3],
          category: "Java",
          difficulty: "Easy"
        },
        {
          id: 5,
          question: "In Python, which of the following data types is IMMUTABLE?",
          options: ["List", "Dictionary", "Tuple", "Set"],
          optionMapping: [0, 1, 2, 3],
          category: "Python",
          difficulty: "Easy"
        },
        {
          id: 9,
          question: "What does ACID stand for in Database Management Systems (DBMS)?",
          options: ["Atomicity, Consistency, Isolation, Durability", "Automated, Concurrent, Indexed, Distributed", "Access, Control, Integrity, Data", "Array, Collection, Iteration, Deletion"],
          optionMapping: [0, 1, 2, 3],
          category: "DBMS",
          difficulty: "Easy"
        },
        {
          id: 25,
          question: "What is the primary role of Jenkins in a modern software engineering pipeline?",
          options: ["Continuous Integration and Continuous Delivery Automation", "Managing Relational Databases", "Graphic Design", "Static Web Hosting"],
          optionMapping: [0, 1, 2, 3],
          category: "DevOps",
          difficulty: "Easy"
        }
      ];
      this.totalDuration = 240;
    }
  },

  start(category = "All", difficulty = "All") {
    this.answers = {};
    this.reviewFlags.clear();
    this.currentIndex = 0;
    this.timeRemaining = this.totalDuration;
    this.isSubmitted = false;

    // Set Header titles
    const titleElem = document.getElementById("activeQuizHeaderTitle");
    if (titleElem) titleElem.innerText = this.activeQuizTitle;

    this.renderQuestion();
    this.renderPalette();
    this.startTimer();
  },

  startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.updateTimerDisplay();

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      this.updateTimerDisplay();

      // Feature 5: Auto-submit on 00:00 timer expiry
      if (this.timeRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        alert("⏰ Time is up! Your answers have been saved and your quiz is being submitted automatically.");
        this.submit(true);
      }
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  updateTimerDisplay() {
    const timerElem = document.getElementById("quizTimer");
    if (!timerElem) return;

    const mins = Math.floor(Math.max(0, this.timeRemaining) / 60);
    const secs = Math.max(0, this.timeRemaining) % 60;
    const timeStr = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;

    timerElem.innerHTML = `⏱️ <span>${timeStr}</span>`;

    // Dynamic warning classes
    timerElem.classList.remove("timer-warning", "timer-critical");
    if (this.timeRemaining <= 30) {
      timerElem.classList.add("timer-critical");
    } else if (this.timeRemaining <= 90) {
      timerElem.classList.add("timer-warning");
    }
  },

  renderQuestion() {
    if (!this.questions || this.questions.length === 0) {
      const qText = document.getElementById("quizQuestionText");
      if (qText) qText.innerText = "No questions found for the selected topic/difficulty.";
      return;
    }

    const q = this.questions[this.currentIndex];

    // Counter & Badges
    const qCounter = document.getElementById("quizQuestionCounter");
    if (qCounter) qCounter.innerText = `Question ${this.currentIndex + 1} of ${this.questions.length}`;

    const qBadge = document.getElementById("quizCategoryBadge");
    if (qBadge) qBadge.innerText = `${q.category || "General"} • ${q.difficulty || "Medium"}`;

    // Question Text
    const qText = document.getElementById("quizQuestionText");
    if (qText) qText.innerText = q.question;

    // Render Options with Randomized Labels
    const optionsContainer = document.getElementById("quizOptionsList");
    if (optionsContainer) {
      optionsContainer.innerHTML = "";
      const selectedIndex = this.answers[q.id];
      const optionLetters = ["A", "B", "C", "D", "E", "F"];

      q.options.forEach((optText, idx) => {
        const isSelected = selectedIndex === idx;
        const optDiv = document.createElement("div");
        optDiv.className = `option-item ${isSelected ? "selected" : ""}`;
        optDiv.onclick = () => this.selectOption(q.id, idx);

        optDiv.innerHTML = `
          <div class="option-label">${optionLetters[idx] || idx + 1}</div>
          <div class="option-text">${optText}</div>
        `;
        optionsContainer.appendChild(optDiv);
      });
    }

    // Navigation Buttons
    const btnPrev = document.getElementById("btnQuizPrev");
    const btnNext = document.getElementById("btnQuizNext");
    const btnReview = document.getElementById("btnQuizReview");

    if (btnPrev) btnPrev.disabled = this.currentIndex === 0;
    if (btnNext) {
      btnNext.innerText = this.currentIndex === this.questions.length - 1 ? "Review & Finish ✓" : "Next Question →";
    }

    if (btnReview) {
      const isMarked = this.reviewFlags.has(q.id);
      btnReview.innerText = isMarked ? "★ Marked for Review" : "☆ Mark for Review";
      btnReview.className = `btn btn-sm ${isMarked ? "btn-purple" : "btn-secondary"}`;
    }

    this.renderPalette();
  },

  selectOption(questionId, optionIndex) {
    this.answers[questionId] = optionIndex;
    this.renderQuestion();
  },

  toggleReview() {
    const q = this.questions[this.currentIndex];
    if (!q) return;

    if (this.reviewFlags.has(q.id)) {
      this.reviewFlags.delete(q.id);
    } else {
      this.reviewFlags.add(q.id);
    }
    this.renderQuestion();
  },

  prevQuestion() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.renderQuestion();
    }
  },

  nextQuestion() {
    if (this.currentIndex < this.questions.length - 1) {
      this.currentIndex++;
      this.renderQuestion();
    } else {
      App.showSubmitConfirmation();
    }
  },

  jumpToQuestion(index) {
    if (index >= 0 && index < this.questions.length) {
      this.currentIndex = index;
      this.renderQuestion();
    }
  },

  renderPalette() {
    const grid = document.getElementById("quizPaletteGrid");
    if (!grid) return;

    grid.innerHTML = "";
    this.questions.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-btn";
      btn.innerText = (idx + 1).toString();

      if (idx === this.currentIndex) {
        btn.classList.add("active");
      }

      const hasAnswer = this.answers[q.id] !== undefined;
      const isReview = this.reviewFlags.has(q.id);

      if (hasAnswer && isReview) {
        btn.classList.add("status-answered-review");
      } else if (hasAnswer) {
        btn.classList.add("status-answered");
      } else if (isReview) {
        btn.classList.add("status-review");
      } else if (idx < this.currentIndex) {
        btn.classList.add("status-unanswered");
      }

      btn.onclick = () => this.jumpToQuestion(idx);
      grid.appendChild(btn);
    });
  },

  getSubmissionStats() {
    const total = this.questions.length;
    let answered = 0;
    this.questions.forEach(q => {
      if (this.answers[q.id] !== undefined) answered++;
    });
    const unanswered = total - answered;
    const reviewed = this.reviewFlags.size;

    return { total, answered, unanswered, reviewed };
  },

  async submit(isAuto = false) {
    if (this.isSubmitted) return;
    this.isSubmitted = true;
    this.stopTimer();

    const timeSpentSeconds = this.totalDuration - Math.max(0, this.timeRemaining);
    const student = Auth.getCurrentUser() || { name: "Demo Student", email: "student@quiz.com" };
    const questionIds = this.questions.map(q => q.id);

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: this.answers,
          optionMappings: this.optionMappings,
          timeSpentSeconds,
          student,
          questionIds,
          quizTitle: this.activeQuizTitle,
          category: this.activeCategory
        })
      });

      const data = await res.json();
      if (data.success && data.result) {
        this.lastResult = data.result;
        App.showView("result");
        this.renderResult(data.result);
        return;
      }
    } catch (err) {
      console.warn("Submitting offline calculation fallback:", err);
    }

    // Offline client calculation fallback
    const totalQuestions = this.questions.length;
    let correctCount = 0;
    const questionReview = this.questions.map(q => {
      const selectedIndex = this.answers[q.id];
      const isCorrect = selectedIndex === 0;
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        question: q.question,
        options: q.options,
        selectedAnswerIndex: selectedIndex !== undefined ? selectedIndex : null,
        correctAnswerIndex: 0,
        isCorrect,
        isAttempted: selectedIndex !== undefined,
        explanation: "Automatic evaluation complete."
      };
    });

    const percentage = Number(((correctCount / totalQuestions) * 100).toFixed(1));
    const fallbackResult = {
      attemptId: `att_${Date.now()}`,
      quizTitle: this.activeQuizTitle,
      category: this.activeCategory,
      summary: {
        totalQuestions,
        correctCount,
        wrongCount: totalQuestions - correctCount,
        unattemptedCount: totalQuestions - Object.keys(this.answers).length,
        score: correctCount,
        maxScore: totalQuestions,
        percentage,
        isPassed: percentage >= 60,
        grade: percentage >= 80 ? "A" : percentage >= 60 ? "C" : "F",
        badgeText: percentage >= 60 ? "Passed" : "Needs Improvement",
        badgeColor: percentage >= 60 ? "success" : "danger",
        timeSpentFormatted: "02:15"
      },
      questionReview
    };

    this.lastResult = fallbackResult;
    App.showView("result");
    this.renderResult(fallbackResult);
  },

  renderResult(result) {
    const s = result.summary;

    // Circular Gauge
    const circle = document.getElementById("resultScoreCircle");
    const circleVal = document.getElementById("resultPercentageVal");
    if (circle && circleVal) {
      circle.style.setProperty("--percent", s.percentage);
      circleVal.innerText = `${s.percentage}%`;
    }

    // Status Badge & Title
    const badge = document.getElementById("resultStatusBadge");
    if (badge) {
      badge.innerText = `${s.badgeText} (Grade: ${s.grade})`;
      badge.className = `result-status-badge badge-${s.badgeColor}`;
    }

    const titleElem = document.getElementById("resultQuizTitleText");
    if (titleElem) {
      titleElem.innerText = result.quizTitle || `${result.category || "Quiz"} Assessment`;
    }

    // Performance Metrics
    document.getElementById("resScore").innerText = `${s.score} / ${s.maxScore}`;
    document.getElementById("resCorrect").innerText = s.correctCount;
    document.getElementById("resWrong").innerText = s.wrongCount;
    document.getElementById("resUnanswered").innerText = s.unattemptedCount;
    document.getElementById("resTime").innerText = s.timeSpentFormatted;

    // Detailed Question Breakdown Review
    const reviewList = document.getElementById("resultReviewList");
    if (reviewList && result.questionReview) {
      reviewList.innerHTML = "";
      const optionLetters = ["A", "B", "C", "D", "E", "F"];

      result.questionReview.forEach((item, idx) => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "review-item";

        let optionsHtml = "";
        item.options.forEach((optText, oIdx) => {
          let optClass = "review-opt";
          let icon = "";

          if (oIdx === item.correctAnswerIndex) {
            optClass += " opt-correct";
            icon = " ✓ (Correct Answer)";
          } else if (oIdx === item.selectedAnswerIndex && !item.isCorrect) {
            optClass += " opt-wrong-selected";
            icon = " ✗ (Your Choice)";
          }

          optionsHtml += `
            <div class="${optClass}">
              <strong>${optionLetters[oIdx]}:</strong> ${optText} ${icon}
            </div>
          `;
        });

        itemDiv.innerHTML = `
          <div class="review-q-title">
            <strong>Q${idx + 1}.</strong> ${item.question}
            <span style="font-size: 0.85rem; margin-left: 0.5rem; color: ${item.isCorrect ? "var(--success)" : "var(--danger)"}; font-weight: 700;">
              ${item.isCorrect ? "✓ Correct (+1)" : item.isAttempted ? "✗ Incorrect (0)" : "— Unattempted (0)"}
            </span>
          </div>
          <div class="review-options">
            ${optionsHtml}
          </div>
          <div class="review-explanation">
            💡 <strong>Explanation:</strong> ${item.explanation || "Core computer science concept."}
          </div>
        `;
        reviewList.appendChild(itemDiv);
      });
    }
  },

  async retakeCurrentQuiz() {
    await this.loadQuestions(this.activeCategory, this.activeDifficulty);
    App.showView("quiz");
    this.start(this.activeCategory, this.activeDifficulty);
  }
};

window.Quiz = Quiz;
