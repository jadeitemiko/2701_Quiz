
async function loadQuiz() {
    const title = document.getElementById("quiz-title");
    const description = document.getElementById("quiz-description");
    const status = document.getElementById("quiz-status");

    try {
        const response = await fetch("data/quiz.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Kunde inte läsa quiz.json.");
        }

        const quiz = await response.json();

        if (!Array.isArray(quiz.slides)) {
            throw new Error("Ogiltigt quizformat.");
        }

        title.textContent = quiz.title || "Namnlöst quiz";
        description.textContent = quiz.description || "";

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
