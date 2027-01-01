
let quiz;
let currentSlideIndex = 0;

async function loadQuiz() {
    try {
        const response = await fetch("data/quiz.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Kunde inte läsa quiz.json.");
        }

        quiz = await response.json();

        if (!Array.isArray(quiz.slides) || quiz.slides.length === 0) {
            throw new Error("Quizet saknar presentationssidor.");
        }

        document.getElementById("presentation-title").textContent =
            quiz.title || "Namnlöst quiz";

        renderSlide();

    } catch (error) {
        document.getElementById("slide-content").textContent =
            error.message;

        console.error(error);
    }
}


function renderSlide() {
    const slide = quiz.slides[currentSlideIndex];
    const content = document.getElementById("slide-content");

    content.replaceChildren();

    document.getElementById("slide-counter").textContent =
        `Sida ${currentSlideIndex + 1} / ${quiz.slides.length}`;

    if (slide.type === "heading") {
        renderHeading(slide, content);
    } else if (slide.type === "question") {
        renderQuestion(slide, content);
    }

    updateNavigation();
}

function renderHeading(slide, content) {
    const title = document.createElement("h1");
    title.textContent = slide.title;
    content.appendChild(title);

    if (slide.description) {
        const description = document.createElement("p");
        description.textContent = slide.description;
        content.appendChild(description);
    }
}


function renderQuestion(slide, content) {
    const number = document.createElement("p");
    number.textContent = `Fråga ${slide.questionNumber}`;
    content.appendChild(number);

    const question = document.createElement("h1");
    question.textContent = slide.question;
    content.appendChild(question);

    const answers = document.createElement("div");
    answers.className = "answers-grid";

    slide.answers.forEach((answer, index) => {
        const option = document.createElement("div");
        option.className = "answer-option";

        const label = document.createElement("span");
        label.className = "answer-number";
        label.textContent = index + 1;

        const text = document.createElement("span");
        text.className = "answer-text";
        text.textContent = answer;

        option.append(label, text);
        answers.appendChild(option);
    });

    content.appendChild(answers);
}


function nextSlide() {
    if (quiz && currentSlideIndex < quiz.slides.length - 1) {
        currentSlideIndex++;
        renderSlide();
    }
}

function prevSlide() {
    if (quiz && currentSlideIndex > 0) {
        currentSlideIndex--;
        renderSlide();
    }
}

function updateNavigation() {
    document.getElementById("prev-button").disabled =
        currentSlideIndex === 0;

    document.getElementById("next-button").disabled =
        currentSlideIndex === quiz.slides.length - 1;
}

document.getElementById("next-button")
    .addEventListener("click", nextSlide);

document.getElementById("prev-button")
    .addEventListener("click", prevSlide);


async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.error("Kunde inte ändra helskärmsläge:", error);
    }
}

function updateFullscreenButton() {
    const button = document.getElementById("fullscreen-button");

    button.textContent = document.fullscreenElement
        ? "Avsluta helskärm"
        : "Helskärm";
}

document.getElementById("fullscreen-button")
    .addEventListener("click", toggleFullscreen);

document.addEventListener(
    "fullscreenchange",
    updateFullscreenButton
);

loadQuiz();
