const scheme = window.matchMedia("(prefers-color-scheme: dark)");
function setTheme() { document.documentElement.dataset.theme = scheme.matches ? "dark" : "light"; }
setTheme();
scheme.addEventListener("change", setTheme);
