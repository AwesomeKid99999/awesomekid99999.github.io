(function () {
  "use strict";

  let targetMs = 0;
  let targetYear = 0;
  let simulatedTargetMs = null;
  let simulationFinished = false;
  let celebrationStarted = false;

  function getCurrentTime() {
    return typeof window.getAdjustedNow === "function" ? window.getAdjustedNow() : new Date();
  }

  function updateNextLocalMidnight(now) {
    const nextYear = now.getFullYear() + 1;
    if (targetYear === nextYear || (targetMs && now.getTime() >= targetMs && !celebrationStarted)) return;

    targetYear = nextYear;
    targetMs = new Date(targetYear, 0, 1).getTime();

    document.getElementById("new-year-year").textContent = String(targetYear);
    updateTargetDateLabel();
  }

  function updateTargetDateLabel() {
    const timeFormat = document.getElementById("time-format");
    const targetDate = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: timeFormat ? timeFormat.value === "12h" : false,
      timeZoneName: "short"
    }).format(targetMs);

    document.getElementById("target-date").textContent = "Midnight in your local time zone: " + targetDate;
  }

  function startCountdown() {
    document.getElementById("simulate-ball-drop").addEventListener("click", toggleSimulation);
    const timeFormat = document.getElementById("time-format");
    if (timeFormat) timeFormat.addEventListener("change", updateTargetDateLabel);
    updateCountdown();
    window.setInterval(updateCountdown, 100);
  }

  function updateCountdown() {
    const now = getCurrentTime();
    updateNextLocalMidnight(now);

    const isSimulating = simulatedTargetMs !== null;
    const countdownTarget = isSimulating ? simulatedTargetMs : targetMs;
    const remaining = Math.max(0, countdownTarget - now.getTime());
    const totalSeconds = Math.ceil(remaining / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    document.getElementById("days").textContent = String(days).padStart(3, "0");
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");

    const ball = document.getElementById("new-year-ball");
    const finalMinute = 60;
    let progress = 0;
    if (simulationFinished || remaining === 0) {
      progress = 1;
    } else if (remaining <= finalMinute * 1000) {
      progress = 1 - (remaining / (finalMinute * 1000));
    }
    ball.style.setProperty("--ball-progress", String(Math.max(0, Math.min(1, progress))));

    if (remaining === 0 && isSimulating) {
      simulatedTargetMs = null;
      simulationFinished = true;
      document.getElementById("simulate-ball-drop").textContent = "Celebrate New Year Early";
      document.getElementById("simulation-status").textContent = "Happy New Year!";
      celebrate();
      window.setTimeout(function () {
        if (simulatedTargetMs === null) {
          document.body.classList.remove("celebrating");
          celebrationStarted = false;
        }
      }, 6000);
    } else if (remaining === 0) {
      celebrate();
    }
  }

  function toggleSimulation() {
    const button = document.getElementById("simulate-ball-drop");
    const status = document.getElementById("simulation-status");

    if (simulatedTargetMs !== null) {
      simulatedTargetMs = null;
      simulationFinished = false;
      button.textContent = "Celebrate New Year Early";
      status.textContent = "Early countdown canceled.";
      document.body.classList.remove("celebrating");
      celebrationStarted = false;
      return;
    }

    simulatedTargetMs = getCurrentTime().getTime() + 60 * 1000;
    simulationFinished = false;
    button.textContent = "Cancel early countdown";
    status.textContent = "Early New Year countdown in progress.";
    document.body.classList.remove("celebrating");
    celebrationStarted = false;
  }

  function celebrate() {
    if (celebrationStarted) return;
    celebrationStarted = true;
    document.body.classList.add("celebrating");

    const message = document.createElement("div");
    message.className = "new-year-message";
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "assertive");
    message.textContent = "HAPPY NEW YEAR!";
    document.body.appendChild(message);
    window.setTimeout(function () {
      message.remove();
    }, 10000);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const colors = ["#ffdd55", "#66ddff", "#ff6699", "#77dd77", "#ffffff"];
    for (let i = 0; i < 100; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty("--drift", (Math.random() * 200 - 100) + "px");
      piece.style.setProperty("--fall-duration", (2.5 + Math.random() * 2.5) + "s");
      piece.style.animationDelay = (Math.random() * 0.8) + "s";
      document.body.appendChild(piece);
      window.setTimeout(function () {
        piece.remove();
      }, 6000);
    }
  }

  window.addEventListener("DOMContentLoaded", startCountdown);
})();
