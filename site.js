const header = document.querySelector(".site-header");
const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const navSections = navLinks.map((link) => document.querySelector(link.hash));
const narrowScreen = matchMedia("(max-width: 44rem)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
}

header.classList.add("has-menu");
menu.hidden = false;
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") === "false"));
narrowScreen.addEventListener("change", () => setMenu(false));

header.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

navLinks.forEach((link, index) => {
  link.addEventListener("click", () => {
    if (menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      navSections[index].tabIndex = -1;
      navSections[index].focus({ preventScroll: true });
    }
  });
});

let navFrame = 0;

function updateNavigation() {
  let current = navLinks.findIndex((link) => link.hash === location.hash);
  if (current === -1) {
    current = 0;
    let nearestTop = -Infinity;
    navSections.forEach((section, index) => {
      const { top } = section.getBoundingClientRect();
      if (top > nearestTop && top <= innerHeight * 0.27) {
        nearestTop = top;
        current = index;
      }
    });
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      current = navSections.length - 1;
    }
  }
  navLinks.forEach((link, index) => {
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  navFrame = 0;
}

function scheduleNavigationUpdate() {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
}

addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
addEventListener("resize", scheduleNavigationUpdate);
addEventListener("load", scheduleNavigationUpdate);
addEventListener("hashchange", scheduleNavigationUpdate);
document.querySelector(".publication-list").addEventListener("toggle", scheduleNavigationUpdate, true);
scheduleNavigationUpdate();

const newsList = document.querySelector(".news-list");
const newsItems = [...newsList.children];
newsItems.sort((first, second) =>
  second.querySelector("time").dateTime.localeCompare(first.querySelector("time").dateTime)
);
newsList.replaceChildren(...newsItems.slice(0, 10));

const filters = document.querySelector(".publication-filters");
const filterButtons = [...filters.querySelectorAll("button")];
const publications = [...document.querySelectorAll(".publication")];
const publicationStatus = document.querySelector("#publication-status");

filters.hidden = false;
filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  const { filter } = button.dataset;
  filterButtons.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));

  let visible = 0;
  publications.forEach((paper) => {
    const matches = filter === "all" || paper.dataset.topic === filter;
    paper.hidden = !matches;
    if (matches) visible += 1;
  });

  publicationStatus.textContent = `${visible} ${visible === 1 ? "paper" : "papers"} shown.`;
  scheduleNavigationUpdate();
});

const portrait = document.querySelector(".profile-portrait");
const portraitMotion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
let portraitFrame = 0;
let portraitPointer;

function resetPortrait() {
  cancelAnimationFrame(portraitFrame);
  portraitFrame = 0;
  portrait.style.removeProperty("--portrait-x");
  portrait.style.removeProperty("--portrait-y");
}

portrait.addEventListener("pointermove", (event) => {
  if (!portraitMotion.matches || event.pointerType === "touch") return;

  portraitPointer = [event.clientX, event.clientY];
  if (portraitFrame) return;

  portraitFrame = requestAnimationFrame(() => {
    portraitFrame = 0;
    const { left, top, width, height } = portrait.getBoundingClientRect();
    const [pointerX, pointerY] = portraitPointer;
    const x = 2 * (pointerX - left) / width - 1;
    const y = 2 * (pointerY - top) / height - 1;
    portrait.style.setProperty("--portrait-x", x.toFixed(3));
    portrait.style.setProperty("--portrait-y", y.toFixed(3));
  });
}, { passive: true });

portrait.addEventListener("pointerleave", resetPortrait);
portrait.addEventListener("pointercancel", resetPortrait);
portraitMotion.addEventListener("change", resetPortrait);
