/* peBs Menü-Zahlen 2.18.0
 * Zeigt in der Seitenleiste neben den Menüpunkten, wie viel dort offen ist (wie bei „Benachrichtigungen“), dieselbe
 * Zahl oben am Tab, in dem es zu erledigen ist, und innen am Reiter der Karte – überall in derselben Farbe und Form.
 * Orange = zählt im Menü mit, grau = nur eine Anzahl. Aussehen für alle peBs-Karten: STIL und STIL_JE_KARTE.
 * Ab 2.0.0: Jeder Unterpunkt (Reiter einer Karte) zählt einzeln und lässt sich ein- und ausschalten – im Balken über
 * jeder Karte (pebs-zahlen-schalter) und gesammelt in custom:pebs-menue-zahlen (Dashboard „Sonstiges“). Gespeichert wird
 * je Home-Assistant-Benutzer (frontend/set_user_data, Schlüssel SCHLUESSEL, nur Abweichungen vom Standard) – gilt damit
 * auf allen seinen Geräten.
 * Ab 2.3.0: Fragen und Wünsche an Claude (alles aus einem Claude-Feld) zählen orange, bis die Antwort gesehen ist – im
 * Assistenten unter „Zu tun“, außerdem als Unterpunkt „Fragen an Claude“ jeder Karte, auf deren Tab gefragt wurde (Orte
 * ohne Karte in KARTEN eigens), und direkt am Knopf „Claude fragen“ des Eintrags. Daten: peBs Assistent ab 1.95.0.
 * Ab 2.4.0: Die Karten zeigen die Zahl selbst am Eintrag, am Bereich und am Reiter (.pebs-claude-zahl, Baustein
 * „Weitergeben“ ab peBs Assistent 1.98.1) – hier wird sie grau, wenn „Fragen an Claude“ der Karte nicht mitzählt.
 * Ab 2.5.0: Karten mit eigenen Rückfragen an Claude (peBs Versicherungen & Verträge ab 1.32.0, peBs Hausanalyse Live ab
 * 1.25.0 – Attribut claude_offen ihres Status-Sensors) zählen diese im Unterpunkt „Fragen an Claude“ mit (Feld claude).
 * Ab 2.6.0: Die Bereiche im Reiter „Zahlungen“ des Assistenten zählen einzeln (Feld gruppe, peBs Assistent ab 1.99.0).
 * Ab 2.7.0: Familienaufgaben mit einem Schalter je Untergruppe (Offen, Neu, In Planung, In Bearbeitung, Heute, Überfällig,
 * Verpasst). Sie überschneiden sich – jede Aufgabe zählt trotzdem nur einmal (Feld zellen; peBs Familienaufgaben ab 1.20.0).
 * Ab 2.8.0: „Haus“ zählt auffällige Kontaktsensoren mit (Karte pebs-kontakt-pruefung, Tab „Batterien & Fenster“).
 * Ab 2.9.0: Logs-Auswertung zählt Neustart-Wünsche der Claude-Chats am Reiter „Neustarts“ (Feld extra: gehört nicht zur
 * Summe des Reiters aus summe; peBs Logs-Auswertung ab 1.4.0).
 * Ab 2.10.0: Karte „Claude-Aufgaben“ (pebs-claude-aufgaben-karte, Dashboard „Sonstiges“): Probleme und offen Gebliebenes der
 * geplanten Claude-Aufgaben – eigene Datei claude-aufgaben.js, dort die Liste AUFGABEN mit den Uhrzeiten.
 * Ab 2.11.0: Paperless zählt im Assistenten unter „Zu tun“ (peBs Assistent ab 1.105.0, Attribut paperless_offen); der Tab
 * „Paperless-Ordnung“ ist dann nur noch zum Ansehen und zählt nicht mehr.
 * Ab 2.12.0: „Claude-Aufgaben“ ist nur noch eine Übersicht und zählt nirgends mehr mit (kein Eintrag in KARTEN, kein
 * „Gesehen“, kein „Claude fragen“) – Fragen und Offenes stehen nur im Persönlichen Assistenten. Nicht wieder einbauen.
 * Ab 2.12.1: Fehler und ausgebliebene Läufe der Claude-Aufgaben meldet pyscript/claude_aufgaben.py (Domain
 * pebs_claude_aufgaben, Dienste assistent_offen/assistent_entscheiden) in „Zu entscheiden“ des Assistenten – sie zählen
 * damit von selbst unter „Zu tun“ (entscheidungen). Hier nur der Hilfetext der Karte.
 * Ab 2.13.0 (Wunsch vom 30.12.2026): Über jeder Karte steht statt des Balkens nur noch ein Zahnrad ganz rechts. Nur das
 * Zahnrad öffnet (nicht die ganze Zeile, kein Pfeil nach unten); direkt darunter geht der Einstellungsbereich auf –
 * hellgrau mit dünnem orangem Rand, oben und unten eine Zeile mit Pfeil nach oben, die auf ganzer Breite schließt.
 * Ab 2.13.1: Die Zeilen zum Schließen oben und unten sind deutlich niedriger (26 px) und etwas dunkler als der Bereich.
 * Ab 2.17.0 (Wunsch vom 31.12.2026): Offene Reklamationen der CGM-Sensoren zählen mit – Unterpunkt „Reklamationen“ der
 * Medikamente-Karte (peBs Medikamente ab 1.27.1), Quelle sensor.dexcom_bestand, Attribut offene_reklamationen.
 * Ab 2.16.0 (Wunsch vom 31.12.2026): Die Überschriften „Im Menü mitzählen – …“ sind graue Balken über die ganze Breite,
 * wie die Überschriften in den Einstellungen der Karten (Baustein PebsLeiste: 28 % Grau, fett, 13,5 px).
 * Ab 2.15.0 (Wunsch vom 30.12.2026): Der Einstellungsbereich ist blau statt orange umrandet (#1976d2, wie peBs
 * FRITZ!Box-Infos 1.13.4); die Zeilen zum Schließen oben und unten haben die Rahmenfarbe mit weißer Schrift. Die Zahlen
 * und die Schalter bleiben orange.
 * Ab 2.14.0: Karten mit eigenem Zahnrad (Methode pebsEinstellungenPlatz(), zuerst peBs FRITZ!Box-Infos 1.12.0) zeigen ihre
 * Einstellungen selbst. Dort gibt es hier kein Zahnrad mehr: Die Schalter stehen ohne Rahmen im Einstellungsbereich der
 * Karte – in dem Element, das pebsEinstellungenPlatz() zurückgibt (null = Bereich zu). Beschreibung in der README.
 * Neuer Unterpunkt: in KARTEN eintragen und in der Ressource ?v= erhöhen.
 */
import { claudeAufgaben } from "./claude-aufgaben.js?v=2.15.0";
const VERSION = "2.18.0";
const SCHLUESSEL = "pebs_menue_zahlen";
const zahl = (w) => Math.max(0, parseInt(w, 10) || 0);
const wert = (h, id) => zahl(h.states[id]?.state);
const attr = (h, id, name) => zahl(h.states[id]?.attributes?.[name]);
const kurz = (n) => (n > 999 ? "999+" : String(n));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Fragen und Wünsche an Claude (ab 2.3.0): Attribute von sensor.pebs_assistent_in_arbeit (peBs Assistent ab 1.95.0) –
 * claude_offen (alle), claude_orte („Dashboard/Tab“ → Anzahl) und claude_schluessel (Eintrag aus „Weitergeben“ → Anzahl) */
const CLAUDE_SENSOR = "sensor.pebs_assistent_in_arbeit";
const claudeAttr = (h, name) => h.states[CLAUDE_SENSOR]?.attributes?.[name];
const claudeDict = (h, name) => { const d = claudeAttr(h, name); return d && typeof d === "object" ? d : {}; };
const CLAUDE_TEIL = { key: "claude", claude: true, name: "Fragen an Claude", was: "deine Fragen und Wünsche an Claude – zählen ab dem Absenden, bis du die Antwort gesehen hast", einheit: "Fragen an Claude" };

/* Aufgaben der angemeldeten Person; ohne eigene Person die der ganzen Familie */
const aufgaben = (h) => {
  const ich = Object.values(h.states).find((s) => s.entity_id.startsWith("person.") && h.user && s.attributes.user_id === h.user.id)?.entity_id;
  const mein = ich && Object.values(h.states).find((s) => s.entity_id.startsWith("sensor.familienaufgaben_") && s.attributes.person === ich);
  const id = mein ? mein.entity_id : "sensor.familienaufgaben";
  // „zaehlung_menue“ (ab peBs Familienaufgaben 1.20.0): „planung+heute“ → Anzahl, jede Aufgabe steht in genau einem Feld
  const z = h.states[id]?.attributes?.zaehlung_menue;
  return z ? Object.entries(z).map(([k, n]) => [["offen", ...k.split("+")], zahl(n)]) : [[["heute"], attr(h, id, "faellig")]];
};
const aufgabenIn = (key) => (h) => aufgaben(h).reduce((s, [m, n]) => s + (m.includes(key) ? n : 0), 0);

/* Zahlen, die es nur über eine Abfrage gibt: holen, wenn sich einer der Sensoren ändert, sonst höchstens alle `minuten`.
 * holen gibt ein Objekt { Schlüssel: Zahl } zurück; quelle(h, "schlüssel") liest daraus. quelle.neu(): bald neu holen. */
const abfrage = (sensoren, minuten, holen) => {
  let d = {}, am = 0, stand = null, laeuft = false;
  const quelle = (h, k) => {
    const neu = sensoren.map((id) => `${h.states[id]?.state}|${h.states[id]?.last_updated}`).join();
    if (!laeuft && (neu !== stand || Date.now() - am > minuten * 60000)) {
      laeuft = true;
      Promise.resolve().then(() => holen(h)).then((x) => { d = x || {}; }).catch(() => {}).finally(() => { stand = neu; am = Date.now(); laeuft = false; });
    }
    return zahl(d[k]);
  };
  quelle.neu = () => { am = 0; };
  quelle.daten = (h) => { quelle(h, ""); return d; }; // ab 2.10.0: die ganze Antwort
  return quelle;
};
const dienst = async (h, domain, service, daten = {}) =>
  (await h.callWS({ type: "call_service", domain, service, service_data: daten, return_response: true }))?.response || {};
const eintraege = (r) => (r.gruppen || []).reduce((n, g) => n + (g.eintraege || []).length, 0);

/* neue Videos der Abos mit Haken „Mitspielen“ */
const youtube = abfrage(["sensor.pebs_youtube_serien_naechste_folge"], 2, async (h) => {
  const d = await h.callWS({ type: "pebs_youtube_serien/daten" });
  return { neu: (d.serien || []).filter((x) => x.in_allen).reduce((n, x) => n + Math.max(0, x.anzahl - x.gesehen), 0) };
});

/* wie die Reiter der Karte: „Heute“ (Einnahmen zu bestätigen, Wechsel fällig, Rezepte zuzuordnen) und „Nachbestellen“ */
const medikamente = abfrage(["sensor.pebs_medikamente_nachbestellen", "sensor.pebs_medikamente_zu_pruefen", "sensor.pebs_medikamente_naechste_einnahme"], 10, async (h) => {
  const d = await h.callWS({ type: "pebs_medikamente/daten" });
  return { heute: (d.heute || []).filter((x) => ["auto", "offen"].includes(x.status)).length + (d.wechsel || []).length + (d.pruefen || []).length, nachbestellen: d.zaehler?.nachbestellen };
});

/* „Zu entscheiden“ aus den anderen peBs-Integrationen – steht im Assistenten ebenfalls unter „Zu tun“ */
const entscheidungen = abfrage(["sensor.pebs_assistent_zu_tun"], 10, async (h) => {
  let n = 0;
  for (const domain of Object.keys(h.services || {}).filter((d) => d !== "pebs_assistent" && h.services[d].assistent_offen && h.services[d].assistent_entscheiden)) {
    try { n += eintraege(await dienst(h, domain, "assistent_offen")); } catch (_e) { /* diese Integration antwortet nicht: ohne sie */ }
  }
  return { n };
});

/* offene Hinweise je Reiter (strom, energie, wasser, abgaben) */
const stromWasser = abfrage(["sensor.pebs_strom_wasser_offene_hinweise"], 30, async (h) => {
  const aus = {};
  for (const x of (await dienst(h, "pebs_strom_wasser", "daten", { bereich: "hinweise" })).hinweise || []) if (x.offen) aus[x.bereich] = (aus[x.bereich] || 0) + 1;
  return aus;
});

/* wie _dokStatus in der Karte: ohne Vertrag, nur aus einem Angebot bekannt oder Vertrag unklar */
const versicherungsDokumente = abfrage(["sensor.pebs_versicherungen_offene_befunde"], 30, async (h) => {
  const r = await dienst(h, "pebs_versicherungen", "daten", { teile: ["dokumente", "vertraege"], felder: ["id", "art", "ignoriert", "vertraege", "status"] });
  const je = new Map((r.vertraege || []).map((v) => [v.id, v]));
  return { offen: (r.dokumente || []).filter((d) => {
    if (d.ignoriert) return false;
    const vs = (d.vertraege || []).map((id) => je.get(id)).filter(Boolean);
    return !vs.length || (d.art !== "uebersicht" && vs.some((v) => ["unbestaetigt", "unklar"].includes(v.status)));
  }).length };
});

const einkaeufe = abfrage(["sensor.pebs_einkaeufe"], 60, async (h) => {
  if (!attr(h, "sensor.pebs_einkaeufe", "offen")) return {}; // die Antwort ist groß: nur holen, wenn etwas offen ist
  const d = await dienst(h, "pebs_einkaeufe", "daten");
  return { bons: zahl(d.offen_summe) + zahl(d.offen_doppelt), produkte: d.offen_kategorie };
});

const fahrtenbuch = abfrage(["sensor.ladebelege", "sensor.fahrtenbuch"], 30, async (h) => ({ n: eintraege(await dienst(h, "fahrtenbuch", "assistent_offen")) }));
const anrufe = abfrage(["sensor.pebs_fritzbox_letzter_anruf", "sensor.pebs_fritzbox_offene_rueckrufe"], 10, async (h) => ({ ab: (await h.callWS({ type: "pebs_fritzbox/daten" })).ab?.neu }));
/* große Antwort: nur nach einem Lauf der Integration und nach dem Verlassen der Karte */
const krankenkasse = abfrage(["sensor.pebs_kk_status"], 720, async (h) => ({ n: (await h.callWS({ type: "pebs_kk_leistungen/daten" })).hinweise_offen }));

/* pfad: Adresse des Dashboards · karte: Typ der Karte – der Tab mit dieser Karte bekommt oben die Zahl (auch nach dem
 * Umbenennen oder Verschieben) · tab, wo: Adresse und Name des Tabs für den Sprung aus der Erklärung
 * summe: Reiter über den Unterpunkten – zeigt orange ihre Summe, soweit sie mitzählen, sonst grau die Zahl der Karte
 * info: Erklärung im aufgeklappten Balken
 * teile – die Unterpunkte: key (fest, steht in der gespeicherten Auswahl) · name, was, einheit: Texte
 *   n(hass): die Zahl · quelle: Abfrage dahinter (wird nach dem Verlassen der Karte neu geholt)
 *   knopf: Reiter in der Karte. Steht dort eine Zahl, gilt sie, solange die Karte offen ist; anhang: Die Karte zeigt dort
 *   selbst keine, sie wird angehängt
 *   bereiche: Karte ohne Reiter – die Zahlen an ihren farbigen Bereichen (.g-zahl) sind orange, solange der Unterpunkt
 *   mitzählt, sonst grau
 *   aus: zählt erst mit, wenn man es einschaltet · eigene: Die Zahl im Menü setzt die Integration selbst
 *   gruppe (ab 2.6.0): mehrere Unterpunkte an einem Reiter (knopf) – dort steht die Summe der eingeschalteten; ist der Reiter
 *   offen, stehen ihre Schalter im Balken nebeneinander (kurz: Name dort; selten: nur, wenn etwas offen ist)
 *   bereich: farbiger Bereich in der Karte (data-anker „zg:<bereich>“), dessen Zahl orange oder grau wird
 * zellen (an der Karte, ab 2.7.0): hass → [[Schlüssel der Unterpunkte], Anzahl] – für Unterpunkte, die sich überschneiden:
 *   n eines Unterpunkts ist seine ganze Anzahl, b sein Beitrag zur Summe (was noch kein anderer eingeschalteter zählt)
 * frueher (am Unterpunkt): alter Schlüssel – war der ausgeschaltet, bleibt der Unterpunkt anfangs aus
 * claude (an der Karte, ab 2.5.0): eigene Rückfragen an Claude (hass → Anzahl) – zählen in „Fragen an Claude“ mit */
const CA = claudeAufgaben({ abfrage, dienst, zahl, esc, CLAUDE_SENSOR, neu: () => los() }); // ab 2.10.0
const ZAHLUNGEN = { gruppe: "zahlungen", knopf: '.tab[data-wert="zahlungen"]' };
const KARTEN = [
  { pfad: "pebs-assistent", karte: "pebs-assistent-karte", tab: "uebersicht", wo: "Persönlicher Assistent", name: "Persönlicher Assistent", teile: [
    { key: "zu_tun", name: "Zu tun", was: "Aufgaben, Entscheidungen und deine Fragen an Claude (bis du die Antwort gesehen hast)", einheit: "zu tun", knopf: '.tab[data-wert="zu_tun"]', quelle: entscheidungen, n: (h) => wert(h, "sensor.pebs_assistent_zu_tun") + attr(h, CLAUDE_SENSOR, claudeAttr(h, "claude_offen") !== undefined ? "claude_offen" : "antworten_neu") + entscheidungen(h, "n") + attr(h, CLAUDE_SENSOR, "paperless_offen") },
    { key: "ueberweisen", ...ZAHLUNGEN, kurz: "Zu überweisen", name: "Zahlungen › Zu überweisen", was: "Rechnungen, die noch zu überweisen sind", einheit: "zu überweisen", bereich: "ueberweisen", n: (h) => wert(h, "sensor.pebs_assistent_zu_ueberweisen") },
    { key: "ohne", ...ZAHLUNGEN, kurz: "Ohne Buchung", name: "Zahlungen › Ohne Buchung", was: "Rechnungen, deren Buchung nicht in den Kontoauszügen gefunden ist", einheit: "ohne Buchung", bereich: "ohne", n: (h) => attr(h, "sensor.pebs_assistent_zu_ueberweisen", "ohne_buchung") },
    { key: "lastschriften", ...ZAHLUNGEN, kurz: "Lastschriften & Gutschriften", name: "Zahlungen › Lastschriften & Gutschriften", was: "erwartete Abbuchungen und Erstattungen – nichts zu tun", einheit: "erwartete Lastschriften und Gutschriften", bereich: "erwartet", aus: true, n: (h) => attr(h, "sensor.pebs_assistent_zu_ueberweisen", "lastschriften") },
    { key: "bestaetigen", ...ZAHLUNGEN, kurz: "Bitte bestätigen", name: "Zahlungen › Bitte bestätigen", was: "gefundene Zahlungen, die du noch bestätigst", einheit: "Zahlungen zu bestätigen", bereich: "bestaetigen", selten: true, n: (h) => attr(h, "sensor.pebs_assistent_zu_ueberweisen", "zu_bestaetigen") },
    { key: "fehlt", ...ZAHLUNGEN, kurz: "Buchung fehlt", name: "Zahlungen › Buchung fehlt", was: "als bezahlt markiert, aber keine Buchung gefunden", einheit: "als bezahlt markiert, Buchung fehlt", bereich: "fehlt", selten: true, n: (h) => attr(h, "sensor.pebs_assistent_zu_ueberweisen", "buchung_fehlt") },
    { key: "mails", name: "E-Mails", was: "neue Mails, die du noch nicht angesehen hast", einheit: "neue E-Mails", knopf: '.tab[data-wert="mails"]', n: (h) => attr(h, "sensor.pebs_assistent_in_arbeit", "mails_neu") },
    { key: "dokumente", name: "Dokumente", was: "Dokumente, die noch nicht abgeschlossen sind – auch die mit „nichts zu tun“", einheit: "Dokumente nicht abgeschlossen", knopf: '.tab[data-wert="dokumente"]', n: (h) => attr(h, "sensor.pebs_assistent_in_arbeit", "dokumente_offen") },
    { key: "rezepte", name: "Rezepte", was: "Rezepte, die noch nicht eingelöst sind", einheit: "offene Rezepte", knopf: '.tab[data-wert="rezepte"]', n: (h) => wert(h, "sensor.pebs_assistent_rezepte") },
  ] },
  { pfad: "pebs-assistent", karte: "pebs-fritzbox-karte", tab: "fritzbox", wo: "FRITZ!Box", name: "Persönlicher Assistent", teile: [
    { key: "rueckrufe", name: "Anrufliste", was: "offene Rückrufe", einheit: "offene Rückrufe", knopf: '.tab[data-tab="anrufe"]', anhang: true, n: (h) => wert(h, "sensor.pebs_fritzbox_offene_rueckrufe") },
    { key: "ab", name: "Anrufbeantworter", was: "neue Nachrichten", einheit: "neue Nachrichten", knopf: '.tab[data-tab="ab"]', quelle: anrufe, n: (h) => anrufe(h, "ab") },
  ] },
  { pfad: "pebs-assistent", karte: "pebs-paperless-ordnung-karte", tab: "paperless-ordnung", wo: "Paperless-Ordnung", name: "Persönlicher Assistent", teile: [
    { key: "befunde", name: "Paperless-Ordnung", was: "offene Befunde zur Ordnung in Paperless", einheit: "offene Befunde", bereiche: true, n: (h) => (claudeAttr(h, "paperless_offen") !== undefined ? 0 : attr(h, "sensor.pebs_strom_wasser_offene_hinweise", "paperless_ordnung")) },
  ] },
  { pfad: "dashboard-termine", karte: "familienaufgaben-karte", tab: "agenda", wo: "Familientermine/ -aufgaben", name: "Familien-Termine, Aufgaben", zellen: aufgaben,
    info: "<b>Neu in 2.7:</b> Jede Untergruppe der Familienaufgaben hat einen eigenen Schalter. Eine Aufgabe zählt immer nur einmal, auch wenn sie zu mehreren eingeschalteten gehört: „In Planung“ und „Heute“ zusammen ergeben deshalb nicht die Summe beider Zahlen. Ist „Offen (alle)“ an, sind alle anderen schon enthalten.",
    teile: [
    { key: "offen", name: "Offen (alle)", was: "alle deine Aufgaben, die nicht erledigt sind", einheit: "offene Aufgaben", aus: true, n: aufgabenIn("offen") },
    { key: "neu", name: "Neu", was: "deine neuen Aufgaben, noch nicht eingeplant", einheit: "neue Aufgaben", aus: true, n: aufgabenIn("neu") },
    { key: "planung", name: "In Planung", was: "deine Aufgaben in Planung", einheit: "Aufgaben in Planung", aus: true, n: aufgabenIn("planung") },
    { key: "arbeit", name: "In Bearbeitung", was: "deine begonnenen Aufgaben", einheit: "Aufgaben in Bearbeitung", aus: true, n: aufgabenIn("arbeit") },
    { key: "heute", frueher: "faellig", name: "Heute", was: "deine Aufgaben, die heute anstehen oder deren Frist heute endet", einheit: "Aufgaben heute", n: aufgabenIn("heute") },
    { key: "ueberfaellig", frueher: "faellig", name: "Überfällig", was: "deine Aufgaben, deren Frist vorbei ist", einheit: "überfällige Aufgaben", n: aufgabenIn("ueberfaellig") },
    { key: "verpasst", name: "Verpasst", was: "deine Aufgaben, deren geplanter Tag vorbei ist", einheit: "verpasste Aufgaben", aus: true, n: aufgabenIn("verpasst") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-kontoauszuege-karte", tab: "kontoauszuege", wo: "Kontoauszüge", name: "Finanzen", teile: [
    { key: "pruefungen", name: "Prüfungen", was: "offene Hinweise in den Kontoauszügen", einheit: "offene Hinweise", knopf: '.tabs button[data-tab="pruefungen"]', n: (h) => wert(h, "sensor.pebs_kontoauszuege_hinweise") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-zahlungen-karte", tab: "zu-ueberweisen", wo: "Zu überweisen", name: "Finanzen", teile: [
    { key: "ueberweisen", name: "Zu überweisen", was: "Zahlungen, die noch zu überweisen sind", einheit: "zu überweisen", n: (h) => wert(h, "sensor.pebs_assistent_zu_ueberweisen") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-kostenaufstellung-karte", tab: "kosten", wo: "Kosten", name: "Finanzen", teile: [
    { key: "offen", name: "Kosten", was: "Kosten, die noch keiner Gruppe zugeordnet sind", einheit: "noch zuzuordnen", n: (h) => attr(h, "sensor.pebs_kostenaufstellung", "offen") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-einkaeufe-karte", tab: "einkaeufe", wo: "Einkäufe", name: "Finanzen", teile: [
    { key: "bons", name: "Kassenzettel", was: "Summe stimmt nicht oder doppelt", einheit: "Kassenzettel zu prüfen", knopf: 'button[data-aktion="tab|bons"]', quelle: einkaeufe, n: (h) => einkaeufe(h, "bons") },
    { key: "produkte", name: "Produkte", was: "Kategorie unklar", einheit: "Produkte ohne Kategorie", knopf: 'button[data-aktion="tab|produkte"]', quelle: einkaeufe, n: (h) => einkaeufe(h, "produkte") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-garantieablaufliste-karte", tab: "garantien", wo: "Garantien", name: "Finanzen", teile: [
    { key: "bald", name: "Läuft bald ab", was: "Garantien, die bald enden", einheit: "Garantien laufen bald ab", knopf: 'button[data-aktion="filter|bald"]', n: (h) => wert(h, "sensor.pebs_garantieablaufliste") },
    { key: "vorschlaege", name: "Neue Käufe mit Garantie", was: "gefundene Käufe, über die du noch entscheidest", einheit: "Käufe mit Garantie gefunden", n: (h) => attr(h, "sensor.pebs_garantieablaufliste", "vorschlaege") },
    { key: "ohne_beleg", name: "Ohne Beleg", was: "laufende Garantien ohne Rechnung oder Kassenzettel", einheit: "Garantien ohne Beleg", knopf: 'button[data-aktion="filter|ohne_beleg"]', aus: true, n: (h) => attr(h, "sensor.pebs_garantieablaufliste", "ohne_beleg") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-versicherungen-karte", tab: "versicherungen", wo: "Versicherungen Sparverträge", name: "Finanzen", claude: (h) => attr(h, "sensor.pebs_versicherungen_status", "claude_offen"), teile: [
    { key: "pruefung", name: "Prüfung", was: "offene Befunde, auch die zu den Freistellungsaufträgen", einheit: "offene Befunde", knopf: '.tab[data-tab="pruefung"]', anhang: true, n: (h) => wert(h, "sensor.pebs_versicherungen_offene_befunde") },
    { key: "dokumente", name: "Dokumente", was: "Dokumente ohne Vertrag oder mit unklarem Vertrag", einheit: "Dokumente offen", knopf: '.tab[data-tab="dokumente"]', quelle: versicherungsDokumente, n: (h) => versicherungsDokumente(h, "offen") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-gehaltsabrechnungen-karte", tab: "gehalt", wo: "Gehalt", name: "Finanzen", teile: [
    { key: "fehlt", name: "Fehlende Abrechnungen", was: "Monate ohne Gehaltsabrechnung", einheit: "Abrechnungen fehlen", n: (h) => wert(h, "sensor.pebs_gehaltsabrechnungen") },
    { key: "pruefen", name: "Zu prüfen", was: "Abrechnungen, deren Beträge zu prüfen sind", einheit: "Abrechnungen zu prüfen", n: (h) => attr(h, "sensor.pebs_gehaltsabrechnungen", "zu_pruefen") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-google-play-karte", tab: "google-play", wo: "Google Play", name: "Finanzen", teile: [
    { key: "hinweise", name: "Hinweise", was: "offene Hinweise zu Käufen und Abos", einheit: "offene Hinweise", knopf: '.tabs button[data-tab="hinweise"]', n: (h) => wert(h, "sensor.pebs_google_play_hinweise") },
  ] },
  { pfad: "dashboard-finanzen", karte: "pebs-strom-wasser-karte", tab: "strom-wasser", wo: "Strom & Wasser", name: "Finanzen", teile:
    [["strom", "Strom"], ["energie", "Heizung & PV"], ["wasser", "Wasser"], ["abgaben", "Grundsteuer & Abgaben"]].map(([key, name]) => (
      { key, name, was: "offene Hinweise", einheit: `offene Hinweise zu ${name}`, knopf: `.tab[data-tab="${key}"]`, quelle: stromWasser, n: (h) => stromWasser(h, key) })) },
  { pfad: "dashboard-finanzen", karte: "pebs-vorsorge-karte", tab: "erbe-vorsorge", wo: "Erbe & Vorsorge", name: "Finanzen", teile: [
    { key: "hinweise", name: "Erbe & Vorsorge", was: "offene Hinweise", einheit: "offene Hinweise", bereiche: true, n: (h) => attr(h, "sensor.pebs_strom_wasser_offene_hinweise", "erbe_vorsorge") },
  ] },
  { pfad: "dashboard-finanzen", karte: "kaufwuensche-karte", tab: "liste", wo: "Kaufwünsche", name: "Finanzen", teile: [
    { key: "jetzt", name: "Jetzt kaufen", was: "Kaufwünsche, für die jetzt ein guter Zeitpunkt ist", einheit: "jetzt kaufen", knopf: 'button[data-f="jetzt"]', n: (h) => attr(h, "sensor.kaufwuensche", "jetzt_kaufen") },
  ] },
  { pfad: "dashboard-diabetes-live", karte: "pebs-medikamente-karte", tab: "medikamente", wo: "Medikamente", name: "Gesundheit", teile: [
    { key: "heute", name: "Heute", was: "Einnahmen zu bestätigen, Wechsel fällig, Rezepte zuzuordnen", einheit: "heute zu bestätigen", knopf: '.tab[data-wert="heute"]', quelle: medikamente, n: (h) => medikamente(h, "heute") },
    { key: "nachbestellen", name: "Nachbestellen", was: "Artikel, die zur Neige gehen", einheit: "nachzubestellen", knopf: '.tab[data-wert="nachbestellen"]', quelle: medikamente, n: (h) => medikamente(h, "nachbestellen") },
    { key: "reklamationen", name: "Reklamationen", was: "Offene Reklamationen der CGM-Sensoren (offen, Ersatz zugesagt, bestellt oder unterwegs)", einheit: "Reklamationen offen", knopf: '.tab[data-wert="reklamationen"]', n: (h) => attr(h, "sensor.dexcom_bestand", "offene_reklamationen") },
  ] },
  { pfad: "dashboard-diabetes-live", karte: "pebs-laborwerte-karte", tab: "laborwerte", wo: "Laborwerte", name: "Gesundheit", teile: [
    { key: "offen", name: "Laborwerte", was: "Befunde, zu denen noch etwas zu entscheiden ist (nicht die Zahl der Werte)", einheit: "Befunde zu entscheiden", n: (h) => attr(h, "sensor.pebs_laborwerte", "offen") },
  ] },
  { pfad: "dashboard-diabetes-live", karte: "pebs-kk-leistungen-karte", tab: "krankenkasse", wo: "Krankenkasse", name: "Gesundheit", teile: [
    { key: "hinweise", name: "Übersicht", was: "offene Hinweise zu den Krankenkassenleistungen", einheit: "offene Hinweise", knopf: '.tab[data-tab="uebersicht"]', anhang: true, quelle: krankenkasse, n: (h) => krankenkasse(h, "n") },
  ] },
  { pfad: "dashboard-hausanalyse", karte: "hausanalyse-karte", tab: "hausanalyse", wo: "Hausanalyse", name: "Haus", claude: (h) => attr(h, "sensor.hausanalyse_status", "claude_offen"), teile: [
    { key: "warnungen", name: "Hausanalyse", was: "Alarme und Warnungen, ohne einfache Hinweise", einheit: "Alarme und Warnungen", n: (h) => { const a = h.states["sensor.hausanalyse_befunde"]?.attributes?.anzahl || {}; return zahl(a.alarm) + zahl(a.warnung); } },
  ] },
  { pfad: "dashboard-hausanalyse", karte: "pebs-geraeteverwaltung-karte", tab: "geraete", wo: "Geräte", name: "Haus", teile: [
    { key: "vorschlaege", name: "Vorschläge", was: "gefundene Geräte, die du noch übernehmen oder ablehnen kannst", einheit: "Geräte-Vorschläge", knopf: 'button[data-aktion="reiter|vorschlaege"]', n: (h) => attr(h, "sensor.pebs_geraeteverwaltung", "vorschlaege") },
    { key: "unvollstaendig", name: "Angaben fehlen", was: "Geräte, bei denen Angaben fehlen", einheit: "Geräte mit fehlenden Angaben", aus: true, n: (h) => attr(h, "sensor.pebs_geraeteverwaltung", "unvollstaendig") },
  ] },
  { pfad: "dashboard-hausanalyse", karte: "pebs-wasserfilter-karte", tab: "wartung", wo: "Wartung", name: "Haus", teile: [
    { key: "tausch", name: "Wasserfilter tauschen", was: "Tausch fällig (ab 14 Tage vorher) oder Datum des letzten Tauschs fehlt", einheit: "Wasserfilter tauschen", knopf: '.titel[data-tab="tausch"]', anhang: true, n: (h) => (h.states["binary_sensor.wasserfilter_tausch_fallig"]?.state === "on" ? 1 : 0) },
    { key: "nachbestellen", name: "Wasserfilter nachbestellen", was: "kein Filter mehr im Bestand und noch nicht bestellt", einheit: "Wasserfilter nachbestellen", knopf: '.titel[data-tab="nachbestellen"]', anhang: true, n: (h) => (h.states["binary_sensor.wasserfilter_nachbestellen"]?.state === "on" ? 1 : 0) },
  ] },
  { pfad: "dashboard-hausanalyse", karte: "pebs-kontakt-pruefung", tab: "batterien-fenster", wo: "Batterien & Fenster", name: "Haus", teile: [
    { key: "auffaellig", name: "Kontaktsensoren", was: "Tür- und Fensterkontakte, bei denen etwas nicht stimmt (z. B. Magnet verrutscht)", einheit: "Kontaktsensoren zu prüfen", bereiche: true, n: (h) => wert(h, "sensor.fensterkontakte_auffaellig") },
  ] },
  { pfad: "dashboard-mg", karte: "fahrtenbuch-karte", tab: "fahrtenbuch", wo: "Fahrtenbuch", name: "MG", teile: [
    { key: "tanken", name: "Tanken", was: "Tankbelege und Tankzahlungen ohne Eintrag", einheit: "Tankungen einzutragen", knopf: '.tabs button[data-v="tanken"]', quelle: fahrtenbuch, n: (h) => fahrtenbuch(h, "n") },
  ] },
  { pfad: "dashboard-sonstiges", karte: "pebs-update-ueberwachung-karte", tab: "updates", wo: "Updates", name: "Sonstiges", teile: [
    { key: "ungelesen", name: "Vorschläge", was: "ungelesene Vorschläge zu Neuerungen deiner Integrationen", einheit: "ungelesene Vorschläge", knopf: '.tab[data-tab="vorschlaege"]', n: (h) => wert(h, "sensor.pebs_update_ueberwachung_ungelesen") },
  ] },
  { pfad: "dashboard-sonstiges", karte: "pebs-logs-auswertung-karte", tab: "logs", wo: "Logs-Auswertung", name: "Sonstiges", summe: '.tab[data-tab="hinweise"]',
    info: "<b>Neu in 2.1:</b> Jeder Bereich der Logs-Auswertung hat einen eigenen Schalter. Tippe in der Karte auf einen Bereich, dann steht sein Schalter hier ganz oben. Am Reiter „Hinweise“ steht orange die Summe der eingeschalteten Bereiche; ist keiner eingeschaltet, steht dort grau die Anzahl aller Hinweise.",
    // Namen wie in BEREICHE (regeln.py): Unter ihnen stehen die Zahlen im Attribut „bereiche“ des Sensors
    teile: [["sicherheit", "Sicherheit"], ["tempo", "Bremsen & Blockaden"], ["verbindung", "Verbindungen"], ["automation", "Automationen & Vorlagen"], ["integration", "Integrationen"],
      ["datenbank", "Datenbank & Statistik"], ["system", "System & Hardware"], ["update", "Vor dem nächsten Update"], ["karten", "Dashboards & Karten"]].map(([key, name]) => (
      { key, name, was: "offene Hinweise aus den Logs", einheit: `Hinweise zu „${name}“`, knopf: `.pchip[data-bereich="${key}"]`, aus: true, n: (h) => zahl(h.states["sensor.pebs_logs_offene_hinweise"]?.attributes?.bereiche?.[name]) }))
      .concat([{ key: "neustart", name: "Neustart gewünscht", extra: true, was: "Claude-Chats, die auf einen Neustart von Home Assistant warten", einheit: "warten auf einen Neustart", knopf: '.tab[data-tab="neustarts"]', n: (h) => wert(h, "sensor.pebs_logs_neustart_wuensche") }]) },
  { pfad: "dashboard-sonstiges", karte: "pebs-datensicherung-karte", tab: "datensicherung", wo: "Datensicherung", name: "Sonstiges", teile: [
    { key: "auffaellig", name: "Datensicherung", was: "Sicherung fehlgeschlagen oder überfällig, oder eine Integration hat plötzlich viel weniger Daten", einheit: "Auffälligkeiten bei der Datensicherung", n: (h) => wert(h, "sensor.pebs_datensicherung_auffaellig") },
  ] },
  { pfad: "lovelace", karte: "portainer-updates-karte", tab: "1", wo: "Portainer", name: "Home-Dashboard", teile: [
    { key: "nicht_gestartet", name: "Portainer", was: "Apps, die laufen sollten, aber nicht laufen", einheit: "Apps laufen nicht", n: (h) => wert(h, "sensor.pebs_portainer_updates_nicht_gestartet") },
  ] },
  { pfad: "pebs-news", karte: "pebs-news-karte", tab: "news", wo: "News", name: "News", teile: [
    { key: "ungelesen", name: "News", was: "ungelesene Artikel", einheit: "ungelesene Artikel", eigene: ".pebs-news-zahl", n: (h) => wert(h, "sensor.pebs_news_ungelesen") },
  ] },
  { pfad: "dashboard-bvb", karte: "pebs-bvb-karte", tab: "bvb", wo: "BVB", name: "BVB", teile: [
    { key: "letztes", name: "Letztes Spiel", was: "neue Videos, Noten, Berichte und Ergebnisse der letzten Spiele", einheit: "neu beim letzten Spiel", knopf: '.tab[data-tab="letztes"]', n: (h) => wert(h, "sensor.pebs_bvb_neu_letztes_spiel") },
    { key: "news", name: "News", was: "ungelesene BVB-Meldungen", einheit: "ungelesene BVB-News", knopf: '.tab[data-tab="news"]', n: (h) => wert(h, "sensor.pebs_bvb_ungelesene_news") },
  ] },
  { pfad: "youtube-serien", karte: "pebs-youtube-serien-karte", tab: "serien", wo: "YouTube-Serien", name: "YouTube-Serien", teile: [
    { key: "neu", name: "YouTube-Serien", was: "neue Videos, die du noch nicht gesehen hast", einheit: "neue Videos", quelle: youtube, n: (h) => youtube(h, "neu") },
  ] },
];

/* ab 2.3.0: Jede Karte außerhalb des Assistenten-Dashboards bekommt den Unterpunkt „Fragen an Claude“ – die Fragen, die auf
 * ihrem Tab gestellt wurden (im Assistenten zählen alle unter „Zu tun“; dort käme sonst eine Frage zweimal in denselben
 * Menüpunkt). Mehrere Karten auf einem Tab: nur die erste; Fragen ohne Tab in der Adresse zählt die erste des Dashboards. */
const CLAUDE_AUSSER = "pebs-assistent";
const ORT_KARTE = new Map(); // „Dashboard/Tab“ → Karte, die die Fragen von dort zählt
const ERSTE_KARTE = new Map(); // Dashboard → erste Karte darin
for (const k of KARTEN) {
  const ort = `${k.pfad}/${k.tab}`;
  if (k.pfad === CLAUDE_AUSSER) continue;
  const zaehltOrt = !ORT_KARTE.has(ort);
  if (!zaehltOrt && !k.claude) continue; // ab 2.5.0: eigene Rückfragen zählen auch bei der zweiten Karte eines Tabs
  if (zaehltOrt) ORT_KARTE.set(ort, k);
  const erste = zaehltOrt && !ERSTE_KARTE.has(k.pfad);
  if (erste) ERSTE_KARTE.set(k.pfad, k);
  k.teile.push({ ...CLAUDE_TEIL, n: (h) => {
    const o = claudeDict(h, "claude_orte");
    return (zaehltOrt ? zahl(o[ort]) : 0) + (erste ? zahl(o[`${k.pfad}/`]) : 0) + (k.claude ? zahl(k.claude(h)) : 0);
  } });
}
/* Fragen von Orten ohne Karte in KARTEN (z. B. Karten ohne eigene Zahl): eigene Einträge, damit sie links und am Tab zählen */
const ORTE_OHNE = new Map(); // „Dashboard/Tab“ → Eintrag wie in KARTEN
const orteOhne = (h) => {
  const aus = [];
  for (const [ort, n] of Object.entries(claudeDict(h, "claude_orte"))) {
    const [pfad, tab = ""] = ort.split("/");
    if (!pfad || pfad === CLAUDE_AUSSER || ORT_KARTE.has(ort) || (!tab && ERSTE_KARTE.has(pfad)) || !zahl(n)) continue;
    let k = ORTE_OHNE.get(ort);
    if (!k) {
      k = { pfad, karte: `claude-ort:${ort}`, tab, wo: tab ? `Tab „${tab}“` : "erster Tab", name: h.panels?.[pfad]?.title || pfad, ort: true,
        teile: [{ ...CLAUDE_TEIL, n: (hh) => zahl(claudeDict(hh, "claude_orte")[ort]) }] };
      ORTE_OHNE.set(ort, k);
    }
    aus.push(k);
  }
  return aus;
};

/* ---------- Auswahl: was mitzählt ---------- */
const ABLAGE = "pebs-menue-zahlen"; // nur, damit beim Laden der Seite nicht kurz der Standard zu sehen ist
let wahl = {}, bereit = false, los = () => {};
try { wahl = JSON.parse(localStorage.getItem(ABLAGE)) || {}; } catch (_e) { /* ohne Zwischenspeicher */ }
// ab 2.6.0: War der ganze Reiter bis 2.5.0 ausgeschaltet (Schlüssel = gruppe), bleiben seine Bereiche aus
const standard = (k, t) => !t.aus && !(t.gruppe && wahl[`${k.karte}:${t.gruppe}`] === false) && !(t.frueher && wahl[`${k.karte}:${t.frueher}`] === false);
const zaehltMit = (k, t) => wahl[`${k.karte}:${t.key}`] ?? standard(k, t);
const wahlSetzen = (neu) => {
  wahl = neu && typeof neu === "object" ? neu : {};
  try { localStorage.setItem(ABLAGE, JSON.stringify(wahl)); } catch (_e) { /* siehe oben */ }
};
const wahlHolen = (h) => {
  const typ = { key: SCHLUESSEL }, da = (r) => { wahlSetzen(r?.value?.zaehlt); bereit = true; los(); };
  h.connection.subscribeMessage(da, { type: "frontend/subscribe_user_data", ...typ })
    .catch(() => h.callWS({ type: "frontend/get_user_data", ...typ }).then(da).catch(() => {}));
};
/* gibt "" zurück oder den Grund, warum es nicht gespeichert ist */
const umschalten = async (h, k, t, an) => {
  if (!bereit) return "Einstellungen noch nicht geladen – bitte gleich noch einmal";
  const vorher = wahl, neu = { ...wahl }, id = `${k.karte}:${t.key}`;
  if (an === standard(k, t)) delete neu[id]; else neu[id] = an;
  wahlSetzen(neu); los();
  try {
    await h.callWS({ type: "frontend/set_user_data", key: SCHLUESSEL, value: { zaehlt: neu } });
    return "";
  } catch (e) {
    wahlSetzen(vorher); los();
    return `Nicht gespeichert: ${e?.message || e}`;
  }
};

/* ---------- Zählen ---------- */
/* Zeigt die offene Karte etwas anderes als die eigene Zählung (z. B. gerade erst abgehakt), gilt die Karte – bis sich
 * die eigene Zählung ändert, höchstens 10 Minuten */
const ausKarte = new Map(); // Unterpunkt → { eigen, n, am }
/* je Karte { k, teile: [{ t, n, an, b: Beitrag zur Summe }], n: Summe dessen, was mitzählt } */
const zaehlen = (h) => [...KARTEN, ...orteOhne(h)].map((k) => {
  const teile = k.teile.map((t) => {
    let eigen = 0;
    try { eigen = zahl(t.n(h)); } catch (_e) { /* Integration fehlt: 0 */ }
    t.eigen = eigen;
    const a = ausKarte.get(t);
    return { t, n: a && a.eigen === eigen && Date.now() - a.am < 600000 ? a.n : eigen, an: zaehltMit(k, t) };
  });
  const frei = k.zellen ? k.zellen(h) : [], gezaehlt = new Set();
  for (const x of teile) {
    x.b = x.an ? x.n : 0;
    if (!k.zellen || x.t.claude || !x.an) continue;
    x.b = 0;
    frei.forEach(([m, n], i) => { if (!gezaehlt.has(i) && m.includes(x.t.key)) { gezaehlt.add(i); x.b += n; } });
  }
  return { k, teile, n: teile.reduce((s, x) => s + x.b, 0) };
});
const haupt = () => document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot;
const panelHolen = () => haupt()?.querySelector("partial-panel-resolver")?.querySelector("ha-panel-lovelace");

/* „24 weitere Aufgaben in Planung“, wenn ein anderer Unterpunkt die übrigen schon zählt */
const textJe = (x) => `${kurz(x.b)} ${x.b < x.n ? "weitere " : ""}${x.t.einheit}`;

/* ---------- links: Seitenleiste ---------- */
const menueZeigen = (stand) => {
  const leiste = haupt()?.querySelector("ha-sidebar")?.shadowRoot;
  if (!leiste) return;
  // Kommen beim Neustart Menüpunkte dazu, verwendet Home Assistant die Einträge für andere Menüpunkte weiter. Zahlen,
  // die dadurch am falschen Eintrag hängen, müssen weg – auch die von peBs News.
  for (const el of leiste.querySelectorAll(".pebs-menue-zahl")) if (el.parentElement.id !== `sidebar-panel-${el.dataset.pfad}`) el.remove();
  for (const el of leiste.querySelectorAll(".pebs-news-zahl")) if (el.parentElement.id !== "sidebar-panel-pebs-news") el.remove();
  for (const pfad of new Set(stand.map((s) => s.k.pfad))) {
    const alle = stand.filter((s) => s.k.pfad === pfad).flatMap((s) => s.teile.map((x) => ({ ...x, k: s.k })));
    for (const x of alle) if (x.t.eigene) for (const el of leiste.querySelectorAll(x.t.eigene)) { const d = x.an ? "" : "none"; if (el.style.display !== d) el.style.display = d; }
    const teile = alle.filter((x) => x.b && !x.t.eigene);
    const n = teile.reduce((s, x) => s + x.b, 0), punkt = leiste.getElementById(`sidebar-panel-${pfad}`);
    if (!punkt) continue;
    // „end“ steht rechts im offenen Menü, „start“ am Symbol, wenn das Menü eingeklappt ist
    for (const platz of ["start", "end"]) {
      let el = punkt.querySelector(`:scope > .pebs-menue-zahl[slot="${platz}"]`);
      if (!n) { el?.remove(); continue; }
      if (!el) {
        el = document.createElement("span");
        el.className = "badge pebs-menue-zahl";
        el.slot = platz;
        el.dataset.pfad = pfad;
        if (platz === "start") {
          el.setAttribute("aria-hidden", "true");
          el.style.cssText = "position:absolute;top:4px;left:26px;font-size:.65em;line-height:1.6;padding:0 4px;";
        }
        punkt.append(el);
      }
      if (el.textContent !== kurz(n)) el.textContent = kurz(n);
      const titel = teile.map((x) => `${textJe(x)} – im Tab „${x.k.wo}“`).join("\n");
      if (el.title !== titel) el.title = titel;
    }
  }
};

/* ---------- oben: Tabs des offenen Dashboards ---------- */
const enthaelt = (w, typ, tiefe = 0) => {
  if (!w || typeof w !== "object" || tiefe > 40) return false;
  return w.type === typ || Object.values(w).some((x) => enthaelt(x, typ, tiefe + 1));
};
const tabJeKonfig = new WeakMap(); // Dashboard-Konfiguration → { Kartentyp: Nummer des Tabs }, nur bei Änderungen neu suchen
const tabNummer = (konfig, k) => {
  if (!tabJeKonfig.has(konfig)) tabJeKonfig.set(konfig, {});
  const tabs = tabJeKonfig.get(konfig);
  if (!(k.karte in tabs)) {
    const v = konfig.views || [], i = v.findIndex((x) => enthaelt(x, `custom:${k.karte}`));
    const j = i >= 0 ? i : v.findIndex((x) => x.path === k.tab);
    tabs[k.karte] = j >= 0 || !/^\d+$/.test(String(k.tab)) ? j : Number(k.tab);
  }
  return tabs[k.karte];
};

const tabsZeigen = (stand) => {
  const panel = panelHolen(), kopf = panel?.shadowRoot?.querySelector("hui-root");
  if (!kopf?.shadowRoot) return;
  const konfig = kopf.lovelace?.config, ziele = new Map(); // Nummer des Tabs → { n, titel }
  if (konfig && !kopf.lovelace.editMode) for (const s of stand) {
    if (s.k.pfad !== panel.panel?.url_path || !s.n) continue;
    const nr = String(tabNummer(konfig, s.k)), z = ziele.get(nr) || { n: 0, titel: [] };
    z.n += s.n;
    z.titel.push(...s.teile.filter((x) => x.b).map(textJe));
    ziele.set(nr, z);
  }
  for (const tab of kopf.shadowRoot.querySelectorAll("ha-tab-group-tab")) {
    let el = tab.querySelector(":scope > .pebs-tab-zahl");
    const ziel = ziele.get(tab.getAttribute("panel"));
    if (!ziel) { el?.remove(); continue; }
    if (!el) {
      el = document.createElement("span");
      el.className = "pebs-tab-zahl";
      el.style.cssText = "display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-width:20px;height:20px;padding:0 6px;margin-inline-start:8px;border-radius:10px;font-size:12px;font-weight:600;line-height:1;vertical-align:middle;background:var(--accent-color,#ff9800);color:var(--text-accent-color,#fff);";
      tab.append(el);
    }
    if (el.textContent !== kurz(ziel.n)) el.textContent = kurz(ziel.n);
    const titel = ziel.titel.join("\n");
    if (el.title !== titel) el.title = titel;
  }
};

/* ---------- innen: Zahlen in den peBs-Karten ---------- */
const FORM = "display:inline-flex!important;align-items:center;justify-content:center;box-sizing:border-box;min-width:20px;height:20px;padding:0 6px!important;border-radius:10px!important;font-size:12px!important;font-weight:600!important;line-height:1!important;letter-spacing:0;vertical-align:middle;flex:none;";
const ORANGE = "background:var(--accent-color,#ff9800)!important;color:var(--text-accent-color,#fff)!important;";
const GRAU = "background:color-mix(in srgb,var(--secondary-text-color,#727272) 20%,transparent)!important;color:var(--primary-text-color,#212121)!important;";
const ZAHL = ":is(.zahl,.zaehler,.g-zahl,.tab-zahl)";
const STIL = `.tab .zahl,.tabs .zahl,.tab .zaehler,.reiter .zahl,.pchip .zahl,.chips button .zahl,.ek-text .zahl,.k-titel .zahl,h3 .zahl,h4 .zahl{${FORM}${GRAU}}`;
const STIL_JE_KARTE = {
  "pebs-assistent-karte": `.k-titel .zahl,h3 .zahl,h4 .zahl{${ORANGE}}`,
  "pebs-news-karte": `.gesamt,.chip i{${FORM}${ORANGE}}`,
  "pebs-youtube-serien-karte": `.abo .offen{${FORM}${GRAU}}.abo .offen:not(.null){${ORANGE}}.anzahl:not(.null)>b{${ORANGE}border-radius:999px;padding:4px 14px;font-size:24px;}`,
};
const boegen = new Map(); // Kartentyp → { blatt, css }
/* ab 2.3.0: Zahl am Knopf „Claude fragen“ (Baustein „Weitergeben“) jedes Eintrags mit offener Frage oder ungelesener
 * Antwort – orange, außer der Unterpunkt „Fragen an Claude“ dieser Karte ist ausgeschaltet */
let claudeKnoepfe = []; // [[Schlüssel, Anzahl], …]
const claudeCss = (s) => {
  const teil = s?.teile.find((x) => x.t.claude), farbe = !teil || teil.an ? ORANGE : GRAU;
  // ab 2.4.0: die Zahl der Karte selbst (am Eintrag, am Bereich, am Reiter) – grau, wenn sie nicht mitzählt
  const eigen = teil && !teil.an ? `:host .pebs-claude-zahl{${GRAU}}` : "";
  if (!claudeKnoepfe.length) return eigen;
  return eigen + claudeKnoepfe.map(([k, n]) => `:host [data-pebs-wg="fragen"][data-pebs-wg-k="${k}"]::after{content:"${kurz(n)}";${FORM}${farbe}margin-inline-start:6px;}`).join("");
};
const bogen = (typ, s) => {
  let css = STIL + (STIL_JE_KARTE[typ] || "") + claudeCss(s);
  for (const { t, an } of s?.teile || []) if (t.bereiche) css += `:host .g-zahl{${FORM}${an ? ORANGE : GRAU}}`;
  else if (t.gruppe) css += `:host [data-anker="zg:${t.bereich}"] .g-zahl{${FORM}${an ? ORANGE : GRAU}}`;
  else if (t.knopf) {
    css += t.anhang ? `:host ${t.knopf}::after{content:var(--pebs-zahl-${t.key},none);${FORM}${an ? ORANGE : GRAU}margin-inline-start:8px;}`
      : `:host ${t.knopf} ${ZAHL}{${FORM}${an ? ORANGE : GRAU}}`;
  }
  // ab 2.6.0: Reiter mit einzeln schaltbaren Bereichen – statt der Zahl der Karte die Summe der eingeschalteten (orange);
  // zählt keiner mit, grau, was dort sonst zählen würde
  for (const g of new Set((s?.teile || []).map((x) => x.t.gruppe).filter(Boolean))) {
    const teile = s.teile.filter((x) => x.t.gruppe === g), knopf = teile[0].t.knopf;
    const an = teile.reduce((n, x) => n + (x.an ? x.n : 0), 0), n = an || teile.reduce((m, x) => m + (x.t.aus ? 0 : x.n), 0);
    css += `:host ${knopf} ${ZAHL}{display:none!important;}`;
    if (n) css += `:host ${knopf}::after{content:"${kurz(n)}";${FORM}${an ? ORANGE : GRAU}}`;
  }
  // Die Karte schreibt ihre eigene Zahl immer wieder neu: nicht ändern, nur überdecken
  // Fragen an Claude gehören zu keinem Reiter der Karte: nicht in diese Summe
  const summe = s ? s.teile.reduce((n, x) => n + (x.an && !x.t.claude && !x.t.extra ? x.n : 0), 0) : 0;
  if (s?.k.summe && summe) css += `:host ${s.k.summe} ${ZAHL}{${FORM}${ORANGE}font-size:0!important;}:host ${s.k.summe} ${ZAHL}::after{content:"${kurz(summe)}";font-size:12px;}`;
  let b = boegen.get(typ);
  if (!b) boegen.set(typ, b = { blatt: new CSSStyleSheet(), css: null });
  if (b.css !== css) { b.blatt.replaceSync(css); b.css = css; }
  return b.blatt;
};

const PEBS = /^(pebs-|familienaufgaben-karte$|hausanalyse-karte$|fahrtenbuch-karte$|kaufwuensche-karte$|portainer-updates-karte$)/;
const kartenSuchen = (wurzel, aus = [], tiefe = 0) => {
  if (tiefe > 30) return aus;
  for (const el of wurzel.querySelectorAll("*")) {
    if (!el.shadowRoot) continue;
    const typ = el.localName, pebs = PEBS.test(typ) && typ !== "pebs-zahlen-schalter";
    if (pebs) aus.push(el);
    if (!pebs || !typ.endsWith("-karte")) kartenSuchen(el.shadowRoot, aus, tiefe + 1);
  }
  return aus;
};
let karten = [], gesucht = 0, ort = "", ortSeit = 0, offeneKarten = new Set();
const balken = new Map(); // Karte → Balken mit den Schaltern darüber
const kartenZeigen = (stand, hass) => {
  const jetzt = Date.now(), panel = panelHolen(), pfad = panel?.panel?.url_path;
  if (location.pathname !== ort) { ort = location.pathname; ortSeit = jetzt; gesucht = 0; }
  // Nach einem Wechsel bauen sich die Karten erst auf: 10 Sekunden lang jedes Mal suchen, danach alle 6 Sekunden
  if (jetzt - ortSeit < 10000 || jetzt - gesucht > 6000) {
    karten = panel?.shadowRoot ? kartenSuchen(panel.shadowRoot) : [];
    gesucht = jetzt;
  }
  const bearbeiten = !!panel?.shadowRoot?.querySelector("hui-root")?.lovelace?.editMode;
  const zuSehen = new Set(), mitBalken = new Set(), typen = new Set();
  for (const el of karten) {
    if (!el.isConnected) continue;
    const typ = el.localName, w = el.shadowRoot, s = stand.find((x) => x.k.karte === typ);
    const b = bogen(typ, s);
    if (!w.adoptedStyleSheets.includes(b)) w.adoptedStyleSheets = [...w.adoptedStyleSheets, b];
    if (!s) continue;
    zuSehen.add(s.k);
    // ab 2.7.0: Die Karte färbt selbst, was mitzählt (Familienaufgaben)
    if (s.k.zellen && bereit) el.menueWahl?.(s.teile.filter((x) => x.an && !x.t.claude).map((x) => x.t.key));
    let aktiv = null;
    for (const x of s.teile) {
      const t = x.t;
      if (!t.knopf) continue;
      const name = `--pebs-zahl-${t.key}`, text = t.anhang && x.n ? `"${kurz(x.n)}"` : "";
      if (el.style.getPropertyValue(name) !== text) text ? el.style.setProperty(name, text) : el.style.removeProperty(name);
      const knopf = w.querySelector(t.knopf);
      if (!knopf) continue;
      if (knopf.classList.contains("an") || knopf.getAttribute("aria-selected") === "true") aktiv = t;
      if (t.gruppe) { // Zahl am Bereich, solange sein Reiter offen ist (ohne Bereich ist dort nichts offen)
        const kopf = aktiv === t && w.querySelector(`[data-anker="zg:${t.bereich}"]`), b = kopf && kopf.querySelector(ZAHL);
        if (aktiv !== t || (kopf && !b)) continue;
        const n = b ? zahl(b.textContent.replace(/\./g, "")) : 0;
        if (n !== t.eigen) ausKarte.set(t, { eigen: t.eigen, n, am: jetzt }); else ausKarte.delete(t);
        continue;
      }
      if (t.anhang) continue;
      // Reiter da = Karte fertig geladen; ohne Zahl daran ist dort nichts offen
      const z = knopf.querySelector(ZAHL), n = z ? zahl(z.textContent.replace(/\./g, "")) : 0;
      if (n !== t.eigen) ausKarte.set(t, { eigen: t.eigen, n, am: jetzt }); else ausKarte.delete(t);
    }
    // Balken nur über der ersten Karte eines Typs und nur im Dashboard, zu dem ihre Zahl gehört. Er steht neben der Karte,
    // nicht in ihr: So überlebt er ihr Neuzeichnen, und die Ansicht springt nicht.
    if (pfad !== s.k.pfad || typen.has(typ) || bearbeiten || el.parentElement?.localName !== "hui-card") continue;
    typen.add(typ);
    let leiste = balken.get(el);
    if (!leiste) balken.set(el, leiste = document.createElement("pebs-zahlen-schalter"));
    if (typeof el.pebsEinstellungenPlatz === "function") {
      // ab 2.14.0: Die Karte hat ihr eigenes Zahnrad – die Schalter stehen in ihrem Einstellungsbereich, solange er offen ist
      let platz = null;
      try { platz = el.pebsEinstellungenPlatz(); } catch (_e) { platz = null; }
      leiste.toggleAttribute("eingebettet", true);
      if (leiste.style.maxWidth) leiste.style.maxWidth = "";
      if (platz) { if (leiste.parentNode !== platz) platz.append(leiste); } else if (leiste.parentNode) leiste.remove();
    } else {
      leiste.toggleAttribute("eingebettet", false);
      if (leiste.nextSibling !== el) el.before(leiste);
      const breite = w.querySelector("ha-card")?.offsetWidth;
      if (breite && leiste.style.maxWidth !== `${breite}px`) leiste.style.maxWidth = `${breite}px`;
    }
    leiste.zeigen(hass, s, aktiv);
    mitBalken.add(el);
  }
  for (const [el, leiste] of balken) if (!mitBalken.has(el)) { leiste.remove(); balken.delete(el); }
  // Karte verlassen: Dort wurde vielleicht etwas erledigt – ihre Abfragen neu holen
  for (const k of offeneKarten) if (!zuSehen.has(k)) for (const t of k.teile) t.quelle?.neu();
  offeneKarten = zuSehen;
};

/* ---------- Schalter ---------- */
const SCHALTER_CSS = `
  .z { display: flex; align-items: center; gap: 10px; min-height: 40px; } .z .t { flex: 1; min-width: 0; font-size: 14px; } .z small { display: block; color: var(--secondary-text-color); font-size: 12px; }
  .m { ${FORM} } .m.o { ${ORANGE} } .m.g { ${GRAU} }
  label.z { cursor: pointer; }
  input { appearance: none; -webkit-appearance: none; flex: none; position: relative; width: 40px; height: 24px; margin: 0; border-radius: 12px; cursor: pointer; background: var(--disabled-color, #bdbdbd); transition: background .15s; }
  input::before { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.4); transition: transform .15s; }
  input:checked { background: var(--accent-color, #ff9800); } input:checked::before { transform: translateX(16px); } input:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .meldung { font-size: 12px; color: var(--success-color, #43a047); } .meldung.laeuft { color: var(--secondary-text-color); animation: blink .8s infinite; } .meldung.fehler { color: var(--error-color, #db4437); }
  @keyframes blink { 50% { opacity: .3; } }`;
const schalterHtml = (x, i, name, klein) => `<label class="z"><span class="t">${name}${klein ? `<small>${esc(klein)}</small>` : ""}</span><span class="m ${x.an && x.n ? "o" : "g"}">${kurz(x.n)}</span><input type="checkbox" role="switch" data-i="${i}" ${x.an ? "checked" : ""}></label>`;
const meldungHtml = (m) => (m ? `<div class="meldung ${m.art}" role="status">${esc(m.text)}</div>` : "");
/* Umschalten mit sichtbarer Rückmeldung; el hat _meldung und _zeichnen() */
const geschaltet = async (el, hass, k, t, an) => {
  el._meldung = { art: "laeuft", text: "wird gespeichert …" }; el._zeichnen();
  const fehler = await umschalten(hass, k, t, an);
  const m = el._meldung = fehler ? { art: "fehler", text: fehler } : { art: "", text: `✓ gespeichert – „${t.name}“ zählt ${an ? "im Menü mit" : "nicht mehr mit"}` };
  el._zeichnen();
  setTimeout(() => { if (el._meldung === m) { el._meldung = null; el._zeichnen(); } }, 4000);
};

class PebsZahlenSchalter extends HTMLElement {
  zeigen(hass, s, aktiv) {
    this._hass = hass;
    const stand = `${this.hasAttribute("eingebettet")}|${aktiv?.key}|${s.teile.map((x) => `${x.n}${x.an}`).join()}`;
    if (stand === this._stand && s.k === this._s?.k) return;
    this._stand = stand; this._s = s; this._aktiv = aktiv;
    this._zeichnen();
  }
  _zeichnen() {
    if (!this.shadowRoot) {
      // ab 2.13.0: zu = nur ein Zahnrad ganz rechts; offen = hellgrauer Bereich mit orangem Rand, oben und unten zum Schließen
      this.attachShadow({ mode: "open" }).innerHTML = `<style>:host { display: block; box-sizing: border-box; margin: 0 auto; padding: 0 8px; } :host([eingebettet]) { padding: 0; } :host([eingebettet]) .liste { padding: 0; } ${SCHALTER_CSS}
        .zeile { display: flex; justify-content: flex-end; align-items: center; gap: 8px; min-height: 32px; }
        .rad { flex: none; display: flex; align-items: center; justify-content: center; width: 40px; height: 32px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--secondary-text-color); cursor: pointer; --mdc-icon-size: 20px; }
        .rad:hover, .rad:focus-visible { color: var(--primary-color); background: color-mix(in srgb, var(--primary-color) 10%, transparent); outline: none; }
        .b { margin: 4px 0 8px; padding: 0; overflow: hidden; border: 2px solid #1976d2; border-radius: 12px; color: var(--primary-text-color);
          background: color-mix(in srgb, var(--primary-text-color) 7%, var(--ha-card-background, var(--card-background-color, #fff))); }
        .zu { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 26px; padding: 2px 12px; border: 0; background: #1976d2; font: inherit; font-size: 13px; font-weight: 600; color: #fff; cursor: pointer; text-align: left; --mdc-icon-size: 16px; }
        .zu span { flex: 1; min-width: 0; } .zu b { flex: none; font-size: 13px; padding: 0 6px; }
        .zu.unten { justify-content: center; font-weight: 500; } .zu.unten b { padding: 0 6px 0 0; }
        .liste { padding: 2px 12px 8px; } .liste p { margin: 6px 0 2px; font-size: 12px; color: var(--secondary-text-color); }
        h5 { margin: 6px -12px 6px; padding: 6px 12px; font-size: 13.5px; font-weight: 700; color: var(--primary-text-color); background: color-mix(in srgb, var(--primary-text-color) 28%, var(--ha-card-background, var(--card-background-color, #fff))); }
        .liste > h5:first-child { margin-top: 0; }
        .meldung { padding-bottom: 6px; } .zeile .meldung { padding: 0; }</style><div class="w"></div>`;
      this.shadowRoot.addEventListener("change", (e) => { const x = this._s.teile[e.target.dataset.i]; if (x) geschaltet(this, this._hass, this._s.k, x.t, e.target.checked); });
      this.shadowRoot.addEventListener("click", (e) => { if (e.target.closest(".rad, .zu")) { this._auf = !this._auf; this._zeichnen(); } });
    }
    const w = this.shadowRoot.querySelector(".w");
    const { teile, k } = this._s, g = this._aktiv?.gruppe;
    // zuerst, was zum offenen Reiter gehört, dann der Rest der Karte
    const hier = teile.length === 1 ? teile : g ? teile.filter((x) => x.t.gruppe === g) : teile.filter((x) => x.t === this._aktiv);
    const rest = teile.filter((x) => !hier.includes(x));
    const zeilen = (liste) => liste.map((x) => schalterHtml(x, teile.indexOf(x), esc(x.t.name), x.t.was)).join("");
    const liste = `<div class="liste">
        ${hier.length ? `<h5>Im Menü mitzählen – ${teile.length === 1 ? "diese Karte" : "dieser Reiter"}</h5>${zeilen(hier)}` : ""}
        ${rest.length ? `<h5>Im Menü mitzählen – ${hier.length ? "übrige Reiter dieser Karte" : "Reiter dieser Karte"}</h5>${zeilen(rest)}` : ""}
        ${meldungHtml(this._meldung)}
        ${k.info ? `<p>${k.info}</p>` : ""}<p>Was eingeschaltet ist, zählt oben am Tab „${esc(k.wo)}“ und links bei „${esc(k.name)}“ mit (orange). Ausgeschaltet bleibt die Zahl grau stehen und zählt nicht mit. Gilt für dich auf allen Geräten. Alle Bereiche auf einmal: Dashboard „Sonstiges“, „Zahlen im Menü links“.</p>
      </div>`;
    // ab 2.14.0: im Einstellungsbereich der Karte – nur die Schalter, Zahnrad und Rahmen hat die Karte selbst
    if (this.hasAttribute("eingebettet")) { w.innerHTML = liste; return; }
    if (!this._auf) {
      w.innerHTML = `<div class="zeile">${meldungHtml(this._meldung)}<button class="rad" aria-expanded="false" aria-label="Einstellungen öffnen" title="Einstellungen"><ha-icon icon="mdi:cog-outline"></ha-icon></button></div>`;
      return;
    }
    w.innerHTML = `<div class="b">
      <button class="zu" aria-expanded="true" title="Einstellungen schließen"><ha-icon icon="mdi:cog-outline"></ha-icon><span>Einstellungen</span><b>▴</b></button>
      ${liste}
      <button class="zu unten" title="Einstellungen schließen"><b>▴</b>Einstellungen schließen</button></div>`;
  }
}
if (!customElements.get("pebs-zahlen-schalter")) customElements.define("pebs-zahlen-schalter", PebsZahlenSchalter);

if (!window.__pebsMenueZahlen) {
  let geholt = false;
  los = () => {
    const hass = document.querySelector("home-assistant")?.hass;
    if (!hass) return;
    if (!geholt && hass.connection) { geholt = true; wahlHolen(hass); }
    const stand = zaehlen(hass);
    claudeKnoepfe = Object.entries(claudeDict(hass, "claude_schluessel")).filter(([k, n]) => /^[\w-]{1,40}$/.test(k) && zahl(n)).map(([k, n]) => [k, zahl(n)]);
    // Menü oder Kopfzeile anders aufgebaut: ohne Zahlen
    for (const zeigen of [menueZeigen, tabsZeigen, kartenZeigen]) try { zeigen(stand, hass); } catch (_e) { /* siehe oben */ }
    for (const el of uebersichten) if (el.isConnected) el.hass = hass;
  };
  window.__pebsMenueZahlen = setInterval(() => los(), 1500);
  // Beim Wechsel des Dashboards nicht erst auf den nächsten Durchlauf warten
  window.addEventListener("location-changed", () => [100, 400, 900].forEach((ms) => setTimeout(() => los(), ms)));
  // Anderer Reiter in einer Karte: den Schalter dafür gleich zeigen
  window.addEventListener("click", () => setTimeout(() => los(), 120), { capture: true, passive: true });
}

const uebersichten = new Set();
CA.karteAnmelden({ uebersichten, VERSION });
class PebsMenueZahlen extends HTMLElement {
  setConfig(config) { this._config = config || {}; }
  getCardSize() { return 1; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  static getStubConfig() { return {}; }
  connectedCallback() { uebersichten.add(this); }
  disconnectedCallback() { uebersichten.delete(this); }

  set hass(hass) {
    this._hass = hass;
    const s = zaehlen(hass), stand = s.map((x) => x.teile.map((y) => `${y.n}${y.an}`).join()).join("|");
    if (stand === this._stand) return;
    this._stand = stand; this._s = s;
    this._zeichnen();
  }
  _zeichnen() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${SCHALTER_CSS}
        ha-card { padding: 8px 16px; } summary { cursor: pointer; padding: 8px 0; font-weight: 500; } p { margin: 6px 0; font-size: 14px; } b.t { font-weight: 600; }
        h3 { display: flex; align-items: center; gap: 8px; margin: 16px 0 4px; padding: 6px 10px; border-radius: 8px; font-size: 15px; font-weight: 600; background: color-mix(in srgb, var(--primary-color) 12%, transparent); } h3 span:first-child { flex: 1; }
        h4 { margin: 8px 0 0; font-size: 13px; font-weight: 500; } a { color: var(--primary-color); text-decoration: none; } #m { position: sticky; top: 0; z-index: 1; background: var(--ha-card-background, var(--card-background-color, #fff)); }
      </style><ha-card><details><summary>Zahlen im Menü links: was mitzählt (ein- und ausschalten)</summary>
        <p>Neben einem Menüpunkt steht, wie viel dort offen ist. Dieselbe Zahl steht oben am Tab und innen am Reiter der Karte. Bei jeder Stufe ergeben die orangen Zahlen zusammen die Zahl darüber.</p>
        <p><span class="m o">3</span> <b class="t">Orange</b> zählt im Menü mit. <span class="m g">3</span> <b class="t">Grau</b> ist nur eine Anzahl und zählt nicht mit.</p>
        <p><b class="t">Neu in 2.18:</b> Die Datensicherung zählt bei „Sonstiges“ mit, wenn eine Sicherung fehlgeschlagen oder überfällig ist oder eine Integration plötzlich viel weniger Daten hat.</p>
        <p><b class="t">Neu in 2.17:</b> Offene Reklamationen der CGM-Sensoren zählen bei „Gesundheit“ mit (Unterpunkt „Reklamationen“ der Medikamente-Karte) – offen, Ersatz zugesagt, bestellt oder unterwegs. Abschalten wie jeden Unterpunkt.</p>
        <p><b class="t">Neu in 2.16:</b> Die Überschriften „Im Menü mitzählen – …“ hinter dem Zahnrad sind jetzt graue Balken über die ganze Breite, wie die übrigen Überschriften in den Einstellungen der Karten.</p>
        <p><b class="t">Neu in 2.15:</b> Der Einstellungsbereich hinter dem Zahnrad ist jetzt blau umrandet statt orange, und die Zeilen zum Schließen oben und unten sind blau mit weißer Schrift – so sehen Einstellungen in allen Karten gleich aus. Die Zahlen selbst und die Schalter bleiben orange.</p>
        <p><b class="t">Neu in 2.13:</b> Über jeder Karte steht statt des Balkens nur noch ein Zahnrad ganz rechts. Ein Tipp auf das Zahnrad (nur darauf, nicht auf die Zeile) öffnet direkt darunter die Einstellungen: hellgrau mit orangem Rand, zuerst die Schalter für den Reiter, den du gerade offen hast, dann die übrigen. Schließen geht oben und unten über die ganze Zeile mit dem Pfeil nach oben.</p>
        <p><b class="t">Neu in 2.14:</b> Karten mit eigenem Zahnrad (zuerst peBs FRITZ!Box-Infos) zeigen alle ihre Einstellungen in einem Bereich. Die Schalter „Im Menü mitzählen“ stehen dort mit drin, ein zweites Zahnrad gibt es nicht.</p>
        <p><b class="t">Neu in 2.0:</b> Jeder Unterpunkt hat einen Schalter – hier gesammelt und hinter dem Zahnrad über jeder Karte. Die Auswahl gilt für dich auf allen Geräten; andere Benutzer haben ihre eigene.</p>
        <p><b class="t">Neu in 2.12:</b> „Claude-Aufgaben“ (Dashboard „Sonstiges“) ist nur noch eine Übersicht zum Ansehen und Hinspringen und zählt nicht mehr mit. Fragen und Offenes der geplanten Claude-Aufgaben stehen im Persönlichen Assistenten unter „Zu tun“.</p>
        <p><b class="t">Neu in 2.7:</b> Bei den Familienaufgaben zählt jede Untergruppe für sich: Offen (alle), Neu, In Planung, In Bearbeitung, Heute, Überfällig und Verpasst. Eine Aufgabe zählt immer nur einmal, auch wenn sie zu mehreren eingeschalteten Untergruppen gehört.</p>
        <p><b class="t">Neu in 2.3:</b> Alles, was du in ein Claude-Feld eingibst, zählt orange – vom Absenden, bis du die Antwort gesehen hast, also auch, solange Claude noch daran arbeitet. Im Persönlichen Assistenten stehen alle Fragen unter „Zu tun“; Fragen aus einer anderen Karte zählen dazu als „Fragen an Claude“ bei dieser Karte, oben am Tab und links im Menü, und die Zahl steht direkt am Knopf „Claude fragen“ des Eintrags. Wie jeder Unterpunkt lässt sich „Fragen an Claude“ je Karte ausschalten.</p>
        <p><b class="t">Neu in 2.6:</b> Im Persönlichen Assistenten zählt jeder Bereich des Reiters „Zahlungen“ für sich: „Zu überweisen“, „Ohne Buchung“, „Lastschriften & Gutschriften“ (anfangs aus), „Bitte bestätigen“ und „Buchung fehlt“. Die Schalter stehen hier und hinter dem Zahnrad über der Karte, sobald der Reiter „Zahlungen“ offen ist.</p>
        <p><b class="t">Neu in 2.5:</b> Auch die eigenen Rückfragen von peBs Versicherungen & Verträge und peBs Hausanalyse Live zählen unter „Fragen an Claude“ ihrer Karte mit – vom Absenden, bis du die Antwort gesehen hast. Die beiden Karten zeigen die Zahl selbst am Befund, Vertrag oder Bereich, am Bereich darüber und am Tab.</p>
        <p><b class="t">Neu in 2.4:</b> Die Karten zeigen die Zahl auch selbst – orange mit Sprechblase am Eintrag, an seinem Bereich und am Reiter, an dem du gefragt hast. Ist „Fragen an Claude“ für eine Karte ausgeschaltet, ist sie dort grau.</p>
        <p>Dieselbe Sache kann an zwei Stellen zählen: Eine Rechnung mit Aufgabe steht im Assistenten unter „Zu tun“, „Zahlungen“ und „Dokumente“. Stört das, schalte dort aus, was du nicht doppelt sehen willst.</p>
        <div id="m"></div><div id="l"></div><small>peBs Menü-Zahlen ${VERSION}</small></details></ha-card>`;
      this.shadowRoot.addEventListener("change", (e) => {
        const [a, b] = String(e.target.dataset.i || "").split(":"), s = this._s[a], x = s?.teile[b];
        if (x) geschaltet(this, this._hass, s.k, x.t, e.target.checked);
      });
    }
    this.shadowRoot.getElementById("m").innerHTML = meldungHtml(this._meldung);
    this.shadowRoot.getElementById("l").innerHTML = [...new Set(this._s.map((s) => s.k.name))].map((name) => {
      const teil = this._s.map((s, a) => ({ ...s, a })).filter((s) => s.k.name === name), n = teil.reduce((x, s) => x + s.n, 0);
      return `<h3><span>${esc(name)}</span><span class="m ${n ? "o" : "g"}">${kurz(n)}</span></h3>${teil.map((s) => `<h4><a href="/${s.k.pfad}/${s.k.tab}">${esc(s.k.wo)} ›</a></h4>${s.teile.map((x, b) => schalterHtml(x, `${s.a}:${b}`, esc(x.t.name), x.t.was)).join("")}`).join("")}`;
    }).join("");
  }
}
if (!customElements.get("pebs-menue-zahlen")) {
  customElements.define("pebs-menue-zahlen", PebsMenueZahlen);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "pebs-menue-zahlen", name: "peBs Menü-Zahlen", description: "Schalter, was in der Seitenleiste, an den Tabs und in den Karten mitzählt, mit Erklärung und aktuellem Stand" });
}
los();




