
const moods = {
    energy: {
        title: "ENERGY MODE ⚡",
        description: "Enerjini yükseltecek hareketli müzikleri keşfet.",
        songs: [
            ["UZI", "Türkçe Rap"],
            ["Travis Scott", "Hip-Hop"],
            ["The Weeknd", "Pop / R&B"]
        ]
    },

    chill: {
        title: "CHILL MODE 🌙",
        description: "Biraz sakinleş ve kendine zaman ayır.",
        songs: [
            ["The Weeknd", "R&B"],
            ["Billie Eilish", "Alternative Pop"],
            ["Mabel Matiz", "Türkçe Pop"]
        ]
    },

    focus: {
        title: "FOCUS MODE 🎧",
        description: "Dikkatini toplamana eşlik edecek müzik türlerini keşfet.",
        songs: [
            ["Lo-fi Beats", "Lo-fi"],
            ["Instrumental Music", "Enstrümantal"],
            ["Ambient Music", "Ambient"]
        ]
    },

    happy: {
        title: "FEEL GOOD ☀️",
        description: "Pozitif enerjini müzikle yükselt.",
        songs: [
            ["Dua Lipa", "Pop"],
            ["Tarkan", "Türkçe Pop"],
            ["Bruno Mars", "Pop / Funk"]
        ]
    },

    sad: {
        title: "MELANCHOLY 🌧️",
        description: "Duygusal ve sakin müzik dünyasını keşfet.",
        songs: [
            ["Billie Eilish", "Alternative"],
            ["Mabel Matiz", "Türkçe Pop"],
            ["The Weeknd", "R&B"]
        ]
    },

    rap: {
        title: "RAP MODE 🔥",
        description: "Rap dünyasından sanatçıları keşfet.",
        songs: [
            ["UZI", "Turkish Rap"],
            ["Ezhel", "Turkish Rap"],
            ["Drake", "Hip-Hop"]
        ]
    }
};

const moodCards = document.querySelectorAll(".mood-card");
const resultTitle = document.getElementById("resultTitle");
const resultDescription = document.getElementById("resultDescription");
const recommendations = document.getElementById("recommendations");

moodCards.forEach(function (card) {
    card.addEventListener("click", function () {

        const selectedMood = card.dataset.mood;
        const mood = moods[selectedMood];

        moodCards.forEach(function (item) {
            item.classList.remove("active");
        });

        card.classList.add("active");

        resultTitle.textContent = mood.title;
        resultDescription.textContent = mood.description;

        recommendations.innerHTML = "";

        mood.songs.forEach(function (song, index) {
            const recommendation = document.createElement("div");

            recommendation.className = "recommendation-card";

            recommendation.innerHTML = `
                <span>VYBE PICK 0${index + 1}</span>
                <h3>${song[0]}</h3>
                <p>${song[1]}</p>
            `;

            recommendations.appendChild(recommendation);
        });
    });
});
