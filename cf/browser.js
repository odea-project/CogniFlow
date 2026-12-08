"use strict";

const language = document.documentElement.lang;
const german = language === "de";
const query = document.querySelector("#term-query");
const domain = document.querySelector("#term-domain");
const items = [...document.querySelectorAll("#term-list li")];

function filterTerms() {
  const tokens = query.value.toLocaleLowerCase(language).trim().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const item of items) {
    const matchesText = tokens.every((token) => item.dataset.search.includes(token));
    const matchesDomain = !domain.value || item.dataset.domains.split("|").includes(domain.value);
    item.hidden = !matchesText || !matchesDomain;
    if (!item.hidden) count++;
  }
  document.querySelector("#query-status").textContent = count
    ? new Intl.NumberFormat(language).format(count) + (german ? " Treffer" : count === 1 ? " result" : " results")
    : german ? "Keine Treffer. Suche oder Domäne ändern." : "No results. Try another search term or domain.";
}
query.addEventListener("input", filterTerms);
domain.addEventListener("change", filterTerms);
