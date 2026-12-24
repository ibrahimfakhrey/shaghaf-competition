// Shaghaf Competition - result page
// The result below is encrypted. It can only be opened with the right
// student name + password, so neither of them is written in this file.

const BLOB = "RoZxRbjRCyxyudEy3lURsKAlKggO6TLeYpk1Gt24zXMygNWo4WfCwOs+//fgPm+VEopL9SlnC9v6Yh5u36lmihNd5hPfOHPBSg4Bca4WnFbChkddR83CpJbZ/rGyqxjZMDu35a4W"; // base64 of: salt (16) | iv (12) | AES-GCM ciphertext
const ITERATIONS = 250000;

const $ = (id) => document.getElementById(id);
const normalize = (name) => name.trim().toLowerCase().replace(/\s+/g, " ");

async function unlock(name, password) {
  const raw = Uint8Array.from(atob(BLOB), (c) => c.charCodeAt(0));
  const salt = raw.slice(0, 16);
  const iv = raw.slice(16, 28);
  const data = raw.slice(28);

  const secret = new TextEncoder().encode(normalize(name) + "|" + password);
  const base = await crypto.subtle.importKey("raw", secret, "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return JSON.parse(new TextDecoder().decode(plain));
}

function showResult(r) {
  const h = $("verdict");
  h.textContent = "";
  const who = document.createElement("span");
  who.textContent = r.name;
  h.append(who, r.passed ? " passed the exam" : " did not pass the exam");

  $("score").textContent = r.score;
  $("total").textContent = "/" + r.total;
  $("badge").textContent = r.passed ? "PASSED ✓" : "NOT PASSED";
  $("badge").classList.toggle("fail", !r.passed);

  $("locked").hidden = true;
  $("shown").hidden = false;
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("go");
  $("err").hidden = true;
  btn.disabled = true;
  btn.textContent = "Checking...";
  try {
    showResult(await unlock($("name").value, $("pass").value));
    $("pass").value = "";
  } catch (err) {
    $("err").textContent = "Wrong name or password.";
    $("err").hidden = false;
  }
  btn.disabled = false;
  btn.textContent = "Show result";
});

$("lock").addEventListener("click", () => {
  $("shown").hidden = true;
  $("locked").hidden = false;
  $("form").reset();
  $("name").focus();
});
