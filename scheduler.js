// Repetição espaçada (inspirada no SM-2). / Spaced repetition (based on SM-2).
// grade: 2 = errou / wrong, 3 = chutou / guessed, 4 = sabia / knew it
const Scheduler = {
  dayNumber(date = new Date()) {
    return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  },
  next(card, grade, today = Scheduler.dayNumber()) {
    const c = card || { n: 0, ef: 2.5, interval: 0 };
    let n = 0;
    let interval = 1;
    if (grade >= 3) {
      if (grade === 4) interval = c.n === 0 ? 3 : c.n === 1 ? 7 : Math.round(c.interval * c.ef);
      n = grade === 4 ? c.n + 1 : 0;
    }
    const miss = 5 - grade;
    const ef = Math.max(1.3, c.ef + 0.1 - miss * (0.08 + miss * 0.02));
    return { n, ef: Math.round(ef * 100) / 100, interval, due: today + interval };
  }
};
if (typeof module !== "undefined") module.exports = Scheduler;
