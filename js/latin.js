const phrases = [
    { latin: "Consuetudo est altera natura", ru: "Привычка — вторая натура" },
    { latin: "Nota bene", ru: "Заметьте хорошо!" },
    { latin: "Nulla calamitas sola", ru: "Беда не приходит одна" },
    { latin: "Per aspera ad astra", ru: "Через тернии к звёздам" },
    { latin: "Carpe diem", ru: "Лови момент" },
    { latin: "Veni, vidi, vici", ru: "Пришёл, увидел, победил" },
    { latin: "In vino veritas", ru: "Истина в вине" },
    { latin: "Mens sana in corpore sano", ru: "В здоровом теле — здоровый дух" },
    { latin: "Cogito ergo sum", ru: "Мыслю, следовательно, существую" }
];

let available = [...phrases];
let clickCount = 0;

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
shuffle(available);

const tbody = document.querySelector("#phrasesTable tbody");
const createBtn = document.getElementById("createBtn");
const repaintBtn = document.getElementById("repaintBtn");

createBtn.addEventListener("click", () => {
    if (available.length === 0) {
        alert("Фразы закончились");
        createBtn.disabled = true;
        return;
    }

    clickCount++;
    const phrase = available.pop();

    const row = document.createElement("tr");
    row.classList.add(clickCount % 2 === 0 ? "class1" : "class2");

    const tdLatin = document.createElement("td");
    tdLatin.textContent = phrase.latin;
    const tdRussian = document.createElement("td");
    tdRussian.textContent = phrase.ru;

    row.append(tdLatin, tdRussian);
    tbody.appendChild(row);
});

repaintBtn.addEventListener("click", () => {
    const rows = tbody.querySelectorAll("tr");
    rows.forEach((row, index) => {
        if ((index + 1) % 2 === 0) { 
            row.classList.toggle("medium");
        }
    });
});