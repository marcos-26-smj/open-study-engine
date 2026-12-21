# Open Study Engine

**A free, zero-dependency, neuro-inclusive web platform for active recall, structured focus blocks, and high-stakes exam preparation.**

Live Demo: **[marcos-26-smj.github.io/Open-study-engine](https://marcos-26-smj.github.io/Open-study-engine/)**

---

## Why Open Study Engine?
Mainstream exam-prep platforms (for civil service exams, bar exams, and university admissions) are often paywalled, visually cluttered, and filled with aggressive gamification. For neurodivergent learners—especially students with **Autism (ASD)** and **ADHD**—this causes sensory overload, cognitive fatigue, and executive dysfunction.

**Open Study Engine** solves this by offering a calm, predictable, distraction-free study environment built with vanilla HTML, CSS, and JavaScript. No accounts, no subscriptions, no tracking, and no backend required. Anyone can fork this repo, load custom JSON question banks, and host their own study hub for free on GitHub Pages.

## Key Features
- **Sensory-Safe & Low-Glare UI:** Clean visual hierarchy with instant Dark/Light mode persistence (`localStorage`).
- **Configurable Focus Timer:** Built-in deep-work presets (`25m`, `50m`, `75m`) with a gentle Web Audio API alert (zero external audio files).
- **Active Recall Quiz Engine:** Instant feedback, explanations, keyboard shortcuts (`1–4` to answer, `Enter` for next), and a progress bar.
- **Mistake-Review Loop:** Automatically collects missed questions so you can drill only your weak spots at the end of a session.
- **Custom JSON Deck Importer:** Upload your own question banks directly in the browser or download a ready-to-use JSON template.
- **Local Progress Tracking:** Lifetime accuracy stats stored privately in your browser.

## Quick Start
1. **Use online:** Open the [Live Demo](https://marcos-26-smj.github.io/Open-study-engine/) and click **Import JSON Deck**.
2. **Self-host on GitHub Pages:**
   ```bash
   git clone [https://github.com/Marcos-26-SMJ/Open-study-engine.git](https://github.com/Marcos-26-SMJ/Open-study-engine.git)
