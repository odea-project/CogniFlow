# CogniFlow Webauftritt

## Corporate Design

CogniFlow verbindet Wasseranalytik mit offenen, nachvollziehbaren Datenworkflows. Das Signet besteht aus drei parallelen Wellen. In der Wortmarke steht es neben der Schreibweise **CogniFlow** mit einem grünen Schlusspunkt. Das Signet funktioniert eigenständig als Favicon. Die Bildwelt zeigt Wasserläufe aus der Luft mit dezenten Konturlinien und Messpunkten. Das Titelbild ist eine Illustration.

| Rolle | Farbe |
| --- | --- |
| Tannengrün für Signet und primäre Aktionen | `#133A2E` |
| Dunkelgrün für Flächen mit heller Schrift | `#102C23` |
| Blattgrün für Hervorhebungen | `#DDF77A` |
| Helles Grünweiß für den Seitenhintergrund | `#F6F7F1` |
| Dunkle Schrift | `#142A21` |

DM Sans trägt Überschriften, Fließtext und Navigation. IBM Plex Mono kennzeichnet Daten, Versionsnummern und Paketnamen. Beide Schriften werden lokal geladen. Abstände, Farben und Radien stehen als CSS-Variablen in `styles.css`. Förder- und Partnernamen erscheinen als Text.

## Redaktion

- `content.js` enthält Meldungen, Roadmap, Termine, Einzelmodule und den Tutorial-Link. Verwendet für Termine ISO-Daten in der Zeitzone Europe/Berlin. Mehrtägige Termine können ein Enddatum erhalten.
- `index.html` enthält den Projekttext, die Partnerangaben und die zugängliche Rückfallversion für den Software-Release. Der Browser fragt die aktuelle Launcher-Version bei PyPI ab.
- Die Modulliste wird einmal deterministisch gemischt. Der Kalendermonat wählt daraus die Ausgabe, die alle Besucher in diesem Monat sehen.
- Der RSS-Feed übernimmt Meldungen aus `content.js`. Nach einer Änderung `node tools/generate_feed.cjs` im Repository ausführen.
- Für Tutorials ist `tutorials.odea-project.org` eingerichtet. Sobald das Portal erreichbar ist, kann `available` in `content.js` aktiviert werden.

## Ontologie

Der Browser unter `/cf/` stammt aus dem Stonecastle-Quellstand zu CogniFlow 0.1.28. Er zeigt das Kernvokabular und neun Fachdomänen mit SHACL-Regeln. Die ursprünglichen TriG-Dateien stehen neben den generierten HTML-Seiten unter `cf/stonecastle/`. Paket-Metadaten und Instanzgraphen gehören nicht zu diesem Export.

Für einen neuen Build ist Python mit RDFLib erforderlich. Aus dem öffentlichen Pages-Repository ausführen und den Pfad zum geprüften Stonecastle-Checkout einsetzen.

```powershell
python tools/generate_ontology.py <Stonecastle-Checkout> . cf/resolver-map.json
```

Der Browser löst aktuelle Begriffe unter ihren kanonischen Hash-IRIs auf. Alte Sandcastle-Begriffe behalten ihre Ziele unter `cf/entity/`. Die bisherigen Index- und Topic-Seiten dienen als Archiv. Die GitHub-Pages-Domain ist in `CNAME` konfiguriert.
