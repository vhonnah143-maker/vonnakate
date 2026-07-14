/* ===========================================================
   SAKIRA'S BIRTHDAY SITE — script.js
   =========================================================== */

const YOUTUBE_URL = "https://youtu.be/1CQ1NzP0zhU?si=Mjxuy_Nl6xj7d_zS";
const STORAGE_KEY = "sakira-birthday-messages";

/* ---------- Fallback in-memory store ----------
   window.storage (persistent, shared across visitors) is provided
   automatically when this page is opened as a Claude artifact.
   If it isn't available (e.g. the file was downloaded and opened
   directly in a browser, or hosted elsewhere), we fall back to a
   simple in-page list so the page still works for a single visit. */
let memoryMessages = [
  { name: "Ate Admin", text: "Happy birthday, Sakira! This candle is just to test things out — press the button below to add your own message! 🎉" }
];

const hasSharedStorage = () =>
  typeof window !== "undefined" && window.storage && typeof window.storage.get === "function";

async function loadMessages() {
  if (hasSharedStorage()) {
    try {
      const result = await window.storage.get(STORAGE_KEY, true);
      if (result && result.value) {
        return JSON.parse(result.value);
      }
      return [];
    } catch (err) {
      console.warn("Could not load shared messages, starting fresh.", err);
      return [];
    }
  }
  return memoryMessages;
}

async function saveMessages(messages) {
  if (hasSharedStorage()) {
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(messages), true);
      return;
    } catch (err) {
      console.warn("Could not save to shared storage, keeping in memory only.", err);
    }
  }
  memoryMessages = messages;
}

/* ---------- Candles ---------- */

const candlesRow = document.getElementById("candlesRow");
const candleCountEl = document.getElementById("candleCount");
const emptyHint = document.getElementById("emptyHint");

function renderCandles(messages, opts = {}) {
  const { animateLastOnly = false } = opts;
  candlesRow.innerHTML = "";

  messages.forEach((msg, i) => {
    const btn = document.createElement("button");
    btn.className = "candle";
    btn.type = "button";
    btn.setAttribute("aria-label", `Read message from ${msg.name}`);
    btn.style.animationDelay = animateLastOnly ? "0s" : `${i * 0.06}s`;
    if (animateLastOnly && i < messages.length - 1) {
      btn.style.animation = "none";
    }

    const flame = document.createElement("span");
    flame.className = "flame";
    flame.textContent = "🔥";
    flame.style.animationDelay = `${(i % 5) * 0.15}s`;
    btn.appendChild(flame);

    btn.addEventListener("click", () => openModal(msg));
    candlesRow.appendChild(btn);
  });

  candleCountEl.textContent = messages.length;
  emptyHint.style.display = messages.length === 0 ? "block" : "none";
}

/* ---------- Modal ---------- */

const modalOverlay = document.getElementById("modalOverlay");
const modalFrom = document.getElementById("modalFrom");
const modalText = document.getElementById("modalText");
const modalClose = document.getElementById("modalClose");

function openModal(msg) {
  modalFrom.textContent = `From ${msg.name}`;
  modalText.textContent = msg.text;
  modalOverlay.classList.add("open");
}

function closeModal() {
  modalOverlay.classList.remove("open");
}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/* ---------- Message form ---------- */

const messageForm = document.getElementById("messageForm");
const senderName = document.getElementById("senderName");
const senderMsg = document.getElementById("senderMsg");
const formNote = document.getElementById("formNote");

messageForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = senderName.value.trim();
  const text = senderMsg.value.trim();
  if (!name || !text) return;

  formNote.textContent = "Lighting your candle...";

  const messages = await loadMessages();
  messages.push({ name, text });
  await saveMessages(messages);

  renderCandles(messages, { animateLastOnly: true });
  fireConfetti();

  formNote.textContent = `🕯️ Candle lit for ${name} — thank you!`;
  messageForm.reset();

  setTimeout(() => {
    formNote.textContent = "";
  }, 4000);
});

/* ---------- Header -> YouTube ---------- */

document.getElementById("headerBtn").addEventListener("click", () => {
  window.open(YOUTUBE_URL, "_blank", "noopener,noreferrer");
});

/* ---------- Balloons ---------- */

const balloonColors = ["#7ecbe8", "#ffc3dd", "#ffe08a", "#bfe3f7", "#ffb8c6"];
const balloonsContainer = document.getElementById("balloons");

function spawnBalloon() {
  const b = document.createElement("div");
  b.className = "balloon";
  const left = Math.random() * 96;
  const size = 34 + Math.random() * 28;
  const duration = 14 + Math.random() * 10;
  const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];

  b.style.left = `${left}%`;
  b.style.width = `${size}px`;
  b.style.height = `${size * 1.25}px`;
  b.style.background = color;
  b.style.animationDuration = `${duration}s`;

  balloonsContainer.appendChild(b);
  setTimeout(() => b.remove(), duration * 1000);
}

for (let i = 0; i < 6; i++) {
  setTimeout(() => spawnBalloon(), i * 1800);
}
setInterval(spawnBalloon, 2600);

/* ---------- Confetti ---------- */

const canvas = document.getElementById("confetti-canvas");
const ctx = canvas.getContext("2d");
let confettiPieces = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const confettiColors = ["#7ecbe8", "#3f7ea6", "#ffb84d", "#ffc3dd", "#ffffff"];

function fireConfetti(count = 90) {
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 100,
      size: 5 + Math.random() * 6,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      speedY: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 2.5,
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 10,
      life: 0
    });
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  confettiPieces.forEach((p) => {
    p.x += p.speedX;
    p.y += p.speedY;
    p.rotation += p.spin;
    p.life++;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    ctx.restore();
  });
  confettiPieces = confettiPieces.filter((p) => p.y < canvas.height + 30 && p.life < 500);
  requestAnimationFrame(animateConfetti);
}
animateConfetti();

/* ---------- Init ---------- */

(async function init() {
  const messages = await loadMessages();
  renderCandles(messages);

  // A little welcome sparkle on load
  setTimeout(() => fireConfetti(50), 500);
})();