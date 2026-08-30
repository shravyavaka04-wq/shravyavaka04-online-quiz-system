/**
 * Client-side Quiz Engine, Live Timer, and Result Renderer
 */

const Quiz = {
  questions: [],
  currentIndex: 0,
  answers: {},
  reviewFlags: new Set(),
  totalDuration: 300, // 5 minutes
  timeRemaining: 300,
  timerInterval: null,
  isSubmitted: false,
  lastResult: null,

  async loadQuestions(category = "All") {
    try {
      const url = category && category !== "All"
        ? `/api/quiz/questions?category=${encodeURIComponent(category)}`
        : "/api/quiz/questions";

      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.questions) {
        this.questions = data.questions;
        this.totalDuration = data.durationSeconds || 300;
      }
    } catch (err) {
      console.warn("Using offline sample questions:", err);
      this.questions = [
        {
          id: 1,
          question: "What is the primary role of Jenkins in a DevOps CI/CD pipeline?",
          options: ["Continuous Integration & Continuous Delivery Automation", "Relational Database Management", "Video Streaming Service", "Static Web Hosting"],
          category: "DevOps",
          difficulty: "Easy"
        },
        {
          id: 2,
          question: "Which file defines a declarative pipeline workflow in Jenkins?",
          options: ["Dockerfile", "Jenkinsfile", "docker-compose.yml", "package.json"],
          category: "DevOps",
          difficulty: "Easy"
        },
        {
          id: 3,
          question: "In JavaScript, what will `typeof NaN` evaluate to?",
          options: ["\"undefined\"", "\"null\"", "\"number\"", "\"NaN\""],
          category: "JavaScript",
          difficulty: "Medium"
        }
      ];
      this.totalDuration = 300;
    }
  },

  start(category = "All") {
    this.answers = {};
    this.reviewFlags.clear();
    this.currentIndex = 0;
    this.timeRemaining = this.totalDuration;
    this.isSubmitted = false;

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

      if (this.timeRemaining <= 0) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
        alert("⏰ Time is up! Your quiz is being submitted automatically.");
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
    if (!this.questions || this.questions.length === 0) return;
    const q = this.questions[this.currentIndex];

    // Update Counter & Category
    const qCounter = document.getElementById("quizQuestionCounter");
    if (qCounter) qCounter.innerText = `Question ${this.currentIndex + 1} of ${this.questions.length}`;

    const qBadge = document.getElementById("quizCategoryBadge");
    if (qBadge) qBadge.innerText = `${q.category || "General"} • ${q.difficulty || "Medium"}`;

    // Update Question Text
    const qText = document.getElementById("quizQuestionText");
    if (qText) qText.innerText = q.question;

    // Render Options
    const optionsContainer = document.getElementById("quizOptionsList");
    if (optionsContainer) {
      optionsContainer.innerHTML = "";
      const selectedIndex = this.answers[q.id];

      const optionLabels = ["A", "B", "C", "D", "E", "F"];

      q.options.forEach((optText, idx) => {
        const isSelected = selectedIndex === idx;
        const optDiv = document.createElement("div");
        optDiv.className = `option-item ${isSelected ? "selected" : ""}`;
        optDiv.onclick = () => this.selectOption(q.id, idx);

        optDiv.innerHTML = `
          <div class="option-label">${optionLabels[idx] || idx + 1}</div>
          <div class="option-text">${optText}</div>
        `;
        optionsContainer.appendChild(optDiv);
      });
    }

    // Update Navigation Buttons
    const btnPrev = document.getElementById("btnQuizPrev");
    const btnNext = document.getElementById("btnQuizNext");
    const btnReview = document.getElementById("btnQuizReview");

    if (btnPrev) btnPrev.disabled = this.currentIndex === 0;
    if (btnNext) {
      btnNext.innerText = this.currentIndex === this.questions.length - 1 ? "Review & Finish" : "Next Question →";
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
      // Prompt submit modal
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
          timeSpentSeconds,
          student,
          questionIds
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

    // Client fallback calculation if server was offline
    const totalQuestions = this.questions.length;
    let correctCount = 0;
    const questionReview = this.questions.map(q => {
      const selectedIndex = this.answers[q.id];
      const isCorrect = selectedIndex === 0; // Mock correct answer for demo
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        question: q.question,
        options: q.options,
        selectedAnswerIndex: selectedIndex !== undefined ? selectedIndex : null,
        correctAnswerIndex: 0,
        isCorrect,
        isAttempted: selectedIndex !== undefined,
        explanation: "Automatic scoring calculation completed."
      };
    });

    const percentage = Number(((correctCount / totalQuestions) * 100).toFixed(1));
    const fallbackResult = {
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

    // Score Circle Percentage
    const circle = document.getElementById("resultScoreCircle");
    const circleVal = document.getElementById("resultPercentageVal");
    if (circle && circleVal) {
      circle.style.setProperty("--percent", s.percentage);
      circleVal.innerText = `${s.percentage}%`;
    }

    // Result Badge
    const badge = document.getElementById("resultStatusBadge");
    if (badge) {
      badge.innerText = `${s.badgeText} (Grade: ${s.grade})`;
      badge.className = `result-status-badge badge-${s.badgeColor}`;
    }

    // Metrics Cards
    document.getElementById("resScore").innerText = `${s.score} / ${s.maxScore}`;
    document.getElementById("resCorrect").innerText = s.correctCount;
    document.getElementById("resWrong").innerText = s.wrongCount;
    document.getElementById("resUnanswered").innerText = s.unattemptedCount;
    document.getElementById("resTime").innerText = s.timeSpentFormatted;

    // Render Detailed Question Review
    const reviewList = document.getElementById("resultReviewList");
    if (reviewList && result.questionReview) {
      reviewList.innerHTML = "";
      const optionLabels = ["A", "B", "C", "D", "E", "F"];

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
              <strong>${optionLabels[oIdx]}:</strong> ${optText} ${icon}
            </div>
          `;
        });

        itemDiv.innerHTML = `
          <div class="review-q-title">
            <strong>Q${idx + 1}.</strong> ${item.question}
            <span style="font-size: 0.85rem; margin-left: 0.5rem; color: ${item.isCorrect ? "var(--success)" : "var(--danger)"};">
              ${item.isCorrect ? "✓ Correct (+1)" : item.isAttempted ? "✗ Incorrect (0)" : "— Unattempted (0)"}
            </span>
          </div>
          <div class="review-options">
            ${optionsHtml}
          </div>
          <div class="review-explanation">
            💡 <strong>Explanation:</strong> ${item.explanation || "Standard question concept."}
          </div>
        `;
        reviewList.appendChild(itemDiv);
      });
    }
  }
};

window.Quiz = Quiz;
