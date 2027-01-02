import { fetchQuiz } from "./quiz-loader.js";

async function loadQuiz() {
    const title = document.getElementById("quiz-title");
    const description = document.getElementById("quiz-description");
    const status = document.getElementById("quiz-status");

    try {
        const quiz = await fetchQuiz();

        if (!Array.isArray(quiz.slides)) {
            throw new Error("Ogiltigt quizformat.");
        }

        title.textContent = quiz.title || "Namnlöst quiz";
        description.textContent = quiz.description || "";
        // Display optional QR code
const qrContainer = document.getElementById("quiz-qr");
const qrImage = document.getElementById("quiz-qr-image");

if (quiz.qrImage) {
    qrImage.src = quiz.qrImage;
    qrContainer.hidden = false;

    qrImage.addEventListener("error", () => {
        qrContainer.hidden = true;
        console.warn("Could not load QR image:", quiz.qrImage);
    });
}

        const questions = quiz.slides.filter(
            slide => slide.type === "question"
        );

        const count = questions.length;

        status.textContent = count === 1
            ? "1 fråga inläst"
            : `${count} frågor inlästa`;

    } catch (error) {
        title.textContent = "Kunde inte ladda quizet";
        status.textContent = error.message;
        console.error(error);
    }
}

loadQuiz();
