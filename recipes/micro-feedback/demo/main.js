import "../src/micro-feedback.css";

/* Demo only: a two-step form that shows each piece of feedback. */
const form = document.getElementById("form");
const stage = document.getElementById("stage");
let step = 0;
const data = { email: "", msg: "" }; // values survive going back and forth

const steps = [
  () => `<div class="flow-step" data-dir="__DIR__"><h2 tabindex="-1">Step 1 of 2 · Your email</h2>
    <label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-err" />
    <p id="email-err" class="err-slot"></p>
    <div class="actions"><button type="submit">Next</button></div></div>`,
  () => `<div class="flow-step" data-dir="__DIR__"><h2 tabindex="-1">Step 2 of 2 · Your message</h2>
    <label for="msg">Message</label><textarea id="msg" name="msg" rows="3" aria-describedby="msg-err"></textarea>
    <p id="msg-err" class="err-slot"></p>
    <div class="actions"><button type="button" id="back">Back</button><button type="submit">Send</button></div></div>`,
];

function save() {
  if (form.email) data.email = form.email.value;
  if (form.msg) data.msg = form.msg.value;
}

function render(dir) {
  save();
  stage.innerHTML = steps[step]().replace("__DIR__", dir);
  if (form.email) form.email.value = data.email;
  if (form.msg) form.msg.value = data.msg;
  // Focus the new step's heading so screen readers hear where they are (not on first load).
  if (dir) stage.querySelector("h2").focus();
  stage.querySelector("#back")?.addEventListener("click", () => {
    step = 0;
    render("back");
  });
}

function error(id, text) {
  const slot = document.getElementById(id);
  slot.innerHTML = `<span class="form-error" role="alert">${text}</span>`;
  slot.previousElementSibling.setAttribute("aria-invalid", "true");
  slot.previousElementSibling.focus();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (step === 0) {
    const v = form.email.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) return error("email-err", "Enter an email address like name@example.com.");
    step = 1;
    render("forward");
  } else {
    if (form.msg.value.trim().length < 5) return error("msg-err", "Write at least a few words.");
    stage.innerHTML = `<div class="form-sent" role="status" tabindex="-1">
      <svg class="form-sent__check" width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="22" stroke="#2e7d6b" stroke-width="2.5"/><path d="M19 28.5l6 6 12-13" stroke="#2e7d6b" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h2>Message sent</h2><p>Thanks. You will hear back within two working days.</p></div>`;
    stage.querySelector(".form-sent").focus();
  }
});

render("");
