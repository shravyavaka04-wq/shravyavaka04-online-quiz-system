/**
 * Admin Panel Management Module (CRUD, Stats, and Question Editor)
 */

const Admin = {
  questions: [],
  editingId: null,
  searchQuery: "",
  categoryFilter: "All",

  async init() {
    await this.loadStats();
    await this.loadQuestions();
  },

  async loadStats() {
    try {
      const res = await fetch("/api/admin/stats");
      const data = await res.json();
      if (data.success && data.stats) {
        const s = data.stats;
        document.getElementById("adminStatQuestions").innerText = s.totalQuestions;
        document.getElementById("adminStatAttempts").innerText = s.totalAttempts;
        document.getElementById("adminStatAvgScore").innerText = `${s.averageScore}%`;
        document.getElementById("adminStatPassRate").innerText = `${s.passRate}%`;
      }
    } catch (e) {
      console.warn("Error fetching stats:", e);
    }
  },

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
            <button class="btn btn-sm btn-danger" onclick="Admin.deleteQuestion(${q.id})">🗑️ Delete</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  },

  openAddModal() {
    this.editingId = null;
    document.getElementById("modalQuestionTitle").innerText = "Add New Question";
    document.getElementById("qFormText").value = "";
    document.getElementById("qFormOpt0").value = "";
    document.getElementById("qFormOpt1").value = "";
    document.getElementById("qFormOpt2").value = "";
    document.getElementById("qFormOpt3").value = "";
    document.getElementById("qFormCorrect").value = "0";
    document.getElementById("qFormCategory").value = "DevOps";
    document.getElementById("qFormDifficulty").value = "Easy";
    document.getElementById("qFormExplanation").value = "";

    document.getElementById("questionModal").classList.add("active");
  },

  openEditModal(id) {
    const q = this.questions.find(item => item.id === id);
    if (!q) return;

    this.editingId = id;
    document.getElementById("modalQuestionTitle").innerText = `Edit Question #${id}`;
    document.getElementById("qFormText").value = q.question || "";
    document.getElementById("qFormOpt0").value = q.options[0] || "";
    document.getElementById("qFormOpt1").value = q.options[1] || "";
    document.getElementById("qFormOpt2").value = q.options[2] || "";
    document.getElementById("qFormOpt3").value = q.options[3] || "";
    document.getElementById("qFormCorrect").value = q.correctAnswer.toString();
    document.getElementById("qFormCategory").value = q.category || "DevOps";
    document.getElementById("qFormDifficulty").value = q.difficulty || "Medium";
    document.getElementById("qFormExplanation").value = q.explanation || "";

    document.getElementById("questionModal").classList.add("active");
  },

  closeModal() {
    document.getElementById("questionModal").classList.remove("active");
    this.editingId = null;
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
      alert("Please provide a question and at least 2 options.");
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
      if (this.editingId) {
        res = await fetch(`/api/admin/questions/${this.editingId}`, {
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
        alert(this.editingId ? "Question updated!" : "Question added successfully!");
      } else {
        alert(data.error || "Failed to save question.");
      }
    } catch (e) {
      alert("Error saving question: " + e.message);
    }
  },

  async deleteQuestion(id) {
    if (!confirm(`Are you sure you want to delete Question #${id}?`)) return;

    try {
      const res = await fetch(`/api/admin/questions/${id}`, {
        method: "DELETE"
      });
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
    if (!confirm("Reset all questions back to the default question bank?")) return;

    try {
      const res = await fetch("/api/admin/reset", {
        method: "POST"
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        await this.loadQuestions();
        await this.loadStats();
      }
    } catch (e) {
      alert("Error resetting questions: " + e.message);
    }
  }
};

window.Admin = Admin;
