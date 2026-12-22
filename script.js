
import { wordsAZ } from "./data/words-az.js";
import { wordsEN } from "./data/words-en.js";

// HTML elementlərini seçirik
const $ = (id) => document.getElementById(id);

// Əlifbalar
const alphabetAZ = [..."ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ"];
const alphabetEN = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

// Tərcümələr
const translations = {
    az: {
        category: "Kateqoriya",
        difficulty: "Çətinlik",
        attempts: "Qalan şans",
        hintTitle: "İPUCU",
        word: "GİZLİ SÖZ",
        keyboard: "HƏRF SEÇ",
        newGame: "Yeni oyun",
        giveUp: "Təslim ol",
        easy: "Asan",
        medium: "Orta",
        hard: "Çətin",
        ready: "Diqqətli ol, 6 şansın var!",
        win: "Təbriklər! Sözün hamısını tapdın.",
        lose: "Bu dəfə alınmadı. Düzgün söz:",
        giveup: "Oyunu dayandırdın. Düzgün söz:",
        hintHidden: "İpucunu görmək üçün ? düyməsinə bas.",
        hintShown: "İpucu göstərildi.",
        used: "Bu hərfi artıq seçmisən.",
        playing: "Davam et! Söz hələ gizlidir."
    },

    en: {
        category: "Category",
        difficulty: "Difficulty",
        attempts: "Attempts left",
        hintTitle: "HINT",
        word: "HIDDEN WORD",
        keyboard: "CHOOSE A LETTER",
        newGame: "New game",
        giveUp: "Give up",
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
        ready: "Careful, you have 6 attempts!",
        win: "Congratulations! You found the word.",
        lose: "Not this time. The correct word was:",
        giveup: "You ended the game. The correct word was:",
        hintHidden: "Press ? to reveal the hint.",
        hintShown: "Hint revealed.",
        used: "You have already chosen that letter.",
        playing: "Keep going! The word is still hidden."
    }
};

// Oyun dəyişənləri
let language = "az";
let currentWord = null;
let guessedLetters = new Set();
let wrongAttempts = 0;
let gameFinished = false;
let hintVisible = false;

// Sözlərin təkrar çıxmaması üçün qarışdırılmış siyahı
let shuffledWords = [];
let wordIndex = 0;


// Siyahını qarışdırırıq
function shuffleWords(words) {
    const shuffled = [...words];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];
    }

    return shuffled;
}


// Hazırkı dilin söz bazası
function getWords() {
    return language === "az" ? wordsAZ : wordsEN;
}


// Hazırkı dilin tərcümələri
function getText() {
    return translations[language];
}


// Söz siyahısını hazırlayırıq
function prepareWords() {
    shuffledWords = shuffleWords(getWords());
    wordIndex = 0;
}


// Növbəti sözü seçirik
function selectNextWord() {
    if (wordIndex >= shuffledWords.length) {
        prepareWords();
    }

    currentWord = shuffledWords[wordIndex];

    wordIndex++;
}


// Yeni oyuna başlayırıq
function startGame() {
    guessedLetters = new Set();
    wrongAttempts = 0;
    gameFinished = false;
    hintVisible = false;

    selectNextWord();

    renderGame();

    showMessage(getText().ready);
}


// Mesaj göstəririk
function showMessage(message, type = "") {
    const messageElement = $("message");

    messageElement.textContent = message;
    messageElement.className = `message ${type}`.trim();
}


// Azərbaycan və ingilis hərflərini düzgün normallaşdırırıq
function normalizeLetter(letter) {
    return letter.toLocaleUpperCase(
        language === "az" ? "az-AZ" : "en-US"
    );
}


// Hərfi yoxlayırıq
function guessLetter(letter) {

    if (gameFinished) return;

    if (guessedLetters.has(letter)) return;

    guessedLetters.add(letter);

    // Hərf sözdə yoxdursa, səhv sayılır
    if (!currentWord.word.includes(letter)) {
        wrongAttempts++;
    }

    // Bütün hərflər tapılıbmı?
    const wordGuessed = [...currentWord.word].every(
        character =>
            character === " " ||
            guessedLetters.has(character)
    );

    // Qələbə
    if (wordGuessed) {
        gameFinished = true;

        showMessage(
            getText().win,
            "success"
        );
    }

    // Məğlubiyyət
    else if (wrongAttempts >= 6) {
        gameFinished = true;

        showMessage(
            `${getText().lose} ${currentWord.word}`,
            "error"
        );
    }

    else {
        showMessage(getText().playing);
    }

    renderGame();
}


// Sözün görünüşünü yaradırıq
function renderWord() {

    const wordContainer = $("word");

    wordContainer.replaceChildren();

    [...currentWord.word].forEach(character => {

        const slot = document.createElement("span");

        if (character === " ") {
            slot.className = "letter-slot space";
        }

        else {
            slot.className = "letter-slot";

            if (
                guessedLetters.has(character) ||
                gameFinished
            ) {
                slot.textContent = character;
            }
        }

        wordContainer.appendChild(slot);
    });
}


// Klaviaturanı yaradırıq
function renderKeyboard() {

    const keyboard = $("keyboard");

    keyboard.replaceChildren();

    const alphabet =
        language === "az"
            ? alphabetAZ
            : alphabetEN;

    alphabet.forEach(letter => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "key";
        button.textContent = letter;

        const alreadyGuessed =
            guessedLetters.has(letter);

        button.disabled =
            alreadyGuessed || gameFinished;

        if (alreadyGuessed) {

            if (currentWord.word.includes(letter)) {
                button.classList.add("correct");
            }

            else {
                button.classList.add("wrong");
            }
        }

        button.addEventListener("click", () => {
            guessLetter(letter);
        });

        keyboard.appendChild(button);
    });
}


// Asılan adam şəklini yeniləyirik
function renderHangman() {

    document.querySelectorAll(".part").forEach(part => {

        const partNumber =
            Number(part.dataset.part);

        part.classList.toggle(
            "visible",
            partNumber <= wrongAttempts
        );
    });

    $("attempts").textContent =
        6 - wrongAttempts;

    if (gameFinished && wrongAttempts >= 6) {
        $("hangman-caption").textContent =
            getText().lose;
    }

    else if (gameFinished) {
        $("hangman-caption").textContent =
            getText().win;
    }

    else {
        $("hangman-caption").textContent =
            getText().ready;
    }
}


// Bütün oyun ekranını yeniləyirik
function renderGame() {

    const text = getText();

    $("category-label").textContent =
        text.category;

    $("difficulty-label").textContent =
        text.difficulty;

    $("attempts-label").textContent =
        text.attempts;

    $("hint-title").textContent =
        text.hintTitle;

    $("word-label").textContent =
        text.word;

    $("keyboard-label").textContent =
        text.keyboard;

    $("new-game-text").textContent =
        text.newGame;

    $("give-up-text").textContent =
        text.giveUp;

    $("category").textContent =
        currentWord.category;

    $("difficulty").textContent =
        text[currentWord.difficulty];

    $("hint").textContent =
        hintVisible
            ? currentWord.hint
            : text.hintHidden;

    renderWord();
    renderKeyboard();
    renderHangman();
}


// Yeni oyun düyməsi
$("new-game").addEventListener("click", () => {
    startGame();
});


// Təslim ol düyməsi
$("reveal-button").addEventListener("click", () => {

    if (gameFinished) return;

    gameFinished = true;

    showMessage(
        `${getText().giveup} ${currentWord.word}`,
        "error"
    );

    renderGame();
});


// İpucu düyməsi
$("hint-button").addEventListener("click", () => {

    if (gameFinished || hintVisible) return;

    hintVisible = true;

    renderGame();

    showMessage(getText().hintShown);
});


// Dil dəyişdirilməsi
$("language").addEventListener("change", event => {

    language = event.target.value;

    document.documentElement.lang = language;

    prepareWords();

    startGame();
});


// Kompüter klaviaturası ilə hərf seçimi
document.addEventListener("keydown", event => {

    if (
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.key.length !== 1
    ) {
        return;
    }

    const letter = normalizeLetter(event.key);

    const alphabet =
        language === "az"
            ? alphabetAZ
            : alphabetEN;

    if (alphabet.includes(letter)) {
        guessLetter(letter);
    }
});


// Oyunu başladırıq
prepareWords();
startGame();
