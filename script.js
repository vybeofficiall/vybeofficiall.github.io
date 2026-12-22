
const languageButton = document.getElementById("languageButton");

let currentLanguage = "tr";

languageButton.addEventListener("click", function () {
    if (currentLanguage === "tr") {
        currentLanguage = "en";
        languageButton.textContent = "TR";
    } else {
        currentLanguage = "tr";
        languageButton.textContent = "EN";
    }

    document.querySelectorAll("[data-tr]").forEach(function (element) {
        element.textContent = element.getAttribute("data-" + currentLanguage);
    });
});
