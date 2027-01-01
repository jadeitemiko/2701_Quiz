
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
    document.getElementById("timer").hidden =
        slide.type !== "question";
    const content = document.getElementById("slide-content");

    content.replaceChildren();

    // Select media layout
    content.classList.toggle(
        "media-left",
        slide.type === "question" &&
        slide.mediaLayout === "mediaLeft" &&
        Boolean(
            slide.image ||
            (slide.video?.type === "local" && slide.video.source)
        )
    );

    const questionCount = quiz.slides.filter(
        slide => slide.type === "question"
    ).length;

    document.getElementById("slide-counter").textContent =
        slide.type === "question"
            ? `Fråga ${slide.questionNumber} / ${questionCount}`
            : "";

    if (slide.type === "heading") {
        renderHeading(slide, content);
    } else if (slide.type === "question") {
        renderQuestion(slide, content);
    }

    updateNavigation();
}

function renderHeading(slide, content) {
    const title = document.createElement("h1");
    title.className = "heading-title";
    title.textContent = slide.title;
    content.appendChild(title);

    if (slide.image) {
        const image = document.createElement("img");
        image.src = slide.image;
        image.alt = "Illustration till rubriken";
        image.className = "heading-image";

        image.addEventListener("error", () => {
            image.remove();
            console.warn("Could not load image:", slide.image);
        });

        content.appendChild(image);
    }

    if (slide.description) {
        const description = document.createElement("p");
        description.className = "heading-description";
        description.textContent = slide.description;
        content.appendChild(description);
    }
}


function renderQuestion(slide, content) {

    const question = document.createElement("h1");
    question.textContent = slide.question;
    content.appendChild(question);
    // Render local video player
    if (slide.video?.type === "local" && slide.video.source) {
        const video = document.createElement("video");
        video.src = slide.video.source;
        video.controls = true;
        video.preload = "metadata";
        video.className = "question-media";

        // Set optional video start time
        video.addEventListener("loadedmetadata", () => {
            if (
                Number.isFinite(slide.video.startTime) &&
                slide.video.startTime >= 0 &&
                slide.video.startTime < video.duration
            ) {
                video.currentTime = slide.video.startTime;
            }
        });

        video.addEventListener("error", () => {
            console.warn("Could not load video:", slide.video.source);
        });

        content.appendChild(video);
    }
    // Render question image
    if (slide.image && !content.querySelector("video")) {
        const image = document.createElement("img");
        image.src = slide.image;
        image.alt = "Illustration till frågan";
        image.className = "question-media";

        image.addEventListener("error", () => {
            image.remove();
            console.warn("Could not load image:", slide.image);
        });

        content.appendChild(image);
    }

    // Render local audio player
    if (slide.audio?.type === "local" && slide.audio.source) {
        const audio = document.createElement("audio");
        audio.src = slide.audio.source;
        audio.controls = true;
        audio.preload = "metadata";
        audio.className = "question-audio";
        // Set optional audio start time
        audio.addEventListener("loadedmetadata", () => {
            if (
                Number.isFinite(slide.audio.startTime) &&
                slide.audio.startTime >= 0 &&
                slide.audio.startTime < audio.duration
            ) {
                audio.currentTime = slide.audio.startTime;
            }
        });

        audio.addEventListener("error", () => {
            console.warn("Could not load audio:", slide.audio.source);
        });

        content.appendChild(audio);
    }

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
