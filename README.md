<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Open Study Engine</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="container">
    <header class="top-bar">
      <div>
        <h1>Open Study Engine</h1>
        <p>Active recall quizzes & focused study timer</p>
      </div>
      <button id="theme-toggle" class="btn-secondary" aria-label="Toggle dark mode">Dark Mode</button>
    </header>

    <section class="card timer-card">
      <div class="section-header">
        <h2>Focus Timer</h2>
        <div class="presets">
          <button class="preset-btn active" data-minutes="25">25m</button>
          <button class="preset-btn" data-minutes="50">50m</button>
          <button class="preset-btn" data-minutes="75">75m</button>
        </div>
      </div>
      <div id="timer-display">25:00</div>
      <div class="controls">
        <button id="start-btn">Start</button>
        <button id="pause-btn" class="btn-secondary">Pause</button>
        <button id="reset-btn" class="btn-secondary">Reset</button>
      </div>
    </section>

    <section class="card quiz-card">
      <div class="quiz-header">
        <h2>Active Recall Quiz</h2>
        <div class="badges">
          <span id="score-badge" class="badge">Score: 0 / 0</span>
          <span id="lifetime-badge" class="badge badge-muted">Total: 0</span>
        </div>
      </div>

      <div class="toolbar">
        <label for="json-upload" class="file-label">Import JSON Deck</label>
        <input type="file" id="json-upload" accept=".json" class="hidden" />
        <button id="download-template-btn" class="btn-secondary btn-sm">Download Template</button>
        <button id="reset-stats-btn" class="btn-secondary btn-sm">Reset Stats</button>
      </div>

      <div class="progress-track">
        <div id="progress-bar-fill"></div>
      </div>

      <p id="question-text">Loading questions...</p>
      <div id="options-container" class="options"></div>
      <p id="feedback" class="feedback"></p>

      <div class="quiz-actions">
        <button id="next-btn" class="hidden">Next Question (Enter)</button>
        <button id="review-mistakes-btn" class="hidden">Review Missed Questions</button>
        <button id="restart-btn" class="btn-secondary hidden">Restart Full Quiz</button>
      </div>
      <p class="shortcut-hint">Shortcuts: press 1–4 to answer, Enter for next.</p>
    </section>
  </main>

  <script src="app.js"></script>
</body>
</html>
