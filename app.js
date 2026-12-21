// --- Focus Timer ---
let timeLeft = 25 * 60;
let timerInterval = null;
const timerDisplay = document.getElementById("timer-display");

function updateTimerDisplay() {
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;
}

document.getElementById("start-btn").addEventListener("click", () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      alert("Focus block complete! Time for a break.");
    }
  }, 1000);
});

document.getElementById("pause-btn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

document.getElementById("reset-btn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timeLeft = 25 * 60;
  updateTimerDisplay();
});

// --- Active Recall Quiz ---
let questions = [];
let currentIndex = 0;
let score = 0;

const questionEl = document.getElementById("question-text");
const optionsEl = document.getElementById("options-container");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const scoreBadge = document.getElementById("score-badge");

async function loadQuiz() {
  try {
    const res = await fetch("data/sample-quiz.json");
    questions = await res.json();
    renderQuestion();
  } catch (err) {
    questionEl.textContent = "Error loading data/sample-quiz.json.";
  }
}

function renderQuestion() {
  const q = questions[currentIndex];
  questionEl.textContent = `${currentIndex + 1}. ${q.question}`;
  optionsEl.innerHTML = "";
  feedbackEl.textContent = "";
  nextBtn.classList.add("hidden");

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.className = "option-btn";
    btn.addEventListener("click", () => handleAnswer(btn, idx, q));
    optionsEl.appendChild(btn);
  });
}

function handleAnswer(selectedBtn, idx, q) {
  const buttons = optionsEl.querySelectorAll("button");
  buttons.forEach((b) => (b.disabled = true));

  if (idx === q.answer) {
    selectedBtn.classList.add("correct");
    score++;
    feedbackEl.textContent = `Correct! ${q.explanation}`;
  } else {
    selectedBtn.classList.add("wrong");
    buttons[q.answer].classList.add("correct");
    feedbackEl.textContent = `Not quite. ${q.explanation}`;
  }

  scoreBadge.textContent = `Score: ${score} / ${currentIndex + 1}`;
  nextBtn.classList.remove("hidden");
}

nextBtn.addEventListener("click", () => {
  currentIndex++;
  if (currentIndex < questions.length) {
    renderQuestion();
  } else {
    questionEl.textContent = `Quiz finished! Final score: ${score} / ${questions.length}`;
    optionsEl.innerHTML = "";
    feedbackEl.textContent = "Reload the page to practice again.";
    nextBtn.classList.add("hidden");
  }
});

loadQuiz();
