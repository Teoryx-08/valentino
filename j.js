// ===== CONFIG =====
const YOUR_EMAIL = "matty.fortunaty@gmail.com";

// ===== ELEMENTS =====
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const microText = document.getElementById("microText");
const yesShield = document.getElementById("yesShield");

const screenAsk = document.getElementById("screen-ask");
const screenMenu = document.getElementById("screen-menu");
const screenActivities = document.getElementById("screen-activities");
const dots = Array.from(document.querySelectorAll(".dot"));

const yesOverlay = document.getElementById("yesOverlay");
const overlayContinue = document.getElementById("overlayContinue");

const boringOverlay = document.getElementById("boringOverlay");
const vibeSel = document.getElementById("vibe");
const boringOption = document.getElementById("boringOption");
const boringStrike = document.getElementById("boringStrike");

const dessertSel = document.getElementById("dessert");
const otherFood = document.getElementById("otherFood");

const homeActivity = document.getElementById("homeActivity");
const noteTxt = document.getElementById("note");

const finalScreen = document.getElementById("finalScreen");

// Nav
document.getElementById("backToAsk").addEventListener("click", () => setScreen(1));
document.getElementById("toActivities").addEventListener("click", () => { setScreen(3); burstHearts(10); });
document.getElementById("backToMenu").addEventListener("click", () => setScreen(2));
document.getElementById("sendChoices").addEventListener("click", sendChoices);

// ===== NO FLOW: YES grows + NO phrases + HITBOX grows together =====
const noPhrases = [
  "SICURAA?? 😳",
  "Ma come no 😭",
  "Pensaci bene…",
  "Pensaci megliooo 😌",
  "Daiiii 🥺",
  "È San Valentino… 😭💘",
  "Ok… proprio sicura? 😵‍💫",
  "Ultima chance 😤💖"
];

let noCount = 0;
let yesScale = 1;

function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

noBtn.addEventListener("click", () => {
  noCount++;
  yesScale = clamp(yesScale + 0.38, 1, 10);

  yesBtn.style.transform = `scale(${yesScale})`;
  yesBtn.style.opacity = "1";

  const glow = clamp(0.22 + yesScale * 0.06, 0.22, 0.92);
  yesBtn.style.boxShadow = `0 18px 60px rgba(255,47,115,${glow})`;

  noBtn.textContent = noPhrases[(noCount - 1) % noPhrases.length];
  microText.textContent = "😌 Scegli con calma… (ma scegli bene).";

  updateYesShield();
  burstHearts(8);
});

// Shield catches clicks and triggers YES (prevents NO underneath)
yesShield.addEventListener("click", () => yesBtn.click());
window.addEventListener("resize", () => { if (yesScale > 1) updateYesShield(); });
window.addEventListener("scroll",  () => { if (yesScale > 1) updateYesShield(); }, { passive:true });

function updateYesShield(){
  const rect = yesBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  const baseW = rect.width;
  const baseH = rect.height;

  yesShield.style.pointerEvents = "auto";
  yesShield.style.left = `${cx}px`;
  yesShield.style.top  = `${cy}px`;
  yesShield.style.width  = `${baseW}px`;
  yesShield.style.height = `${baseH}px`;
  yesShield.style.transform = `translate(-50%, -50%) scale(${yesScale})`;
}

// ===== YES FLOW: overlay + hearts + confetti =====
yesBtn.addEventListener("click", () => {
  microText.textContent = "";
  showOverlay(yesOverlay, true);
  burstHearts(26);
  burstConfetti(110);
});

overlayContinue.addEventListener("click", () => {
  showOverlay(yesOverlay, false);
  setScreen(2);
  burstHearts(12);
  burstConfetti(50);
});

yesOverlay.addEventListener("click", (e) => {
  if (e.target === yesOverlay) {
    showOverlay(yesOverlay, false);
    setScreen(2);
  }
});

function showOverlay(el, on){
  el.classList.toggle("show", on);
  el.setAttribute("aria-hidden", on ? "false" : "true");
}

// ===== SCREENS =====
function setScreen(step){
  [screenAsk, screenMenu, screenActivities].forEach(s => s.classList.remove("active"));
  if(step === 1) screenAsk.classList.add("active");
  if(step === 2) screenMenu.classList.add("active");
  if(step === 3) screenActivities.classList.add("active");

  dots.forEach(d => d.classList.remove("active"));
  const active = dots.find(d => Number(d.dataset.step) === step);
  if(active) active.classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ===== VIBE: “Noioso” -> overlay 4s + option disabled + strike shown =====
let boringLocked = false;

vibeSel.addEventListener("change", () => {
  if (boringLocked) return;

  if (vibeSel.value === "Noioso 😴") {
    showOverlay(boringOverlay, true);
    burstHearts(18);
    burstConfetti(90);

    setTimeout(() => {
      showOverlay(boringOverlay, false);

      boringLocked = true;
      boringOption.disabled = true;
      boringStrike.hidden = false;

      vibeSel.value = "Romantico 💘";
    }, 4000);
  }
});

boringOverlay.addEventListener("click", () => showOverlay(boringOverlay, false));

// ===== SEND: fullscreen love 4s + more visible hearts + same-tab Gmail =====
function sendChoices(){
  const dessert = dessertSel.value;
  const extra = otherFood.value.trim();
  const vibe = vibeSel.value;
  const activity = homeActivity.value;
  const note = noteTxt.value.trim();

  const lines = [
    "SCELTE SAN VALENTINO 💘",
    "",
    "CENA:",
    "🍽️ MENÙ:",
    "• Primo: Crispy beef tacos 🌮 + patatine fritte 🍟",
    "• Secondo: Boohhh poi vediamo 😌",
    `• Dolce: ${dessert}${dessert.includes("Altro") && extra ? ` (Dettagli: ${extra})` : ""}`,
    "",
    "🍣 POI DOMENICA ANDIAMO ANCHE AL SUSHIIIII 🥳🥳",
    "",
    (extra && !dessert.includes("Altro")) ? `Altro: ${extra}` : "",
    "",
    "ATTIVITÀ:",
    `• Vibe: ${vibe}`,
    `• A casa: ${activity}`,
    note ? `• Nota: ${note}` : "",
    "",
    "💖"
  ].filter(Boolean);

  const subject = "Scelte San Valentino 💘";
  const body = lines.join("\n");

  const gmailUrl =
    "https://mail.google.com/mail/?view=cm&fs=1" +
    `&to=${encodeURIComponent(YOUR_EMAIL)}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  const mailtoUrl =
    `mailto:${encodeURIComponent(YOUR_EMAIL)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  // fullscreen message
  finalScreen.classList.add("show");
  finalScreen.setAttribute("aria-hidden","false");

  // Make hearts VERY visible: mix emojis + add slight scale + stronger shadow in CSS already
  const heartTimer = setInterval(() => {
    for (let i = 0; i < 12; i++) spawnHeart(true);
  }, 120);

  burstConfetti(140);

  setTimeout(() => {
    clearInterval(heartTimer);

    // same tab Gmail
    window.location.href = gmailUrl;

    // fallback
    setTimeout(() => { window.location.href = mailtoUrl; }, 900);
  }, 4000);
}

// ===== HEARTS & CONFETTI =====
function burstHearts(n){ for (let i=0;i<n;i++) spawnHeart(false); }

function spawnHeart(isFinal){
  const heart = document.createElement("div");
  heart.className = "heart";

  // pick brighter/contrasty hearts in final
  const pool = isFinal ? ["💖","💘","💕","💗","❤️","✨"] : ["💗","💖","💘","💕","✨"];
  heart.textContent = pool[Math.floor(Math.random()*pool.length)];

  const startX = Math.random() * window.innerWidth;
  const startY = window.innerHeight + 25;

  const size = (isFinal ? 22 : 16) + Math.random() * (isFinal ? 26 : 20);
  heart.style.left = `${startX}px`;
  heart.style.top = `${startY}px`;
  heart.style.fontSize = `${size}px`;
  heart.style.opacity = "1";

  // extra visibility pop
  heart.style.transform = "scale(1.05)";

  document.body.appendChild(heart);

  const drift = (Math.random() * 300) - 150;
  const rise = window.innerHeight + 420;
  const rot = (Math.random() * 160) - 80;

  const dur = isFinal ? 1700 : 1250;

  requestAnimationFrame(() => {
    heart.style.transition = `transform ${dur}ms ease, opacity ${dur}ms ease`;
    heart.style.transform = `translate(${drift}px, -${rise}px) rotate(${rot}deg) scale(1.12)`;
    heart.style.opacity = "0";
  });

  setTimeout(() => heart.remove(), dur + 80);
}

function burstConfetti(n){ for (let i=0;i<n;i++) spawnConfetti(); }

function spawnConfetti(){
  const c = document.createElement("div");
  c.className = "confetti";

  const hue = Math.floor(Math.random() * 360);
  c.style.background = `hsl(${hue} 95% 58%)`;

  const startX = Math.random() * window.innerWidth;
  const startY = -20 - Math.random() * 60;

  c.style.left = `${startX}px`;
  c.style.top = `${startY}px`;

  const fall = window.innerHeight + 160;
  const drift = (Math.random() * 340) - 170;
  const rot = (Math.random() * 720) - 360;

  const dur = 900 + Math.random() * 950;

  document.body.appendChild(c);

  requestAnimationFrame(() => {
    c.style.transition = `transform ${dur}ms ease, opacity ${dur}ms ease`;
    c.style.transform = `translate(${drift}px, ${fall}px) rotate(${rot}deg)`;
    c.style.opacity = "0";
  });

  setTimeout(() => c.remove(), dur + 80);
}
