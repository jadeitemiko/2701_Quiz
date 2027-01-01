
// Shared functionality
// import "./fullscreen.js";

// Page-specific functionality
const page = document.body.dataset.page;

switch (page) {
    case "home":
        import("./app.js");
        break;

    case "presentation":
        import("./presentation.js");
        break;
}
