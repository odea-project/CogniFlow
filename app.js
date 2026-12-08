"use strict";

const $ = (selector) => document.querySelector(selector);
const berlin = "Europe/Berlin";
const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeZone: berlin });
const calendarFormat = new Intl.DateTimeFormat("en", { timeZone: berlin, year: "numeric", month: "2-digit", day: "2-digit" });
const monthFormat = new Intl.DateTimeFormat("de-DE", { timeZone: berlin, month: "long", year: "numeric" });

function dateParts(now) {
  return Object.fromEntries(calendarFormat.formatToParts(now).map(({ type, value }) => [type, value]));
}

function dateLabel(date) {
  return dateFormat.format(new Date(date));
}

function element(tag, classes, content) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  if (content) node.textContent = content;
  return node;
}

function link(url, label) {
  const node = element("a", "text-link", label);
  node.href = url;
  return node;
}

function time(date, period) {
  const node = element("time", "", period || dateLabel(date));
  node.dateTime = date;
  return node;
}

function row(item, idPrefix = "") {
  const article = element("article", "row");
  const main = element("div");
  const meta = element("div", "row-meta");
  if (item.date) meta.append(time(item.date, item.period));
  if (item.type) meta.append(element("span", "tag", item.type));
  if (item.category) meta.append(element("span", "tag", item.category), element("code", "", item.package));
  if (item.id) article.id = idPrefix + item.id;
  main.append(meta, element("h3", "", item.title), element("p", "", item.description));
  if (item.example) main.append(element("p", "", item.example));
  article.append(main);
  if (item.url) article.append(link(item.url, item.link));
  return article;
}

function setPressed(buttons, selected) {
  buttons.forEach((button) => button.setAttribute("aria-pressed", String(button === selected)));
}

function renderRoadmap() {
  const nav = $("#roadmap-nav");
  const detail = $("#roadmap-detail");
  nav.style.setProperty("--milestone-count", portal.milestones.length);
  const buttons = portal.milestones.map((entry) => {
    const button = element("button", "milestone");
    button.type = "button";
    button.dataset.state = entry.state;
    button.setAttribute("aria-controls", detail.id);
    button.append(element("span", "timeline-node"), time(entry.date, entry.period), element("strong", "", entry.label));
    button.addEventListener("click", () => {
      setPressed(buttons, button);
      const planned = entry.state === "plan";
      detail.replaceChildren(
        element("span", planned ? "tag planned" : "tag", planned ? "Geplant" : "Erreicht"),
        element("h3", "", entry.title), element("p", "", entry.description), link(entry.url, entry.link)
      );
    });
    return button;
  });
  nav.append(...buttons);
  const lastDone = portal.milestones.findLastIndex((entry) => entry.state === "done");
  buttons[Math.max(lastDone, 0)]?.click();
}

const eventButtons = [...document.querySelectorAll("[data-events]")];

function renderEvents(filter) {
  const { year, month, day } = dateParts(new Date());
  const today = [year, month, day].join("-");
  const upcoming = filter === "upcoming";
  const list = $("#event-list");
  const events = portal.events
    .filter((entry) => ((entry.end || entry.date) >= today) === upcoming)
    .sort((a, b) => upcoming ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  list.replaceChildren(...events.map((entry) => row(entry)));
  if (!events.length) {
    list.append(row(upcoming ? {
      title: "Noch keine Termine veröffentlicht",
      description: "Sobald Termine bestätigt sind, erscheinen hier Workshops, Projektdemos und Vorträge.",
      url: "feed.xml", link: "RSS-Feed abonnieren"
    } : { title: "Das Veranstaltungsarchiv ist leer." }));
  }
}

function moduleUrl(name) {
  return "https://pypi.org/project/" + name + "/";
}

function moduleOrder(name) {
  let hash = 194130319;
  for (const character of name) {
    hash = Math.imul(hash ^ character.codePointAt(0), 16777619);
  }
  return hash >>> 0;
}

const moduleRotation = [...portal.modules].sort((a, b) => moduleOrder(a.package) - moduleOrder(b.package));

function renderModule(now = new Date()) {
  const { year, month } = dateParts(now);
  const entry = moduleRotation[(Number(year) * 12 + Number(month) - 1) % moduleRotation.length];
  $("#module-month").textContent = monthFormat.format(now);
  $("#module-category").textContent = entry.category;
  $("#module-title").textContent = entry.title;
  $("#module-package").textContent = entry.package;
  $("#module-description").textContent = entry.description;
  $("#module-example").textContent = entry.example;
  $("#module-source").href = moduleUrl(entry.package);
}

async function refreshRelease() {
  try {
    const response = await fetch("https://pypi.org/pypi/cogniflow/json", { signal: AbortSignal.timeout(6000) });
    if (!response.ok) return;
    const { info, urls } = await response.json();
    const version = info?.version;
    const date = urls?.find((file) => !file.yanked)?.upload_time_iso_8601;
    if (typeof version !== "string" || !/^[a-z0-9.!+_-]+$/i.test(version) || !date || Number.isNaN(Date.parse(date))) return;
    $("#release-version").textContent = "v" + version;
    $("#release-date").textContent = dateLabel(date);
    $("#release-date").dateTime = date;
    $("#release-link").href = "https://pypi.org/project/cogniflow/" + encodeURIComponent(version) + "/";
  } catch {
    // Die redaktionell geprüfte Version bleibt bei einem Netzfehler verfügbar.
  }
}

const menu = $(".menu-button");
const nav = $("#primary-nav");
function toggleMenu(show) {
  menu.setAttribute("aria-expanded", String(show));
  nav.classList.toggle("open", show);
}
menu.addEventListener("click", () => toggleMenu(menu.getAttribute("aria-expanded") === "false"));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    toggleMenu(false);
    menu.focus();
  }
});

$(".copy").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText($(".command code").textContent);
    button.classList.add("copied");
    $("#copy-status").textContent = "Installationsbefehl kopiert.";
    button.title = "Kopiert";
    setTimeout(() => {
      button.classList.remove("copied");
      button.title = "Installationsbefehl kopieren";
      $("#copy-status").textContent = "";
    }, 2000);
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($(".command code"));
    selection.removeAllRanges();
    selection.addRange(range);
    $("#copy-status").textContent = "Der Befehl ist ausgewählt und kann manuell kopiert werden.";
  }
});

const dialog = $("#module-dialog");
$("#module-open").addEventListener("click", () => dialog.showModal());
$("#module-catalog").append(...portal.modules.map((entry) => row({ ...entry, url: moduleUrl(entry.package), link: "PyPI" })));
const tutorialStatus = $("#tutorial-status");
if (portal.links.tutorials.available) {
  tutorialStatus.replaceWith(link(portal.links.tutorials.url, "Tutorials öffnen"));
}
$("#news-list").append(...[...portal.news].sort((a, b) => b.date.localeCompare(a.date)).map((entry) => row(entry, "meldung-")));
eventButtons.forEach((button) => button.addEventListener("click", () => {
  setPressed(eventButtons, button);
  renderEvents(button.dataset.events);
}));
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    renderModule();
    renderEvents(eventButtons.find((button) => button.getAttribute("aria-pressed") === "true").dataset.events);
  }
});
renderRoadmap();
renderEvents("upcoming");
renderModule();
refreshRelease();

const ontologyTerms = [
  { title: "Processing Unit", label: "Verarbeitung", description: "Eine Verarbeitungseinheit beschreibt einen Arbeitsschritt mit Datenanschlüssen und Parametern.", fragment: "ProcessingUnit" },
  { title: "Service Operation", label: "Dienste", description: "Eine Dienstoperation beschreibt eine ausführbare Aktion und die dafür erwarteten Eingaben und Ausgaben.", fragment: "ServiceOperation" },
  { title: "Installation Profile", label: "Installation", description: "Ein Installationsprofil beschreibt, welche Fähigkeiten eine CogniFlow-Installation für ihren Einsatzzweck benötigt.", fragment: "urn:cf:profile:InstallationProfile" }
];
const ontologyNav = $("#ontology-nav");
const ontologyDetail = $("#ontology-detail");
const ontologyButtons = ontologyTerms.map((term) => {
  const button = element("button", "", term.label);
  button.type = "button";
  button.setAttribute("aria-controls", ontologyDetail.id);
  button.addEventListener("click", () => {
    setPressed(ontologyButtons, button);
    ontologyDetail.replaceChildren(element("h4", "", term.title), element("p", "", term.description),
      link("cf/#" + encodeURIComponent(term.fragment), "Ontologie-Eintrag ansehen"));
  });
  return button;
});
ontologyNav.append(...ontologyButtons);
ontologyButtons[0].click();

window.addEventListener("load", () => {
  if (location.hash.startsWith("#meldung-")) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }
}, { once: true });
