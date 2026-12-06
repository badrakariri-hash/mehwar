/**
 * MEHWAR | مِحور - Application Logic
 * Implements navigation, dynamic rendering, interactive 3-stage quizzes,
 * conditional feedback, and LocalStorage persistence.
 */

/* =========================================================
   Global State Variables
   ========================================================= */
const STORAGE_KEY = "mehwar_quiz_progress_v1";

let currentPage = "home";
let currentFieldId = FIELDS_DATA[0].id;
let currentTopicIndex = 0;

let currentQuizFieldId = null;
let currentQuestionIndex = 0;
let quizScore = 0;
let selectedAnswers = [];
let hasAnsweredCurrent = false;

let savedProgress = loadProgressFromStorage();

/* =========================================================
   Icon Helper (Clean Inline SVGs)
   ========================================================= */
function getIconSvg(name, size = 26) {
    const icons = {
        shield: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
        code: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
        brain: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/></svg>`,
        globe: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
        layers: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
        sparkles: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
        "check-circle": `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        bookmark: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>`,
        "graduation-cap": `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
        check: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
        x: `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
    };
    return icons[name] || icons.sparkles;
}

/* =========================================================
   LocalStorage Persistence
   ========================================================= */
function loadProgressFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object" && parsed.bestScores) {
                return parsed;
            }
        }
    } catch (err) {
        // Fallback if storage is unavailable
    }
    return {
        bestScores: {},
        completedQuizzes: []
    };
}

function saveProgressToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(savedProgress));
    } catch (err) {
        // Ignore storage quota errors gracefully
    }
}

/* =========================================================
   Navigation & Routing
   ========================================================= */
function navigateTo(pageName, options = {}) {
    const validPages = ["home", "explore", "field-detail", "quizzes", "about", "students"];
    if (!validPages.includes(pageName)) {
        pageName = "home";
    }

    currentPage = pageName;

    // Hide all views and show target view
    const views = document.querySelectorAll(".page-view");
    views.forEach((view) => view.classList.remove("active"));

    const targetView = document.getElementById(`view-${pageName}`);
    if (targetView) {
        targetView.classList.add("active");
    }

    // Update active state in top navigation bar
    const navTarget = pageName === "field-detail" ? "explore" : pageName;
    document.querySelectorAll(".nav-link").forEach((link) => {
        if (link.dataset.nav === navTarget) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    // Close mobile menu if open
    closeMobileMenu();

    // Render page-specific content
    if (pageName === "home") {
        renderHomeStats();
    } else if (pageName === "field-detail") {
        if (options.fieldId) {
            currentFieldId = options.fieldId;
            currentTopicIndex = 0;
        }
        renderFieldDetail();
    } else if (pageName === "quizzes") {
        if (options.startFieldId) {
            openQuizStartScreen(options.startFieldId);
        } else {
            showQuizHub();
        }
    }

    // Update URL hash without jumping
    const targetHash = pageName === "field-detail" ? `#field-${currentFieldId}` : `#${pageName}`;
    if (window.location.hash !== targetHash && !options.skipHash) {
        history.pushState(null, "", targetHash);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleHashChange() {
    const hash = window.location.hash.replace("#", "");
    if (!hash || hash === "home") {
        navigateTo("home", { skipHash: true });
    } else if (hash.startsWith("field-")) {
        const fieldId = hash.replace("field-", "");
        const exists = FIELDS_DATA.some((f) => f.id === fieldId);
        if (exists) {
            navigateTo("field-detail", { fieldId, skipHash: true });
        } else {
            navigateTo("explore", { skipHash: true });
        }
    } else {
        navigateTo(hash, { skipHash: true });
    }
}

function closeMobileMenu() {
    const nav = document.getElementById("main-nav");
    const btn = document.getElementById("mobile-menu-btn");
    if (nav && btn) {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
    }
}

/* =========================================================
   Home & Explore Rendering
   ========================================================= */
function createFieldCardElement(field) {
    const card = document.createElement("article");
    card.className = `field-card ${field.colorClass}`;
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `استكشف مجال ${field.title}`);

    card.innerHTML = `
        <div class="field-card-top">
            <div class="field-icon-badge">${getIconSvg(field.icon, 28)}</div>
            <h3 class="field-card-title">${field.title}</h3>
            <p class="field-card-desc">${field.shortDesc}</p>
        </div>
        <div class="field-card-footer">
            <span class="field-topics-count">${field.topics.length} مواضيع تعليمية</span>
            <button type="button" class="btn-card-action">استكشف المجال</button>
        </div>
    `;

    const openField = () => navigateTo("field-detail", { fieldId: field.id });
    card.addEventListener("click", openField);
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openField();
        }
    });

    return card;
}

function renderHomePage() {
    const homeFieldsGrid = document.getElementById("home-fields-grid");
    const exploreFieldsGrid = document.getElementById("explore-fields-grid");
    const featuresGrid = document.getElementById("home-features-grid");

    if (homeFieldsGrid) {
        homeFieldsGrid.innerHTML = "";
        FIELDS_DATA.forEach((field) => {
            homeFieldsGrid.appendChild(createFieldCardElement(field));
        });
    }

    if (exploreFieldsGrid) {
        exploreFieldsGrid.innerHTML = "";
        FIELDS_DATA.forEach((field) => {
            exploreFieldsGrid.appendChild(createFieldCardElement(field));
        });
    }

    if (featuresGrid) {
        featuresGrid.innerHTML = "";
        PLATFORM_FEATURES.forEach((feature) => {
            const card = document.createElement("div");
            card.className = "feature-card";
            card.innerHTML = `
                <div class="feature-icon">${getIconSvg(feature.icon, 24)}</div>
                <h3 class="feature-title">${feature.title}</h3>
                <p class="feature-desc">${feature.description}</p>
            `;
            featuresGrid.appendChild(card);
        });
    }

    renderHomeStats();
}

function renderHomeStats() {
    const statsGrid = document.getElementById("home-stats-grid");
    if (!statsGrid) return;

    const totalFields = FIELDS_DATA.length;
    const totalTopics = FIELDS_DATA.reduce((sum, f) => sum + f.topics.length, 0);
    const totalQuizzes = FIELDS_DATA.length;
    const completedCount = savedProgress.completedQuizzes ? savedProgress.completedQuizzes.length : 0;

    const stats = [
        { number: totalFields, label: "مجالات تقنية" },
        { number: totalTopics, label: "موضوعاً تعليمياً" },
        { number: totalQuizzes, label: "اختبارات تفاعلية" },
        { number: `${completedCount} / ${totalQuizzes}`, label: "اختبارات أنجزتها" }
    ];

    statsGrid.innerHTML = "";
    stats.forEach((item) => {
        const card = document.createElement("div");
        card.className = "stat-card";
        card.innerHTML = `
            <span class="stat-number">${item.number}</span>
            <span class="stat-label">${item.label}</span>
        `;
        statsGrid.appendChild(card);
    });
}

/* =========================================================
   Field Details Rendering
   ========================================================= */
function renderFieldDetail() {
    const field = FIELDS_DATA.find((f) => f.id === currentFieldId) || FIELDS_DATA[0];
    currentFieldId = field.id;

    const banner = document.getElementById("field-detail-banner");
    const iconEl = document.getElementById("field-detail-icon");
    const titleEl = document.getElementById("field-detail-title");
    const defEl = document.getElementById("field-detail-definition");
    const tabsEl = document.getElementById("field-topics-tabs");
    const quizBtn = document.getElementById("field-go-quiz-btn");

    banner.className = `field-hero-banner ${field.colorClass}`;
    iconEl.innerHTML = getIconSvg(field.icon, 34);
    titleEl.textContent = field.title;
    defEl.textContent = field.definition;

    quizBtn.onclick = () => {
        navigateTo("quizzes", { startFieldId: field.id });
    };

    // Render topic tabs
    tabsEl.innerHTML = "";
    field.topics.forEach((topic, index) => {
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.className = `topic-tab-btn ${index === currentTopicIndex ? "active" : ""}`;
        tabBtn.setAttribute("role", "tab");
        tabBtn.setAttribute("aria-selected", index === currentTopicIndex ? "true" : "false");
        tabBtn.textContent = `${index + 1}. ${topic.title}`;
        tabBtn.addEventListener("click", () => {
            currentTopicIndex = index;
            renderFieldDetail();
        });
        tabsEl.appendChild(tabBtn);
    });

    // Render active topic content
    const activeTopic = field.topics[currentTopicIndex] || field.topics[0];
    document.getElementById("topic-step-badge").textContent = `الموضوع ${currentTopicIndex + 1} من ${field.topics.length}`;
    document.getElementById("topic-title").textContent = activeTopic.title;
    document.getElementById("topic-explanation").textContent = activeTopic.explanation;
    document.getElementById("topic-example").textContent = activeTopic.example;

    const visualBox = document.getElementById("topic-visual-box");
    visualBox.innerHTML = `
        <div class="field-icon-badge" style="background-color: ${field.accentColor};">${getIconSvg(field.icon, 30)}</div>
        <strong>${field.title}</strong>
        <span style="font-size: 0.9rem; color: var(--dark-green-soft);">${activeTopic.title}</span>
    `;

    const keypointsList = document.getElementById("topic-keypoints");
    keypointsList.innerHTML = "";
    activeTopic.keyPoints.forEach((point) => {
        const li = document.createElement("li");
        li.textContent = point;
        keypointsList.appendChild(li);
    });

    // Next topic button logic (If/Else)
    const nextBtn = document.getElementById("next-topic-btn");
    const nextBtnText = document.getElementById("next-topic-btn-text");
    if (currentTopicIndex < field.topics.length - 1) {
        nextBtnText.textContent = "الموضوع التالي";
        nextBtn.onclick = () => {
            currentTopicIndex += 1;
            renderFieldDetail();
        };
    } else {
        nextBtnText.textContent = "اختبر معرفتك الآن";
        nextBtn.onclick = () => {
            navigateTo("quizzes", { startFieldId: field.id });
        };
    }
}

/* =========================================================
   Quizzes System (3 Stages + Conditional Logic + LocalStorage)
   ========================================================= */
function showQuizHub() {
    const hubEl = document.getElementById("quiz-hub");
    const runnerEl = document.getElementById("quiz-runner");

    hubEl.classList.remove("hidden");
    runnerEl.classList.add("hidden");

    renderQuizHub();
}

function renderQuizHub() {
    const summaryBanner = document.getElementById("quiz-summary-banner");
    const listGrid = document.getElementById("quizzes-list-grid");

    const completedCount = savedProgress.completedQuizzes.length;
    const totalQuizzes = FIELDS_DATA.length;

    summaryBanner.innerHTML = `
        <span>تقدمك العام في الاختبارات: ${completedCount} من ${totalQuizzes} اختبارات مكتملة</span>
        <span>البيانات محفوظة تلقائياً في متصفحك</span>
    `;

    listGrid.innerHTML = "";
    FIELDS_DATA.forEach((field) => {
        const bestScore = savedProgress.bestScores[field.id];
        const hasCompleted = savedProgress.completedQuizzes.includes(field.id);
        const totalQuestions = field.quiz.questions.length;

        const card = document.createElement("article");
        card.className = "quiz-hub-card";
        card.innerHTML = `
            <div>
                <div class="quiz-hub-header">
                    <div class="quiz-hub-icon" style="background-color: ${field.accentColor};">${getIconSvg(field.icon, 26)}</div>
                    <span class="quiz-status-badge ${hasCompleted ? "completed" : ""}">
                        ${hasCompleted ? "مكتمل" : "متاح للاختبار"}
                    </span>
                </div>
                <h2 class="quiz-hub-title" style="margin-top: 14px;">${field.quiz.title}</h2>
                <p class="quiz-hub-desc">${field.quiz.description}</p>
            </div>
            <div class="quiz-hub-footer">
                <span class="quiz-best-label">
                    ${typeof bestScore === "number" ? `أفضل درجة: ${bestScore} من ${totalQuestions}` : "أفضل درجة: لم يُختبر بعد"}
                </span>
                <button type="button" class="btn btn-primary">ابدأ الاختبار</button>
            </div>
        `;

        card.querySelector("button").addEventListener("click", () => {
            openQuizStartScreen(field.id);
        });

        listGrid.appendChild(card);
    });
}

function setQuizStage(stageName) {
    const hubEl = document.getElementById("quiz-hub");
    const runnerEl = document.getElementById("quiz-runner");
    const stageStart = document.getElementById("quiz-stage-start");
    const stageQuestion = document.getElementById("quiz-stage-question");
    const stageResults = document.getElementById("quiz-stage-results");

    hubEl.classList.add("hidden");
    runnerEl.classList.remove("hidden");

    stageStart.classList.add("hidden");
    stageQuestion.classList.add("hidden");
    stageResults.classList.add("hidden");

    if (stageName === "start") {
        stageStart.classList.remove("hidden");
    } else if (stageName === "question") {
        stageQuestion.classList.remove("hidden");
    } else if (stageName === "results") {
        stageResults.classList.remove("hidden");
    }
}

/* Stage 1: Quiz Start Screen */
function openQuizStartScreen(fieldId) {
    const field = FIELDS_DATA.find((f) => f.id === fieldId);
    if (!field) {
        showQuizHub();
        return;
    }

    currentQuizFieldId = field.id;
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswers = [];
    hasAnsweredCurrent = false;

    const startIcon = document.getElementById("quiz-start-icon");
    startIcon.style.backgroundColor = field.accentColor;
    startIcon.innerHTML = getIconSvg(field.icon, 34);

    document.getElementById("quiz-start-field-label").textContent = field.title;
    document.getElementById("quiz-start-title").textContent = field.quiz.title;
    document.getElementById("quiz-start-desc").textContent = field.quiz.description;

    const bestScore = savedProgress.bestScores[field.id];
    const bestScoreEl = document.getElementById("quiz-start-best-score");
    if (typeof bestScore === "number") {
        bestScoreEl.textContent = `أفضل درجة: ${bestScore} من ${field.quiz.questions.length}`;
    } else {
        bestScoreEl.textContent = "أفضل درجة: لم يُختبر بعد";
    }

    setQuizStage("start");
}

/* Stage 2: Question Screen */
function startQuizQuestions() {
    currentQuestionIndex = 0;
    quizScore = 0;
    selectedAnswers = [];
    hasAnsweredCurrent = false;
    setQuizStage("question");
    renderCurrentQuestion();
}

function renderCurrentQuestion() {
    const field = FIELDS_DATA.find((f) => f.id === currentQuizFieldId);
    if (!field) return;

    const questions = field.quiz.questions;
    const totalQuestions = questions.length;
    const questionObj = questions[currentQuestionIndex];
    hasAnsweredCurrent = false;

    // Update progress indicator
    const progressPercent = ((currentQuestionIndex + 1) / totalQuestions) * 100;
    document.getElementById("quiz-question-field-tag").textContent = field.title;
    document.getElementById("quiz-progress-text").textContent = `السؤال ${currentQuestionIndex + 1} من ${totalQuestions}`;
    document.getElementById("quiz-progress-fill").style.width = `${progressPercent}%`;
    document.getElementById("quiz-progress-bar-container").setAttribute("aria-valuenow", Math.round(progressPercent));

    document.getElementById("quiz-question-text").textContent = questionObj.question;

    // Hide feedback & next button until user selects an answer
    const feedbackBox = document.getElementById("quiz-feedback-box");
    feedbackBox.classList.add("hidden");
    feedbackBox.classList.remove("feedback-correct", "feedback-incorrect");

    const nextBtn = document.getElementById("quiz-next-btn");
    nextBtn.classList.add("hidden");

    const optionsList = document.getElementById("quiz-options-list");
    optionsList.innerHTML = "";
    const letters = ["أ", "ب", "ج"];

    questionObj.options.forEach((optionText, idx) => {
        const optionBtn = document.createElement("button");
        optionBtn.type = "button";
        optionBtn.className = "quiz-option-btn";
        optionBtn.setAttribute("role", "radio");
        optionBtn.setAttribute("aria-checked", "false");
        optionBtn.innerHTML = `
            <span class="option-letter">${letters[idx] || idx + 1}</span>
            <span class="option-text">${optionText}</span>
        `;

        optionBtn.addEventListener("click", () => handleAnswerSelection(idx));
        optionsList.appendChild(optionBtn);
    });
}

function handleAnswerSelection(selectedIndex) {
    if (hasAnsweredCurrent) return;
    hasAnsweredCurrent = true;

    const field = FIELDS_DATA.find((f) => f.id === currentQuizFieldId);
    const questions = field.quiz.questions;
    const currentQuestion = questions[currentQuestionIndex];
    const correctIndex = currentQuestion.correctIndex;

    selectedAnswers[currentQuestionIndex] = selectedIndex;

    const optionButtons = document.querySelectorAll("#quiz-options-list .quiz-option-btn");
    const feedbackBox = document.getElementById("quiz-feedback-box");
    const feedbackIcon = document.getElementById("quiz-feedback-icon");
    const feedbackTitle = document.getElementById("quiz-feedback-title");
    const feedbackDetail = document.getElementById("quiz-feedback-detail");

    // Disable all options and highlight the correct answer clearly
    optionButtons.forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === selectedIndex) {
            btn.setAttribute("aria-checked", "true");
        }
        if (idx === correctIndex) {
            btn.classList.add("is-correct");
        } else if (idx === selectedIndex && selectedIndex !== correctIndex) {
            btn.classList.add("is-incorrect");
        }
    });

    // Conditional logic for feedback & score calculation
    if (selectedIndex === correctIndex) {
        quizScore += 1;
        feedbackBox.classList.add("feedback-correct");
        feedbackIcon.innerHTML = getIconSvg("check", 20);
        feedbackTitle.textContent = "الإجابة صحيحة!";
        feedbackDetail.textContent = "أحسنت، اختيار موفق.";
    } else {
        feedbackBox.classList.add("feedback-incorrect");
        feedbackIcon.innerHTML = getIconSvg("x", 20);
        feedbackTitle.textContent = "حاول مرة أخرى";
        feedbackDetail.textContent = `الإجابة الصحيحة هي: ${currentQuestion.options[correctIndex]}`;
    }

    feedbackBox.classList.remove("hidden");

    // Configure Next Question / Show Results button
    const nextBtn = document.getElementById("quiz-next-btn");
    const nextBtnLabel = document.getElementById("quiz-next-btn-label");
    if (currentQuestionIndex < questions.length - 1) {
        nextBtnLabel.textContent = "السؤال التالي";
    } else {
        nextBtnLabel.textContent = "عرض النتيجة النهائية";
    }
    nextBtn.classList.remove("hidden");
}

function handleNextQuestion() {
    const field = FIELDS_DATA.find((f) => f.id === currentQuizFieldId);
    if (!field) return;

    if (currentQuestionIndex < field.quiz.questions.length - 1) {
        currentQuestionIndex += 1;
        renderCurrentQuestion();
    } else {
        showQuizResults();
    }
}

/* Stage 3: Final Results Screen */
function showQuizResults() {
    const field = FIELDS_DATA.find((f) => f.id === currentQuizFieldId);
    if (!field) return;

    const totalQuestions = field.quiz.questions.length;

    // Save best score & completion to LocalStorage
    const previousBest = savedProgress.bestScores[field.id];
    const isNewRecord = typeof previousBest !== "number" || quizScore > previousBest;

    if (isNewRecord) {
        savedProgress.bestScores[field.id] = quizScore;
    }
    if (!savedProgress.completedQuizzes.includes(field.id)) {
        savedProgress.completedQuizzes.push(field.id);
    }
    saveProgressToStorage();

    document.getElementById("results-score-big").textContent = `${quizScore} من ${totalQuestions}`;

    const summaryTextEl = document.getElementById("results-summary-text");
    if (quizScore === totalQuestions) {
        summaryTextEl.textContent = `ممتاز! لقد أجبت على جميع أسئلة ${field.title} بشكل صحيح (${quizScore} من ${totalQuestions}).`;
    } else if (quizScore >= 2) {
        summaryTextEl.textContent = `عمل رائع! حصلت على ${quizScore} من ${totalQuestions} إجابات صحيحة في ${field.title}.`;
    } else {
        summaryTextEl.textContent = `حصلت على ${quizScore} من ${totalQuestions} إجابات صحيحة. يمكنك مراجعة مواضيع ${field.title} ثم إعادة الاختبار لتحقيق نتيجة أعلى.`;
    }

    const bestNoticeEl = document.getElementById("results-best-notice");
    const currentBest = savedProgress.bestScores[field.id];
    if (isNewRecord) {
        bestNoticeEl.textContent = `تم تسجيل وحفظ أفضل درجة جديدة لك في هذا المجال: ${currentBest} من ${totalQuestions}`;
    } else {
        bestNoticeEl.textContent = `أفضل درجة محفوظة لك في هذا المجال: ${currentBest} من ${totalQuestions}`;
    }

    setQuizStage("results");
}

/* =========================================================
   Student Work Page Rendering (عمل الطلاب)
   ========================================================= */
function renderStudentsPage() {
    const studentsGrid = document.getElementById("students-grid");
    if (!studentsGrid) return;

    studentsGrid.innerHTML = "";
    STUDENTS_DATA.forEach((student) => {
        const card = document.createElement("article");
        card.className = `student-card ${student.colorClass}`;
        card.innerHTML = `
            <div class="student-icon-badge">${getIconSvg("graduation-cap", 32)}</div>
            <h2 class="student-name">${student.name}</h2>
        `;
        studentsGrid.appendChild(card);
    });
}

/* =========================================================
   Event Listeners & Initialization
   ========================================================= */
function initApp() {
    renderHomePage();
    renderStudentsPage();

    // Navigation click handlers (Header, Hero CTA, Footer, etc.)
    document.querySelectorAll("[data-nav]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.preventDefault();
            const target = el.dataset.nav;
            navigateTo(target);
        });
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    if (mobileMenuBtn && mainNav) {
        mobileMenuBtn.addEventListener("click", () => {
            const isOpen = mainNav.classList.toggle("open");
            mobileMenuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });
    }

    // Quiz buttons
    document.getElementById("quiz-begin-btn").addEventListener("click", startQuizQuestions);
    document.getElementById("quiz-start-back-btn").addEventListener("click", showQuizHub);
    document.getElementById("quiz-abort-btn").addEventListener("click", showQuizHub);
    document.getElementById("quiz-next-btn").addEventListener("click", handleNextQuestion);
    document.getElementById("quiz-retry-btn").addEventListener("click", startQuizQuestions);
    document.getElementById("quiz-return-btn").addEventListener("click", showQuizHub);

    // Handle initial hash & browser back/forward navigation
    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();
}

document.addEventListener("DOMContentLoaded", initApp);
