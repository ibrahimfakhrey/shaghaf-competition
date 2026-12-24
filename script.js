// Shaghaf Competition - Python Challenge
// Note: there is no answer key in this file on purpose, so the result stays with the teacher.

const STUDENT = "Mohamed Ali";
const STORE = "shaghaf-python-v1";

const QUESTIONS = [
  { q: "Which function shows text on the screen?",
    o: ["echo()", "print()", "show()", "write()"], mono: true },
  { q: "Which line creates a variable correctly in Python?",
    o: ["x = 5", "int x = 5", "var x = 5", "5 = x"], mono: true },
  { q: "Which symbol starts a comment in Python?",
    o: ["//", "--", "#", "/*"], mono: true },
  { q: "What does this code show?", code: "print(2 + 3)",
    o: ["23", "2 + 3", "Error", "5"], mono: true },
  { q: "What is the type of this value?", code: '"hello"',
    o: ["str", "int", "float", "bool"], mono: true },
  { q: "What does this code show?", code: "print(10 // 3)",
    o: ["3.33", "1", "3", "30"], mono: true },
  { q: "What does this code show?", code: "print(10 % 3)",
    o: ["3", "1", "0", "10"], mono: true },
  { q: "Which function takes text from the user?",
    o: ["get()", "read()", "scan()", "input()"], mono: true },
  { q: "What does this code show?", code: 'print("Hi" * 3)',
    o: ["HiHiHi", "Hi3", "Hi Hi Hi", "Error"], mono: true },
  { q: "What does this code show?", code: 'print(len("Python"))',
    o: ["5", "6", "7", "1"], mono: true },
  { q: "Which one of these is a list?",
    o: ["(1, 2, 3)", "<1, 2, 3>", "[1, 2, 3]", '"1, 2, 3"'], mono: true },
  { q: "Which keyword starts a condition in Python?",
    o: ["if", "when", "check", "then"], mono: true },
  { q: "Which operator checks if two values are equal?",
    o: ["=", "!=", "=>", "=="], mono: true },
  { q: "What is the type of this value?", code: "3.5",
    o: ["int", "float", "str", "bool"], mono: true },
  { q: "What are the two Boolean values in Python?",
    o: ["Yes and No", "On and Off", "True and False", "1 and 2"] },
  { q: "Which keyword is used to create a function?",
    o: ["def", "function", "func", "define"], mono: true },
  { q: "What does this code show?",
    code: 'fruits = ["apple", "banana", "cherry"]\nprint(fruits[0])',
    o: ["banana", "cherry", "Error", "apple"], mono: true },
  { q: 'How many times does this code print "Hi"?',
    code: 'for i in range(3):\n    print("Hi")',
    o: ["2", "3", "4", "1"] },
  { q: "What does this code show?", code: "print(5 > 3)",
    o: ["5", "3", "True", "False"], mono: true },
  { type: "code",
    q: "Coding task: write a Python program that uses a while loop to print the numbers from 1 to 100." }
];

const LETTERS = ["A", "B", "C", "D"];
const $ = (id) => document.getElementById(id);

let state = load() || { i: 0, answers: {}, code: "", started: null, finished: null };

function load() {
  try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; }
}
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
}

function show(id) {
  ["start", "face", "quiz", "end"].forEach((s) => { $(s).hidden = s !== id; });
  if (id !== "face") stopCamera();
  window.scrollTo(0, 0);
}

function isAnswered(i) {
  return QUESTIONS[i].type === "code" ? state.code.trim() !== "" : state.answers[i] !== undefined;
}

function render() {
  const i = state.i;
  const item = QUESTIONS[i];
  const total = QUESTIONS.length;

  $("qnum").textContent = "Question " + (i + 1) + " of " + total;
  $("qtext").textContent = item.q;
  $("warn").hidden = true;

  $("qcode").hidden = !item.code;
  $("qcode").textContent = item.code || "";

  const isCode = item.type === "code";
  $("options").hidden = isCode;
  $("codeTask").hidden = !isCode;

  if (isCode) {
    $("code").value = state.code;
  } else {
    const box = $("options");
    box.textContent = "";
    item.o.forEach((text, n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "opt" + (item.mono ? " mono" : "") + (state.answers[i] === n ? " picked" : "");
      const l = document.createElement("span");
      l.className = "letter";
      l.textContent = LETTERS[n];
      const t = document.createElement("span");
      t.textContent = text;
      b.append(l, t);
      b.addEventListener("click", () => {
        state.answers[i] = n;
        save();
        render();
      });
      box.appendChild(b);
    });
  }

  // progress + dots
  const done = QUESTIONS.filter((_, n) => isAnswered(n)).length;
  $("bar").style.width = (done / total) * 100 + "%";

  const dots = $("dots");
  dots.textContent = "";
  QUESTIONS.forEach((_, n) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "dot" + (isAnswered(n) ? " done" : "") + (n === i ? " current" : "");
    d.textContent = n + 1;
    d.setAttribute("aria-label", "Go to question " + (n + 1));
    d.addEventListener("click", () => go(n));
    dots.appendChild(d);
  });

  $("prevBtn").disabled = i === 0;
  $("nextBtn").textContent = i === total - 1 ? "Submit ✓" : "Next →";
}

function go(n) {
  state.i = Math.max(0, Math.min(QUESTIONS.length - 1, n));
  save();
  render();
}

function submit() {
  const missing = QUESTIONS.findIndex((_, n) => !isAnswered(n));
  if (missing !== -1) {
    if (missing !== state.i) go(missing);
    $("warn").textContent = QUESTIONS[missing].type === "code"
      ? "Write your code before you submit."
      : "Question " + (missing + 1) + " is not answered yet.";
    $("warn").hidden = false;
    return;
  }
  state.finished = Date.now();
  save();
  showEnd();
}

function duration() {
  const s = Math.max(0, Math.round((state.finished - state.started) / 1000));
  return Math.floor(s / 60) + " min " + (s % 60) + " sec";
}

function showEnd() {
  $("time").textContent = duration();
  show("end");
}

function answerSheet() {
  const lines = [
    "SHAGHAF COMPETITION - PYTHON CHALLENGE",
    "Student: " + STUDENT,
    "Date: " + new Date(state.finished).toLocaleString(),
    "Time taken: " + duration(),
    "----------------------------------------",
    ""
  ];
  QUESTIONS.forEach((item, n) => {
    if (item.type === "code") {
      lines.push("Q" + (n + 1) + " (coding task):", "", state.code, "");
    } else {
      const a = state.answers[n];
      lines.push("Q" + (n + 1) + ": " + LETTERS[a] + ") " + item.o[a]);
    }
  });
  return lines.join("\n");
}

// ---------- face scan (runs fully in the browser, nothing is uploaded) ----------
const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite";
const TICKS = 72;
const HOLD_MS = 2400; // how long the face must stay in the circle

let camStream = null;
let detector = null;
let scanFrame = 0;
let scanProgress = 0;
let scanLast = 0;

function buildTicks() {
  const svg = $("ticks");
  if (svg.childElementCount) return;
  for (let n = 0; n < TICKS; n++) {
    const a = (n / TICKS) * 2 * Math.PI - Math.PI / 2;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", 160 + 141 * Math.cos(a));
    line.setAttribute("y1", 160 + 141 * Math.sin(a));
    line.setAttribute("x2", 160 + 156 * Math.cos(a));
    line.setAttribute("y2", 160 + 156 * Math.sin(a));
    svg.appendChild(line);
  }
}

function paintTicks() {
  const lit = Math.round(scanProgress * TICKS);
  const lines = $("ticks").children;
  for (let n = 0; n < lines.length; n++) lines[n].classList.toggle("on", n < lit);
}

function faceStatus(text, kind) {
  const el = $("faceStatus");
  el.textContent = text;
  el.className = "face-status" + (kind ? " " + kind : "");
}

function stopCamera() {
  cancelAnimationFrame(scanFrame);
  scanFrame = 0;
  if (camStream) camStream.getTracks().forEach((t) => t.stop());
  camStream = null;
}

function faceError(text) {
  stopCamera();
  faceStatus(text, "error");
  $("retryBtn").hidden = false;
}

async function startFace() {
  show("face");
  buildTicks();
  scanProgress = 0;
  paintTicks();
  $("faceid").classList.remove("ok");
  $("beginBtn").disabled = true;
  $("retryBtn").hidden = true;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return faceError("This browser cannot open the camera.");
  }

  faceStatus("Opening the camera...");
  try {
    camStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 640 } },
      audio: false
    });
  } catch (e) {
    return faceError("Allow the camera to continue, then try again.");
  }
  const video = $("cam");
  video.srcObject = camStream;
  try { await video.play(); } catch (e) { /* autoplay handles it */ }

  if (!detector) {
    faceStatus("Loading the face scanner...");
    try {
      const mp = await import(VISION + "/vision_bundle.mjs");
      const files = await mp.FilesetResolver.forVisionTasks(VISION + "/wasm");
      detector = await mp.FaceDetector.createFromOptions(files, {
        baseOptions: { modelAssetPath: FACE_MODEL },
        runningMode: "VIDEO"
      });
    } catch (e) {
      return faceError("The face scanner did not load. Check the internet and try again.");
    }
  }
  if (!camStream) return; // the screen was left while loading

  scanLast = performance.now();
  scanFrame = requestAnimationFrame(scanLoop);
}

function scanLoop(now) {
  if (!camStream) return;
  const video = $("cam");
  const dt = now - scanLast;
  scanLast = now;

  let hint = "Put your face inside the circle";
  let good = false;

  if (video.readyState >= 2 && video.videoWidth) {
    let faces = [];
    try { faces = detector.detectForVideo(video, now).detections; } catch (e) { faces = []; }
    const face = faces.find((f) => f.categories[0].score > 0.6);
    if (faces.length > 1) {
      hint = "Only one face, please";
    } else if (face) {
      const b = face.boundingBox;
      const cx = (b.originX + b.width / 2) / video.videoWidth;
      const cy = (b.originY + b.height / 2) / video.videoHeight;
      const size = b.width / Math.min(video.videoWidth, video.videoHeight);
      if (size < 0.25) hint = "Move closer";
      else if (Math.abs(cx - 0.5) > 0.2 || Math.abs(cy - 0.5) > 0.22) hint = "Move your face to the center";
      else { good = true; hint = "Hold still..."; }
    }
  }

  scanProgress += good ? dt / HOLD_MS : -dt / 1200;
  scanProgress = Math.max(0, Math.min(1, scanProgress));
  paintTicks();

  if (scanProgress >= 1) {
    stopCamera();
    $("faceid").classList.add("ok");
    faceStatus("Face detected ✓", "good");
    $("beginBtn").disabled = false;
    $("beginBtn").focus();
    return;
  }
  faceStatus(hint);
  scanFrame = requestAnimationFrame(scanLoop);
}

// ---------- events ----------
$("startBtn").addEventListener("click", startFace);
$("retryBtn").addEventListener("click", startFace);

$("beginBtn").addEventListener("click", () => {
  if (!state.started) state.started = Date.now();
  save();
  show("quiz");
  render();
});

$("prevBtn").addEventListener("click", () => go(state.i - 1));
$("nextBtn").addEventListener("click", () => {
  if (state.i === QUESTIONS.length - 1) submit();
  else go(state.i + 1);
});

$("code").addEventListener("input", (e) => {
  state.code = e.target.value;
  save();
  $("warn").hidden = true;
});

// Tab key types 4 spaces inside the editor (Python indentation)
$("code").addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || e.shiftKey) return;
  e.preventDefault();
  const t = e.target;
  const start = t.selectionStart;
  t.value = t.value.slice(0, start) + "    " + t.value.slice(t.selectionEnd);
  t.selectionStart = t.selectionEnd = start + 4;
  state.code = t.value;
  save();
});

$("downloadBtn").addEventListener("click", () => {
  const blob = new Blob([answerSheet()], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "mohamed-ali-shaghaf-answers.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
});

$("copyBtn").addEventListener("click", async () => {
  const btn = $("copyBtn");
  try {
    await navigator.clipboard.writeText(answerSheet());
    btn.textContent = "Copied ✓";
  } catch (e) {
    btn.textContent = "Copy failed, use Download";
  }
  setTimeout(() => { btn.textContent = "Copy my answers"; }, 2000);
});

$("resetBtn").addEventListener("click", () => {
  if (!confirm("Delete all answers and start again?")) return;
  try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
  state = { i: 0, answers: {}, code: "", started: null, finished: null };
  show("start");
});

// ---------- restore after refresh ----------
if (state.finished) showEnd();
else if (state.started) { show("quiz"); render(); }
