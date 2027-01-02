import { parseCSV } from "./csv-parser.js";
const fileInput = document.getElementById("csv-file");
const importStatus = document.getElementById("import-status");
const showResultsButton = document.getElementById("show-results-button");
const resultsContent = document.getElementById("results-content");
const importPanel = document.getElementById("import-panel");
const newImportButton = document.getElementById("new-import-button");

let csvContent = "";
let results = [];

fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];

    csvContent = "";
    results = [];
    showResultsButton.disabled = true;
resultsContent.hidden = true;
resultsContent.replaceChildren();

    if (!file) {
        importStatus.textContent = "Ingen fil vald.";
        return;
    }

    try {
        csvContent = await file.text();

        importStatus.textContent = `Fil inläst: ${file.name}`;

const rows = parseCSV(csvContent);
results = rankResults(extractResults(rows));
showResultsButton.disabled = false;

importStatus.textContent = `${results.length} lag inlästa.`;

console.table(results);

    } catch (error) {
    importStatus.textContent = error.message;
    }
});

function extractResults(rows) {
    if (rows.length < 2) {
        throw new Error("CSV-filen saknar resultat.");
    }

    const headers = rows[0].map(header =>
        header.trim().toLowerCase()
    );

    const teamIndex = headers.indexOf("lagnamn");
    const scoreIndex = headers.findIndex(header =>
        header === "score" || header === "poäng"
    );

    if (teamIndex === -1 || scoreIndex === -1) {
        throw new Error("Kolumnen Lagnamn eller Poäng saknas.");
    }

    return rows.slice(1).map((row, index) => {
        const team = row[teamIndex]?.trim();
        const scoreMatch = row[scoreIndex]?.match(
            /^\s*(\d+)\s*\/\s*(\d+)\s*$/
        );

        if (!team || !scoreMatch) {
            throw new Error(`Ogiltigt resultat på rad ${index + 2}.`);
        }

        const score = Number(scoreMatch[1]);
        const maxScore = Number(scoreMatch[2]);

        if (score > maxScore) {
            throw new Error(`Ogiltig poäng på rad ${index + 2}.`);
        }

        return {
            team,
            score,
            maxScore
        };
    });
}

function rankResults(results) {
    const sorted = [...results].sort(
        (a, b) => b.score - a.score
    );

    let rank = 1;

    return sorted.map((result, index) => {
        if (index > 0 && result.score !== sorted[index - 1].score) {
            rank = index + 1;
        }

        return {
            ...result,
            rank
        };
    });
}

function renderResults() {
    resultsContent.replaceChildren();

    // Highlight winning teams
const winners = results.filter(result => result.rank === 1);

const winnerSection = document.createElement("section");
winnerSection.className = "winner-section";
const celebration = document.createElement("div");
celebration.className = "winner-celebration";
celebration.textContent = "✧⋆٩(ˊᗜˋ )و ♡✧";

const winnerTitle = document.createElement("h2");
winnerTitle.textContent = winners.length === 1
    ? "Vinnare!"
    : "Delad seger!";

const winnerNames = document.createElement("p");
winnerNames.className = "winner-names";
winnerNames.textContent = winners.map(winner => winner.team).join(" & ");

const winnerScore = document.createElement("p");
winnerScore.className = "winner-score";
winnerScore.textContent =
    `${winners[0].score} / ${winners[0].maxScore} poäng`;

winnerSection.append(
    celebration,
    winnerTitle,
    winnerNames,
    winnerScore
);
resultsContent.appendChild(winnerSection);

    const table = document.createElement("table");
    table.className = "results-table";

    const thead = table.createTHead();
    const headerRow = thead.insertRow();

    ["Placering", "Lagnamn", "Poäng"].forEach(label => {
        const th = document.createElement("th");
        th.textContent = label;
        headerRow.appendChild(th);
    });

    const tbody = table.createTBody();

    results.forEach(result => {
        const row = tbody.insertRow();

        row.insertCell().textContent = result.rank;
        row.insertCell().textContent = result.team;
        row.insertCell().textContent =
            `${result.score} / ${result.maxScore}`;
    });

    resultsContent.appendChild(table);
    resultsContent.hidden = false;
    importPanel.hidden = true;
    showResultsButton.hidden = true;
    newImportButton.hidden = false;
}

showResultsButton.addEventListener("click", renderResults);

newImportButton.addEventListener("click", () => {
    results = [];
    csvContent = "";
    fileInput.value = "";

    resultsContent.hidden = true;
    resultsContent.replaceChildren();

    importPanel.hidden = false;
    importStatus.textContent = "Ingen fil vald.";

    showResultsButton.hidden = false;
    showResultsButton.disabled = true;
    newImportButton.hidden = true;
});