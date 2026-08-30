/**
 * Admin Panel Management Module (KPI Analytics, Quiz Manager, and Question Bank CRUD)
 */

const Admin = {
  activeTab: "stats",
  questions: [],
  quizzes: [],
  editingQuestionId: null,
  editingQuizId: null,
  searchQuery: "",
  categoryFilter: "All",

  async init() {
    await this.loadStats();
    await this.loadQuestions();
    await this.loadQuizzes();
  },

  switchTab(tabName) {
    this.activeTab = tabName;
    const tabBtns = document.querySelectorAll(".admin-tab-btn");
    tabBtns.forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-admin-tab") === tabName);
    });

    document.getElementById("adminTabStats").style.display = tabName === "stats" ? "block" : "none";
    document.getElementById("adminTabQuizzes").style.display = tabName === "quizzes" ? "block" : "none";
    document.getElementById("adminTabQuestions").style.display = tabName === "questions" ? "block" : "none";
    document.getElementById("adminTabAttempts").style.display = tabName === "attempts" ? "block" : "none";
  },

  async loadStats() {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.success && data.stats) {
        const s = data.stats;
        document.getElementById("adminStatStudents").innerText = s.totalStudents || 0;
        document.getElementById("adminStatQuizzes").innerText = s.totalQuizzes || 0;
        document.getElementById("adminStatQuestions").innerText = s.totalQuestions || 0;
        document.getElementById("adminStatAttempts").innerText = s.totalAttempts || 0;
        document.getElementById("adminStatAvgScore").innerText = `${s.averageScore}%`;
        document.getElementById("adminStatPassRate").innerText = `${s.passRate}%`;

        this.renderRecentAttemptsTable(s.recentAttempts || []);
      }
    } catch (e) {
      console.warn("Error fetching admin stats:", e);
    }
  },

  // ==================== QUIZ MANAGEMENT ====================

  async loadQuizzes() {
    try {
      const res = await fetch("/api/admin/quizzes");
      const data = await res.json();
      if (data.success && data.quizzes) {
        this.quizzes = data.quizzes;
        this.renderQuizzesTable();
      }
    } catch (e) {
      console.warn("Error fetching quizzes:", e);
    }
  },

  renderQuizzesTable() {
    const tbody = document.getElementById("adminQuizzesTbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    if (this.quizzes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2.5rem;">No quizzes found. Click "Create New Quiz" to add one.</td></tr>`;
      return;
    }

    this.quizzes.forEach(quiz => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${quiz.id}</strong></td>
        <td>
          <div style="font-weight: 700;">${quiz.title}</div>
          <small style="color: var(--slate-600);">${quiz.description || "Custom assessment quiz"}</small>
        </td>
        <td><span class="question-badge">${quiz.category}</span></td>
        <td><span class="ci-badge">${quiz.difficulty}</span></td>
        <td>⏱️ ${quiz.durationMinutes} mins (${quiz.questionCount} Qs)</td>
        <td>
          <span class="result-status-badge ${quiz.isActive !== false ? "badge-success" : "badge-danger"}" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">
            ${quiz.isActive !== false ? "Active" : "Inactive"}
          </span>
        </td>
        <td>
          <div style="display: flex; gap: 0.4rem;">
            <button class="btn btn-sm ${quiz.isActive !== false ? "btn-secondary" : "btn-success"}" onclick="Admin.toggleQuiz('${quiz.id}')">
              ${quiz.isActive !== false ? "Deactivate" : "Activate"}
            </button>
            <button class="btn btn-sm btn-secondary" onclick="Admin.openEditQuizModal('${quiz.id}')">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" onclick="Admin.deleteQuiz('${quiz.id}')">🗑️</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  },

  openAddQuizModal() {
    this.editingQuizId = null;
    document.getElementById("modalQuizFormTitle").innerText = "Create New Quiz";
    document.getElementById("quizFormTitle").value = "";
    document.getElementById("quizFormCategory").value = "Java";
    document.getElementById("quizFormDifficulty").value = "Medium";
    document.getElementById("quizFormDuration").value = "5";
    document.getElementById("quizFormCount").value = "5";
    document.getElementById("quizFormDesc").value = "";
    document.getElementById("quizFormActive").checked = true;

    document.getElementById("quizModal").classList.add("active");
  },

  openEditQuizModal(id) {
    const quiz = this.quizzes.find(q => q.id === id);
    if (!quiz) return;

    this.editingQuizId = id;
    document.getElementById("modalQuizFormTitle").innerText = `Edit Quiz: ${quiz.title}`;
    document.getElementById("quizFormTitle").value = quiz.title || "";
    document.getElementById("quizFormCategory").value = quiz.category || "Java";
    document.getElementById("quizFormDifficulty").value = quiz.difficulty || "Medium";
    document.getElementById("quizFormDuration").value = quiz.durationMinutes || "5";
    document.getElementById("quizFormCount").value = quiz.questionCount || "5";
    document.getElementById("quizFormDesc").value = quiz.description || "";
    document.getElementById("quizFormActive").checked = quiz.isActive !== false;

    document.getElementById("quizModal").classList.add("active");
  },

  closeQuizModal() {
    document.getElementById("quizModal").classList.remove("active");
    this.editingQuizId = null;
  },

  async saveQuizForm(e) {
    if (e) e.preventDefault();

    const title = document.getElementById("quizFormTitle").value.trim();
    const category = document.getElementById("quizFormCategory").value;
    const difficulty = document.getElementById("quizFormDifficulty").value;
    const durationMinutes = Number(document.getElementById("quizFormDuration").value);
    const questionCount = Number(document.getElementById("quizFormCount").value);
    const description = document.getElementById("quizFormDesc").value.trim();
    const isActive = document.getElementById("quizFormActive").checked;

    if (!title || title.length < 3) {
      alert("Please enter a valid quiz title.");
      return;
    }

    const payload = { title, category, difficulty, durationMinutes, questionCount, description, isActive };

    try {
      let res;
      if (this.editingQuizId) {
        res = await fetch(`/api/admin/quizzes/${this.editingQuizId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/admin/quizzes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (data.success) {
        this.closeQuizModal();
        await this.loadQuizzes();
        await this.loadStats();
        alert(this.editingQuizId ? "Quiz updated!" : "Quiz created successfully!");
      } else {
        alert(data.error || "Failed to save quiz.");
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  },

  async toggleQuiz(id) {
    try {
      const res = await fetch(`/api/admin/quizzes/${id}/toggle`, { method: "PATCH" });
      const data = await res.json();
      if (data.success) {
        await this.loadQuizzes();
      }
    } catch (e) {
      alert("Error toggling quiz: " + e.message);
    }
  },

  async deleteQuiz(id) {
    if (!confirm(`Delete quiz "${id}"?`)) return;
    try {
      const res = await fetch(`/api/admin/quizzes/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await this.loadQuizzes();
        await this.loadStats();
      }
    } catch (e) {
      alert("Error deleting quiz: " + e.message);
    }
  },

  // ==================== QUESTION MANAGEMENT ====================

  async loadQuestions() {
    try {
      const res = await fetch("/api/admin/questions");
      const data = await res.json();
      if (data.success && data.questions) {
        this.questions = data.questions;
        this.renderQuestionsTable();
      }
    } catch (e) {
      console.warn("Error fetching questions:", e);
    }
  },

  filterQuestions(query) {
    this.searchQuery = query ? query.trim().toLowerCase() : "";
    this.renderQuestionsTable();
  },

  filterByCategory(cat) {
    this.categoryFilter = cat || "All";
    this.renderQuestionsTable();
  },

  renderQuestionsTable() {
    const tbody = document.getElementById("adminQuestionsTbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    const filtered = this.questions.filter(q => {
      const matchCat = this.categoryFilter === "All" || q.category.toLowerCase() === this.categoryFilter.toLowerCase();
      if (!matchCat) return false;

      if (!this.searchQuery) return true;
      const qText = (q.question || "").toLowerCase();
      const catText = (q.category || "").toLowerCase();
      const explText = (q.explanation || "").toLowerCase();
      const optionsText = (q.options || []).join(" ").toLowerCase();

      return (
        qText.includes(this.searchQuery) ||
        catText.includes(this.searchQuery) ||
        explText.includes(this.searchQuery) ||
        optionsText.includes(this.searchQuery)
      );
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2.5rem; color: var(--slate-600);">No questions match your filter.</td></tr>`;
      return;
    }

    const optionLetters = ["A", "B", "C", "D", "E", "F"];

    filtered.forEach(q => {
      const tr = document.createElement("tr");
      const correctText = q.options[q.correctAnswer] || `Option ${q.correctAnswer + 1}`;
      const correctLabel = optionLetters[q.correctAnswer] || q.correctAnswer;

      tr.innerHTML = `
        <td><strong>#${q.id}</strong></td>
        <td>
          <div style="font-weight: 600;">${q.question}</div>
          <small style="color: var(--slate-600);">${q.options.length} options • 💡 ${q.explanation ? q.explanation.substring(0, 75) + "..." : "No explanation"}</small>
        </td>
        <td><span class="question-badge">${q.category || "General"}</span></td>
        <td><span class="ci-badge">${q.difficulty || "Medium"}</span></td>
        <td><strong style="color: var(--success);">${correctLabel}:</strong> ${correctText}</td>
        <td>
          <div style="display: flex; gap: 0.4rem;">
            <button class="btn btn-sm btn-secondary" onclick="Admin.openEditModal(${q.id})">✏️ Edit</button>
            <button class="btn btn-sm btn-danger" onclick="Admin.deleteQuestion(${q.id})">🗑️</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  },

  openAddModal() {
    this.editingQuestionId = null;
    document.getElementById("modalQuestionTitle").innerText = "Add New Question";
    document.getElementById("qFormText").value = "";
    document.getElementById("qFormOpt0").value = "";
    document.getElementById("qFormOpt1").value = "";
    document.getElementById("qFormOpt2").value = "";
    document.getElementById("qFormOpt3").value = "";
    document.getElementById("qFormCorrect").value = "0";
    document.getElementById("qFormCategory").value = "Java";
    document.getElementById("qFormDifficulty").value = "Easy";
    document.getElementById("qFormExplanation").value = "";

    document.getElementById("questionModal").classList.add("active");
  },

  openEditModal(id) {
    const q = this.questions.find(item => item.id === id);
    if (!q) return;

    this.editingQuestionId = id;
    document.getElementById("modalQuestionTitle").innerText = `Edit Question #${id}`;
    document.getElementById("qFormText").value = q.question || "";
    document.getElementById("qFormOpt0").value = q.options[0] || "";
    document.getElementById("qFormOpt1").value = q.options[1] || "";
    document.getElementById("qFormOpt2").value = q.options[2] || "";
    document.getElementById("qFormOpt3").value = q.options[3] || "";
    document.getElementById("qFormCorrect").value = q.correctAnswer.toString();
    document.getElementById("qFormCategory").value = q.category || "Java";
    document.getElementById("qFormDifficulty").value = q.difficulty || "Medium";
    document.getElementById("qFormExplanation").value = q.explanation || "";

    document.getElementById("questionModal").classList.add("active");
  },

  closeModal() {
    document.getElementById("questionModal").classList.remove("active");
    this.editingQuestionId = null;
  },

  async saveQuestionForm(event) {
    if (event) event.preventDefault();

    const question = document.getElementById("qFormText").value.trim();
    const opt0 = document.getElementById("qFormOpt0").value.trim();
    const opt1 = document.getElementById("qFormOpt1").value.trim();
    const opt2 = document.getElementById("qFormOpt2").value.trim();
    const opt3 = document.getElementById("qFormOpt3").value.trim();
    const correctAnswer = Number(document.getElementById("qFormCorrect").value);
    const category = document.getElementById("qFormCategory").value;
    const difficulty = document.getElementById("qFormDifficulty").value;
    const explanation = document.getElementById("qFormExplanation").value.trim();

    const options = [opt0, opt1, opt2, opt3].filter(Boolean);

    if (!question || options.length < 2) {
      alert("Please provide a question statement and at least 2 options.");
      return;
    }

    const payload = {
      question,
      options,
      correctAnswer,
      category,
      difficulty,
      explanation
    };

    try {
      let res;
      if (this.editingQuestionId) {
        res = await fetch(`/api/admin/questions/${this.editingQuestionId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/admin/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (data.success) {
        this.closeModal();
        await this.loadQuestions();
        await this.loadStats();
        alert(this.editingQuestionId ? "Question updated!" : "Question added successfully!");
      } else {
        alert(data.error || "Failed to save question.");
      }
    } catch (e) {
      alert("Error saving question: " + e.message);
    }
  },

  async deleteQuestion(id) {
    if (!confirm(`Delete Question #${id}?`)) return;

    try {
      const res = await fetch(`/api/admin/questions/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await this.loadQuestions();
        await this.loadStats();
      } else {
        alert(data.error || "Could not delete question.");
      }
    } catch (e) {
      alert("Error deleting question: " + e.message);
    }
  },

  async resetToDefaults() {
    if (!confirm("Reset all quizzes and questions to default banks?")) return;

    try {
      const res = await fetch("/api/admin/reset", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        await this.loadQuestions();
        await this.loadQuizzes();
        await this.loadStats();
      }
    } catch (e) {
      alert("Error resetting: " + e.message);
    }
  },

  renderRecentAttemptsTable(attempts) {
    const tbody = document.getElementById("adminRecentAttemptsTbody");
    if (!tbody) return;

    tbody.innerHTML = "";
    if (!attempts || attempts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2rem;">No student attempts recorded yet.</td></tr>`;
      return;
    }

    attempts.forEach(att => {
      const dateStr = new Date(att.timestamp).toLocaleString();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${att.student ? att.student.name : "Student"}</strong><br><small style="color: var(--slate-600);">${att.student ? att.student.email : ""}</small></td>
        <td>${att.quizTitle || att.category || "Quiz"}</td>
        <td><strong>${att.summary.score} / ${att.summary.maxScore}</strong></td>
        <td>${att.summary.percentage}% (${att.summary.grade})</td>
        <td><span class="result-status-badge badge-${att.summary.badgeColor}" style="padding: 0.2rem 0.6rem; font-size: 0.75rem;">${att.summary.isPassed ? "Passed" : "Failed"}</span></td>
        <td><small>${dateStr}</small></td>
      `;
      tbody.appendChild(tr);
    });
  }
};

window.Admin = Admin;
