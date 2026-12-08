/* Redaktionsdaten für das CogniFlow-Portal. Nach News-Änderungen den RSS-Feed neu erzeugen. */
const portal = {
  links: {
    origin: "https://cogniflow.odea-project.org",
    tutorials: { url: "https://tutorials.odea-project.org/", available: false }
  },
  news: [
    { id: "launcher-0-1-28", date: "2026-11-23", type: "Release", title: "CogniFlow 0.1.28 auf PyPI", description: "Die öffentliche Distribution des CogniFlow-Launchers ist als Python-Paket verfügbar.", url: "https://pypi.org/project/cogniflow/0.1.28/", link: "Release ansehen" },
    { id: "mwas-2026", date: "2026-09-17", type: "Transfer", title: "Posterpreis beim Mülheimer Wasseranalytischen Seminar", description: "Der vorgestellte qAlgorithms-Workflow zur automatisierten Signalerkennung in HPLC-HRMS-Daten erhielt den zweiten Posterpreis.", url: "https://doi.org/10.5281/zenodo.19511534", link: "Poster ansehen" },
    { id: "entwicklungsbericht-w34", date: "2026-08-23", type: "Entwicklung", title: "Installationen interaktiv verwalten", description: "Der öffentliche Wochenbericht dokumentiert die Einrichtung über eine Terminal-Oberfläche und die vollständige Deinstallation.", url: "https://odea-project.github.io/cogniflow-timeline/", link: "Chronik öffnen" }
  ],
  milestones: [
    { date: "2025-10-01", period: "Okt. 2025", state: "done", label: "Projektstart", title: "Start des Förderprojekts", description: "IUTA und Universität Duisburg-Essen starten das Vorhaben zur datengestützten Überwachung der Abwasserqualität.", url: "https://odea-project.org/projects/cogniflow.trig", link: "Projektdaten" },
    { date: "2025-11-16", period: "Nov. 2025", state: "done", label: "Workflow-Prototyp", title: "Vom virtuellen Instrument zum Ergebnis", description: "Ein virtueller LC–MS-Messplatz liefert Daten per OPC UA. Die frühe CogniFlow-Architektur verarbeitet diese Daten und legt Ergebnisse ab.", url: "https://raw.githubusercontent.com/odea-project/cogniflow-timeline/main/data/weeks/2025-W46.json", link: "Wochenbericht" },
    { date: "2026-11-23", period: "Nov. 2026", state: "done", label: "Öffentlicher Release", title: "CogniFlow 0.1.28 veröffentlicht", description: "Der Launcher ist auf PyPI verfügbar und bietet einen Einstieg in die Installation und Verwaltung von CogniFlow.", url: "https://pypi.org/project/cogniflow/0.1.28/", link: "Release auf PyPI" },
    { date: "2028-09-30", period: "Sept. 2028", state: "plan", label: "Ende der Förderlaufzeit", title: "Vorgesehenes Ende der Förderlaufzeit", description: "Die offiziell veröffentlichte Projektlaufzeit endet am 30. September 2028.", url: "https://odea-project.org/projects/cogniflow.trig", link: "Projektdaten" }
  ],
  events: [
    { date: "2026-09-16", end: "2026-09-17", period: "16.–17. Sept. 2026", type: "Fachseminar · Poster", title: "Mülheimer Wasseranalytisches Seminar", description: "Vorstellung des qAlgorithms-Workflows zur Signalerkennung im Non-Target Screening. Mülheim an der Ruhr.", url: "https://doi.org/10.5281/zenodo.19511534", link: "Poster auf Zenodo" },
    { date: "2026-05-10", end: "2026-05-13", period: "10.–13. Mai 2026", type: "Tagung · Poster", title: "Wasser 2026", description: "Das Poster zur automatisierten Signalerkennung in HPLC-HRMS-Daten erhielt den Best Poster Award. Kiel.", url: "https://doi.org/10.5281/zenodo.19511534", link: "Poster auf Zenodo" },
    { date: "2026-03-02", type: "Tagung · Vortrag", title: "Chemiedozententagung 2026", description: "Vortrag zur FAIR-orientierten Datenverarbeitung mit CogniFlow. Im Programm genannt sind Gerrit Renner, Ricardo Cunha und Torsten C. Schmidt. Essen.", url: "https://www.gdch.de/fileadmin/downloads/Netzwerk_und_Strukturen/Fachgruppen/ADUC/CDT_Programm_2026.pdf#page=6", link: "Tagungsprogramm (PDF)" }
  ],
  modules: [
    { package: "cf-concept-service", title: "Service-Vokabular", category: "Semantik", description: "Beschreibt die Begriffe und Beziehungen, mit denen CogniFlow die Fähigkeiten und Operationen von Diensten modelliert.", example: "Eine Analysekomponente beschreibt ihre Operation so, dass andere Teile des Systems sie anhand ihrer Fähigkeit finden können." },
    { package: "cf-concept-installation", title: "Installations-Vokabular", category: "Semantik", description: "Definiert das semantische Vokabular für Installationsprofile und die Regeln für ihre Validierung.", example: "Ein Profil hält fest, welche Fähigkeiten eine CogniFlow-Installation für ihren vorgesehenen Einsatz braucht." },
    { package: "cf-package-registry", title: "Paketregister", category: "Erweiterungen", description: "Unterstützt die Suche nach geprüften Paketen und das Lesen ihrer veröffentlichten semantischen Beschreibungen.", example: "Ein Entwicklungsteam kann nach registrierten Paketen suchen, die eine benötigte Fähigkeit bereitstellen." },
    { package: "cf-service-client", title: "Service Client", category: "Integration", description: "Stellt eine Python-Schnittstelle für den Aufruf von CogniFlow-Diensten bereit.", example: "Ein Paket kann eine beschriebene Operation mit strukturierten Eingabewerten aufrufen und ihr Ergebnis auswerten." },
    { package: "cf-bootstrap-source-local", title: "Lokaler Paketbau", category: "Installation", description: "Erstellt aus einem Stonecastle-Quellstand die Artefakte für eine Offline-Installation mit einem ausgewählten Profil.", example: "Ein Entwicklungsteam kann eine lokale Änderung in einer getrennten CogniFlow-Installation prüfen." },
    { package: "cf-runtime", title: "Runtime", category: "Laufzeit", description: "Definiert die Identität und Dateistruktur von CogniFlow-Instanzen und unterstützt die Verwaltung ihrer Prozesse.", example: "Zwei Installationen können eigene Arbeitsverzeichnisse und Verbindungseinstellungen verwenden." }
  ]
};
