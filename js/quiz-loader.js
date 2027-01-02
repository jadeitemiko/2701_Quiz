export async function fetchQuiz() {
    // Prefer private quiz content
    let response = await fetch("private/quiz.json", {
        cache: "no-store"
    });

    // Fall back to the public demo quiz
    if (response.status === 404) {
        response = await fetch("data/quiz.json", {
            cache: "no-store"
        });
    }

    if (!response.ok) {
        throw new Error("Kunde inte läsa quizfilen.");
    }

    return await response.json();
}