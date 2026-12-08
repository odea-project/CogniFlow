import argparse
import hashlib
import html
import json
import re
from collections import defaultdict
from pathlib import Path

from rdflib import BNode, Dataset, Literal, RDF, RDFS, SKOS, URIRef

CF = "https://cogniflow.odea-project.org"
DOMAINS = {
    "cf_ontology": ("Kernvokabular", ("core.trig", "core.shapes.trig", "documentation.shapes.trig")),
    "cf_concept_data_contract": ("Datenverträge", ("concept.trig", "shapes.trig")),
    "cf_concept_installation": ("Installation", ("concept.trig", "shapes.trig")),
    "cf_concept_package": ("Pakete", ("concept.trig", "shapes.trig")),
    "cf_concept_pipeline_engine": ("Pipeline Engine", ("concept.trig", "shapes.trig")),
    "cf_concept_processing": ("Datenverarbeitung", ("concept.trig", "shapes.trig")),
    "cf_concept_provider": ("Provider", ("concept.trig", "shapes.trig")),
    "cf_concept_service": ("Dienste", ("concept.trig", "shapes.trig")),
    "cf_concept_testing": ("Tests", ("concept.trig", "shapes.trig")),
    "cf_concept_workspace": ("Arbeitsbereiche", ("concept.trig", "shapes.trig")),
}
REJECT = ("git.uni-due.de", "github.com/GeRe87", "cogniflow-playground", "localhost:")


def esc(value):
    return html.escape(str(value), quote=True)


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def write_json(path, content):
    write(path, json.dumps(content, ensure_ascii=False, sort_keys=True, indent=2) + "\n")


def local_name(iri):
    return str(iri).rsplit("#", 1)[-1].rsplit("/", 1)[-1].rsplit(":", 1)[-1]


def namespace(iri):
    return str(iri).removesuffix(local_name(iri))


def canonical_path(iri):
    prefix = namespace(iri)
    if prefix.startswith(CF + "/") and prefix.endswith("#"):
        return prefix.removeprefix(CF).removesuffix("#")
    return None


def load(source, out):
    statements = defaultdict(set)
    sources = defaultdict(set)
    graph_names = set()
    for package, (domain, files) in DOMAINS.items():
        for filename in files:
            path = source / "stonecastle" / package / "src" / package / "semantics" / filename
            raw = path.read_text(encoding="utf-8-sig")
            if any(unpublished.casefold() in raw.casefold() for unpublished in REJECT):
                raise ValueError(f"Ungeprüfte Referenz in {package}/{filename}")
            dataset = Dataset()
            dataset.parse(data=raw, format="trig")
            raw_url = f"stonecastle/rdf/{package}/{filename}"
            write(out / raw_url, raw)
            for subject, predicate, obj, graph in dataset.quads():
                graph_names.add(graph)
                if isinstance(subject, URIRef):
                    statements[subject].add((predicate, obj))
                    sources[subject].add((domain, raw_url))
    return statements, sources, graph_names


def page(title, root, body, script=""):
    return f"""<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)} · CogniFlow-Ontologie</title>
<link rel="icon" href="{root}assets/signet.svg" type="image/svg+xml">
<link rel="stylesheet" href="{root}styles.css"><link rel="stylesheet" href="{root}cf/browser.css">{script}</head>
<body>
<header class="site-header"><div class="shell header-layout">
<a class="wordmark" href="{root}"><img src="{root}assets/signet.svg" width="34" height="34" alt=""><span>CogniFlow<span class="brand-period">.</span></span></a>
<nav aria-label="Ontologie"><a href="{root}cf/">Ontologie-Browser</a></nav></div></header>
<main class="shell ontology-shell">{body}</main></body></html>
"""


def build(source, root, legacy_map):
    out = root / "cf"
    statements, sources, graphs = load(source, out)

    entities = {}
    seen = set()
    namespace_routes = defaultdict(dict)
    for iri in sorted(statements):
        # SHACL support nodes and external vocabulary can be inspected in the TriG sources.
        if not (str(iri).startswith(CF + "/") or str(iri).startswith("urn:cf:")):
            continue
        label = next((str(obj) for key in (SKOS.prefLabel, RDFS.label)
                      for predicate, obj in sorted(statements[iri]) if key == predicate), local_name(iri))
        definition = next((str(obj) for predicate, obj in sorted(statements[iri])
                           if predicate == SKOS.definition), "")
        prefix = canonical_path(iri)
        route_group = prefix.strip("/") if prefix else "urn"
        slug = re.sub(r"[^a-zA-Z0-9._-]+", "-", local_name(iri)).strip("-._") or "term"
        suffix = hashlib.sha256(str(iri).encode()).hexdigest()[:10]
        route = f"stonecastle/terms/{route_group}/{slug}-{suffix}/"
        if route.casefold() in seen:
            raise ValueError(f"Doppelte Entity-Route für {iri}")
        seen.add(route.casefold())
        entities[iri] = (route, label, definition)
        if prefix:
            namespace_routes[prefix][local_name(iri)] = route

    for iri, (route, label, definition) in entities.items():
        relative_cf = "../" * len(route.strip("/").split("/"))
        project_root = relative_cf + "../"
        source_links = "".join(f'<li><a href="{relative_cf}{esc(url)}">{esc(domain)} · {esc(Path(url).name)}</a></li>'
                               for domain, url in sorted(sources[iri]))

        def term(value):
            if isinstance(value, BNode):
                return '<span class="term-muted">Anonymer RDF-Knoten (siehe TriG-Quelle)</span>'
            if isinstance(value, URIRef) and value in entities:
                value_route, value_label, _ = entities[value]
                return f'<a href="{relative_cf}{esc(value_route)}" title="{esc(value)}">{esc(value_label)}</a>'
            if isinstance(value, URIRef):
                return f'<code>{esc(value)}</code>'
            identifier = f"@{value.language}" if isinstance(value, Literal) and value.language else ""
            return f"{esc(value)} <code>{esc(identifier)}</code>" if identifier else esc(value)

        rows = "".join(f"<tr><th scope='row' title='{esc(predicate)}'>{esc(local_name(predicate))}</th><td>{term(value)}</td></tr>"
                       for predicate, value in sorted(statements[iri], key=lambda part: (str(part[0]), str(part[1]))))
        body = f"""<p class="eyebrow">Stonecastle · {esc(', '.join(sorted({name for name, _ in sources[iri]})))}</p>
<h1>{esc(label)}</h1><p class="iri"><code>{esc(iri)}</code></p>
{f'<p class="definition">{esc(definition)}</p>' if definition else ''}
<section class="browser-card"><h2>RDF-Aussagen</h2><table><tbody>{rows}</tbody></table></section>
<section class="browser-card"><h2>TriG-Quellen</h2><ul>{source_links}</ul></section>"""
        write(out / route / "index.html", page(label, project_root, body))

    catalog = []
    for iri, (route, label, definition) in sorted(entities.items(), key=lambda entry: (entry[1][1].casefold(), entry[0])):
        domains = sorted({name for name, _ in sources[iri]})
        data_keywords = " ".join((label, str(iri), definition)).casefold()
        catalog.append(f'<li data-search="{esc(data_keywords)}" data-domains="{esc("|".join(domains))}"><a href="{esc(route)}">{esc(label)}</a><span>{esc(" · ".join(domains))}</span></li>')
    options = "".join(f'<option>{esc(name)}</option>' for name in sorted(name for name, _ in DOMAINS.values()))
    downloads = "".join(f'<li>{esc(name)}<ul>' + "".join(
        f'<li><a href="stonecastle/rdf/{package}/{filename}" download>{esc(filename)}</a></li>' for filename in files) + "</ul></li>"
        for package, (name, files) in DOMAINS.items())
    body = f"""<p class="eyebrow">Stonecastle · Quellstand zu CogniFlow 0.1.28</p>
<h1>CogniFlow-Ontologie</h1>
<p class="definition">Durchsuche das Kernvokabular, die Konzeptdomänen und ihre SHACL-Regeln. Die Original-Definitionen stehen als RDF in TriG zur Verfügung.</p>
<nav class="actions browser-actions" aria-label="Dokumentation"><a href="#rdf" class="button button-outline">TriG-Dateien</a><a href="https://cogniflow.odea-project.org/cf/indexes/namespaces/" class="button button-outline">Sandcastle-Archiv</a></nav>
<section id="begriffe" class="browser-card">
<h2>Begriffe und Regeln</h2>
<div class="browser-filters">
<label>Suchbegriff<input type="search" id="term-query" placeholder="z. B. ProcessingUnit oder ServiceOperation"></label>
<label>Domäne<select id="term-domain"><option value="">Alle Domänen</option>{options}</select></label>
</div>
<p id="query-status" role="status">{len(entities)} Begriffe und Regeln</p>
<ul id="term-list" class="term-list">{''.join(catalog)}</ul>
</section>
<section id="rdf" class="browser-card"><h2>RDF in TriG</h2><p>Kernvokabular, Konzeptdefinitionen und SHACL-Validierungsregeln mit ihren benannten Graphen.</p><ul class="download-list">{downloads}</ul><p><a class="text-link" href="stonecastle/COPYING.txt">Lizenz der Ontologie (GPL-3.0)</a></p></section>"""
    write(out / "index.html", page("Stonecastle", "../", body, '<script defer src="browser.js"></script>'))

    legacy = {key: value for key, value in legacy_map.items() if isinstance(value, str) and value.startswith("/entity/")}
    live = {key: "/cf/" + route for key, route in namespace_routes.pop("/cf").items()}
    live.update({str(iri): "/cf/" + route for iri, (route, _, _) in entities.items()})
    write_json(out / "stonecastle/routes.json", {"current": live, "sandcastle": legacy})
    for prefix, mapping in namespace_routes.items():
        route_root = root / prefix.strip("/")
        write_json(route_root / "routes.json", {"current": {key: "/cf/" + route for key, route in mapping.items()}})
        write(route_root / "index.html", page("Namensraum " + prefix, "../",
              '<h1>CogniFlow-Ontologie</h1><p><a class="text-link" href="../cf/">Zum Stonecastle-Browser</a></p>',
              '<script defer src="../cf/resolve.js" data-routes="routes.json"></script>'))
    index = out / "index.html"
    write(index, index.read_text(encoding="utf-8").replace("</head>",
          '<script defer src="resolve.js" data-routes="stonecastle/routes.json"></script></head>'))
    print(f"{len(entities)} Begriffe, {len(graphs)} benannte Graphen, {len(legacy)} alte Resolver-Ziele")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Stonecastle-Ontologie aus einem geprüften Checkout erzeugen")
    parser.add_argument("stonecastle_repository", type=Path)
    parser.add_argument("web_root", type=Path)
    parser.add_argument("legacy_map", type=Path, help="Bestehende Sandcastle resolver-map.json")
    args = parser.parse_args()
    build(args.stonecastle_repository, args.web_root, json.loads(args.legacy_map.read_text(encoding="utf-8-sig")))
