// ─────────────────────────────────────────────────────────────────────
// chat.js — talks to POST /api/chat and renders the conversation
// ─────────────────────────────────────────────────────────────────────

let currentMode = "kenny";
let conversationHistory = []; // { role: 'user'|'assistant', content }

const AVATARS = {
  kenny: `<svg viewBox="0 0 64 64"><path d="M14 8 22 24 30 10 32 26 34 10 42 24 50 8 46 30c8 6 10 16 4 24-8 10-24 12-34 2-8-8-8-20 0-28l-2-20z" fill="currentColor"/></svg>`,
  cosmo: `<svg viewBox="0 0 64 64"><path d="M14 8 22 24 30 10 32 26 34 10 42 24 50 8 46 30c8 6 10 16 4 24-8 10-24 12-34 2-8-8-8-20 0-28l-2-20z" fill="currentColor"/></svg>`,
  user: `<svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5 0-9 2.5-9 6v2h18v-2c0-3.5-4-6-9-6z" fill="currentColor"/></svg>`
};

document.addEventListener("DOMContentLoaded", () => {
  setupModeButtons();
  setupChatForm();
  greet();
});

function setupModeButtons() {
  const buttons = document.querySelectorAll(".mode-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentMode = btn.dataset.mode;
      conversationHistory = [];
      clearLog();
      greet();
    });
  });
}

function greet() {
  const greetings = {
    kenny: "Oh. It's you again. What.",
    cosmo: "Hiiiii!! I'm so happy you're here! What do you want to talk about?",
    both: "Kenny: ...you're back.  •  Cosmo: Yay, hi hi hi!!"
  };
  addSystemGreeting(greetings[currentMode]);
}

function addSystemGreeting(text) {
  const log = document.getElementById("chat-log");
  if (!log) return;
  const row = document.createElement("div");
  row.className = `bubble-row ${currentMode === "both" ? "kenny" : currentMode}`;
  row.innerHTML = `
    <div class="bubble-avatar">${AVATARS[currentMode === "both" ? "kenny" : currentMode]}</div>
    <div>
      <div class="bubble-name">${currentMode === "both" ? "Kenny & Cosmo" : currentMode}</div>
      <div class="bubble">${text}</div>
    </div>`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function clearLog() {
  const log = document.getElementById("chat-log");
  if (log) log.innerHTML = "";
}

function setupChatForm() {
  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  if (!form || !input) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    input.value = "";
    addUserBubble(message);
    conversationHistory.push({ role: "user", content: message });

    const typingId = addTypingIndicator();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personality: currentMode,
          message,
          history: conversationHistory.slice(-10)
        })
      });
      const data = await res.json();
      removeTypingIndicator(typingId);

      if (data.replies) {
        data.replies.forEach((reply) => {
          addBotBubble(reply.personality, reply.text);
          conversationHistory.push({ role: "assistant", content: reply.text });
        });
      } else {
        addBotBubble(currentMode === "both" ? "kenny" : currentMode, "Hmm, something went sideways. Try again?");
      }
    } catch (err) {
      removeTypingIndicator(typingId);
      addBotBubble(currentMode === "both" ? "kenny" : currentMode, "The server knocked something off a table. Try again in a moment.");
    }
  });
}

function addUserBubble(text) {
  const log = document.getElementById("chat-log");
  if (!log) return;
  const row = document.createElement("div");
  row.className = "bubble-row user";
  row.innerHTML = `
    <div class="bubble-avatar">${AVATARS.user}</div>
    <div class="bubble">${escapeHTML(text)}</div>`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function addBotBubble(personality, text) {
  const log = document.getElementById("chat-log");
  if (!log) return;
  const row = document.createElement("div");
  row.className = `bubble-row ${personality}`;
  row.innerHTML = `
    <div class="bubble-avatar">${AVATARS[personality]}</div>
    <div>
      <div class="bubble-name">${personality}</div>
      <div class="bubble">${escapeHTML(text)}</div>
    </div>`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
}

function addTypingIndicator() {
  const log = document.getElementById("chat-log");
  if (!log) return null;
  const id = `typing-${Date.now()}`;
  const row = document.createElement("div");
  row.id = id;
  row.className = `bubble-row ${currentMode === "both" ? "kenny" : currentMode}`;
  row.innerHTML = `
    <div class="bubble-avatar">${AVATARS[currentMode === "both" ? "kenny" : currentMode]}</div>
    <div class="bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
  log.appendChild(row);
  log.scrollTop = log.scrollHeight;
  return id;
}

function removeTypingIndicator(id) {
  if (!id) return;
  const el = document.getElementById(id);
  if (el) el.remove();
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
