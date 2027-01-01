# Hinweise für Claude

Öffentliches **Sicherungs-Repo** für „peBs Menü-Zahlen“ – keine Integration, keine Versionsnummer, kein Release, nicht über den
Marketplace installierbar. Maßgeblich ist immer der Stand in Home Assistant; hier liegen Kopien.

- Angelegt am 1.1.2027, weil der Nutzer alles gesichert haben will, was ohne eigenes Repo in Home Assistant gebaut
  wurde („damit alles irgendwo gesichert ist“).
- Die Ordner entsprechen den Ordnern unter `/config/` in Home Assistant (`www/…`, `packages/…`, `pyscript/…`).
- Die Beschreibung der Funktionen steht in den Dateien selbst bzw. in der README/CLAUDE.md im jeweiligen `www/`-Ordner
  – die liegt auch in Home Assistant und wird dort mitgepflegt.
- Einzelheiten zur Technik: `www/peBs-menue-zahlen/README.md` und der Kopf von `peBs-menue-zahlen.js`.
- Dateien in `www/` direkt vor dem Schreiben noch einmal aus Home Assistant lesen und nach einer Änderung `?v=` an
  der Dashboard-Ressource erhöhen.
- Möglicher nächster Schritt (nicht begonnen, erst auf Wunsch des Nutzers): Repo für den Marketplace einrichten
  (`hacs.json`, Release-Ablauf wie bei peBs-ha-seitenkopf-card), danach die Handkopie in `www/` entfernen.

## Sicherung aktualisieren (nach jeder Änderung an diesen Teilen)

1. Geänderte Dateien in Home Assistant lesen (ha-mcp `ha_read_file` mit `_save_result_to_file`, Inhalt mit
   `jq -j .content` herausschreiben) und hier an dieselbe Stelle legen. Immer die Datei aus Home Assistant nehmen,
   nie einen Stand aus einem Chat – oft hat ein anderer Chat sie inzwischen geändert.
2. Automationen und Skripte aus `automations.yaml` bzw. `scripts.yaml` als ganze Einträge unverändert übernehmen.
3. Vor dem Hochladen auf Passwörter, Schlüssel, Tokens, E-Mail-Adressen und Telefonnummern prüfen.
   Das Repo ist öffentlich: keine echten Namen, Orte oder persönlichen Daten hochladen.
4. Commit direkt auf `main`, Betreff „Sicherung TT.MM.JJJJ: was geändert wurde“, darunter kurz auf Deutsch.

## Regeln des Nutzers

- Neue Funktionen auf der beteiligten Seite zugeklappt erklären (hinter dem Fragezeichen).
- Alles so bauen, dass er es im gewohnten Editor von Home Assistant in Feldern ändern kann, nicht nur im Code.
- Home Assistant nie selbst neu starten, nur über die Neustart-Zentrale (`pebs_logs_auswertung.neustart`).
