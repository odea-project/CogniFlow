"use strict";

const routesUrl = document.currentScript.dataset.routes;

async function resolveFragment() {
  const raw = location.hash.slice(1);
  if (!raw) return;

  try {
    const fragment = decodeURIComponent(raw);
    const response = await fetch(routesUrl);
    if (!response.ok) return;
    const { current, sandcastle = {} } = await response.json();

    // A qualified IRI resolves exactly. Short keys refer to the current document's namespace.
    if (Object.hasOwn(current, fragment)) {
      location.replace(current[fragment]);
      return;
    }

    const candidate = fragment.includes("#") ? fragment.split("#").pop() : fragment.replace(/^cf:/, "");
    if (Object.hasOwn(current, candidate) && candidate !== fragment) {
      location.replace(current[candidate]);
      return;
    }
    const archived = sandcastle[fragment] ?? sandcastle[candidate];
    if (typeof archived === "string" && archived.startsWith("/entity/")) {
      const path = "/cf" + archived.replace(/\/?$/, "/");
      const origin = "https://cogniflow.odea-project.org";
      location.replace(origin + path);
    }
  } catch {
    // The catalog remains usable if the fragment or the resolver index is unavailable.
  }
}
window.addEventListener("hashchange", resolveFragment);
resolveFragment();
