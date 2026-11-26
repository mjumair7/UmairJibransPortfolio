"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-links");

function closeMenu(returnFocus = false) {
  if (!menuButton || !menu) return;
  menuButton.setAttribute("aria-expanded", "false");
  menu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  if (returnFocus) menuButton.focus();
}

menuButton?.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  menu?.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
  if (open) menu?.querySelector("a")?.focus();
});
menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") closeMenu(true);
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) closeMenu();
});

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const progress = document.querySelector(".reading-progress span");
let progressQueued = false;
function updateProgress() {
  progressQueued = false;
  if (!progress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
}
function queueProgress() {
  if (progressQueued) return;
  progressQueued = true;
  requestAnimationFrame(updateProgress);
}
window.addEventListener("scroll", queueProgress, { passive: true });
window.addEventListener("resize", queueProgress);
queueProgress();


// Only hide sections when the browser can reveal them again.
if ("IntersectionObserver" in window && !reduceMotion.matches) {
  document.documentElement.classList.add("js-motion");
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: .06 });
  document.querySelectorAll("[data-reveal]").forEach(element => revealObserver.observe(element));
}

const gridConsole = document.querySelector(".grid-console");
const gridButton = gridConsole.querySelector("[data-grid-toggle]");
const gridStatus = gridConsole.querySelector("[data-grid-status]");
gridButton.hidden = false;
gridButton.addEventListener("click", () => {
  const onReserve = gridConsole.dataset.supply === "primary";
  gridConsole.dataset.supply = onReserve ? "reserve" : "primary";
  gridStatus.textContent = onReserve ? "Feeder B online · A unavailable" : "Feeder A online";
  gridButton.textContent = onReserve ? "Restore feeder A" : "Simulate outage";
});


const canDemo = document.querySelector("[data-can-demo]");
if (canDemo) {
  const state = canDemo.querySelector("[data-can-state]");
  const output = canDemo.querySelector("[data-can-output]");
  const detail = canDemo.querySelector("[data-can-detail]");
  const log = canDemo.querySelector("[data-can-log]");
  canDemo.querySelectorAll("[data-can-mode]").forEach(button => {
    button.addEventListener("click", () => {
      const fault = button.dataset.canMode === "fault";
      canDemo.classList.toggle("is-fault", fault);
      canDemo.querySelectorAll("[data-can-mode]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      if (state) state.textContent = fault ? "TIMEOUT / FAIL-SAFE" : "NORMAL FRAMES";
      if (output) output.textContent = fault ? "FAN SAFE OFF" : "FAN 42%";
      if (detail) detail.textContent = fault ? "stale frame rejected" : "fresh frame accepted";
      if (log) log.textContent = fault ? "0x244 / RPM TIMEOUT / ACTUATOR SAFE" : "0x244 / RPM 1240 / CRC OK";
    });
  });
}

const rfDemo = document.querySelector("[data-rf-demo]");
if (rfDemo) {
  const tag = rfDemo.querySelector('[data-rf-tag="2"]');
  const status = tag?.querySelector("span");
  const summary = rfDemo.querySelector("[data-rf-summary]");
  rfDemo.querySelectorAll("[data-rf-mode]").forEach(button => {
    button.addEventListener("click", () => {
      const fault = button.dataset.rfMode === "fault";
      tag?.classList.toggle("is-missing", fault);
      if (status) status.textContent = fault ? "TIMEOUT / RETRY" : "CRC OK";
      if (summary) summary.textContent = fault ? "1 TAG NEEDS REVIEW" : "3 TAGS SEEN";
    });
  });
}

const orders = {
  books: { package: "Mailer M2", steps: "Wrap books · Add bookmark · Print label" },
  gift: { package: "Gift Box G1", steps: "Add insert · Add greeting card · Seal box" },
  bulk: { package: "Carton B3", steps: "Stack books · Add corner pads · Print label" }
};
const orderDemo = document.querySelector("[data-order-demo]");
orderDemo?.querySelector("[data-order-run]")?.addEventListener("click", () => {
  const selected = orderDemo.querySelector("[data-order-select]")?.value;
  const result = orders[selected];
  if (!result) return;
  orderDemo.querySelector("[data-order-package]").textContent = result.package;
  orderDemo.querySelector("[data-order-steps]").textContent = result.steps;
});

// The index follows the case currently in the reading area.
if ("IntersectionObserver" in window) {
  const caseLinks = [...document.querySelectorAll("[data-case-link]")];
  const caseObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    caseLinks.forEach(link => {
      const active = link.dataset.caseLink === visible.target.id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-20% 0px -45% 0px", threshold: [0, .1, .35] });
  document.querySelectorAll(".case-study").forEach(study => caseObserver.observe(study));

  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const navObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      if (link.getAttribute("href") === `#${visible.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-18% 0px -60% 0px", threshold: 0 });
  document.querySelectorAll("#work, #lab, #current, #training, #beyond, #contact").forEach(section => navObserver.observe(section));
}

const scopeScene = document.querySelector("#scope-replay");
const filmScene = document.querySelector("#event-photos");
const replayPreference = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 680px)");
const traceWindow = scopeScene.querySelector("[data-trace-window]");
const cursor = scopeScene.querySelector(".replay-cursor");
const readout = scopeScene.querySelector("[data-replay-status]");
const rotor = scopeScene.querySelector("[data-fan-rotor]");
const shots = [...filmScene.querySelectorAll(".film-shot")];
const clamp = value => Math.min(1, Math.max(0, value));
let lastScopeProgress;
let lastFilmProgress;
let irisRadius = 0;

function sceneProgress(scene, stage) {
  const pin = parseFloat(getComputedStyle(stage).top);
  return clamp((pin - scene.getBoundingClientRect().top) / Math.max(1, scene.offsetHeight - stage.offsetHeight));
}

function drawScope(progress) {
  const x = 35 + 830 * progress;
  traceWindow.setAttribute("width", String(x));
  cursor.setAttribute("transform", `translate(${x} 0)`);
  // Match the powered rotation at cutoff, then coast to a stop over the last division.
  const cutoff = 687;
  const coast = clamp((x - cutoff) / 120);
  const travel = Math.min(x, cutoff) - 35 + 120 * (coast - coast * coast / 2);
  rotor.setAttribute("transform", `rotate(${travel * 1.8})`);
  const message = x < 586 ? "Fresh RPM frames · fan running"
    : x < 687 ? "Waiting for the next frame" : "Timeout · fan switched off";
  if (readout.textContent !== message) readout.textContent = message;
}

function setAperture(shot, opening) {
  if (opening === 0 || opening === 1) {
    shot.style.setProperty("--aperture", opening ? "none" : "inset(50%)");
    shot.style.setProperty("--blade-opacity", 0);
    return;
  }
  const eased = opening * opening * (3 - 2 * opening);
  const radius = irisRadius * eased;
  const angle = -36 + 60 * eased;
  const points = [];
  for (let blade = 0; blade < 6; blade++) {
    const theta = (angle + blade * 60) * Math.PI / 180;
    const x = (radius * Math.cos(theta)).toFixed(2);
    const y = (radius * Math.sin(theta)).toFixed(2);
    points.push(`calc(50% + ${x}px) calc(50% + ${y}px)`);
  }
  shot.style.setProperty("--aperture", `polygon(${points.join(",")})`);
  shot.style.setProperty("--blade-angle", `${angle}deg`);
  shot.style.setProperty("--blade-scale", radius / 100);
  shot.style.setProperty("--blade-opacity", Math.sin(Math.PI * opening));
}

function drawFilm(progress) {
  const position = progress * (shots.length - 1);
  shots.forEach((shot, index) => {
    const entry = index === 0 ? 1 : clamp((position - index + .62) / .48);
    const distance = position - index;
    if (index > 0) setAperture(shot, entry);
    shot.style.setProperty("--caption-opacity", clamp((.5 - Math.abs(distance)) / .12));
    shot.style.setProperty("--caption-travel", `${-54 * Math.max(-1, Math.min(1, distance))}px`);
  });
}

let replayFrame = 0;
function updateReplays() {
  replayFrame = 0;
  if (!replayPreference.matches) return;
  const scopeProgress = sceneProgress(scopeScene, scopeScene.firstElementChild);
  const filmProgress = sceneProgress(filmScene, filmScene.firstElementChild);
  if (scopeProgress !== lastScopeProgress) drawScope(scopeProgress);
  if (filmProgress !== lastFilmProgress) drawFilm(filmProgress);
  lastScopeProgress = scopeProgress;
  lastFilmProgress = filmProgress;
}
function queueReplay() {
  if (!replayFrame && replayPreference.matches) replayFrame = requestAnimationFrame(updateReplays);
}
function sizeReplay() {
  if (!replayPreference.matches) return;
  const image = shots[0].querySelector(".film-image").getBoundingClientRect();
  // The hexagon's shortest radius must clear all four corners at full aperture.
  irisRadius = Math.hypot(image.width, image.height) / Math.sqrt(3);
  lastFilmProgress = undefined;
  queueReplay();
}
function setReplayMode() {
  document.documentElement.classList.toggle("scroll-replay", replayPreference.matches);
  lastScopeProgress = undefined;
  if (replayPreference.matches) sizeReplay();
  else {
    traceWindow.setAttribute("width", "900");
    rotor.removeAttribute("transform");
    readout.textContent = "Timeout · fan switched off";
  }
}
window.addEventListener("scroll", queueReplay, { passive: true });
window.addEventListener("resize", sizeReplay);
window.addEventListener("load", sizeReplay);
replayPreference.addEventListener("change", setReplayMode);
setReplayMode();
