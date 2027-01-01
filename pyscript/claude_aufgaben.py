"""Claude-Aufgaben – Probleme der geplanten Claude-Aufgaben für den Persönlichen Assistenten (Pyscript).

Angelegt am 29.12.2026 (Wunsch des Nutzers: Im Tab „Claude-Aufgaben“ beantwortet er nichts – was dort auffällt, gehört in
den Persönlichen Assistenten). Meldet einen Fehler oder einen ausgebliebenen Lauf einer geplanten Claude-Aufgabe als
Eintrag unter „Zu tun“ › „Zu entscheiden“ im peBs Assistenten. Dessen Karte und „peBs Menü-Zahlen“ fragen jede Domain mit
den Diensten assistent_offen und assistent_entscheiden ab – deshalb die eigene Domain pebs_claude_aufgaben.
Im Assistenten selbst ist dafür nichts geändert.

Dienste:
- pebs_claude_aufgaben.assistent_offen: Antwort im Aufbau der README von peBs-ha-assistent („Entscheidungen“) –
  eine Gruppe „probleme“, je Problem ein Eintrag, Gesehenes unter „verworfen“. Nur lesen.
- pebs_claude_aufgaben.assistent_entscheiden: aktion gesehen (zählt nicht mehr, bis eine neue Meldung kommt) oder
  wieder (zählt wieder). Gemerkt in pyscript/claude_aufgaben.json.

Woher der Stand kommt: nur aus Sensoren (Liste SENSOREN). Dieselben Regeln wie in der Karte „Claude-Aufgaben“
(www/peBs-menue-zahlen/claude-aufgaben.js, Liste AUFGABEN) – ändert sich dort ein Zeitplan oder eine Regel, hier
mitziehen und umgekehrt. Nicht dabei: „Paperless – Tags vergeben“ (dessen Fragen stellt der Assistent selbst unter
„Paperless aufräumen“) und ein ausgebliebener Lauf der BVB-Recherche (deren letzter Lauf steht in keinem Sensor;
pebs_bvb.offene_recherche nie zum Nachsehen aufrufen, es beginnt einen Lauf).
"""

ZUSTAND = "pyscript/claude_aufgaben.json"
SENSOREN = [
    "sensor.pebs_assistent_in_arbeit",
    "sensor.kaufwuensche",
    "sensor.bestellliste_abgleich",
    "sensor.pebs_bvb_ungelesene_news",
    "sensor.pebs_update_ueberwachung_letzte_pruefung",
    "sensor.pebs_strom_wasser_tarif_check",
]
GRUPPE = "probleme"
SEITE = "„Sonstiges“ › „Claude-Aufgaben“"


@pyscript_compile
def _lesen(pfad):
    import json
    try:
        with open(pfad, encoding="utf-8") as f:
            daten = json.load(f)
        return daten if isinstance(daten, dict) else {}
    except (OSError, ValueError):
        return {}


@pyscript_compile
def _schreiben(pfad, daten):
    import json
    import os
    neu = pfad + ".neu"
    with open(neu, "w", encoding="utf-8") as f:
        json.dump(daten, f, ensure_ascii=False, indent=1)
    os.replace(neu, pfad)


@pyscript_compile
def _probleme(z, zone, seite, jetzt=None):
    """z: Entität → {state, attr}. Gibt die Einträge für „Zu entscheiden“ zurück (ohne Blick auf „Gesehen“).
    Übersetzte Funktion: sieht die Konstanten des Skripts nicht, deshalb kommt seite als Wert."""
    import datetime
    import hashlib
    import zoneinfo

    tz = zoneinfo.ZoneInfo(zone)
    jetzt = jetzt or datetime.datetime.now(tz)

    def zeit(w):
        if not w or not isinstance(w, str):
            return None
        try:
            d = datetime.datetime.fromisoformat(w.strip())
        except ValueError:
            return None
        return d.replace(tzinfo=tz) if d.tzinfo is None else d.astimezone(tz)

    def zahl(w):
        try:
            return max(0, int(float(w)))
        except (TypeError, ValueError):
            return 0

    def text(w):
        return w.strip() if isinstance(w, str) and w.strip().lower() not in ("", "none", "null", "unknown", "unavailable") else ""

    def wann(d, nur_tag):
        if d is None:
            return "unbekannt"
        return d.strftime("%d.%m.%Y") if nur_tag else d.strftime("%d.%m.%Y, %H:%M Uhr")

    aus = []

    def aufgabe(kennung, name, sensor, zuletzt="", meldungen=(), spaet=0, nur_tag=False):
        if sensor not in z:
            return  # Integration fehlt oder startet noch
        letzter = zeit(zuletzt)
        liste = [("p", t) for t in meldungen if t]
        if spaet and letzter and (jetzt - letzter).total_seconds() > spaet * 3600:
            liste.insert(0, ("s", "Seit " + wann(letzter, nur_tag) + " ist kein Lauf mehr in Home Assistant angekommen."))
        for art, t in liste:
            # Fehler: gleich lautend = dieselbe Meldung; ausgebliebener Lauf: je letztem Lauf eine
            marke = hashlib.sha1((t if art == "p" else str(zuletzt)).encode("utf-8")).hexdigest()[:10]
            aus.append({
                "id": kennung + "-" + art + "-" + marke,
                "datum": jetzt.strftime("%Y-%m-%d"),
                "titel": name + (": Lauf ausgeblieben" if art == "s" else ": Fehler gemeldet"),
                "unter": "Geplante Claude-Aufgabe · zuletzt gelaufen: " + wann(letzter, nur_tag),
                "hinweis": t[:600] + "\n„Gesehen“: Die Meldung zählt nicht mehr, bis eine neue kommt."
                           "\nZeiten aller Aufgaben: " + seite + ".",
                "aktionen": [{"key": "gesehen", "name": "Gesehen", "icon": "mdi:check", "haupt": True}],
            })

    def attr(sensor):
        return (z.get(sensor) or {}).get("attr") or {}

    a = attr("sensor.pebs_assistent_in_arbeit")
    aufgabe("assistent", "peBs Assistent – Dokumente auswerten", "sensor.pebs_assistent_in_arbeit", a.get("letzte_auswertung"), [
        text(a.get("sofort_fehler")) and "Sofort-Start: " + text(a.get("sofort_fehler")),
        zahl(a.get("mit_fehler")) and str(zahl(a.get("mit_fehler"))) + " Dokumente mit Fehler",
    ], spaet=26 if zahl(a.get("wartet_auf_auswertung")) else 0)

    a = attr("sensor.kaufwuensche")
    veraltet = a.get("recherche_veraltet")
    aufgabe("kaufwuensche", "Kaufwünsche-Recherche", "sensor.kaufwuensche", a.get("letzte_recherche"), [
        text(a.get("recherche_fehler")),
        text(veraltet) or (veraltet is True and "Die Recherche ist veraltet."),
        text(a.get("sofort_fehler")) and "Sofort-Start: " + text(a.get("sofort_fehler")),
    ])

    a = attr("sensor.bestellliste_abgleich")
    aufgabe("bestellliste", "Bestellliste – Abgleich mit dem Postfach", "sensor.bestellliste_abgleich", a.get("letzter_lauf"), [
        text(a.get("lauf_fehler")),
        text(a.get("fehler")),
        a.get("ohne_rueckmeldung") is True and "Ein Sofort-Lauf hat sich nicht zurückgemeldet.",
    ], spaet=30)

    a = attr("sensor.pebs_bvb_ungelesene_news")
    aufgabe("bvb", "peBs BVB-Infos – Recherche", "sensor.pebs_bvb_ungelesene_news", "", [
        text(a.get("sofort_fehler")) and "Sofort-Start: " + text(a.get("sofort_fehler")),
    ])

    s = "sensor.pebs_update_ueberwachung_letzte_pruefung"
    aufgabe("updates", "peBs Update-Überwachung", s, text((z.get(s) or {}).get("state")), [], spaet=24 * 8)

    a = attr("sensor.pebs_strom_wasser_tarif_check")
    aufgabe("strom", "Stromtarif-Check", "sensor.pebs_strom_wasser_tarif_check", a.get("recherche"),
            [text(a.get("fehler"))], spaet=24 * 9, nur_tag=True)
    return aus


def _zustaende():
    aus = {}
    for eid in SENSOREN:
        try:
            wert = state.get(eid)
            merkmale = state.getattr(eid)
        except Exception:
            continue
        if wert is None:
            continue
        aus[eid] = {"state": str(wert), "attr": dict(merkmale or {})}
    return aus


def _stand():
    alle = _probleme(_zustaende(), str(hass.config.time_zone), SEITE)
    gesehen = task.executor(_lesen, hass.config.path(ZUSTAND)).get("gesehen")
    return alle, [str(x) for x in gesehen] if isinstance(gesehen, list) else []


@service("pebs_claude_aufgaben.assistent_offen", supports_response="only")
def claude_aufgaben_offen(mit_verworfen=None):
    """yaml
name: Claude-Aufgaben – offene Probleme
description: Für die Karte des peBs Assistenten. Fehler und ausgebliebene Läufe der geplanten Claude-Aufgaben als Einträge unter „Zu entscheiden“. Nur lesen.
fields:
  mit_verworfen:
    description: Auch Gesehenes zurückgeben.
    example: true
"""
    alle, gesehen = _stand()
    offen = [e for e in alle if e["id"] not in gesehen]
    weg = []
    if mit_verworfen:
        for e in alle:
            if e["id"] in gesehen:
                e = dict(e)
                e["aktionen"] = [{"key": "wieder", "name": "Wieder zählen", "icon": "mdi:undo"}]
                weg.append(e)
    return {"ok": True, "name": "Claude-Aufgaben", "gruppen": [{
        "key": GRUPPE,
        "titel": "Geplante Claude-Aufgaben mit Problem",
        "icon": "mdi:robot-outline",
        "text": "Eine geplante Claude-Aufgabe hat einen Fehler gemeldet, oder ein Lauf ist ausgeblieben."
                "\n„Gesehen“ nimmt die Meldung aus „Zu tun“, bis eine neue kommt. Unter „Verworfen“ holt „Wieder zählen“ sie zurück."
                "\nLetzter und nächster Lauf jeder Aufgabe stehen unter " + SEITE + ".",
        "leer": "Alle geplanten Claude-Aufgaben laufen.",
        "eintraege": offen,
        "verworfen": weg,
    }]}


@service("pebs_claude_aufgaben.assistent_entscheiden", supports_response="only")
def claude_aufgaben_entscheiden(gruppe=None, id=None, aktion=None, werte=None, trotzdem=None):
    """yaml
name: Claude-Aufgaben – Meldung abhaken
description: Für die Karte des peBs Assistenten. Eine Meldung als gesehen merken oder wieder zählen lassen.
fields:
  gruppe:
    description: Immer „probleme“.
    example: probleme
  id:
    description: Kennung des Eintrags aus assistent_offen.
    example: bestellliste-s-0123456789
  aktion:
    description: gesehen oder wieder.
    example: gesehen
"""
    kennung = str(id or "")
    if aktion not in ("gesehen", "wieder"):
        return {"ok": False, "fehler": "Unbekannte Aktion."}
    alle, gesehen = _stand()
    da = [e["id"] for e in alle]
    if kennung not in da:
        return {"ok": False, "fehler": "Die Meldung gibt es nicht mehr."}
    # nur merken, was es noch gibt – so wächst die Datei nicht
    neu = [x for x in gesehen if x in da and x != kennung]
    if aktion == "gesehen":
        neu.append(kennung)
    task.executor(_schreiben, hass.config.path(ZUSTAND), {"gesehen": neu})
    return {"ok": True, "text": "Gesehen – zählt nicht mehr mit." if aktion == "gesehen" else "Zählt wieder mit."}
