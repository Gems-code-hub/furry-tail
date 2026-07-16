// ─────────────────────────────────────────────────────────────────────
// contact.js — submits the contact form to POST /api/contact
// ─────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
      showStatus("Please fill in every field before sending.", "error");
      return;
    }

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message })
      });
      const data = await res.json();
      if (data.success) {
        showStatus("Message sent! Kenny will ignore it and Cosmo will read it twice. 🐾", "success");
        form.reset();
      } else {
        showStatus(data.error || "Something went wrong. Please try again.", "error");
      }
    } catch (err) {
      showStatus("Could not reach the server. Please try again shortly.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send message";
    }
  });

  function showStatus(text, type) {
    status.textContent = text;
    status.className = `form-status ${type}`;
  }
});
