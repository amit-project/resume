(() => {
  const CONFIG = {
    // Replace this after deploying the backend.
    API_URL: "http://localhost:3000",
    resumeUrl: "assets/Amit-Saxena-Resume.pdf",
    contactUrl: "#contact",
    githubUrl: "https://github.com/amit-project",
    linkedinUrl: "https://www.linkedin.com/"
  };

  let history = [];

  const root = document.getElementById("amit-recruiter-chat");
  const toggle = document.getElementById("amit-chat-toggle");
  const windowEl = document.getElementById("amit-chat-window");
  const close = document.getElementById("amit-chat-close");
  const messages = document.getElementById("amit-chat-messages");
  const input = document.getElementById("amit-chat-input");
  const send = document.getElementById("amit-chat-send");

  if (!root || !toggle || !windowEl || !messages || !input || !send) return;

  toggle.addEventListener("click", () => {
    windowEl.classList.add("open");
    input.focus();
  });

  close?.addEventListener("click", () => {
    windowEl.classList.remove("open");
  });

  send.addEventListener("click", sendMessage);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") sendMessage();
  });

  document.querySelectorAll("[data-recruiter-question]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.recruiterQuestion;
      sendMessage();
    });
  });

  document.querySelector("[data-recruiter-action='resume']")?.addEventListener("click", () => {
    window.open(CONFIG.resumeUrl, "_blank", "noopener");
  });

  document.querySelector("[data-recruiter-action='contact']")?.addEventListener("click", () => {
    const el = document.querySelector(CONFIG.contactUrl);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else window.open(CONFIG.contactUrl, "_blank", "noopener");
  });

  document.querySelector("[data-recruiter-action='linkedin']")?.addEventListener("click", () => {
    window.open(CONFIG.linkedinUrl, "_blank", "noopener");
  });

  document.querySelector("[data-recruiter-action='github']")?.addEventListener("click", () => {
    window.open(CONFIG.githubUrl, "_blank", "noopener");
  });

  function addMessage(text, type = "bot", extraClass = "") {
    const el = document.createElement("div");
    el.className = `amit-msg ${type} ${extraClass}`;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
    return el;
  }

  async function sendMessage() {
    const message = input.value.trim();
    if (!message) return;

    addMessage(message, "user");
    input.value = "";

    const typing = addMessage("Thinking…", "bot", "amit-typing");
    send.disabled = true;

    try {
      const response = await fetch(`${CONFIG.API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          history: history.slice(-12)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      typing.remove();
      addMessage(data.answer || "No answer was returned.", "bot");

      history.push(
        { role: "user", content: message },
        { role: "assistant", content: data.answer || "" }
      );
    } catch (error) {
      typing.remove();
      addMessage(
        "The assistant is temporarily unavailable. Please use the Resume or Contact options below.",
        "bot"
      );
      console.error(error);
    } finally {
      send.disabled = false;
      input.focus();
    }
  }
})();
