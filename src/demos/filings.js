// Three real answers from FilingsQA, replayed: the question is typed, the
// sources the agent used light up, and the answer arrives with its citations.
const RUNS = [
  {
    q: "What was Nvidia's revenue in its fiscal year 2025?",
    used: ['sql'],
    a: "Nvidia's revenue in fiscal year 2025 was $130,497,000,000 [S1].",
  },
  {
    q: "What was Walmart's net income in fiscal 2025, and what are its three reportable segments?",
    used: ['sql', 'text'],
    a: "Walmart's net income in fiscal 2025 was $19,436,000,000 [S1]. Its three reportable segments are Walmart U.S., Walmart International, and Sam's Club U.S. [T4].",
  },
  {
    q: "What was Netflix's revenue in 2024?",
    used: [],
    a: "I don't know because Netflix is not one of the covered companies in the database.",
  },
];

export function initFilings(root) {
  const qEl = root.querySelector('.fq-q');
  const aEl = root.querySelector('.fq-a');
  const lanes = [...root.querySelectorAll('.fq-src span')];
  let timer, running = false, ri = 0, ci = 0;

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const cite = (s) => esc(s).replace(/\[([ST])(\d+)\]/g, (_, k, n) => `<b class="${k === 'S' ? 'is-sql' : 'is-text'}">${k}${n}</b>`);
  const wait = (fn, ms) => { timer = setTimeout(() => running && fn(), ms); };

  function type() {
    const run = RUNS[ri];
    if (ci === 0) {
      aEl.classList.remove('is-in');
      lanes.forEach((l) => l.classList.remove('is-on', 'is-busy'));
    }
    qEl.textContent = run.q.slice(0, ci);
    if (ci < run.q.length) {
      ci += 2;
      wait(type, 30);
    } else {
      lanes.forEach((l) => l.classList.add('is-busy'));
      wait(answer, 900);
    }
  }

  function answer() {
    const run = RUNS[ri];
    lanes.forEach((l) => {
      l.classList.remove('is-busy');
      l.classList.toggle('is-on', run.used.includes(l.dataset.src));
    });
    aEl.innerHTML = cite(run.a);
    aEl.classList.toggle('is-none', run.used.length === 0);
    aEl.classList.add('is-in');
    ri = (ri + 1) % RUNS.length;
    ci = 0;
    wait(type, 4200);
  }

  // a still frame for before the card is on screen
  qEl.textContent = RUNS[1].q;
  aEl.innerHTML = cite(RUNS[1].a);
  aEl.classList.add('is-in');
  lanes.forEach((l) => l.classList.add('is-on'));

  return {
    start() {
      if (running) return;
      running = true;
      root.classList.add('is-live');
      wait(type, 1600);
    },
    stop() {
      running = false;
      clearTimeout(timer);
    },
  };
}
