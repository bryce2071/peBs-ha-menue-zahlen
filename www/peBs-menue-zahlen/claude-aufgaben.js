/* peBs Menü-Zahlen: Claude-Aufgaben (ab 2.10.0, seit 2.12.0 nur noch Übersicht) – wird von peBs-menue-zahlen.js geladen (dort bei Änderungen ?v= am import
 * und an der Ressource erhöhen). werkzeug: Bausteine von dort (abfrage, dienst, zahl, esc, CLAUDE_SENSOR, neu). */
export const claudeAufgaben = ({ abfrage, dienst, zahl, esc, CLAUDE_SENSOR, neu }) => {
/* ---------- Claude-Aufgaben (ab 2.10.0) ----------
 * Karte pebs-claude-aufgaben-karte (Dashboard „Sonstiges“, Tab „Claude-Aufgaben“): reine Übersicht – je geplanter
 * Claude-Aufgabe letzter und nächster Lauf, ob sie läuft, das Ergebnis in einem Satz und ein Sprung zur Seite mit dem Ergebnis.
 * Seit 2.12.0 (Wunsch vom 29.12.2026): keine orangen Zahlen, kein „Offen geblieben“, kein „Claude fragen“, kein „Gesehen“ –
 * Fragen und Offenes stehen nur im Persönlichen Assistenten unter „Zu tun“. Nicht wieder einbauen.
 * Seit 2.12.1 meldet pyscript/claude_aufgaben.py Fehler und ausgebliebene Läufe dorthin („Zu entscheiden“, Domain
 * pebs_claude_aufgaben) – dieselben Regeln wie stand() hier: Zeitplan oder Regel geändert → dort mitziehen.
 * Home Assistant sieht nur, was die Aufgaben hierher melden – ein Lauf, der gar nicht ankommt, steht als Hinweis da (spaet).
 * AUFGABEN: plan = Zeiten wie bei Claude eingestellt (dort geändert → hier mitziehen): [Uhrzeiten, Wochentag 0–6 oder null]
 *   stand(h) → { zuletzt, text, probleme: [Text], rueck, laeuft, sitzung } · dauer: übliche Minuten je Lauf */
const zeitVon = (w) => { const d = w ? new Date(w) : null; return d && !Number.isNaN(+d) ? d : null; };
const bvbLauf = abfrage(["sensor.pebs_bvb_neu_letztes_spiel"], 180, async (h) => {
  const r = (await h.callWS({ type: "pebs_bvb/daten" })).recherche || {}, p = r.protokoll || [], e = p.find((x) => !x.leer && !x.laeuft);
  return { zuletzt: p[0]?.zeit, laeuft: !!p[0]?.laeuft, text: p[0]?.leer ? "nichts offen" : e?.text, rueck: e?.fehler, rueckAm: e?.zeit };
});
const updateLauf = abfrage(["sensor.pebs_update_ueberwachung_letzte_pruefung"], 360, async (h) => {
  const r = await h.callWS({ type: "pebs_update_ueberwachung/daten" }), l = (r.laeufe || [])[0] || {};
  return { zuletzt: l.zeit, laeuft: !!r.laeuft, text: l.text, rueck: l.fehler, rueckAm: l.zeit };
});
const posteingang = abfrage([], 60, async (h) => {
  const r = await dienst(h, "pyscript", "paperless_ordnung_posteingang", { probelauf: true });
  return { da: true, liste: (r.bleiben || []).filter((x) => (x.fehlt || []).length) };
});
const A = (h, id) => h.states[id]?.attributes || {};
const AUFGABEN = [
  { id: "assistent", name: "peBs Assistent – Dokumente auswerten", plan: [["06:33", "09:51", "19:33"], null], dauer: 10, ort: "/pebs-assistent/uebersicht", stand: (h) => {
    const a = A(h, CLAUDE_SENSOR), wartet = zahl(a.wartet_auf_auswertung);
    return { zuletzt: a.letzte_auswertung, text: a.letzte_auswertung_text, zuletztName: "Zuletzt ausgewertet", probleme: [a.sofort_fehler && `Sofort-Start: ${a.sofort_fehler}`, zahl(a.mit_fehler) && `${a.mit_fehler} Dokumente mit Fehler`],
      spaet: wartet ? 26 : 0 };
  } },
  { id: "kaufwuensche", name: "Kaufwünsche-Recherche", plan: [["05:37", "19:37"], null], dauer: 15, ort: "/dashboard-finanzen/liste", stand: (h) => {
    const a = A(h, "sensor.kaufwuensche");
    return { zuletzt: a.letzte_recherche, probleme: [a.recherche_fehler, a.recherche_veraltet && (typeof a.recherche_veraltet === "string" ? a.recherche_veraltet : "Die Recherche ist veraltet."), a.sofort_fehler && `Sofort-Start: ${a.sofort_fehler}`] };
  } },
  { id: "bestellliste", name: "Bestellliste – Abgleich mit dem Postfach", plan: [["02:47"], null], dauer: 15, ort: "/dashboard-finanzen", stand: (h) => {
    const a = A(h, "sensor.bestellliste_abgleich");
    return { zuletzt: a.letzter_lauf, text: a.ergebnis, spaet: 30, sitzung: a.sitzung, sitzungAm: a.gestartet, probleme: [a.lauf_fehler, a.fehler, a.ohne_rueckmeldung === true && "Ein Sofort-Lauf hat sich nicht zurückgemeldet."] };
  } },
  { id: "bvb", name: "peBs BVB-Infos – Recherche", plan: [["09:41", "23:41"], null], dauer: 45, ort: "/dashboard-bvb/bvb", quelle: bvbLauf, stand: (h) => {
    const f = A(h, "sensor.pebs_bvb_ungelesene_news").sofort_fehler;
    return { ...bvbLauf.daten(h), spaet: 26, probleme: [f && `Sofort-Start: ${f}`] };
  } },
  { id: "paperless", name: "Paperless – Tags vergeben", plan: [["07:13", "20:13"], null], dauer: 10, ort: "/pebs-assistent/paperless-ordnung", quelle: posteingang, stand: (h) => {
    const d = posteingang.daten(h);
    const n = (d.liste || []).length;
    return { ohneMeldung: true, text: !d.da ? "" : !n ? "Im Paperless-Posteingang fehlt nichts." : `${n === 1 ? "1 Dokument ist" : `${n} Dokumente sind`} im Paperless-Posteingang noch unvollständig. Fragen dazu stehen im Persönlichen Assistenten unter „Zu tun“.` };
  } },
  { id: "updates", name: "peBs Update-Überwachung", plan: [["09:38"], 0], dauer: 30, ort: "/dashboard-sonstiges/updates", quelle: updateLauf, stand: (h) => ({ ...updateLauf.daten(h), spaet: 24 * 8 }) },
  { id: "strom", name: "Stromtarif-Check", plan: [["19:44"], 0], dauer: 20, ort: "/dashboard-finanzen/strom-wasser", stand: (h) => {
    const a = A(h, "sensor.pebs_strom_wasser_tarif_check"), da = h.states["sensor.pebs_strom_wasser_tarif_check"];
    return { zuletzt: a.recherche, nurTag: true, text: da?.state, spaet: 24 * 9, probleme: [a.fehler] };
  } },
];
/* Läufe rund um jetzt: der letzte geplante Beginn und der nächste */
const planZeiten = ([zeiten, tag], jetzt = new Date()) => {
  const alle = [];
  for (let i = -8; i <= 8; i++) for (const z of zeiten) {
    const [std, min] = z.split(":").map(Number), d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + i, std, min);
    if (tag === null || d.getDay() === tag) alle.push(d);
  }
  alle.sort((a, b) => a - b);
  return { letzter: alle.filter((d) => d <= jetzt).pop(), naechster: alle.find((d) => d > jetzt) };
};
const wannText = (d, nurTag) => {
  if (!d) return "";
  const heute = new Date(), tage = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(heute.getFullYear(), heute.getMonth(), heute.getDate())) / 86400000);
  const tag = { "-1": "gestern", 0: "heute", 1: "morgen" }[tage] || d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });
  return nurTag ? tag : `${tag}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`;
};
/* je Aufgabe { a, s, zuletzt, naechster, laeuft, hinweise: [{ art: problem|rueck, text }] } – nur zum Lesen */
const aufgabenStand = (h) => AUFGABEN.map((a) => {
  let s = {};
  try { s = a.stand(h) || {}; } catch (_e) { /* Integration fehlt */ }
  const jetzt = new Date(), zuletzt = zeitVon(s.zuletzt), { letzter, naechster } = planZeiten(a.plan, jetzt);
  const hinweise = (s.probleme || []).filter(Boolean).map((t) => ({ art: "problem", text: String(t) }));
  if (s.spaet && zuletzt && jetzt - zuletzt > s.spaet * 3600000) hinweise.unshift({ art: "problem", text: `Seit ${wannText(zuletzt, s.nurTag)} ist kein Lauf mehr in Home Assistant angekommen.` });
  if (s.rueck) hinweise.push({ art: "rueck", text: String(s.rueck) });
  // Ohne eigene Angabe: kurz nach der geplanten Zeit und noch nichts gemeldet
  const vermutlich = letzter && jetzt - letzter < a.dauer * 60000 && !(zuletzt && zuletzt > letzter);
  return { a, s, zuletzt, naechster, hinweise, laeuft: s.laeuft ? "läuft gerade" : vermutlich ? "läuft vermutlich gerade" : "" };
});
const CLAUDE_LISTE = "https://claude.ai/scheduled-task";
const ASSISTENT = "/pebs-assistent/uebersicht";

const karteAnmelden = ({ uebersichten, VERSION }) => {
/* ---------- Karte „Claude-Aufgaben“ (ab 2.10.0, seit 2.12.0 nur Übersicht) ---------- */
class PebsClaudeAufgaben extends HTMLElement {
  setConfig(config) { this._config = config || {}; }
  getCardSize() { return 8; }
  getGridOptions() { return { columns: "full", rows: "auto" }; }
  static getStubConfig() { return {}; }
  connectedCallback() { uebersichten.add(this); for (const a of AUFGABEN) a.quelle?.neu(); }
  disconnectedCallback() { uebersichten.delete(this); }
  set hass(hass) {
    this._hass = hass;
    this._s = aufgabenStand(hass);
    const stand = JSON.stringify([this._s.map((x) => [x.s, x.laeuft, x.naechster, x.hinweise]), new Date().getDate()]);
    if (stand === this._stand) return;
    this._stand = stand;
    this._zeichnen();
  }
  _zeichnen() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>
        :host { display: block; } ha-card { max-width: 900px; margin: 0 auto; padding: 16px; box-sizing: border-box; user-select: text; }
        h2 { margin: 0 0 4px; font-size: 20px; font-weight: 500; } h3 { margin: 0; font-size: 16px; font-weight: 600; flex: 1; min-width: 0; }
        p { margin: 6px 0; font-size: 14px; line-height: 1.45; overflow-wrap: anywhere; } .grau { color: var(--secondary-text-color); }
        .aufgabe { margin-top: 12px; padding: 12px; border-radius: 12px; border-left: 5px solid var(--success-color,#43a047); background: color-mix(in srgb, var(--primary-text-color) 5%, transparent); }
        .aufgabe.problem { border-color: var(--error-color,#db4437); }
        .kopf { display: flex; align-items: center; gap: 8px; }
        .laeuft { font-size: 13px; font-weight: 600; color: var(--primary-color); animation: puls 1.6s ease-in-out infinite; } @keyframes puls { 50% { opacity: .45; } } @media (prefers-reduced-motion: reduce) { .laeuft { animation: none; } }
        .hinweis { display: flex; align-items: flex-start; gap: 6px; } .hinweis ha-icon { --mdc-icon-size: 20px; flex: none; color: var(--error-color,#db4437); }
        .knoepfe { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .knoepfe a { display: inline-flex; align-items: center; min-height: 40px; box-sizing: border-box; padding: 0 14px; border-radius: 20px; border: 1px solid var(--divider-color); color: var(--primary-color); font-size: 14px; font-weight: 500; text-decoration: none; cursor: pointer; }
        .knoepfe .haupt { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color,#fff); }
        details { margin-top: 10px; } summary { cursor: pointer; padding: 6px 0; font-size: 14px; color: var(--primary-color); } ul { margin: 4px 0; padding-left: 20px; font-size: 14px; line-height: 1.5; }
      </style><ha-card><h2>Claude-Aufgaben</h2><p class="grau">Was Claude im Hintergrund nach Plan erledigt – nur zum Ansehen und Hinspringen. Fragen und Offenes stehen im Persönlichen Assistenten.</p>
        <div class="knoepfe"><a class="haupt" data-ort href="${ASSISTENT}">Fragen und Offenes: Persönlicher Assistent</a><a target="_blank" rel="noreferrer" href="${CLAUDE_LISTE}">Alle Aufgaben bei Claude öffnen</a></div><div id="l"></div>
        <details><summary>So funktioniert's</summary><ul>
          <li><b>Nur Übersicht (neu in 2.12):</b> Diese Seite zeigt je Aufgabe den letzten und den nächsten Lauf, ob sie gerade läuft, und das Ergebnis in einem Satz. Hier gibt es nichts zu beantworten und nichts abzuhaken.</li>
          <li><b>Keine orangen Zahlen:</b> Diese Seite zählt nicht mehr mit – weder links bei „Sonstiges“ noch oben am Tab.</li>
          <li><b>Fragen und Offenes:</b> Was Claude nicht allein klären kann, steht nur im Persönlichen Assistenten unter „Zu tun“, z. B. ein Dokument ohne passenden Tag unter „Paperless aufräumen“. Der Knopf oben springt dorthin.</li>
          <li><b>„Ergebnis ansehen“:</b> Springt auf die Seite, auf der das Ergebnis der Aufgabe steht.</li>
          <li><b>Roter Rand:</b> Die Aufgabe hat einen Fehler gemeldet oder ein Lauf blieb aus. Der Grund steht als Zeile dabei, nur zur Information.</li>
          <li><b>Fehler und ausgebliebene Läufe (neu in 2.12.1):</b> Sie stehen auch im Persönlichen Assistenten unter „Zu tun“ › „Zu entscheiden“ › „Geplante Claude-Aufgaben mit Problem“ und zählen dort orange mit. Abhaken mit „Gesehen“ geht nur dort. Nicht gemeldet wird dort ein ausgebliebener Lauf der BVB-Recherche.</li>
          <li><b>„Rückmeldung vom letzten Lauf“:</b> Anmerkung von Claude zum letzten Lauf, zugeklappt. Meist ist nichts zu tun.</li>
          <li><b>„Alle Aufgaben bei Claude öffnen“:</b> Öffnet die Liste der geplanten Aufgaben, in der Claude-App oder im Browser – je nachdem, was dein Gerät für claude.ai eingestellt hat. Einen einzelnen geplanten Lauf kann Home Assistant nicht direkt öffnen, weil es seine Adresse nicht kennt.</li>
          <li><b>„läuft vermutlich gerade“:</b> Die geplante Zeit ist gerade vorbei und es kam noch keine Meldung.</li>
          <li><b>Chats löschen:</b> Die Läufe in der Chatliste von Claude darfst du löschen. Die Aufgabe selbst liegt unter „Scheduled“ – dort nicht löschen.</li>
          <li><b>Nicht dabei:</b> „Restwert Astra schätzen“ läuft selten; der Wert steht in „Finanzen“, Tab „Kosten“.</li>
          <li><b>Zeiten:</b> Änderst du bei Claude die Uhrzeit einer Aufgabe, stimmt „Nächster Lauf“ hier erst wieder, wenn Claude sie auch in dieser Karte einträgt.</li>
        </ul></details><p class="grau"><small>peBs Menü-Zahlen ${VERSION}</small></p></ha-card>`;
      this.shadowRoot.addEventListener("click", (e) => {
        const ort = e.target.closest("[data-ort]");
        if (!ort) return;
        e.preventDefault(); history.pushState(null, "", ort.getAttribute("href")); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
    }
    const offenJe = new Set([...this.shadowRoot.querySelectorAll("#l details[open]")].map((d) => d.dataset.id));
    this.shadowRoot.getElementById("l").innerHTML = this._s.map((x) => {
      const probleme = x.hinweise.filter((m) => m.art === "problem"), rueck = x.hinweise.filter((m) => m.art === "rueck");
      return `<section class="aufgabe ${probleme.length ? "problem" : ""}"><div class="kopf"><h3>${esc(x.a.name)}</h3>${x.laeuft ? `<span class="laeuft">${x.laeuft}</span>` : ""}</div>
        <p class="grau">${x.s.ohneMeldung ? "" : `${esc(x.s.zuletztName || "Zuletzt gelaufen")}: ${x.zuletzt ? esc(wannText(x.zuletzt, x.s.nurTag)) : "noch nicht bekannt"} · `}Nächster Lauf: ${esc(wannText(x.naechster))}</p>
        ${x.s.text ? `<p>${esc(String(x.s.text).slice(0, 400))}</p>` : ""}${probleme.map((m) => `<p class="hinweis"><ha-icon icon="mdi:alert-circle"></ha-icon><span>${esc(m.text)}</span></p>`).join("")}
        ${rueck.length ? `<details data-id="${x.a.id}" ${offenJe.has(x.a.id) ? "open" : ""}><summary>Rückmeldung vom letzten Lauf</summary>${rueck.map((m) => `<p>${esc(m.text)}</p>`).join("")}</details>` : ""}
        <div class="knoepfe"><a data-ort href="${x.a.ort}">Ergebnis ansehen</a>${/^https:\/\/claude\.ai\/code\/[\w-]+$/.test(x.s.sitzung || "") ? `<a target="_blank" rel="noreferrer" href="${x.s.sitzung}">Letzter Sofort-Lauf (${esc(wannText(zeitVon(x.s.sitzungAm), true))})</a>` : ""}</div></section>`;
    }).join("");
  }
}
if (!customElements.get("pebs-claude-aufgaben-karte")) {
  customElements.define("pebs-claude-aufgaben-karte", PebsClaudeAufgaben);
  (window.customCards = window.customCards || []).push({ type: "pebs-claude-aufgaben-karte", name: "peBs Claude-Aufgaben", description: "Geplante Claude-Aufgaben: letzter und nächster Lauf und Sprung zum Ergebnis (nur Übersicht)" });
}
};
return { karteAnmelden };
};
