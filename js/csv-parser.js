export function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    // Remove optional UTF-8 BOM
    text = text.replace(/^\uFEFF/, "");

    for (let i = 0; i < text.length; i++) {
        const char = text[i];

        if (char === '"') {
            if (inQuotes && text[i + 1] === '"') {
                field += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === "," && !inQuotes) {
            row.push(field);
            field = "";
        } else if ((char === "\n" || char === "\r") && !inQuotes) {
            row.push(field);
            rows.push(row);

            row = [];
            field = "";

            if (char === "\r" && text[i + 1] === "\n") {
                i++;
            }
        } else {
            field += char;
        }
    }

    if (inQuotes) {
        throw new Error("CSV-filen innehåller oavslutade citattecken.");
    }

    if (field !== "" || row.length > 0) {
        row.push(field);
        rows.push(row);
    }

    return rows.filter(row => row.some(field => field.trim() !== ""));
}