# peBs Menü-Zahlen

Orange Zahlen in Home Assistant: links im Menü neben den Dashboards, oben an den Tabs und innen an den Reitern der
peBs-Karten – überall gleich gezählt. Dazu die Karte „Claude-Aufgaben“ (Übersicht der geplanten Aufgaben) und die
Meldung „Geplante Claude-Aufgaben mit Problem“ für den Persönlichen Assistenten.

Dies ist eine **Sicherung** der Dateien aus Home Assistant (Stand 01.01.2027, Version 2.17.0). Das Repo ist noch nicht für
den Marketplace eingerichtet; in Home Assistant liegt die Karte in `www/peBs-menue-zahlen/` und ist als
Dashboard-Ressource `/local/peBs-menue-zahlen/peBs-menue-zahlen.js?v=2.17.0` angemeldet.

## Inhalt

| Datei | Inhalt |
| --- | --- |
| `www/peBs-menue-zahlen/peBs-menue-zahlen.js` | die Zahlen im Menü, an Tabs und Reitern; Liste `KARTEN` mit allen Unterpunkten und Schaltern |
| `www/peBs-menue-zahlen/claude-aufgaben.js` | Karte `custom:pebs-claude-aufgaben-karte`, Liste `AUFGABEN` mit den Zeitplänen |
| `www/peBs-menue-zahlen/README.md` | Beschreibung, so wie sie in Home Assistant liegt |
| `pyscript/claude_aufgaben.py` | meldet Fehler und ausgebliebene Läufe der Claude-Aufgaben an den Persönlichen Assistenten (braucht Pyscript) |

Die Regeln stehen doppelt (`AUFGABEN` in `claude-aufgaben.js` und im Pyscript): ändert sich ein Zeitplan, beide
mitziehen.

## Zurückspielen

Erster Weg ist immer die tägliche Sicherung von Home Assistant. Dieses Repo hilft, wenn nur ein Teil fehlt oder ein
älterer Stand gebraucht wird.

- **Dateien** (`www/`, `packages/`, `pyscript/`, `custom_templates/`, `themes/`): an dieselbe Stelle unter `/config/`
  kopieren. Karten aus `www/` danach mit „Cache leeren“ neu laden, Pyscript lädt geänderte Dateien selbst neu,
  ein neues Paket braucht einen Neustart von Home Assistant.
- **Automationen und Skripte:** den Eintrag in `automations.yaml` bzw. `scripts.yaml` einfügen (gleiche `id` bzw.
  gleicher Schlüssel ersetzt den alten), dann neu laden.
- **Helfer:** in der Oberfläche mit den Werten aus `helfer/` anlegen.
- **Dashboard:** Dashboard → Bearbeiten → Rohkonfigurationseditor → Inhalt der JSON-Datei einfügen.

## Haftungsausschluss

Privates Hobbyprojekt, kostenlos und ohne Gewähr. Die Nutzung erfolgt auf eigene Gefahr; für Schäden oder Ausfälle
wird keine Haftung übernommen.

*Private hobby project, provided free of charge and without warranty. Use at your own risk.*
