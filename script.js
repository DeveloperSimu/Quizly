const questionPool = {
    Easy: [
        ["What does HTML stand for?", ["Hyper Text Markup Language", "High Text Machine Language", "Hyperlink Text Markup Language", "Home Tool Markup Language"], 0],
        ["Which CSS property controls text size?", ["text-style", "font-size", "text-size", "font-weight"], 1],
        ["Which HTML element creates a link?", ["<link>", "<a>", "<href>", "<url>"], 1],
        ["Which language is mainly used for database queries?", ["HTML", "SQL", "CSS", "JSON"], 1],
        ["Which tag displays an image?", ["<image>", "<img>", "<pic>", "<src>"], 1],
        ["Which HTML element is used for the main page content?", ["<section>", "<main>", "<article>", "<content>"], 1],
        ["Which CSS property adds inner space?", ["margin", "padding", "gap", "border"], 1],
        ["Which JavaScript keyword declares a variable?", ["var", "define", "static", "method"], 0],
        ["Which Git command creates a repository?", ["git start", "git create", "git init", "git new"], 2],
        ["Which HTTP status code means success?", ["100", "200", "400", "500"], 1],
        ["Which CSS unit is relative to viewport width?", ["px", "em", "vw", "rem"], 2],
        ["Which package manager is used by Node.js?", ["npm", "pip", "maven", "gradle"], 0]
    ],
    Medium: [
        ["What does CSS stand for?", ["Creative Style Sheets", "Cascading Style Sheets", "Computer Style Sheets", "Colorful Style Syntax"], 1],
        ["Which JavaScript method converts JSON text to an object?", ["JSON.parse()", "JSON.stringify()", "JSON.convert()", "JSON.object()"], 0],
        ["Which HTTP method updates existing data?", ["GET", "POST", "PUT", "DELETE"], 2],
        ["Which CSS layout is one-dimensional?", ["Float", "Flexbox", "Grid", "Position"], 1],
        ["What is a JavaScript callback?", ["A function passed to another function", "A server response", "A CSS selector", "A database table"], 0],
        ["What does DOM stand for?", ["Document Object Model", "Data Object Map", "Digital Object Method", "Document Oriented Module"], 0],
        ["Which array method creates a transformed array?", ["forEach()", "map()", "push()", "filter()"], 1],
        ["What is localStorage used for?", ["Server logs", "Persistent browser data", "CSS compilation", "Database queries"], 1],
        ["Which JavaScript operator checks value and type?", ["=", "==", "!==", "==="], 3],
        ["Which Git command uploads commits?", ["git pull", "git push", "git clone", "git fetch"], 1],
        ["Which status code means not found?", ["200", "301", "404", "500"], 2],
        ["What does an API provide?", ["A database engine", "Software communication interface", "A CSS framework", "A browser extension"], 1]
    ],
    Hard: [
        ["What problem does CORS primarily address?", ["Cross-origin browser requests", "CSS rendering", "Database indexes", "Server caching"], 0],
        ["Which header specifies the format of request data?", ["Content-Type", "Cache-Control", "Authorization", "Accept-Language"], 0],
        ["What is the purpose of an event loop?", ["Execute asynchronous callbacks", "Store DOM nodes", "Compile CSS", "Encrypt network traffic"], 0],
        ["Which status code means 304 in HTTP caching?", ["Not Modified", "Unauthorized", "Redirect", "Conflict"], 0],
        ["What does the 'same-origin policy' prevent?", ["Unauthorized cross-origin access", "Browser caching", "CSS inheritance", "SQL injection"], 0],
        ["Which method is used for prototype-based inheritance in modern JavaScript?", ["Object.create()", "Array.join()", "String.trim()", "Date.now()"], 0],
        ["What is a closure in JavaScript?", ["A function with access to its lexical scope", "A closed database", "A private CSS rule", "A completed HTTP request"], 0],
        ["What does debouncing reduce?", ["Repeated function executions", "Memory usage", "CSS bundle size", "DNS records"], 0],
        ["Which strategy avoids blocking the main thread for expensive work?", ["Web Workers", "Inline CSS", "JSON.parse loop", "Synchronous fetch"], 0],
        ["What is the time complexity of binary search?", ["O(log n)", "O(n)", "O(n log n)", "O(n squared)"], 0],
        ["Which HTTP method is not typically considered cacheable by default?", ["POST", "GET", "HEAD", "OPTIONS"], 0],
        ["What is a content delivery network primarily for?", ["Serving assets near users", "Running SQL migrations", "Compiling JavaScript", "Managing Git branches"], 0]
    ]
};

const QUESTION_COUNT = 10;
const LEVEL_TIME = { Easy: 20, Medium: 15, Hard: 10 };
const LEVEL_POINTS = { Easy: 100, Medium: 150, Hard: 250 };

let selectedLevel = null;
let questions = [];
let currentIndex = 0;
let score = 0;
let points = 0;
let timeLeft = 15;
let timerId = null;
let startTime = 0;
let answered = false;

const startCard = document.getElementById("startCard");
const quizCard = document.getElementById("quizCard");
const resultCard = document.getElementById("resultCard");
const levelCards = document.querySelectorAll(".level-card");
const startBtn = document.getElementById("startBtn");
const themeToggle = document.getElementById("themeToggle");
const timerEl = document.getElementById("timer");
const timerText = document.getElementById("timerText");
const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const quitBtn = document.getElementById("quitBtn");
const restartBtn = document.getElementById("restartBtn");
const questionNumberEl = document.getElementById("questionNumber");
const questionTotalEl = document.getElementById("questionTotal");
const progressFill = document.getElementById("progressFill");
const progressTrack = document.querySelector(".progress-track");
const difficultyLabel = document.getElementById("difficultyLabel");
const categoryLabel = document.getElementById("categoryLabel");

function shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.body.classList.toggle("dark-mode", theme === "dark");
    localStorage.setItem("quizly-theme", theme);
}

const savedTheme = localStorage.getItem("quizly-theme");
if (savedTheme) applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

levelCards.forEach(card => {
    card.addEventListener("click", () => {
        levelCards.forEach(item => item.classList.remove("selected"));
        card.classList.add("selected");
        selectedLevel = card.dataset.level;
        startBtn.disabled = false;
        startBtn.innerHTML = `Start ${selectedLevel} quiz <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`;
    });
});

function startQuiz() {
    if (!selectedLevel) return;
    questions = shuffleArray(questionPool[selectedLevel]).slice(0, QUESTION_COUNT).map(item => ({
        q: item[0],
        options: item[1],
        correct: item[2],
        difficulty: selectedLevel
    }));
    currentIndex = 0;
    score = 0;
    points = 0;
    startTime = Date.now();
    startCard.hidden = true;
    quizCard.hidden = false;
    resultCard.hidden = true;
    timerEl.hidden = false;
    questionTotalEl.textContent = QUESTION_COUNT;
    categoryLabel.textContent = `${selectedLevel} Web Development`;
    loadQuestion();
}

function loadQuestion() {
    clearInterval(timerId);
    answered = false;
    timeLeft = LEVEL_TIME[selectedLevel];
    updateTimer();

    const question = questions[currentIndex];
    questionEl.textContent = question.q;
    difficultyLabel.textContent = question.difficulty;
    questionNumberEl.textContent = currentIndex + 1;

    const progress = ((currentIndex + 1) / QUESTION_COUNT) * 100;
    progressFill.style.width = `${progress}%`;
    progressTrack.setAttribute("aria-valuenow", currentIndex + 1);

    optionsEl.innerHTML = "";
    question.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option";
        const key = document.createElement("span");
        key.className = "option-key";
        key.textContent = String.fromCharCode(65 + index);
        const text = document.createElement("span");
        text.className = "option-text";
        text.textContent = option;
        button.append(key, text);
        button.addEventListener("click", () => selectAnswer(index));
        optionsEl.appendChild(button);
    });

    nextBtn.disabled = true;
    nextBtn.querySelector("span").textContent = currentIndex === QUESTION_COUNT - 1 ? "Finish quiz" : "Next question";

    timerId = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            revealAnswer(-1);
        }
    }, 1000);
}

function updateTimer() {
    timerText.textContent = timeLeft;
    timerEl.classList.toggle("warning", timeLeft <= 5);
}

function selectAnswer(selectedIndex) {
    if (answered) return;
    answered = true;
    clearInterval(timerId);

    const correctIndex = questions[currentIndex].correct;
    if (selectedIndex === correctIndex) {
        score++;
        points += LEVEL_POINTS[selectedLevel] + (timeLeft * 2);
    }
    revealAnswer(selectedIndex);
}

function revealAnswer(selectedIndex) {
    answered = true;
    clearInterval(timerId);
    const correctIndex = questions[currentIndex].correct;

    optionsEl.querySelectorAll(".option").forEach((button, index) => {
        button.disabled = true;
        if (index === correctIndex) button.classList.add("correct");
        if (index === selectedIndex && selectedIndex !== correctIndex) button.classList.add("wrong");
    });
    nextBtn.disabled = false;
}

function nextQuestion() {
    if (!answered) return;
    if (currentIndex < QUESTION_COUNT - 1) {
        currentIndex++;
        loadQuestion();
    } else {
        endQuiz();
    }
}

function endQuiz() {
    clearInterval(timerId);
    quizCard.hidden = true;
    resultCard.hidden = false;
    timerEl.hidden = true;

    const accuracy = Math.round((score / QUESTION_COUNT) * 100);
    const seconds = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;

    document.getElementById("finalScore").textContent = points;
    document.getElementById("finalTotal").textContent = `${score}/${QUESTION_COUNT}`;
    document.getElementById("accuracyStat").textContent = `${accuracy}%`;
    document.getElementById("timeStat").textContent = `${minutes}:${String(remainder).padStart(2, "0")}`;

    const title = document.getElementById("resultTitle");
    const message = document.getElementById("resultMessage");
    if (accuracy >= 80) {
        title.textContent = "Outstanding!";
        message.textContent = `You mastered the ${selectedLevel.toLowerLowerCase()} challenge.`;
    } else if (accuracy >= 50) {
        title.textContent = "Great effort!";
        message.textContent = "A little more practice will take you to the top.";
    } else {
        title.textContent = "Keep learning!";
        message.textContent = "Review the basics and try another level.";
    }
}

function returnToStart() {
    clearInterval(timerId);
    quizCard.hidden = true;
    resultCard.hidden = true;
    startCard.hidden = false;
    timerEl.hidden = true;
}

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", nextQuestion);
quitBtn.addEventListener("click", returnToStart);
restartBtn.addEventListener("click", startQuiz);

document.addEventListener("keydown", event => {
    if (!quizCard.hidden) {
        const keyIndex = ["a", "b", "c", "d"].indexOf(event.key.toLowerCase());
        if (keyIndex >= 0 && !answered) selectAnswer(keyIndex);
        if (event.key === "Enter" && !nextBtn.disabled) nextQuestion();
    }
});

timerEl.hidden = true;
