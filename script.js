const allColors = [
  "green",
  "red",
  "yellow",
  "blue",
  "orange",
  "purple",
  "cyan",
  "pink",
  "lime",
  "brown",
  "grey",
  "golden",
];

const levels = {
  easy: { colors: 4 },
  normal: { colors: 6 },
  hard: { colors: 9 },
  very_hard: { colors: 12 },
};

let gameColors = [];
let gameSequence = [];
let userSequence = [];
let round = 0;
let inputEnabled = false;
let playing = false;

// DOM
const difficultySelect = document.getElementById("difficulty");
const startBtn = document.getElementById("startBtn");
const statusGame = document.getElementById("status");
const gameBoard = document.querySelector(".game-board");

// --- CUSTOM SELECT ELEMENTS ---
const customSelect = document.querySelector(".custom-select");
const customTrigger = customSelect.querySelector(".custom-select-trigger");
const customOptions = customSelect.querySelector(".custom-options");

// Eventos
startBtn.addEventListener("click", startGame);

// Inicializa custom select y el select oculto
function initCustomSelect() {
  difficultySelect.innerHTML = "";
  customOptions.innerHTML = "";

  for (const key in levels) {
    const option = document.createElement("option");
    option.value = key;

    const formattedName = key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
    option.textContent = `${formattedName} (${levels[key].colors} colors)`;

    difficultySelect.appendChild(option);

    const customOption = document.createElement("div");
    customOption.classList.add("custom-option");
    customOption.dataset.value = key;
    customOption.textContent = option.textContent;

    customOption.addEventListener("click", () => {
      difficultySelect.value = key; // Sincroniza select real
      customTrigger.textContent = customOption.textContent; // Actualiza texto
      customOptions.classList.remove("open");
    });

    customOptions.appendChild(customOption);
  }

  difficultySelect.value = "";
}

// Mostrar / ocultar opciones
customTrigger.addEventListener("click", () => {
  customOptions.classList.toggle("open");
});

// Cerrar si clic fuera
document.addEventListener("click", (e) => {
  if (!customSelect.contains(e.target)) {
    customOptions.classList.remove("open");
  }
});

// Aleatorizar array
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// Función para reproducir beep usando Web Audio API
function playBeep() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = "sine";         // Onda sinusoidal, más suave que square
  oscillator.frequency.value = 523; // Nota C5 (más agradable que A4)
  gainNode.gain.setValueAtTime(0.15, ctx.currentTime);  // Volumen inicial

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();

  // Fade out suave en 200 ms
  gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

  setTimeout(() => {
    oscillator.stop();
    ctx.close();
  }, 200);
}

// Juego
function startGame() {
  const difficulty = difficultySelect.value;

  if (!difficulty) {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        customTrigger.classList.add("shine");
        setTimeout(() => {
          customTrigger.classList.remove("shine");
        }, 150);
      }, i * 200);
    }
    return;
  }

  playing = true;

  startBtn.classList.add("playing");
  startBtn.textContent = "Restart";
  gameBoard.classList.add("playing");

  const numColors = levels[difficulty].colors;

  shuffleArray(allColors);
  gameColors = allColors.slice(0, numColors);

  resetGame();
  generateButtons();
  newRound();
}

function resetGame() {
  gameSequence = [];
  userSequence = [];
  round = 0;
  inputEnabled = false;
  statusGame.textContent = "Game started!";
}

function generateButtons() {
  gameBoard.innerHTML = "";

  const angle = 360 / gameColors.length;
  const skew = 90 - angle;

  gameColors.forEach((color, i) => {
    const slice = document.createElement("div");
    slice.classList.add("slice", color);
    slice.dataset.color = color;

    const rotation = i * angle;
    slice.style.setProperty("--angle", `${rotation}deg`);
    slice.style.setProperty("--skew", `${skew}deg`);
    slice.style.transform = `rotate(${rotation}deg) skewY(${skew}deg)`;

    slice.addEventListener("click", handlePlayerClick);
    gameBoard.appendChild(slice);
  });
}

function newRound() {
  inputEnabled = false;
  userSequence = [];
  round++;
  statusGame.textContent = `Round ${round}`;

  const nextColor = gameColors[Math.floor(Math.random() * gameColors.length)];
  gameSequence.push(nextColor);

  playSequence();
}

function playSequence() {
  let i = 0;

  const interval = setInterval(() => {
    const color = gameSequence[i];
    const slice = document.querySelector(`.slice.${color}`);
    flashButton(slice);
    playBeep();  // Suena cada vez que la CPU "clickea"
    i++;

    if (i >= gameSequence.length) {
      clearInterval(interval);
      inputEnabled = true;
    }
  }, 800);
}

function flashButton(slice) {
  slice.classList.add("active");
  setTimeout(() => {
    slice.classList.remove("active");
  }, 400);
}

function handlePlayerClick(e) {
  if (!inputEnabled) return;

  playBeep(); // Suena al hacer click el jugador

  const color = e.target.dataset.color;
  userSequence.push(color);
  flashButton(e.target);

  const currentIndex = userSequence.length - 1;

  if (userSequence[currentIndex] !== gameSequence[currentIndex]) {
    statusGame.textContent = "Wrong! Game over";
    inputEnabled = false;
    return;
  }

  if (userSequence.length === gameSequence.length) {
    inputEnabled = false;
    setTimeout(newRound, 1000);
  }
}

// Inicializar el custom select al cargar script
initCustomSelect();
