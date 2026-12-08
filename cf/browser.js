"use strict";

const query = document.querySelector("#term-query");
const domain = document.querySelector("#term-domain");
const items = [...document.querySelectorAll("#term-list li")];

function filterTerms() {
  const tokens = query.value.toLocaleLowerCase("de").trim().split(/\s+/).filter(Boolean);
  let count = 0;
  for (const item of items) {
    const matchesText = tokens.every((token) => item.dataset.search.includes(token));
    const matchesDomain = !domain.value || item.dataset.domains.split("|").includes(domain.value);
    item.hidden = !matchesText || !matchesDomain;
    if (!item.hidden) count++;
  }
  document.querySelector("#query-status").textContent = count
    ? new Intl.NumberFormat("de-DE").format(count) + " Treffer"
    : "Keine Treffer. Suche oder Domäne ändern.";
}
query.addEventListener("input", filterTerms);
domain.addEventListener("change", filterTerms);
