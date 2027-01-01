# peBs Menü-Zahlen und Claude-Aufgaben

Kein GitHub-Repo – die Dateien liegen nur hier. Stand: 2.18.1 (1.1.2027).

| Thema | Datei |
|---|---|
| Orange Zahlen in Menü, Tabs und Karten, Schalter je Unterpunkt | `peBs-menue-zahlen.js` (Beschreibung oben in der Datei, Liste `KARTEN`) |
| Karte „Claude-Aufgaben“ (`custom:pebs-claude-aufgaben-karte`, Dashboard „Sonstiges“, Tab `claude-aufgaben`) | `claude-aufgaben.js` (Liste `AUFGABEN`) |
| Fehler und ausgebliebene Läufe der Claude-Aufgaben im Persönlichen Assistenten | `pyscript/claude_aufgaben.py` (nicht in diesem Ordner; Beschreibung oben in der Datei) |

## Zahnrad und Einstellungsbereich über jeder Karte (ab 2.13.0, Wunsch vom 30.12.2026)

- Der frühere Balken („… im Menü mitzählen“, Schalter, „Alle ▾“) war ihm zu auffällig. Jetzt steht über der Karte nur ein Zahnrad ganz rechts (`pebs-zahlen-schalter`, Klasse `.rad`). Nicht wieder als Balken bauen.
- Nur das Zahnrad öffnet – nicht die ganze Zeile, kein Pfeil nach unten. Das ist bewusst die Ausnahme von der Regel „ganze Zeile antippbar“ (Baustein PebsKlappen): Sie gilt für Einstellungen hinter einem Zahnrad.
- Der Bereich geht direkt darunter auf: hellgrauer Hintergrund, 2 px oranger Rand (`.b`), oben und unten je eine Zeile mit Pfeil nach oben (`.zu`), die auf ganzer Breite schließt. Seit 2.13.1 sind diese Zeilen nur 26 px hoch und etwas dunkler als der Bereich (sein Wunsch: enger, dürfen sich abheben).
- Inhalt: zuerst die Schalter des Reiters, der gerade offen ist, dann die übrigen Reiter der Karte, dann die Erklärung.
- Ab 2.14.0 – Karten mit eigenem Zahnrad: Hat die Karte die Methode `pebsEinstellungenPlatz()`, zeigt Menü-Zahlen für sie kein Zahnrad. Die Methode gibt bei offenen Einstellungen ein Element im Schattenbaum der Karte zurück, sonst `null`; dort hängt `pebs-zahlen-schalter` (Attribut `eingebettet`) nur die Schalterliste ein, ohne Rahmen. So stehen alle Einstellungen einer Karte in einem Bereich, und Klicks und Gestaltung der Karte bleiben in der Karte. (`pebsEinstellungen()` aus 2.13.0 gibt es nicht mehr.)
- Muster und Vorlage für die Karten: peBs FRITZ!Box-Infos ab 1.12.0 (CLAUDE.md dort, Abschnitt „Zahnrad und Fragezeichen“): Zeile mit Fragezeichen (Erklärungen, grün umrandet) und Zahnrad (Einstellungen, orange umrandet) über der Karte. Die übrigen Karten haben bis zu ihrem Umbau weiter das Zahnrad von Menü-Zahlen.
- Ab 2.15.0 (sein Wunsch vom 30.12.2026, 18:57): Der Einstellungsbereich ist blau statt orange – Rahmen `.b` und die Zeilen `.zu` oben und unten in `#1976d2` mit weißer Schrift, wie peBs FRITZ!Box-Infos 1.13.4. Wo oben „orange“ für den Rand steht, gilt jetzt Blau. Die orangen Zahlen und die Schalter (`input:checked`) bleiben orange – nicht umfärben. Nicht im Bild geprüft.
- Im echten Home Assistant von ihm gesehen: 2.13.0 (Zahnrad und Bereich). Der eingebettete Fall ist nur im Test-Browser geprüft.

## Claude-Aufgaben

- Seit 2.12.0 (Wunsch vom 29.12.2026) reine Übersicht: je geplanter Claude-Aufgabe letzter und nächster Lauf, ob sie läuft, das Ergebnis in einem Satz und „Ergebnis ansehen“ als Sprung zur passenden Seite.
- Keine orangen Zahlen (kein Eintrag in `KARTEN`), kein „Offen geblieben“, kein „Claude fragen“, kein „Gesehen“. Nicht wieder einbauen: Fragen beantwortet er hier nicht.
- Fragen und Offenes stehen nur im Persönlichen Assistenten unter „Zu tun“ (Paperless: Bereich „Paperless aufräumen“, peBs Assistent ab 1.105.0). Der Knopf oben in der Karte springt dorthin.
- Seit 2.12.1 (sein „Ja“ vom 29.12.2026): Fehler und ausgebliebene Läufe stehen im Persönlichen Assistenten unter „Zu tun“ › „Zu entscheiden“ › „Geplante Claude-Aufgaben mit Problem“. Das liefert `pyscript/claude_aufgaben.py` mit der eigenen Domain `pebs_claude_aufgaben` (Dienste `assistent_offen`, `assistent_entscheiden` – die Karte des Assistenten und `entscheidungen` in `peBs-menue-zahlen.js` fragen jede Domain mit diesen beiden Diensten ab; am Assistenten ist nichts geändert). „Gesehen“ und „Wieder zählen“ merkt `pyscript/claude_aufgaben.json`. Die Regeln stehen doppelt (dort `_probleme`, hier `stand()` in `AUFGABEN`): Zeitplan oder Regel geändert → an beiden Stellen. Nicht gemeldet: Paperless (stellt der Assistent selbst unter „Paperless aufräumen“) und ein ausgebliebener Lauf der BVB-Recherche (steht in keinem Sensor).
- Ein Fehler oder ein ausgebliebener Lauf steht als Zeile mit rotem Rand an der Aufgabe, nur zur Information. Eine Anmerkung vom letzten Lauf steht zugeklappt unter „Rückmeldung vom letzten Lauf“.
- „Alle Aufgaben bei Claude öffnen“ öffnet die Liste `claude.ai/scheduled-task`. Die Adresse eines einzelnen geplanten Laufs kennt Home Assistant nicht.
- Volle Breite (ab 2.18.1, sein Wunsch vom 1.1.2027): keine Höchstbreite und nicht mittig an `ha-card` – nicht wieder einbauen.
- Die Uhrzeiten stehen in `AUFGABEN` (Feld `plan`). Ändert sich ein Zeitplan bei Claude, hier mitziehen.
- Nicht dabei: „Restwert Astra schätzen“ (einmal im Monat am 15.).
- Daten: Sensoren von Assistent, Kaufwünsche, Bestellliste und Strom & Wasser; Websocket `pebs_bvb/daten` und `pebs_update_ueberwachung/daten`; Dienst `pyscript.paperless_ordnung_posteingang` mit `probelauf: true` (nur für den Satz bei „Paperless – Tags vergeben“).
- Zum Nachsehen nie `pebs_bvb.offene_recherche` oder `pebs_update_ueberwachung.offene_pruefung` aufrufen: Beide beginnen einen Lauf.
- Der gespeicherte Schlüssel `pebs_claude_aufgaben` (frontend/user_data, früher „Gesehen“) wird nicht mehr gelesen.

## Ändern

1. Vor dem Schreiben die aktuelle Datei neu lesen – mehrere Chats ändern sie.
2. `VERSION` und Kopfzeile erhöhen, dazu `?v=` am `import` von `claude-aufgaben.js` und an der Dashboard-Ressource.
3. Neues im zugeklappten Hilfetext der Karte erklären.
