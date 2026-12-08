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

DM Sans trägt Überschriften, Fließtext und Navigation. IBM Plex Mono kennzeichnet Daten, Versionsnummern und Paketnamen. Beide Schriften werden lokal geladen.

## Redaktion in Stonecastle

Die beiden CF-Module `cf-concept-website` und `cf-website-cogniflow` liegen im Stonecastle-Quellrepository. Die Website-Spezifikation und die Redaktion werden im Spezifikationsmodul als TriG gepflegt. Texte tragen Sprach-Tags `@de` und `@en`. Termine, URLs und Eintrags-IDs gelten für beide Sprachfassungen.

- `portal.trig` enthält den Aufbau der Seite sowie die Projekttexte und Links.
- `editorial.trig` enthält Meldungen, Roadmap, Termine, Modulpakete, Release-Angaben und den Freigabestatus des Tutorial-Links.
- `website/portal.trig` ist der öffentliche RDF-Export aus beiden benannten Graphen. `website/concept.trig` und `website/shapes.trig` beschreiben das Vokabular und seine SHACL-Regeln.

## GitHub-Pages-Build

Die Vorschau und GitHub Pages verwenden die statische Ausgabe von `cf-build-website`. Der Builder prüft die Spezifikation und erzeugt HTML, redaktionelle JavaScript-Daten und RSS pro Sprache. Die README des Stonecastle-Spezifikationsmoduls enthält den vollständigen Build-Aufruf. Die generierten Dateien in diesem Repository werden mit der neuen Ausgabe überschrieben.

| Sprache | Projektportal | Ontologie | RSS |
| --- | --- | --- | --- |
| Deutsch | `/` | `/cf/` | `/feed.xml` |
| Englisch | `/en/` | `/en/cf/` | `/en/feed.xml` |

Der Ontologie-Browser zeigt RDF-Definitionen in der Sprache, in der sie in Stonecastle vorliegen. Die bisherigen Sandcastle-Entitäts- und Indexseiten gehören zum Archiv auf GitHub Pages. `CNAME` enthält die öffentliche Domain.
