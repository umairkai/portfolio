import { createWaterScene } from "./water.js";
import { createBlackHole } from "./blackhole.js";
import { createKatanaScene } from "./katana.js";
import { createSkillsScene } from "./skills.js";
import { createProjectsScene } from "./projects.js";
import { createHackathonsScene } from "./hackathons.js";
import { createConnectScene } from "./connect.js";

const clamp = (value) => Math.max(0, Math.min(1, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const smoothstep = (value) => value * value * (3 - 2 * value);
const rangeProgress = (value, start, end) => smoothstep(clamp((value - start) / (end - start)));

const journey = document.querySelector(".journey");
const viewport = journey.querySelector(".journey__viewport");
const opening = journey.querySelector(".opening");
const horizon = journey.querySelector(".horizon");
const about = document.querySelector(".about");
const skills = document.querySelector(".skills");
const projects = document.querySelector(".projects");
const hackathons = document.querySelector(".hackathons");
const lightbox = document.querySelector(".lightbox");
const connect = document.querySelector(".connect");
const backToTop = document.querySelector(".footer__top");
const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
const navTargets = navLinks.map((link) => {
  const id = link.getAttribute("href").slice(1);
  return { id, link, element: id === "top" ? journey : document.getElementById(id) };
});
const motionToggle = journey.querySelector(".motion-toggle");
const display = horizon.querySelector(".horizon__display");
const cursive = horizon.querySelector(".horizon__cursive");
const motionAllowed = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 300px)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

export const waterScene = createWaterScene(opening);
const blackHole = createBlackHole(horizon);
const katanaScene = createKatanaScene(about);
const skillsScene = createSkillsScene(skills);
const projectsScene = createProjectsScene(projects);
const hackathonsScene = createHackathonsScene(hackathons, lightbox);
const connectScene = createConnectScene(connect);
const space = { stars: 0, orbits: 0, art: 0, artScale: 1, settle: 0 };

let paused = false;
let visible = true;
let aboutVisible = false;
let aboutReveal = 0;
let skillsVisible = false;
let skillsFormation = 0;
let projectsVisible = false;
let connectVisible = false;
let enhanced = false;
let scrollStart = 0;
let scrollDistance = 1;
let width = 1;
let height = 1;
let dirty = true;
let frameId = 0;
let previousFrame = null;

function reveal(element, value, distance) {
  element.style.setProperty("--reveal", value);
  element.style.setProperty("--reveal-y", `${lerp(distance, 0, value)}px`);
}

function updateActiveNav() {
  const viewHeight = Math.max(height, window.innerHeight);
  const threshold = viewHeight * 0.42;
  const atBottom = window.scrollY + viewHeight >= document.documentElement.scrollHeight - 4;
  let activeId = "top";
  if (atBottom) {
    activeId = "contact";
  } else {
    for (let i = navTargets.length - 1; i >= 1; i--) {
      const target = navTargets[i].element;
      if (target && target.getBoundingClientRect().top <= threshold) {
        activeId = navTargets[i].id;
        break;
      }
    }
  }
  for (const item of navTargets) {
    const active = item.id === activeId;
    item.link.classList.toggle("site-nav__link--active", active);
    if (active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}

function applyScroll(totalProgress) {
  // The first two-thirds of the scroll distance belong to Scenes 01–03.
  const progress = clamp(totalProgress * 1.5);
  const approach = clamp((totalProgress - 2 / 3) * 3);
  const stage = (start, end) => rangeProgress(progress, start, end);
  const approachStage = (start, end) => rangeProgress(approach, start, end);

  document.body.classList.toggle("nav-visible", progress >= 0.36);
  updateActiveNav();

  const intro = stage(0.12, 0.30);
  const departure = stage(0.10, 0.31);
  const water = 1 - stage(0.12, 0.39);
  const koi = 1 - stage(0.13, 0.34);

  opening.style.setProperty("--intro-opacity", 1 - intro);
  opening.style.setProperty("--intro-scale", lerp(1, 0.955, intro));
  opening.style.setProperty("--koi-opacity", koi);
  opening.style.setProperty("--scroll-cue-opacity", 1 - stage(0.003, 0.067));
  journey.classList.toggle("journey--past-opening", progress >= 0.34);
  journey.classList.toggle("journey--in-space", progress >= 0.39);
  waterScene?.setScene({
    active: progress < 0.39,
    opacity: water,
    rippleIntensity: 1 - stage(0.025, 0.26),
    wakeIntensity: 1 - stage(0.17, 0.38),
    departure,
  });

  const emergence = stage(0.325, 0.565);
  const photograph = stage(0.425, 0.661);
  const copyFade = 1 - approachStage(0.0, 0.34);
  const expansion = approachStage(0.04, 0.78);
  const particleFade = 1 - approachStage(0.08, 0.56);
  const photoFade = 1 - approachStage(0.40, 0.76);
  const artFade = 1 - approachStage(0.76, 0.88);
  const coreScale = lerp(1, 3.2, approachStage(0.08, 0.78));

  space.art = emergence * artFade;
  space.artScale = lerp(0.64, 1, stage(0.35, 0.72)) + expansion * 3.2;
  space.settle = stage(0.51, 0.80);
  space.stars = stage(0.29, 0.44) * lerp(1, 0.57, photograph) * particleFade;
  space.orbits = stage(0.454, 0.71) * particleFade;
  horizon.style.setProperty("--void-opacity", stage(0.17, 0.405));
  horizon.style.setProperty("--void-obsidian-opacity", approachStage(0.35, 0.82));
  horizon.style.setProperty("--art-opacity", emergence * artFade);
  horizon.style.setProperty("--photo-opacity", photograph * photoFade);
  horizon.style.setProperty("--ring-opacity", stage(0.33, 0.49) * (1 - photograph));
  horizon.style.setProperty("--core-opacity", approachStage(0.08, 0.32));
  horizon.style.setProperty("--core-scale", coreScale);
  horizon.style.setProperty("--copy-opacity", stage(0.625, 0.73) * copyFade);
  reveal(display, stage(0.645, 0.755), 23);
  const handwriting = stage(0.762, 0.881);
  reveal(cursive, handwriting, 8);
  cursive.style.setProperty("--cursive-clip", `${lerp(101, -20, handwriting)}%`);

  const aboutArt = approachStage(0.62, 0.94);
  const aboutHeading = approachStage(0.68, 0.96);
  const aboutCopy = approachStage(0.74, 1.0);
  const ringsReveal = approachStage(0.56, 0.94);
  const bladeProgress = approachStage(0.62, 0.96);
  aboutReveal = aboutArt;
  about.classList.toggle("about--interactive", approach >= 0.62);
  about.classList.toggle("about--settled", approach >= 0.92);
  motionToggle.inert = approach >= 0.62;
  about.style.setProperty("--about-art-opacity", aboutArt);
  about.style.setProperty("--about-art-y", `${lerp(24, 0, aboutArt)}px`);
  about.style.setProperty("--about-rings-opacity", ringsReveal);
  about.style.setProperty("--about-rings-scale", lerp(1.16, 1, ringsReveal));
  about.style.setProperty("--blade-reveal-y", `${lerp(-20, 250, bladeProgress)}%`);
  about.style.setProperty("--blade-reveal-opacity", Math.sin(Math.PI * bladeProgress) * 0.88);
  about.style.setProperty("--about-heading-opacity", aboutHeading);
  about.style.setProperty("--about-heading-y", `${lerp(20, 0, aboutHeading)}px`);
  about.style.setProperty("--about-copy-opacity", aboutCopy);
  about.style.setProperty("--about-copy-y", `${lerp(16, 0, aboutCopy)}px`);

  const skillsRect = skills.getBoundingClientRect();
  skillsFormation = smoothstep(clamp((height * 0.92 - skillsRect.top) / Math.max(1, height * 0.62)));
  const skillsHeader = rangeProgress(skillsFormation, 0.04, 0.45);
  const skillsCluster = rangeProgress(skillsFormation, 0.14, 0.58);
  const skillsStars = rangeProgress(skillsFormation, 0.08, 0.62);
  const skillsLabels = rangeProgress(skillsFormation, 0.34, 0.88);
  const skillsTools = rangeProgress(skillsFormation, 0.55, 1.0);
  skills.style.setProperty("--skills-bridge-opacity", rangeProgress(skillsFormation, 0.0, 0.35));
  skills.style.setProperty("--skills-header-opacity", skillsHeader);
  skills.style.setProperty("--skills-header-y", `${lerp(18, 0, skillsHeader)}px`);
  skills.style.setProperty("--skills-cluster-opacity", skillsCluster);
  skills.style.setProperty("--skills-cluster-y", `${lerp(10, 0, skillsCluster)}px`);
  skills.style.setProperty("--skills-star-opacity", skillsStars);
  skills.style.setProperty("--skills-star-scale", lerp(0.55, 1, skillsStars));
  skills.style.setProperty("--skills-label-opacity", skillsLabels);
  skills.style.setProperty("--skills-label-y", `${lerp(8, 0, skillsLabels)}px`);
  skills.style.setProperty("--skills-tools-opacity", skillsTools);
  skills.style.setProperty("--skills-tools-y", `${lerp(14, 0, skillsTools)}px`);
  projectsScene.updateScroll(height);
  hackathonsScene.updateScroll(height);
  connectScene.updateScroll(height);
}

function render(now) {
  frameId = 0;
  if (!enhanced) return;

  if (dirty) {
    dirty = false;
    applyScroll(clamp((window.scrollY - scrollStart) / scrollDistance));
  }
  if (document.hidden || (!visible && !aboutVisible && !skillsVisible && !projectsVisible && !connectVisible)) return;

  const ambientSpace = !paused && visible && space.art > 0;
  const ambientKatana = !paused && aboutVisible && aboutReveal > 0.02;
  const ambientSkills = !paused && skillsVisible && skillsFormation > 0.02;
  const ambientProjects = !paused && projectsVisible;
  const ambientConnect = !paused && connectVisible;
  const ambient = ambientSpace || ambientKatana || ambientSkills || ambientProjects || ambientConnect;
  const delta = ambient && previousFrame !== null ? Math.min((now - previousFrame) / 1000, 0.05) : 0;
  previousFrame = ambient ? now : null;
  if (visible) blackHole.render(space, ambientSpace ? delta : 0);
  if (aboutVisible || aboutReveal > 0) katanaScene.render(ambientKatana ? delta : 0, aboutVisible ? aboutReveal : 0);
  if (skillsVisible || skillsFormation > 0) skillsScene.render(ambientSkills ? delta : 0, skillsFormation, skillsVisible);
  if (projectsVisible) projectsScene.render(ambientProjects ? delta : 0, true, paused);
  else projectsScene.render(0, false, true);
  if (connectVisible) connectScene.render(ambientConnect ? delta : 0, true, paused);
  else connectScene.render(0, false, true);
  if (ambient) frameId = requestAnimationFrame(render);
}

function requestFrame() {
  if (!frameId && enhanced && (dirty || ((visible || aboutVisible || skillsVisible || projectsVisible || connectVisible) && !document.hidden))) {
    frameId = requestAnimationFrame(render);
  }
}

function requestScrollFrame() {
  dirty = true;
  requestFrame();
}

function measure() {
  if (!enhanced) {
    height = Math.max(1, window.innerHeight);
    updateActiveNav();
    skillsScene.resize();
    skillsScene.render(0, 1, true);
    projectsScene.resize();
    projectsScene.reset();
    projectsScene.render(0, true, true);
    connectScene.resize();
    connectScene.reset();
    connectScene.render(0, true, true);
    return;
  }
  scrollStart = journey.getBoundingClientRect().top + window.scrollY;
  scrollDistance = Math.max(1, journey.offsetHeight - viewport.offsetHeight);
  width = Math.max(1, viewport.clientWidth);
  height = Math.max(1, viewport.clientHeight);
  blackHole.resize(width, height);
  katanaScene.resize();
  skillsScene.resize();
  projectsScene.resize();
  connectScene.resize();
  requestScrollFrame();
}

function syncMotion() {
  const suspended = paused || document.hidden || !visible;
  opening.classList.toggle("opening--suspended", suspended);
  about.classList.toggle("about--suspended", paused || document.hidden || !aboutVisible);
  waterScene?.setReducedMotion(!enhanced);
  waterScene?.setPaused(suspended || !enhanced);
  if (!enhanced || paused || document.hidden || (!visible && !aboutVisible && !skillsVisible && !projectsVisible && !connectVisible)) {
    cancelAnimationFrame(frameId);
    frameId = 0;
    previousFrame = null;
    blackHole.setPointer(0.5, 0.5);
    katanaScene.setPointer(0, 0);
    skillsScene.setPointer(0, 0);
    projectsScene.setPointer(0, 0);
    connectScene.setPointer(0, 0);
  }
  requestScrollFrame();
}

function updateMode() {
  enhanced = motionAllowed.matches;
  document.body.classList.toggle("is-enhanced", enhanced);
  journey.classList.toggle("journey--enhanced", enhanced);
  if (!enhanced) {
    document.body.classList.add("nav-visible");
    blackHole.reset();
    katanaScene.reset();
    skillsScene.reset();
    projectsScene.reset();
    hackathonsScene.reset();
    connectScene.reset();
    waterScene?.setScene({ active: true, opacity: 1, rippleIntensity: 1, wakeIntensity: 1, departure: 0 });
    journey.classList.remove("journey--past-opening", "journey--in-space");
    opening.style.removeProperty("--scroll-cue-opacity");
    about.classList.remove("about--interactive", "about--settled", "about--suspended");
    motionToggle.inert = false;
    motionToggle.textContent = paused ? "Resume Motion" : "Pause Motion";
    for (const property of [
      "--about-art-opacity", "--about-art-y",
      "--about-rings-opacity", "--about-rings-scale",
      "--blade-reveal-y", "--blade-reveal-opacity",
      "--about-heading-opacity", "--about-heading-y",
      "--about-copy-opacity", "--about-copy-y",
    ]) {
      about.style.removeProperty(property);
    }
    for (const property of [
      "--skills-bridge-opacity", "--skills-header-opacity", "--skills-header-y",
      "--skills-cluster-opacity", "--skills-cluster-y",
      "--skills-star-opacity", "--skills-star-scale",
      "--skills-label-opacity", "--skills-label-y",
      "--skills-tools-opacity", "--skills-tools-y",
    ]) {
      skills.style.removeProperty(property);
    }
  }
  motionToggle.hidden = !enhanced;
  measure();
  syncMotion();
}

if (motionAllowed.matches && waterScene) opening.classList.add("opening--animated");
updateMode();

motionToggle.addEventListener("click", () => {
  paused = !paused;
  motionToggle.setAttribute("aria-pressed", String(paused));
  motionToggle.textContent = paused ? "Resume Motion" : "Pause Motion";
  syncMotion();
});

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(viewport);

new IntersectionObserver(([entry]) => {
  aboutVisible = entry.isIntersecting;
  syncMotion();
}).observe(about);

new IntersectionObserver(([entry]) => {
  skillsVisible = entry.isIntersecting;
  syncMotion();
}).observe(skills);

new IntersectionObserver(([entry]) => {
  projectsVisible = entry.isIntersecting;
  syncMotion();
}).observe(projects);

new IntersectionObserver(([entry]) => {
  connectVisible = entry.isIntersecting;
  syncMotion();
}).observe(connect);

new ResizeObserver(measure).observe(viewport);
new ResizeObserver(() => katanaScene.resize()).observe(about.querySelector(".about__media"));
new ResizeObserver(() => {
  skillsScene.resize();
  if (!enhanced) skillsScene.render(0, 1, true);
}).observe(skills.querySelector(".constellation"));
new ResizeObserver(() => {
  projectsScene.resize();
  if (!enhanced) projectsScene.render(0, true, true);
}).observe(projects.querySelector(".projects__backdrop"));
new ResizeObserver(() => {
  connectScene.resize();
  if (!enhanced) connectScene.render(0, true, true);
}).observe(connect);
window.addEventListener("resize", measure, { passive: true });
window.addEventListener("scroll", () => {
  updateActiveNav();
  requestScrollFrame();
}, { passive: true });
document.addEventListener("visibilitychange", syncMotion);
motionAllowed.addEventListener("change", () => {
  // A preference change reveals both headings immediately.
  opening.classList.remove("opening--animated");
  updateMode();
});

viewport.addEventListener("pointermove", (event) => {
  if (!enhanced || paused || !finePointer.matches || event.pointerType === "touch" || space.art <= 0) return;
  blackHole.setPointer(event.clientX / width, event.clientY / height);
}, { passive: true });
viewport.addEventListener("pointerleave", () => blackHole.setPointer(0.5, 0.5), { passive: true });

about.addEventListener("pointermove", (event) => {
  if (!enhanced || paused || !finePointer.matches || event.pointerType === "touch" || aboutReveal <= 0.05) return;
  const bounds = about.getBoundingClientRect();
  katanaScene.setPointer(
    ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2,
    ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2,
  );
}, { passive: true });
about.addEventListener("pointerleave", () => katanaScene.setPointer(0, 0), { passive: true });

skills.addEventListener("pointermove", (event) => {
  if (!enhanced || paused || !finePointer.matches || event.pointerType === "touch" || skillsFormation <= 0.05) return;
  const bounds = skills.getBoundingClientRect();
  skillsScene.setPointer(
    ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2,
    ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2,
  );
}, { passive: true });
skills.addEventListener("pointerleave", () => {
  skillsScene.setPointer(0, 0);
  skillsScene.setActive(null);
}, { passive: true });

function focusSkill(id) {
  skillsScene.setActive(id);
  if (paused && enhanced && skillsVisible) requestFrame();
}

for (const node of skills.querySelectorAll(".constellation__node")) {
  node.addEventListener("pointerenter", () => focusSkill(node.dataset.skill));
  node.addEventListener("pointerleave", () => focusSkill(null));
  node.addEventListener("focusin", () => focusSkill(node.dataset.skill));
  node.addEventListener("focusout", () => focusSkill(null));
}

projects.addEventListener("pointermove", (event) => {
  if (!enhanced || paused || !finePointer.matches || event.pointerType === "touch") return;
  const bounds = projects.getBoundingClientRect();
  projectsScene.setPointer(
    ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2,
    (event.clientY / Math.max(1, height) - 0.5) * 2,
  );
}, { passive: true });
projects.addEventListener("pointerleave", () => projectsScene.setPointer(0, 0), { passive: true });

connect.addEventListener("pointermove", (event) => {
  if (!enhanced || paused || !finePointer.matches || event.pointerType === "touch") return;
  const bounds = connect.getBoundingClientRect();
  connectScene.setPointer(
    ((event.clientX - bounds.left) / Math.max(1, bounds.width) - 0.5) * 2,
    ((event.clientY - bounds.top) / Math.max(1, bounds.height) - 0.5) * 2,
  );
}, { passive: true });
connect.addEventListener("pointerleave", () => connectScene.setPointer(0, 0), { passive: true });

for (const item of navTargets) {
  item.link.addEventListener("click", (event) => {
    event.preventDefault();
    if (item.id === "top") {
      window.scrollTo({ top: 0, behavior: enhanced ? "smooth" : "auto" });
      return;
    }
    item.element?.scrollIntoView({ behavior: enhanced ? "smooth" : "auto", block: "start" });
  });
}

backToTop?.addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: enhanced ? "smooth" : "auto" });
});
