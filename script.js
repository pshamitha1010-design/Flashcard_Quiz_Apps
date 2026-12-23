
// ======================================
// FLASHLEARN - MAIN JAVASCRIPT
// ======================================

// 1. LOAD FLASHCARDS

const defaultCards = [
    {
        id: 1,
        question: "What does HTML stand for?",
        answer: "HyperText Markup Language",
        category: "Programming"
    },
    {
        id: 2,
        question: "What is the meaning of Abundant?",
        answer: "Existing in large quantities",
        category: "Vocabulary"
    },
    {
        id: 3,
        question: "What is a noun?",
        answer: "A word used to name a person, place, animal or thing",
        category: "Grammar"
    },
    {
        id: 4,
        question: "Which planet is known as the Red Planet?",
        answer: "Mars",
        category: "General Knowledge"
    }
];

let flashcards;

try {
    flashcards = JSON.parse(localStorage.getItem("flashcards")) || defaultCards;
    if (!Array.isArray(flashcards)) flashcards = defaultCards;
} catch {
    flashcards = defaultCards;
}

flashcards = flashcards.map((card, index) => ({
    ...card,
    id: card.id ?? index + 1
}));

let currentIndex = 0;
let filteredCards = [...flashcards];
let editingId = null;

let quizQuestions = [];
let quizIndex = 0;
let score = 0;
let quizFinished = false;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;


// 2. SAVE DATA

function saveData() {
    localStorage.setItem("flashcards", JSON.stringify(flashcards));
}

function shuffle(array) {
    return [...array].sort(() => Math.random() - 0.5);
}


// 3. SIDEBAR NAVIGATION

function navigateTo(sectionId) {

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
    });

    const section = document.getElementById(sectionId);

    if (!section) return;

    section.classList.add("active");

    const activeButton = document.querySelector(
        `.nav-btn[data-section="${sectionId}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        flashcards: "Flashcards",
        quiz: "Take Quiz",
        progress: "My Progress",
        manage: "My Cards"
    };

    document.getElementById("pageTitle").textContent =
        titles[sectionId] || "FlashLearn";

    if (sectionId === "dashboard" || sectionId === "progress") {
        updateDashboard();
    }
}

document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.section);
    });
});


// 4. DASHBOARD STATISTICS

function updateDashboard() {

    const total = flashcards.length;

    const categories = new Set(
        flashcards.map(card => card.category)
    );

    document.getElementById("totalCards").textContent = total;

    document.getElementById("currentCard").textContent =
        filteredCards.length ? currentIndex + 1 : 0;

    document.getElementById("categoryCount").textContent =
        categories.size;

    document.getElementById("progressCards").textContent = total;

    document.getElementById("progressScore").textContent =
        bestScore + "%";
}


// 5. DISPLAY FLASHCARDS

function displayCard() {

    const question = document.getElementById("question");
    const answer = document.getElementById("answer");
    const position = document.getElementById("cardPosition");
    const showButton = document.getElementById("showAnswer");

    if (filteredCards.length === 0) {

        question.textContent = "No flashcards found";
        answer.textContent = "";
        answer.style.display = "none";

        showButton.style.display = "none";
        position.textContent = "0 / 0";

        document.getElementById("prevCard").disabled = true;
        document.getElementById("nextCard").disabled = true;

        updateDashboard();
        return;
    }

    currentIndex = Math.max(
        0,
        Math.min(currentIndex, filteredCards.length - 1)
    );

    const card = filteredCards[currentIndex];

    question.textContent = card.question;
    answer.textContent = card.answer;

    answer.style.display = "none";
    showButton.style.display = "inline-block";
    showButton.textContent = "Show Answer";

    document.querySelector(".card-label").textContent =
        card.category.toUpperCase();

    position.textContent =
        `${currentIndex + 1} / ${filteredCards.length}`;

    document.getElementById("prevCard").disabled =
        currentIndex === 0;

    document.getElementById("nextCard").disabled =
        currentIndex === filteredCards.length - 1;

    updateDashboard();
}


// SHOW ANSWER

document.getElementById("showAnswer").addEventListener("click", () => {

    const answer = document.getElementById("answer");
    const button = document.getElementById("showAnswer");

    if (answer.style.display === "none") {
        answer.style.display = "block";
        button.textContent = "Hide Answer";
    } else {
        answer.style.display = "none";
        button.textContent = "Show Answer";
    }
});


// PREVIOUS CARD

document.getElementById("prevCard").addEventListener("click", () => {

    if (currentIndex > 0) {
        currentIndex--;
        displayCard();
    }
});


// NEXT CARD

document.getElementById("nextCard").addEventListener("click", () => {

    if (currentIndex < filteredCards.length - 1) {
        currentIndex++;
        displayCard();
    }
});


// CATEGORY FILTER

document.getElementById("categoryFilter").addEventListener("change", event => {

    const selectedCategory = event.target.value;

    filteredCards = selectedCategory === "All"
        ? [...flashcards]
        : flashcards.filter(card => card.category === selectedCategory);

    currentIndex = 0;
    displayCard();
});


// 6. ADD AND EDIT FLASHCARDS

const flashcardForm = document.getElementById("flashcardForm");

flashcardForm.addEventListener("submit", event => {

    event.preventDefault();

    const question = document.getElementById("newQuestion").value.trim();
    const answer = document.getElementById("newAnswer").value.trim();
    const category = document.getElementById("newCategory").value;

    if (!question || !answer) {
        alert("Please enter both question and answer.");
        return;
    }

    if (editingId !== null) {

        const card = flashcards.find(item => item.id === editingId);

        if (card) {
            card.question = question;
            card.answer = answer;
            card.category = category;
        }

        alert("Flashcard updated successfully!");

    } else {

        flashcards.push({
            id: Date.now(),
            question,
            answer,
            category
        });

        alert("New flashcard added successfully!");
    }

    saveData();

    editingId = null;

    flashcardForm.reset();

    document.getElementById("formTitle").textContent =
        "Create a New Flashcard";

    document.getElementById("saveCard").textContent =
        "＋ Add Flashcard";

    document.getElementById("categoryFilter").value = "All";

    filteredCards = [...flashcards];
    currentIndex = filteredCards.length - 1;

    displayCard();
    updateDashboard();
});


// EDIT CURRENT CARD

document.getElementById("editCard").addEventListener("click", () => {

    const card = filteredCards[currentIndex];

    if (!card) {
        alert("No card available to edit.");
        return;
    }

    editingId = card.id;

    document.getElementById("newQuestion").value = card.question;
    document.getElementById("newAnswer").value = card.answer;
    document.getElementById("newCategory").value = card.category;

    document.getElementById("formTitle").textContent =
        "Edit Flashcard";

    document.getElementById("saveCard").textContent =
        "Save Changes";

    navigateTo("manage");
});


// DELETE CURRENT CARD

document.getElementById("deleteCard").addEventListener("click", () => {

    const card = filteredCards[currentIndex];

    if (!card) {
        alert("No card available to delete.");
        return;
    }

    if (confirm("Are you sure you want to delete this flashcard?")) {

        flashcards = flashcards.filter(item => item.id !== card.id);

        saveData();

        filteredCards = document.getElementById("categoryFilter").value === "All"
            ? [...flashcards]
            : flashcards.filter(
                item => item.category === document.getElementById("categoryFilter").value
            );

        currentIndex = Math.min(
            currentIndex,
            Math.max(0, filteredCards.length - 1)
        );

        displayCard();
        updateDashboard();

        alert("Flashcard deleted successfully!");
    }
});


// 7. QUIZ SYSTEM

function startQuiz() {

    if (flashcards.length === 0) {
        alert("Please add some flashcards before starting a quiz.");
        return;
    }

    quizQuestions = shuffle(flashcards);
    quizIndex = 0;
    score = 0;
    quizFinished = false;

    document.getElementById("quizArea").style.display = "block";
    document.getElementById("startQuiz").style.display = "none";

    showQuizQuestion();
}


document.getElementById("startQuiz").addEventListener("click", startQuiz);


function showQuizQuestion() {

    if (quizIndex >= quizQuestions.length) {
        finishQuiz();
        return;
    }

    const card = quizQuestions[quizIndex];

    document.getElementById("quizQuestion").textContent =
        `Question ${quizIndex + 1} of ${quizQuestions.length}: ${card.question}`;

    document.getElementById("quizFeedback").textContent = "";

    document.getElementById("quizScore").textContent = "";

    document.getElementById("nextQuestion").style.display = "none";

    const wrongAnswers = shuffle(
        flashcards
            .filter(item => item.answer !== card.answer)
            .map(item => item.answer)
    );

    const options = shuffle([
        card.answer,
        ...wrongAnswers.slice(0, 3)
    ]);

    const optionsContainer = document.getElementById("quizOptions");

    optionsContainer.innerHTML = "";

    options.forEach(option => {

        const button = document.createElement("button");

        button.textContent = option;

        button.addEventListener("click", () => {
            checkAnswer(option, card.answer);
        });

        optionsContainer.appendChild(button);
    });
}


// CHECK ANSWER

function checkAnswer(selected, correct) {

    const buttons = document.querySelectorAll("#quizOptions button");

    buttons.forEach(button => {

        button.disabled = true;

        if (button.textContent === correct) {
            button.style.background = "#d9f8e9";
            button.style.color = "#14845b";
        }

        if (button.textContent === selected && selected !== correct) {
            button.style.background = "#ffe0e5";
            button.style.color = "#d63850";
        }
    });

    const feedback = document.getElementById("quizFeedback");

    if (selected === correct) {

        score++;

        feedback.textContent = "✓ Correct answer! Well done!";
        feedback.style.color = "#16a878";

    } else {

        feedback.textContent = "✗ Incorrect. Correct answer: " + correct;
        feedback.style.color = "#e65368";
    }

    document.getElementById("nextQuestion").style.display =
        "inline-block";
}


// NEXT QUESTION

document.getElementById("nextQuestion").addEventListener("click", () => {

    quizIndex++;

    if (quizIndex >= quizQuestions.length) {
        finishQuiz();
    } else {
        showQuizQuestion();
    }
});


// FINISH QUIZ

function finishQuiz() {

    quizFinished = true;

    const percentage = Math.round(
        (score / quizQuestions.length) * 100
    );

    bestScore = Math.max(bestScore, percentage);

    localStorage.setItem("bestScore", bestScore);

    document.getElementById("quizQuestion").textContent =
        "🎉 Quiz Completed!";

    document.getElementById("quizOptions").innerHTML = "";

    document.getElementById("quizFeedback").textContent =
        `You answered ${score} out of ${quizQuestions.length} correctly.`;

    document.getElementById("quizScore").textContent =
        `Your Score: ${percentage}%`;

    document.getElementById("nextQuestion").style.display = "none";

    document.getElementById("startQuiz").textContent =
        "Try Again";

    document.getElementById("startQuiz").style.display =
        "inline-block";

    updateDashboard();
}


// 8. INITIALIZE APP

document.getElementById("categoryFilter").value = "All";

saveData();
displayCard();
updateDashboard();

navigateTo("dashboard");
