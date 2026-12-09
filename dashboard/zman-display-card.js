const ZDC_VERSION = "0.17.0";
console.info(
`%c ZMAN-DISPLAY-CARD %c v${ZDC_VERSION} `,
"color:#1a1206;background:#ffc46b;font-weight:700;border-radius:3px 0 0 3px;padding:2px 0 2px 6px;",
"color:#ffc46b;background:#1a1206;font-weight:700;border-radius:0 3px 3px 0;padding:2px 6px 2px 0;"
);
const ZDC_DEFAULTS = {
weather: "weather.home",
hebrew_date: "sensor.yidcal_date",
daf_yomi: "sensor.yidcal_daf_hayomi",
holiday: "sensor.yidcal_holiday",
parsha: "sensor.yidcal_parsha",
parsha_fallback: "sensor.jewish_calendar_parshat_hashavua",
upcoming_holiday: "sensor.yidcal_upcoming_holiday",
upcoming_yomtov: "binary_sensor.yidcal_upcoming_yomtov",
rosh_chodesh: "binary_sensor.yidcal_rosh_chodesh",
shabbos_mevorchim: "binary_sensor.yidcal_shabbos_mevorchim",
upcoming_mevorchim: "binary_sensor.yidcal_upcoming_shabbos_mevorchim",
molad: "sensor.yidcal_molad",
kiddush_levana: "binary_sensor.yidcal_kiddush_levana",
special_prayer: "sensor.yidcal_special_prayer",
morid_geshem: "sensor.yidcal_morid_geshem_or_tal",
tal_umatar: "sensor.yidcal_tal_umatar",
eruv_tavshilin: "binary_sensor.yidcal_eruv_tavshilin",
krias_hatorah: "sensor.yidcal_krias_hatorah",
haftorah: "sensor.yidcal_haftorah",
special_shabbos: "sensor.yidcal_special_shabbos",
perek_avos: "sensor.yidcal_perek_avot",
yahrzeit: "sensor.yidcal_yurtzeit",
candle_lighting: "sensor.yidcal_zman_erev",
havdalah: "sensor.yidcal_zman_motzi",
shkia: "sensor.yidcal_shkia",
shul_schedule: "sensor.shul_zmanim",
weather_alert: "",
nws_alerts: "",
shabbos_mode: [
"binary_sensor.yidcal_erev",
"binary_sensor.yidcal_motzi",
"binary_sensor.yidcal_no_melucha",
],
zmanim: [
{ name: "עלות השחר", entity: "sensor.yidcal_alos" },
{ name: "הנץ החמה", entity: "sensor.yidcal_netz" },
{ name: "חצות", entity: "sensor.yidcal_chatzos_hayom" },
{ name: "שקיעה", entity: "sensor.yidcal_shkia" },
],
shabbos_zmanim: [],
rooms: [],
events: [],
forecast_hours: 12,
forecast_days: 7,
alerts: [],
sukkah: {},
remote_weather: [],
};
const ZDC_HEB_DAYS = ["יום א׳", "יום ב׳", "יום ג׳", "יום ד׳", "יום ה׳", "יום ו׳", "שבת קודש"];
const ZDC_WEATHER_ICONS = {
"clear-night": "mdi:weather-night",
cloudy: "mdi:weather-cloudy",
exceptional: "mdi:alert-circle-outline",
fog: "mdi:weather-fog",
hail: "mdi:weather-hail",
lightning: "mdi:weather-lightning",
"lightning-rainy": "mdi:weather-lightning-rainy",
partlycloudy: "mdi:weather-partly-cloudy",
pouring: "mdi:weather-pouring",
rainy: "mdi:weather-rainy",
snowy: "mdi:weather-snowy",
"snowy-rainy": "mdi:weather-snowy-rainy",
sunny: "mdi:weather-sunny",
windy: "mdi:weather-windy",
"windy-variant": "mdi:weather-windy-variant",
};
const ZDC_BAD = new Set(["", "unknown", "unavailable", "none", "None"]);
const zdcWxIcon = (cond) => ZDC_WEATHER_ICONS[cond] || "mdi:weather-cloudy";
const zdcFirstYomTov = (list, skip) =>
String(list || "").split(",").map((x) => x.replace(/\(.*?\)/g, "").trim()).find((x) => x && !x.startsWith("ערב") && x !== skip) || "";
const ZDC_SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ZDC_HOLIDAYS = [
["Tishri", 1, "ראש השנה"], ["Tishri", 10, "יום כיפור"], ["Tishri", 15, "סוכות"], ["Tishri", 22, "שמיני עצרת"],
["Kislev", 25, "חנוכה"], ["Shevat", 15, "ט״ו בשבט"], ["Adar", 14, "פורים"], ["Adar II", 14, "פורים"],
["Nisan", 15, "פסח"], ["Iyar", 18, "ל״ג בעומר"], ["Sivan", 6, "שבועות"],
];
const zdcNextHoliday = (now) => {
for (let i = 1; i <= 400; i++) {
const p = zdcHebParts(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12));
if (!p) return null;
const h = ZDC_HOLIDAYS.find(([hm, hd]) => hm === p.month && hd === p.day);
if (h) return { name: h[2], days: i };
}
return null;
};
const ZDC_HEB_MONTHS = [
[["אדר א", "אדר ראשון"], "Adar I"], [["אדר ב", "אדר שני"], "Adar II"], [["מרחשון", "מרחשוון", "חשון", "חשוון"], "Heshvan"],
[["תשרי"], "Tishri"], [["כסלו", "כסליו"], "Kislev"], [["טבת"], "Tevet"], [["שבט"], "Shevat"], [["אדר"], "Adar"],
[["ניסן"], "Nisan"], [["אייר", "איר"], "Iyar"], [["סיון", "סיוון"], "Sivan"], [["תמוז"], "Tamuz"], [["מנחם אב", "אב"], "Av"], [["אלול"], "Elul"],
];
const ZDC_HEB_MONTH_NAME = { Tishri: "תשרי", Heshvan: "חשון", Kislev: "כסלו", Tevet: "טבת", Shevat: "שבט", Adar: "אדר", "Adar I": "אדר א׳", "Adar II": "אדר ב׳",
Nisan: "ניסן", Iyar: "אייר", Sivan: "סיון", Tamuz: "תמוז", Av: "אב", Elul: "אלול" };
const zdcGem = (n) => {
const v = { א: 1, ב: 2, ג: 3, ד: 4, ה: 5, ו: 6, ז: 7, ח: 8, ט: 9, י: 10, כ: 20, ל: 30 };
return [...String(n)].reduce((s, ch) => s + (v[ch] || 0), 0);
};
const zdcGemStr = (n) => {
const t = ["", "י", "כ", "ל"][Math.floor(n / 10)] || "";
const u = ["", "א", "ב", "ג", "ד", "ה", "ו", "ז", "ח", "ט"][n % 10];
const s = n === 15 ? "טו" : n === 16 ? "טז" : t + u;
return s.length > 1 ? `${s.slice(0, -1)}״${s.slice(-1)}` : `${s}׳`;
};
let zdcHebFmt;
const zdcHebParts = (d) => {
try {
zdcHebFmt = zdcHebFmt || new Intl.DateTimeFormat("en-u-ca-hebrew", { month: "long", day: "numeric" });
const p = zdcHebFmt.formatToParts(d);
return { day: Number(p.find((x) => x.type === "day")?.value), month: p.find((x) => x.type === "month")?.value };
} catch { return null; }
};
const zdcParseHebDate = (text) => {
const t = String(text || "").replace(/[״׳"'`]/g, "");
for (const [names, month] of ZDC_HEB_MONTHS) {
for (const n of names) {
const m = t.match(new RegExp(`(^|\\s)([א-ל]{1,2}|\\d{1,2})\\s+ב?${n}(?=\\s|$|[,.])`));
if (m) {
const day = /\d/.test(m[2]) ? Number(m[2]) : zdcGem(m[2]);
if (day >= 1 && day <= 30) return { day, month };
}
}
}
return null;
};
const zdcNextHebDate = ({ day, month }, from) => {
for (let i = 0; i <= 400; i++) {
const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 12);
const p = zdcHebParts(d);
if (!p) return null;
const sameMonth = p.month === month || (month === "Adar" && p.month === "Adar II");
if (!sameMonth) continue;
if (p.day === day) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
if (day === 30 && p.day === 29) {
const n = zdcHebParts(new Date(d.getTime() + 86400000));
if (n && n.month !== p.month) return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
}
return null;
};
const zdcHebLabel = (d) => {
const p = zdcHebParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
return p ? `${zdcGemStr(p.day)} ${ZDC_HEB_MONTH_NAME[p.month] || p.month}` : "";
};
const ZDC_SYM = {
apple: `<path d="M20 12c-6-4-15-1-15 9 0 9 7 15 11 15 2 0 3-1 4-1s2 1 4 1c4 0 11-6 11-15 0-10-9-13-15-9z" fill="#d6283b"/><path d="M20 12c0-4 2-7 5-8" stroke="#6b3e1f" stroke-width="2" fill="none"/><path d="M21 9c3-4 8-4 10-2-3 3-7 3-10 2z" fill="#5cb85c"/><ellipse cx="13" cy="19" rx="2.5" ry="4" fill="#fff" opacity=".35"/>`,
drop: `<path d="M20 4C14 14 10 20 10 26a10 10 0 0 0 20 0c0-6-4-12-10-22z" fill="currentColor"/><ellipse cx="16" cy="25" rx="2.5" ry="4" fill="#fff" opacity=".45"/>`,
pom: `<circle cx="20" cy="24" r="13" fill="#b3123a"/><path d="M14 12l2-6 4 4 4-4 2 6z" fill="#8c0d2c"/><circle cx="15" cy="20" r="3.5" fill="#ff7a93" opacity=".4"/>`,
leaf: `<path d="M6 34C6 16 18 6 34 6c0 16-10 28-28 28z" fill="currentColor"/><path d="M8 32L30 10" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>`,
esrog: `<ellipse cx="20" cy="22" rx="11" ry="14" fill="#f2d129"/><path d="M20 8V3" stroke="#6b8e23" stroke-width="2"/><ellipse cx="16" cy="17" rx="3" ry="5" fill="#fffbd0" opacity=".5"/>`,
confetti: `<rect x="15" y="8" width="10" height="24" rx="2" fill="currentColor"/>`,
flag: `<path d="M10 3v35" stroke="#e8d7a8" stroke-width="2.5"/><path d="M11 4h23l-6 8 6 8H11z" fill="currentColor"/><path d="M19 8l3 5h-6z M19 16l3-5h-6z" fill="#fff" opacity=".8"/>`,
dreidel: `<path d="M20 1v8" stroke="#dfe7ff" stroke-width="3" stroke-linecap="round"/><path d="M9 9h22v15L20 38 9 24z" fill="currentColor"/><path d="M20 9v29L9 24V9z" fill="#fff" opacity=".18"/>`,
...Object.fromEntries(["נ", "ג", "ה", "ש"].map((l, i) => [`dreidel${i}`, `<path d="M20 1v8" stroke="#f3e6c0" stroke-width="3" stroke-linecap="round"/><path d="M9 9h22v15L20 38 9 24z" fill="currentColor"/><path d="M20 9v29L9 24V9z" fill="#fff" opacity=".18"/><path d="M9 9h22" stroke="#e2bf55" stroke-width="1.6"/><text x="20" y="21.5" text-anchor="middle" font-family="'Suez One','Frank Ruhl Libre',serif" font-size="12" fill="#fff6d8">${l}</text>`])),
gelt: `<circle cx="20" cy="20" r="16" fill="#d9a535"/><circle cx="20" cy="20" r="16" fill="none" stroke="#a8761c" stroke-width="2"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="#fff1b0" stroke-opacity=".55" stroke-width="1.4"/><path d="M20 12.5l6.5 11.2h-13z M20 27.5l-6.5-11.2h13z" fill="none" stroke="#9a6b18" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="14" cy="13" rx="4" ry="2.4" fill="#fff" opacity=".35" transform="rotate(-35 14 13)"/>`,
sufganiyah: `<ellipse cx="20" cy="24" rx="17" ry="12" fill="#c7863a"/><ellipse cx="20" cy="21" rx="15" ry="8.5" fill="#f6f1e7"/><g fill="#fff"><circle cx="11" cy="21" r="1.2"/><circle cx="28" cy="19" r="1.2"/><circle cx="16" cy="25" r="1"/><circle cx="25" cy="25" r="1"/></g><path d="M16 17c1-3 7-3 8 0 0 2-2 3-4 3s-4-1-4-3z" fill="#c2183a"/>`,
jug: `<path d="M15 5h10v5c5 3 9 8 9 14 0 8-6 13-14 13S6 32 6 24c0-6 4-11 9-14z" fill="currentColor"/><path d="M13 5h14" stroke="#e2bf55" stroke-width="3" stroke-linecap="round"/><path d="M9 22h22" stroke="#e2bf55" stroke-width="2"/><ellipse cx="14" cy="20" rx="2.5" ry="5" fill="#fff" opacity=".25"/>`,
star: `<path d="M20 4L34 28H6z M20 36L6 12h28z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`,
mask: `<path d="M3 13c6-4 11-2 17 2 6-4 11-6 17-2-1 11-6 15-10 15-3 0-5-3-7-3s-4 3-7 3c-4 0-9-4-10-15z" fill="currentColor"/><ellipse cx="12.5" cy="17.5" rx="3.5" ry="2.5" fill="#1a1030"/><ellipse cx="27.5" cy="17.5" rx="3.5" ry="2.5" fill="#1a1030"/><path d="M3 13c-2-5 1-9 4-10" stroke="#ffd54f" stroke-width="1.5" fill="none"/>`,
hamantasch: `<path d="M20 4L37 34H3z" fill="#d9a55b" stroke="#b07a35" stroke-width="2" stroke-linejoin="round"/><path d="M20 15l8 14H12z" fill="#4a1633"/>`,
matzah: `<rect x="4" y="6" width="32" height="28" rx="3" fill="#e8cf9a"/><path d="M9 12h22M9 18h22M9 24h22M9 30h22" stroke="#a87c3f" stroke-width="1.6" stroke-dasharray="1.2 3"/><path d="M4 12l3 2-3 3M36 20l-3 2 3 3" stroke="#c9a567" fill="none"/>`,
kos: `<path d="M10 4h20c0 10-4 16-10 16S10 14 10 4z" fill="#8e1b3a" stroke="#e2bf55" stroke-width="1.6"/><path d="M20 20v11M13 35h14" stroke="#e2bf55" stroke-width="2.6" stroke-linecap="round"/>`,
flower: `<g fill="currentColor"><circle cx="20" cy="11" r="7"/><circle cx="29" cy="18" r="7"/><circle cx="25.5" cy="29" r="7"/><circle cx="14.5" cy="29" r="7"/><circle cx="11" cy="18" r="7"/></g><circle cx="20" cy="21" r="5" fill="#ffd54f"/>`,
ember: `<circle cx="20" cy="20" r="7" fill="currentColor"/><circle cx="20" cy="20" r="3" fill="#fff6c8"/>`,
grapes: `<path d="M20 6c2-3 5-4 8-3" stroke="#6b8e23" stroke-width="2" fill="none"/><g fill="currentColor"><circle cx="15" cy="12" r="5"/><circle cx="25" cy="12" r="5"/><circle cx="20" cy="20" r="5"/><circle cx="11" cy="20" r="5"/><circle cx="29" cy="20" r="5"/><circle cx="15" cy="28" r="5"/><circle cx="25" cy="28" r="5"/><circle cx="20" cy="35" r="4"/></g>`,
mote: `<circle cx="20" cy="20" r="9" fill="currentColor" opacity=".35"/><circle cx="20" cy="20" r="4" fill="currentColor"/>`,
frond: `<path d="M2 38 Q20 22 38 2" stroke="currentColor" stroke-width="2" fill="none"/>${[6, 11, 16, 21, 26, 31].map((t) => `<path d="M${t} ${40 - t * 1.05} l-6 -9 M${t} ${40 - t * 1.05} l9 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`).join("")}`,
bow: `<path d="M12 3c15 8 15 26 0 34" fill="none" stroke="#c28a4a" stroke-width="3"/><path d="M12 3v34" stroke="#eee" stroke-width="1"/><path d="M6 20h28M29 15l5 5-5 5" stroke="#ddd" stroke-width="2" fill="none"/>`,
};
const ZDC_MOTIF = {
menorah: (n) => {
const xs = [360, 320, 280, 240, 160, 120, 80, 40];
const flame = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="-10" rx="26" ry="34" class="halo"/><path class="flame" d="M0 -26 C 7 -16 8 -8 0 0 C -8 -8 -7 -16 0 -26 Z"/><path class="flame core" d="M0 -14 C 3 -10 3 -5 0 -1 C -3 -5 -3 -10 0 -14 Z"/></g>`;
let arms = "";
for (let r = 40; r <= 160; r += 40) arms += `<path d="M${200 - r} 92 A ${r} ${r * 0.9} 0 0 0 ${200 + r} 92" class="arm"/>`;
const cand = (x, y, h, lit) => `<rect x="${x - 7}" y="${y}" width="14" height="${h}" rx="3" class="cand${lit ? " lit" : ""}"/><path d="M${x - 7} ${y + 7}l14 -5M${x - 7} ${y + 16}l14 -5M${x - 7} ${y + 25}l14 -5" class="stripe${lit ? " lit" : ""}"/>`;
const cups = xs.map((x, i) => `<path d="M${x - 11} 92h22l-4 -6h-14z" class="cup"/>${cand(x, 62, 26, i < n)}${i < n ? flame(x, 60) : ""}`).join("");
const defs = `<defs><linearGradient id="mgold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b3"/><stop offset=".45" stop-color="#e8bf4f"/><stop offset="1" stop-color="#a8761c"/></linearGradient><radialGradient id="maura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf73" stop-opacity="${(0.1 + n * 0.035).toFixed(3)}"/><stop offset="1" stop-color="#ffcf73" stop-opacity="0"/></radialGradient></defs><ellipse cx="200" cy="118" rx="196" ry="126" fill="url(#maura)"/>`;
return `<svg viewBox="0 -10 400 290" class="motif menorah">${defs}${arms}
<path d="M200 60 V 250" class="arm"/><path d="M150 262 Q 200 236 250 262 Z" class="base"/>
<path d="M189 60h22l-4 -6h-14z" class="cup"/>${cand(200, 24, 30, n > 0)}${n > 0 ? flame(200, 22) : ""}${cups}</svg>`;
},
shofar: () => {
const P = [[18, 120], [200, 168], [262, 36]];
const at = (t) => {
const u = 1 - t;
const x = u * u * P[0][0] + 2 * u * t * P[1][0] + t * t * P[2][0];
const y = u * u * P[0][1] + 2 * u * t * P[1][1] + t * t * P[2][1];
const dx = 2 * u * (P[1][0] - P[0][0]) + 2 * t * (P[2][0] - P[1][0]);
const dy = 2 * u * (P[1][1] - P[0][1]) + 2 * t * (P[2][1] - P[1][1]);
const len = Math.hypot(dx, dy);
const w = 5 + 36 * t * t;
return { x, y, nx: -dy / len, ny: dx / len, w };
};
const up = [];
const down = [];
for (let i = 0; i <= 40; i++) {
const p = at(i / 40);
up.push(`${(p.x + p.nx * p.w).toFixed(1)} ${(p.y + p.ny * p.w).toFixed(1)}`);
down.unshift(`${(p.x - p.nx * p.w).toFixed(1)} ${(p.y - p.ny * p.w).toFixed(1)}`);
}
const end = at(1);
const ang = (Math.atan2(end.ny, end.nx) * 180) / Math.PI;
const ridges = [0.3, 0.45, 0.6, 0.74, 0.86]
.map((t) => { const p = at(t); return `<path d="M${(p.x + p.nx * p.w).toFixed(1)} ${(p.y + p.ny * p.w).toFixed(1)} L${(p.x - p.nx * p.w).toFixed(1)} ${(p.y - p.ny * p.w).toFixed(1)}" stroke="#8a5b24" stroke-opacity=".5" stroke-width="2.5"/>`; })
.join("");
return `<svg viewBox="0 0 320 190" class="motif shofar"><defs><linearGradient id="zdcHorn" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff4d6"/><stop offset=".55" stop-color="#e9bb62"/><stop offset="1" stop-color="#a26d2d"/></linearGradient></defs>
<path d="M${up.join(" L")} L${down.join(" L")} Z" fill="url(#zdcHorn)"/>${ridges}
<ellipse cx="${end.x.toFixed(1)}" cy="${end.y.toFixed(1)}" rx="${end.w.toFixed(1)}" ry="9" transform="rotate(${ang.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)})" fill="#5a3712" stroke="#f3d08a" stroke-width="3"/>
<rect x="10" y="${(at(0).y - 6).toFixed(1)}" width="10" height="12" rx="3" fill="#d8a758"/></svg>`;
},
lulav: () => {
const hadas = [];
for (let y = 196; y >= 86; y -= 14)
for (const [dx, rot] of [[-7, -35], [7, 35], [0, 0]])
hadas.push(`<ellipse cx="${146 + dx}" cy="${y - (dx ? 0 : 6)}" rx="4" ry="8" transform="rotate(${rot} ${146 + dx} ${y})" fill="#2f6b34"/>`);
const aravos = [[-10, 60], [-4, 48], [3, 66]]
.map(([rot, top]) => `<path d="M96 200 Q ${92 + rot / 2} ${(200 + top) / 2} ${94 + rot} ${top} Q ${100 + rot / 2} ${(200 + top) / 2} 98 200 Z" fill="#8db45e" transform="rotate(${rot} 96 200)"/>`)
.join("");
const leaflets = [60, 90, 120, 150, 180].map((y) => `<path d="M112 ${y} l-5 -14 M120 ${y} l5 -14" stroke="#4f7a2c" stroke-width="1.5"/>`).join("");
return `<svg viewBox="0 0 260 300" class="motif lulav"><defs>
<linearGradient id="zdcPalm" x1="0" x2="1"><stop offset="0" stop-color="#557f2e"/><stop offset=".5" stop-color="#8fb857"/><stop offset="1" stop-color="#557f2e"/></linearGradient>
<radialGradient id="zdcEsrog" cx=".38" cy=".35"><stop offset="0" stop-color="#fff6a8"/><stop offset=".55" stop-color="#f2cf2a"/><stop offset="1" stop-color="#c79a12"/></radialGradient></defs>
<path d="M108 292 L108 40 Q116 -6 124 40 L124 292 Z" fill="url(#zdcPalm)"/>${leaflets}
<path d="M116 292 V20" stroke="#3f6423" stroke-width="1.5"/>
${aravos}<path d="M96 290 V120" stroke="#9c4a3a" stroke-width="2.5"/>
<path d="M146 290 V80" stroke="#6d4a2a" stroke-width="2.5"/>${hadas.join("")}
<rect x="86" y="206" width="72" height="42" rx="8" fill="#c9a25a"/>
<path d="M90 214 h64 M90 227 h64 M90 240 h64" stroke="#8f6c2c" stroke-width="2"/>
<path d="M98 206 l10 42 M114 206 l10 42 M130 206 l10 42 M146 206 l8 34" stroke="#e2c27a" stroke-width="2" opacity=".7"/>
<g transform="rotate(-18 208 238)">
<ellipse cx="208" cy="238" rx="34" ry="44" fill="url(#zdcEsrog)"/>
${[[196, 222], [214, 212], [222, 238], [200, 250], [216, 262], [188, 238]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#b88d10" opacity=".6"/>`).join("")}
<path d="M208 194 v-8" stroke="#6b4a1f" stroke-width="4" stroke-linecap="round"/>
<path d="M208 282 q10 12 22 8 q-8 -10 -22 -8z" fill="#5d8a35"/></g></svg>`;
},
torah: () => `<svg viewBox="0 0 300 200" class="motif torah">
<rect x="40" y="18" width="30" height="170" rx="12" fill="#7a4a24"/><rect x="230" y="18" width="30" height="170" rx="12" fill="#7a4a24"/>
<circle cx="55" cy="14" r="12" fill="#e2bf55"/><circle cx="245" cy="14" r="12" fill="#e2bf55"/>
<rect x="70" y="30" width="160" height="146" fill="#f6ecd2"/>
${[48, 64, 80, 96, 112, 128, 144, 160].map((y) => `<path d="M86 ${y}h56M158 ${y}h56" stroke="#4b3a26" stroke-width="3" stroke-dasharray="7 4" opacity=".7"/>`).join("")}</svg>`,
luchos: () => `<svg viewBox="0 0 320 190" class="motif luchos">
<path d="M0 190 L 110 70 L 160 110 L 210 60 L 320 190 Z" fill="#2f5a3a" opacity=".8"/>
<g transform="translate(108 6)"><path d="M0 110 V 32 a 26 26 0 0 1 52 0 V 110 Z M 54 110 V 32 a 26 26 0 0 1 52 0 V 110 Z" fill="#f3efe2" stroke="#d8c690" stroke-width="3"/>
${[40, 56, 72, 88].map((y) => `<path d="M10 ${y}h32M64 ${y}h32" stroke="#6f6245" stroke-width="3" opacity=".6"/>`).join("")}</g></svg>`,
moon: () => `<svg viewBox="0 0 200 200" class="motif fullmoon"><circle cx="100" cy="100" r="92" fill="#fff4d6" opacity=".12"/><circle cx="100" cy="100" r="62" fill="#fff6dc"/><circle cx="80" cy="86" r="10" fill="#e9dcb8" opacity=".6"/><circle cx="118" cy="118" r="14" fill="#e9dcb8" opacity=".5"/><circle cx="118" cy="78" r="6" fill="#e9dcb8" opacity=".6"/></svg>`,
};
const ZDC_THEMES = [
{ key: "tishabav", on: ["תשעה באב", "תשעה באב נדחה"], acc: ["#e8e4dc", "#b9b1a3", "#8a8175"], edge: "kosel" },
{ key: "yomkippur", on: ["ערב יום כיפור", "יום הכיפורים"], acc: ["#ffffff", "#dfe9ff", "#a9c1ff"], float: { items: ["mote"], colors: ["#ffffff", "#e6eeff"], n: 26, move: "rise" } },
{ key: "roshhashana", on: ["ערב ראש השנה", "ראש השנה א׳", "ראש השנה ב׳", "ראש השנה א׳ וב׳"], acc: ["#fff4d8", "#ffd166", "#e8a33d"], motif: "shofar", float: { items: ["apple", "drop", "pom"], colors: ["#f4b41a"], n: 16, move: "drift" } },
{ key: "simchastorah", on: ["שמיני עצרת", "שמחת תורה", "שמיני עצרת/שמחת תורה"], acc: ["#ffffff", "#ffd54f", "#ff8a65"], motif: "torah", float: { items: ["flag", "confetti", "confetti", "star"], colors: ["#4fc3f7", "#ffd54f", "#ef5350", "#66bb6a", "#ba68c8", "#ffffff"], n: 30, move: "fall" } },
{ key: "sukkos", on: ["ערב סוכות", "סוכות (כל חג)", "סוכות א׳", "סוכות ב׳", "חול המועד סוכות", "שבת חול המועד סוכות", "הושענא רבה"], acc: ["#fff6dc", "#f2c14e", "#c98f2e"], motif: "lulav", edge: "schach", float: { items: ["leaf"], colors: ["#8a9a4a", "#a88f4e", "#6f8a3e"], n: 7, move: "drift" } },
{ key: "chanukah", on: ["ערב חנוכה", "חנוכה", "א׳ דחנוכה", "ב׳ דחנוכה", "ג׳ דחנוכה", "ד׳ דחנוכה", "ה׳ דחנוכה", "ו׳ דחנוכה", "ז׳ דחנוכה", "זאת חנוכה", "שבת חנוכה"], acc: ["#fffaf0", "#f3d27a", "#d4a23c"], motif: "menorah", float: { items: ["dreidel0", "dreidel1", "dreidel2", "dreidel3", "gelt", "gelt", "sufganiyah", "jug", "star"], colors: ["#2f6fd6", "#4f8cff", "#1d4fa8", "#e2bf55", "#dfe7ff"], n: 24, move: "drift" } },
{ key: "tubishvat", on: ["חמשה עשר בשבט"], acc: ["#f5ffe8", "#b5e07a", "#e59ab8"], float: { items: ["flower", "leaf", "grapes", "leaf"], colors: ["#f8bbd0", "#8bc34a", "#7b3f8c", "#aed581"], n: 22, move: "fall" } },
{ key: "purim", on: ["פורים", "שושן פורים"], acc: ["#fff1ff", "#ffd54f", "#ff6ec7"], float: { items: ["mask", "confetti", "confetti", "hamantasch", "star"], colors: ["#ff6ec7", "#ffd54f", "#4dd0e1", "#b388ff", "#69f0ae", "#ff8a65"], n: 34, move: "fall" } },
{ key: "pesach", on: ["ערב פסח", "פסח (כל חג)", "פסח א׳", "פסח ב׳", "חול המועד פסח", "שבת חול המועד פסח", "שביעי של פסח", "אחרון של פסח", "שביעי/אחרון של פסח"], acc: ["#fff4e8", "#f3c969", "#d0506b"], edge: "sea", float: { items: ["matzah", "kos"], colors: ["#e8cf9a"], n: 12, move: "drift" } },
{ key: "lagbaomer", on: ["ל\"ג בעומר"], acc: ["#fff3d0", "#ffb347", "#ff6a2b"], edge: "fire", float: { items: ["ember", "ember", "ember", "bow"], colors: ["#ffb347", "#ff7b2b", "#ffd166"], n: 34, move: "rise" } },
{ key: "shavuos", on: ["ערב שבועות", "שבועות א׳", "שבועות ב׳", "שבועות א׳ וב׳"], acc: ["#fbfff2", "#c5e1a5", "#f48fb1"], motif: "luchos", edge: "garland", float: { items: ["flower", "flower", "leaf"], colors: ["#f8bbd0", "#fff59d", "#ce93d8", "#ffffff", "#81c784"], n: 22, move: "fall" } },
{ key: "tubav", on: ["ט\"ו באב"], acc: ["#fff6f8", "#f8bbd0", "#ce93d8"], motif: "moon", float: { items: ["flower", "grapes"], colors: ["#ffffff", "#f8bbd0", "#8e5aa8"], n: 14, move: "drift" } },
{ key: "fast", on: ["צום גדליה", "צום עשרה בטבת", "צום שבעה עשר בתמוז", "תענית אסתר", "תענית אסתר מוקדם"], acc: ["#e7ecf5", "#aebbd1", "#7f8ca6"] },
];
const ZDC_PARSHA_ART = {
creation: `<circle cx="70" cy="70" r="26"/>${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M${(70 + 34 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(70 + 34 * Math.sin(a * Math.PI / 180)).toFixed(1)} L${(70 + 46 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(70 + 46 * Math.sin(a * Math.PI / 180)).toFixed(1)}"/>`).join("")}
<path d="M150 36 A 26 26 0 1 0 150 88 A 32 32 0 1 1 150 36 Z" class="f"/><path d="M178 30 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z M186 96 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" class="f"/>`,
ark: `<path d="M30 92 h140 l-18 26 h-104 z"/><path d="M62 92 v-26 h76 v26 M62 66 l38 -18 38 18"/><path d="M90 92 v-14 h20 v14"/><path d="M20 70 A 80 80 0 0 1 180 70" class="rb1"/><path d="M28 72 A 72 72 0 0 1 172 72" class="rb2"/><path d="M20 128 q20 -8 40 0 t40 0 t40 0 t40 0"/>`,
stars: [[40, 40, 12], [100, 26, 9], [150, 50, 14], [72, 86, 10], [128, 100, 8], [176, 104, 7], [24, 104, 7], [100, 66, 6]]
.map(([x, y, r]) => `<path d="M${x} ${y - r} L${x + r * .87} ${y + r * .5} H${x - r * .87} Z M${x} ${y + r} L${x - r * .87} ${y - r * .5} H${x + r * .87} Z"/>`).join(""),
tent: `<path d="M30 118 L90 40 L150 118 Z"/><path d="M90 40 L90 118 M78 118 L90 82 L102 118"/><path d="M90 40 l-6 -12 M90 40 l6 -12"/><path d="M168 118 V70 M168 70 q-18 -6 -26 4 M168 70 q-6 -16 -20 -16 M168 70 q8 -16 22 -12 M168 70 q16 -2 22 10"/><path d="M14 118 H190"/>`,
well: `<path d="M50 82 H150 V122 H50 Z"/><path d="M50 96 H150 M50 109 H150 M75 82 V96 M100 96 V109 M125 82 V96 M75 109 V122 M125 109 V122"/><path d="M60 82 V32 M140 82 V32 M54 32 H146"/><path d="M100 32 V58"/><path d="M90 58 H110 L106 72 H94 Z" class="f"/>`,
ladder: `<path d="M70 130 L120 12 M100 130 L150 12"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${(74 + i * 6.7).toFixed(1)} ${(120 - i * 15.7).toFixed(1)} H${(104 + i * 6.7).toFixed(1)}"/>`).join("")}<path d="M36 30 l3 6 6 1 -4 4 1 6 -6 -3 -6 3 1 -6 -4 -4 6 -1z M170 60 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z M40 92 l2 4 4 1 -3 3 1 4 -4 -2 -4 2 1 -4 -3 -3 4 -1z" class="f"/>`,
coat: `<path d="M70 22 L52 30 L22 62 L40 76 L60 56 L60 128 H140 V56 L160 76 L178 62 L148 30 L130 22 Q100 40 70 22 Z"/><path d="M60 72 H140" class="c1"/><path d="M60 88 H140" class="c2"/><path d="M60 104 H140" class="c3"/><path d="M60 120 H140" class="c1"/>`,
sheaves: [60, 100, 140].map((x) => `<path d="M${x} 130 L${x} 64 M${x} 100 L${x - 14} 64 M${x} 100 L${x + 14} 64 M${x - 10} 100 H${x + 10}"/>${[0, 1, 2, 3].map((k) => `<ellipse cx="${x}" cy="${56 - k * 10}" rx="4" ry="6"/><ellipse cx="${x - 14}" cy="${58 - k * 9}" rx="3.5" ry="5.5"/><ellipse cx="${x + 14}" cy="${58 - k * 9}" rx="3.5" ry="5.5"/>`).join("")}`).join(""),
wagon: `<path d="M30 60 H160 L150 96 H40 Z"/><path d="M160 72 H190"/><circle cx="64" cy="108" r="18"/><circle cx="128" cy="108" r="18"/><circle cx="64" cy="108" r="3" class="f"/><circle cx="128" cy="108" r="3" class="f"/><path d="M64 90 V126 M46 108 H82 M128 90 V126 M110 108 H146"/><path d="M50 60 q12 -22 28 -6 q14 -20 30 -2 q16 -16 30 8"/>`,
crown: `<path d="M40 104 L30 40 L70 74 L100 26 L130 74 L170 40 L160 104 Z"/><path d="M40 118 H160 M40 104 V118 M160 104 V118"/><circle cx="30" cy="36" r="6" class="f"/><circle cx="100" cy="22" r="7" class="f"/><circle cx="170" cy="36" r="6" class="f"/><circle cx="70" cy="111" r="4" class="f"/><circle cx="100" cy="111" r="4" class="f"/><circle cx="130" cy="111" r="4" class="f"/>`,
bush: `<path d="M100 132 V96 M100 110 L80 92 M100 104 L124 86 M100 120 L70 112 M100 118 L134 110"/><path d="M60 100 Q40 80 62 66 Q60 42 86 46 Q96 26 118 40 Q144 34 142 60 Q164 72 146 98 Q120 112 100 104 Q78 114 60 100 Z"/><path d="M86 74 C 92 60 88 52 96 40 C 100 54 110 58 104 76 C 112 70 114 62 118 56 C 124 72 118 86 104 92 C 92 94 82 86 86 74 Z" class="fl"/>`,
frog: `<ellipse cx="100" cy="88" rx="44" ry="30"/><circle cx="78" cy="56" r="12"/><circle cx="122" cy="56" r="12"/><circle cx="78" cy="56" r="4" class="f"/><circle cx="122" cy="56" r="4" class="f"/><path d="M78 92 Q100 106 122 92"/><path d="M60 110 L40 128 H60 M140 110 L160 128 H140 M62 82 L36 92 M138 82 L164 92"/>`,
matzah: `<rect x="44" y="34" width="112" height="84" rx="8"/>${[48, 62, 76, 90, 104].map((y) => `<path d="M54 ${y} H146" stroke-dasharray="2 7"/>`).join("")}<path d="M44 54 l6 4 -6 4 M156 84 l-6 4 6 4"/>`,
sea: `<path d="M14 130 V26 Q34 16 54 28 Q66 52 60 76 Q72 100 66 130 Z" class="wv"/><path d="M186 130 V26 Q166 16 146 28 Q134 52 140 76 Q128 100 134 130 Z" class="wv"/>
<path d="M24 50 q8 -6 16 0 q8 6 16 0 M22 80 q8 -6 16 0 q8 6 16 0 M24 108 q8 -6 16 0 q8 6 16 0 M144 50 q8 -6 16 0 q8 6 16 0 M146 80 q8 -6 16 0 q8 6 16 0 M144 108 q8 -6 16 0 q8 6 16 0" class="w"/>
<path d="M76 130 C 90 100 110 80 100 40" stroke-dasharray="5 7"/>`,
luchos: `<g transform="translate(46 18)"><path d="M0 110 V 32 a 26 26 0 0 1 52 0 V 110 Z M 56 110 V 32 a 26 26 0 0 1 52 0 V 110 Z"/>${[46, 62, 78, 94].map((y) => `<path d="M10 ${y}h32M66 ${y}h32"/>`).join("")}</g>`,
scales: `<path d="M100 20 V122 M70 122 H130 M40 40 H160"/><circle cx="100" cy="20" r="5" class="f"/><path d="M40 40 L20 84 M40 40 L60 84 M160 40 L140 84 M160 40 L180 84"/><path d="M16 84 H64 Q40 106 16 84 Z M136 84 H184 Q160 106 136 84 Z"/>`,
aron: `<rect x="50" y="70" width="100" height="54" rx="3"/><path d="M44 70 H156"/><path d="M70 70 C 50 50 46 30 66 24 C 70 40 84 50 96 60 M130 70 C 150 50 154 30 134 24 C 130 40 116 50 104 60"/><path d="M36 98 H164" stroke-dasharray="6 4"/>`,
menorah7: `${[24, 48, 72].map((r) => `<path d="M${100 - r} 40 A ${r} ${r * 1.15} 0 0 0 ${100 + r} 40"/>`).join("")}<path d="M100 40 V120 M76 128 Q100 112 124 128 Z"/>${[-72, -48, -24, 0, 24, 48, 72].map((d) => `<path d="M${100 + d} 30 C ${104 + d} 22 ${102 + d} 18 ${100 + d} 12 C ${98 + d} 18 ${96 + d} 22 ${100 + d} 30 Z" class="fl"/>`).join("")}`,
mishkan: `<path d="M30 120 V56 H170 V120"/>${[44, 58, 72, 86, 100, 114, 128, 142, 156].map((x) => `<path d="M${x} 56 V120"/>`).join("")}<path d="M24 56 L100 30 L176 56"/><path d="M16 120 H184"/><path d="M100 30 V12 M92 18 C 96 10 104 10 108 18" class="fl"/>`,
altar: `<path d="M50 70 H150 V124 H50 Z"/><path d="M50 70 V58 H62 V70 M138 70 V58 H150 V70"/><path d="M50 92 H150"/><path d="M76 66 C 70 46 84 40 82 22 C 96 34 92 48 100 52 C 102 40 110 36 112 26 C 124 42 128 58 120 66 Z" class="fl"/>`,
dove: `<path d="M40 86 Q70 54 112 64 Q130 40 152 46 Q140 52 140 64 Q170 74 176 96 Q140 96 120 90 Q96 108 60 104 Q44 100 40 86 Z"/><path d="M112 64 Q100 30 70 24 Q86 52 94 66"/><circle cx="148" cy="56" r="3" class="f"/><path d="M152 46 L166 42 L154 52"/><path d="M168 70 q6 -10 16 -10 M174 78 q8 -6 16 -2"/>`,
incense: `<path d="M64 96 H136 L124 124 H76 Z"/><path d="M60 96 H140"/><path d="M84 92 C 70 74 96 64 84 46 C 74 32 92 22 86 10 M100 92 C 90 70 116 64 106 44 C 98 30 114 22 110 10 M116 92 C 106 76 128 70 120 52"/>`,
mountain: `<path d="M10 124 L70 44 L96 72 L120 36 L190 124 Z"/><path d="M70 44 L60 62 L72 58 L80 66 M120 36 L110 54 L122 50 L132 58"/><path d="M84 18 L96 30 M120 12 V24 M150 20 L140 30"/>`,
tree: `<path d="M100 128 V80 M100 98 L80 84 M100 92 L120 76"/><circle cx="100" cy="56" r="40"/><circle cx="80" cy="50" r="6" class="f"/><circle cx="114" cy="40" r="6" class="f"/><circle cx="118" cy="66" r="6" class="f"/><circle cx="86" cy="72" r="6" class="f"/><circle cx="100" cy="30" r="5" class="f"/><path d="M60 128 H140"/>`,
flags: [[36, "c1"], [76, "c2"], [116, "c3"], [156, "c4"]].map(([x, c]) => `<path d="M${x} 130 V24"/><path d="M${x} 26 H${x + 30} L${x + 22} 40 L${x + 30} 54 H${x} Z" class="${c}"/>`).join(""),
grapes: `<path d="M20 30 H180"/><path d="M100 30 V44"/>${[[100, 54], [86, 62], [114, 62], [72, 72], [100, 72], [128, 72], [86, 84], [114, 84], [100, 96], [72, 92], [128, 92], [86, 106], [114, 106], [100, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" class="g"/>`).join("")}<path d="M100 44 q22 -6 30 -24"/>`,
staff: `<path d="M100 132 V20"/><path d="M100 50 l-18 -12 M100 70 l20 -14 M100 90 l-18 -12 M100 34 l14 -12"/>${[[80, 36], [122, 54], [80, 76], [116, 20]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(6 * Math.sin(a * Math.PI / 180)).toFixed(1)}" rx="5" ry="3.5" transform="rotate(${a} ${(6 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(6 * Math.sin(a * Math.PI / 180)).toFixed(1)})" class="pk"/>`).join("")}</g>`).join("")}<ellipse cx="118" cy="98" rx="6" ry="9" class="f"/>`,
rock: `<path d="M30 90 Q26 50 60 40 Q90 20 120 36 Q160 34 168 70 Q176 96 150 104 H50 Q32 104 30 90 Z"/><path d="M70 56 L84 70 M120 50 L110 66"/><path d="M118 104 Q116 116 104 122 Q90 128 70 126 Q40 124 26 132 M128 104 Q134 120 160 124 Q176 126 190 132" class="w"/>`,
torah: `<rect x="40" y="18" width="24" height="112" rx="10"/><rect x="136" y="18" width="24" height="112" rx="10"/><circle cx="52" cy="12" r="8" class="f"/><circle cx="148" cy="12" r="8" class="f"/><rect x="64" y="28" width="72" height="92"/>${[42, 56, 70, 84, 98].map((y) => `<path d="M72 ${y}h22M106 ${y}h22" stroke-dasharray="5 3"/>`).join("")}`,
nest: `<path d="M44 92 Q100 140 156 92"/><path d="M40 92 H160 M48 100 Q100 124 152 100 M58 110 Q100 128 142 110"/><ellipse cx="84" cy="86" rx="10" ry="13"/><ellipse cx="104" cy="84" rx="10" ry="13"/><ellipse cx="124" cy="86" rx="10" ry="13"/><g transform="translate(78 4) scale(.5)"><path d="M40 86 Q70 54 112 64 Q130 40 152 46 Q140 52 140 64 Q170 74 176 96 Q140 96 120 90 Q96 108 60 104 Q44 100 40 86 Z"/><path d="M112 64 Q100 30 70 24 Q86 52 94 66"/><circle cx="148" cy="56" r="4" class="f"/></g>`,
basket: `<path d="M40 74 H160 L146 126 H54 Z"/><path d="M46 92 H154 M50 108 H150 M70 74 L66 126 M100 74 V126 M130 74 L134 126"/><path d="M60 74 Q100 20 140 74"/><circle cx="78" cy="64" r="12" class="pm"/><circle cx="104" cy="58" r="12" class="g"/><circle cx="126" cy="66" r="11" class="f"/>`,
path: `<path d="M20 122 C 60 122 50 90 90 90 S 120 60 150 60 S 170 30 186 26" stroke-dasharray="6 6"/>${[[30, 118], [92, 86], [150, 56]].map(([x, y]) => `<path d="M${x - 12} ${y} L${x} ${y - 18} L${x + 12} ${y} Z"/>`).join("")}<circle cx="186" cy="24" r="6" class="f"/>`,
pomegranate: `<path d="M100 40 C 52 40 40 90 64 116 C 82 134 118 134 136 116 C 160 90 148 40 100 40 Z" class="pm"/><path d="M86 42 L90 24 L98 34 L104 22 L110 34 L116 26 L114 42"/><path d="M76 82 Q86 72 96 80"/>`,
};
const ZDC_PARSHA_MAP = {
בראשית: "creation", נח: "ark", "לך לך": "stars", וירא: "tent", "חיי שרה": "well", תולדות: "well", ויצא: "ladder",
וישלח: "tent", וישב: "coat", מקץ: "sheaves", ויגש: "wagon", ויחי: "crown", שמות: "bush", וארא: "frog", בא: "matzah",
בשלח: "sea", יתרו: "luchos", משפטים: "scales", תרומה: "aron", תצוה: "menorah7", "כי תשא": "luchos", ויקהל: "mishkan",
פקודי: "mishkan", ויקרא: "altar", צו: "altar", שמיני: "altar", תזריע: "dove", מצורע: "dove", "אחרי מות": "incense",
קדושים: "sheaves", אמור: "sheaves", בהר: "mountain", בחקתי: "tree", במדבר: "flags", נשא: "wagon", בהעלתך: "menorah7",
שלח: "grapes", קרח: "staff", חקת: "rock", בלק: "tent", פנחס: "altar", מטות: "path", מסעי: "path", דברים: "torah",
ואתחנן: "luchos", עקב: "pomegranate", ראה: "mountain", שפטים: "scales", "כי תצא": "nest", "כי תבוא": "basket",
נצבים: "torah", וילך: "torah", האזינו: "creation", "וזאת הברכה": "torah",
};
const zdcParshaKey = (s) => String(s).replace(/[^א-ת ]/g, "").split(/\s+/)
.map((w) => w.slice(0, 1) + w.slice(1).replace(/[וי]/g, "")).join("")
.replace(/ך/g, "כ").replace(/ם/g, "מ").replace(/ן/g, "נ").replace(/ף/g, "פ").replace(/ץ/g, "צ");
const ZDC_PARSHA_BY_KEY = Object.fromEntries(Object.entries(ZDC_PARSHA_MAP).map(([k, v]) => [zdcParshaKey(k), v]));
function zdcRand(seed) {
let s = 0;
for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) | 0;
return () => {
s = (s + 0x6d2b79f5) | 0;
let t = Math.imul(s ^ (s >>> 15), 1 | s);
t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}
function zdcThemeHtml(theme, day) {
const rnd = zdcRand(theme.key + day);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const svg = (name, color) => `<svg viewBox="0 0 40 40" style="color:${color}">${ZDC_SYM[name]}</svg>`;
let html = `<div class="tbg"></div>`;
const motif = theme.motif && ZDC_MOTIF[theme.motif];
if (motif) html += `<div class="tmotif">${motif(day)}</div>`;
if (theme.edge === "schach") {
let fronds = "";
for (let i = 0; i < 34; i++) {
const color = pick(["#5d7a36", "#6f8a3e", "#8a8f45", "#a08c4a", "#4d6b30", "#b39a55"]);
fronds += `<i style="left:${((i / 34) * 104 - 2).toFixed(1)}%;top:${(-4 + rnd() * 4).toFixed(1)}%;width:${(50 + rnd() * 34).toFixed(0)}px;transform:rotate(${(rnd() * 70 - 35 + (i % 2 ? 180 : 0)).toFixed(0)}deg)">${svg("frond", color)}</i>`;
}
const pole = (y) => `<b class="pole" style="top:${y}%"></b>`;
let hangs = "";
for (let i = 0; i < 4; i++) {
const item = ["pom", "grapes", "grapes", "pom"][i];
hangs += `<b class="hang" style="left:${[37, 40.5, 59.5, 63][i] + rnd() * 1.5}%;--len:${(4 + rnd() * 5).toFixed(1)}%;animation-delay:-${(rnd() * 6).toFixed(1)}s">${svg(item, "#6b2f7a")}</b>`;
}
html += `<div class="tedge schach">${pole(1)}${fronds}${pole(4.5)}${hangs}</div>`;
} else if (theme.edge === "garland") {
let flowers = "";
for (let i = 0; i < 40; i++) flowers += `<i style="left:${(i / 40) * 102 - 1}%;top:${(Math.sin(i / 2.2) * 1.2 + rnd()).toFixed(1)}%;width:${(26 + rnd() * 22).toFixed(0)}px">${svg(i % 3 ? "flower" : "leaf", pick(i % 3 ? ["#f8bbd0", "#fff59d", "#ce93d8", "#ffffff"] : ["#66bb6a", "#81c784"]))}</i>`;
html += `<div class="tedge garland">${flowers}</div>`;
} else if (theme.edge === "kosel") {
let stones = "";
for (let row = 0; row < 5; row++)
for (let col = -1; col < 12; col++)
stones += `<rect x="${col * 150 + (row % 2) * 75}" y="${row * 58}" width="146" height="54" rx="5" fill="hsl(38 ${12 + rnd() * 10}% ${22 + rnd() * 8}%)"/>`;
html += `<div class="tedge kosel"><svg viewBox="0 0 1600 290" preserveAspectRatio="xMidYMax slice">${stones}</svg></div>`;
} else if (theme.edge === "sea") {
html += `<div class="tedge sea"><svg viewBox="0 0 1600 200" preserveAspectRatio="none">
<path class="w1" d="M0 80 C 200 20 400 140 600 80 S 1000 20 1200 80 S 1500 140 1800 80 V200 H0Z"/>
<path class="w2" d="M0 120 C 200 60 400 180 600 120 S 1000 60 1200 120 S 1500 180 1800 120 V200 H0Z"/></svg></div>`;
} else if (theme.edge === "fire") {
html += `<div class="tedge fire"></div>`;
}
const f = theme.float;
if (f) {
let fl = "";
for (let i = 0; i < f.n; i++) {
const size = (22 + rnd() * 34).toFixed(0);
const dur = (f.move === "drift" ? 7 + rnd() * 8 : f.move === "rise" ? 14 + rnd() * 14 : 12 + rnd() * 12).toFixed(1);
const y = f.move === "drift" ? `top:${(8 + rnd() * 84).toFixed(1)}%;` : "";
const side = rnd() < 0.5 ? rnd() * 12 : 86 + rnd() * 12;
fl += `<i class="fl ${f.move}" style="left:${side.toFixed(1)}%;${y}width:${size}px;height:${size}px;--r:${(rnd() * 720 - 360).toFixed(0)}deg;--x:${(rnd() * 120 - 60).toFixed(0)}px;--o:${(0.3 + rnd() * 0.3).toFixed(2)};animation-duration:${dur}s;animation-delay:-${(rnd() * dur).toFixed(1)}s">${svg(pick(f.items), pick(f.colors))}</i>`;
}
html += `<div class="floats">${fl}</div>`;
}
return html;
}
const arcPoint = (t) => {
const a = Math.PI * (1 - Math.min(1, Math.max(0, t)));
return { x: 500 + 440 * Math.cos(a), y: 300 - 240 * Math.sin(a), a };
};
const arcPath = (t) => {
const end = Math.min(1, Math.max(0, t));
const steps = Math.max(2, Math.ceil(end * 90));
let d = "";
for (let i = 0; i <= steps; i++) {
const p = arcPoint((end * i) / steps);
d += `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}
return d;
};
const esc = (s) =>
String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = (n) => String(n).padStart(2, "0");
const over50 = (v) => (v != null && !isNaN(v) && v > 50 ? `${Math.round(v)}%` : "");
const ZDC_WIND_MIN = { mph: 15, "km/h": 25, "m/s": 7, kn: 13 };
const windText = (speed, gust, min, compact = false) => {
const s = Number(speed);
const g = Number(gust);
if (!(s >= min) && !(g >= min * 1.6)) return "";
if (compact) return `💨${Math.round(s >= min ? s : g)}`;
return `💨${Math.round(s || 0)}${g > s + 5 ? `–${Math.round(g)}` : ""}`;
};
function fcExtras(items, windMin, compact = false) {
const fields = [
["rain", (f) => over50(f.precipitation_probability) && `☂ ${over50(f.precipitation_probability)}`],
["hum", (f) => over50(f.humidity) && `💧${over50(f.humidity)}`],
["wind", (f) => windText(f.wind_speed, f.wind_gust_speed, windMin, compact)],
];
const used = fields.filter(([, get]) => items.some((f) => get(f)));
return items.map((f) => used.map(([cls, get]) => `<em class="${cls}">${get(f) || ""}</em>`).join(""));
}
const wxIcon = (event) => {
const e = String(event || "").toLowerCase();
const map = [[/tornado/, "mdi:weather-tornado"], [/hurricane|tropical/, "mdi:weather-hurricane"], [/thunder/, "mdi:weather-lightning"],
[/flood/, "mdi:home-flood"], [/wind/, "mdi:weather-windy"], [/winter|snow|ice|blizzard|freez|frost/, "mdi:weather-snowy-heavy"],
[/heat/, "mdi:thermometer-high"], [/fog/, "mdi:weather-fog"], [/air quality|smoke/, "mdi:smoke"]];
return (map.find(([re]) => re.test(e)) || [0, "mdi:alert"])[1];
};
const fmtTime = (d) => (d ? `${d.getHours() % 12 || 12}:${pad(d.getMinutes())}` : "--:--");
const fmtWhen = (d, now) =>
`${d.toDateString() !== now.toDateString() ? ZDC_SHORT_DAYS[d.getDay()] + " " : ""}${fmtTime(d)} ${d.getHours() < 12 ? "AM" : "PM"}`;
const fmtCd = (ms) => fmtCountdown(ms).replace(/^00:/, "");
const fmtCountdown = (ms) => {
if (ms < 0) ms = 0;
const s = Math.floor(ms / 1000);
const d = Math.floor(s / 86400);
const hms = `${pad(Math.floor((s % 86400) / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
return d ? `${d}d ${hms}` : hms;
};
function morph(el, html) {
const range = document.createRange();
range.selectNodeContents(el);
morphChildren(el, range.createContextualFragment(html));
}
function morphChildren(from, to) {
const a = [...from.childNodes];
const b = [...to.childNodes];
b.forEach((nb, i) => {
const na = a[i];
if (!na) from.appendChild(nb);
else if (na.nodeType !== nb.nodeType || na.nodeName !== nb.nodeName) from.replaceChild(nb, na);
else if (na.nodeType === 1) {
if (!na.hasAttribute("data-live")) {
for (const { name } of [...na.attributes]) if (!nb.hasAttribute(name)) na.removeAttribute(name);
for (const { name, value } of nb.attributes) if (na.getAttribute(name) !== value) na.setAttribute(name, value);
}
morphChildren(na, nb);
} else if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue;
});
for (let i = b.length; i < a.length; i++) a[i].remove();
}
function parseTime(value, now) {
if (value == null || ZDC_BAD.has(String(value))) return null;
const v = String(value).trim();
if (/^\d{4}-\d{2}-\d{2}T/.test(v)) {
const d = new Date(v);
return isNaN(d) ? null : d;
}
const m = v.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?$/);
if (!m) return null;
let h = Number(m[1]);
if (m[3]) h = (h % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
const d = new Date(now);
d.setHours(h, Number(m[2]), 0, 0);
return d;
}
class ZmanDisplayCard extends HTMLElement {
setConfig(config) {
this._config = { ...ZDC_DEFAULTS, ...(config || {}) };
this._dirty = true;
}
set hass(hass) {
const first = !this._hass;
this._hass = hass;
this._dirty = true;
if (first) {
this._build();
this._render();
this._subscribeForecast();
}
}
getCardSize() {
return 12;
}
getGridOptions() {
return { columns: "full", rows: "auto" };
}
connectedCallback() {
if (!this._timer) this._timer = setInterval(() => this._tick(), 1000);
if (!this._onResize) {
this._onResize = () => this._fit();
window.addEventListener("resize", this._onResize);
this._ro = new ResizeObserver(this._onResize);
this._ro.observe(this);
}
if (this._hass && !this._unsubFc) this._subscribeForecast();
}
_dropForecast() {
for (const p of this._unsubFc || []) p.then((unsub) => unsub && unsub()).catch(() => {});
this._unsubFc = null;
}
disconnectedCallback() {
clearInterval(this._timer);
this._timer = null;
if (this._onResize) {
window.removeEventListener("resize", this._onResize);
this._ro?.disconnect();
this._onResize = null;
}
this._dropForecast();
if (this._conn && this._onReady) this._conn.removeEventListener?.("ready", this._onReady);
this._conn = null;
}
_subscribeForecast(force = false) {
const ent = this._config?.weather;
const conn = this._hass?.connection;
if (!ent || !conn || (this._unsubFc && !force)) return;
this._dropForecast();
if (this._conn !== conn) {
if (this._conn && this._onReady) this._conn.removeEventListener?.("ready", this._onReady);
this._onReady = () => this._subscribeForecast(true);
conn.addEventListener?.("ready", this._onReady);
this._conn = conn;
}
this._fcSubAt = Date.now();
this._fcSeen = {};
const sub = (type, key, entity = ent) =>
conn
.subscribeMessage((msg) => {
if (Array.isArray(msg.forecast) && msg.forecast.length) {
this[key] = msg.forecast;
this._fcSeen[key] = Date.now();
}
this._dirty = true;
}, { type: "weather/subscribe_forecast", entity_id: entity, forecast_type: type })
.catch(() => null);
this._unsubFc = [sub("hourly", "_hourly"), sub("daily", "_daily")];
this._rdaily = {};
for (const r of this._remotes()) {
const key = `_rd_${r.entity}`;
this._unsubFc.push(sub("daily", key, r.entity));
Object.defineProperty(this._rdaily, r.entity, { get: () => this[key] || [], enumerable: true });
}
}
_state(id) {
return id ? this._hass?.states[id] : undefined;
}
_val(id) {
const s = this._state(id);
return s && !ZDC_BAD.has(s.state) ? s.state : "";
}
_on(id) {
return this._state(id)?.state === "on";
}
_isShabbosMode() {
const cfg = this._config;
if (cfg.force_mode === "shabbos") return true;
if (cfg.force_mode === "weekday") return false;
return [].concat(cfg.shabbos_mode || []).some((id) => this._on(id));
}
_zmanim(now) {
return (this._config.zmanim || [])
.map((z) => {
const st = this._state(z.entity);
const raw = z.attribute ? st?.attributes?.[z.attribute] : st?.state;
return { name: z.name || st?.attributes?.friendly_name || z.entity, time: parseTime(raw, now) };
})
.filter((z) => z.time)
.sort((a, b) => a.time - b.time);
}
_build() {
if (!document.getElementById("zdc-fonts2")) {
const link = document.createElement("link");
link.id = "zdc-fonts2";
link.rel = "stylesheet";
link.href =
"https://fonts.googleapis.com/css2?family=Suez+One&family=Outfit:wght@500;600;700;800&family=Frank+Ruhl+Libre:wght@500;700;900&family=Rubik:wght@300;400;500;600;700;800&display=swap";
document.head.appendChild(link);
}
document.fonts?.ready.then(() => this._fit(true));
document.fonts?.addEventListener?.("loadingdone", () => this._fit(true));
const root = this.shadowRoot || this.attachShadow({ mode: "open" });
let stars = "";
for (let i = 0; i < 90; i++) {
const size = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1;
stars += `<i style="left:${(Math.random() * 100).toFixed(2)}%;top:${(Math.random() * 70).toFixed(2)}%;width:${size}px;height:${size}px;animation-delay:${(Math.random() * 6).toFixed(2)}s;animation-duration:${(3 + Math.random() * 5).toFixed(2)}s"></i>`;
}
root.innerHTML = `<style>${ZDC_STYLE}</style>
<div class="stage" id="stage">
<div class="sky">
<div class="layer night"></div><div class="layer dawn"></div>
<div class="layer day"></div><div class="layer dusk"></div>
<div class="layer candle"></div>
<div class="theme" id="theme"></div>
<div class="pmotif" id="pmotif"></div>
<div class="stars">${stars}<b class="shoot"></b></div>
<div class="haze"></div>
</div>
<div class="content">
<div class="banners edge top" id="bannerTop" hidden></div>
<header>
<div class="clock">
<div class="hm"><span id="hm">--:--</span><span class="ss" id="ss">00</span></div>
<div class="gdate" id="gdate"></div>
</div>
<div class="hebrew" id="hebrew"></div>
</header>
<div class="chiprow" id="chiprow" hidden><div class="chipset" id="alerts"></div><div class="chipset heb" id="pills"></div></div>
<div class="banners" id="banner" hidden></div>
<main id="main"></main>
<footer id="foot"></footer>
<div class="banners edge bottom" id="bannerBot" hidden></div>
</div>
</div>`;
this._el = {
stage: root.getElementById("stage"),
hm: root.getElementById("hm"),
ss: root.getElementById("ss"),
gdate: root.getElementById("gdate"),
hebrew: root.getElementById("hebrew"),
alerts: root.getElementById("alerts"),
pills: root.getElementById("pills"),
chiprow: root.getElementById("chiprow"),
banner: root.getElementById("banner"),
bannerTop: root.getElementById("bannerTop"),
bannerBot: root.getElementById("bannerBot"),
main: root.getElementById("main"),
theme: root.getElementById("theme"),
pmotif: root.getElementById("pmotif"),
foot: root.getElementById("foot"),
};
this._html = {};
}
_fit(force = false) {
const stage = this._el?.stage;
const w = this.clientWidth;
if (!stage || !w) return;
const top = Math.max(0, this.getBoundingClientRect().top + window.scrollY);
const h = Number(this._config.height) || Math.max(320, window.innerHeight - top);
const key = `${w}x${h}`;
if (key === this._fitKey && !force) {
const m = this._el.main;
if (`${m.clientWidth}x${m.clientHeight}` !== this._mainKey) this._fitMain();
return;
}
this._fitKey = key;
const aspect = w / h;
const dw = aspect < 1 ? 900 : 1600;
this.style.height = `${h}px`;
stage.style.width = `${dw}px`;
stage.style.height = `${dw / aspect}px`;
stage.style.setProperty("--H", `${dw / aspect}px`);
stage.style.zoom = w / dw;
stage.classList.toggle("portrait", aspect < 1);
this._fitMain();
}
_fitMain() {
const main = this._el?.main;
const child = main?.firstElementChild;
if (!child || child.classList.contains("arcwrap")) return;
const W = main.clientWidth;
const H = main.clientHeight;
this._mainKey = `${W}x${H}`;
if (!W || !H) return;
child.classList.toggle("many", child.querySelectorAll(".sday").length >= 3);
Object.assign(child.style, { position: "absolute", left: "50%", top: "50%", zoom: "", transform: "" });
const hero = child.querySelector(".shab-hero");
const fits = (z) => {
child.style.width = `${W / z}px`;
return child.offsetHeight * z <= H && (!hero || hero.scrollWidth <= hero.clientWidth + 1);
};
let lo = 0.4;
let hi = 1.4;
if (fits(hi)) lo = hi;
else for (let i = 0; i < 8; i++) {
const mid = (lo + hi) / 2;
if (fits(mid)) lo = mid;
else hi = mid;
}
lo = Math.floor(lo * 1000) / 1000;
child.style.width = `${W / lo}px`;
child.style.transform = `translate(-50%, -50%) scale(${lo})`;
}
_set(key, html) {
if (this._html[key] === html) return false;
this._html[key] = html;
morph(this._el[key], html);
return true;
}
_tick() {
if (!this._el) return;
const now = new Date();
if (this._dirty || now.getSeconds() === 0) this._render();
else this._fit();
this._el.hm.textContent = `${now.getHours() % 12 || 12}:${pad(now.getMinutes())}`;
this._el.ss.textContent = pad(now.getSeconds());
this._updateLive(now);
}
_render() {
if (!this._el || !this._hass) return;
this._dirty = false;
const now = new Date();
const since = Date.now() - (this._fcSubAt || 0);
const keys = ["_hourly", "_daily", ...this._remotes().map((r) => `_rd_${r.entity}`)];
const stale = keys.some((k) => {
const seen = this._fcSeen?.[k];
return seen ? Date.now() - seen > 75 * 60000 : since > 5 * 60000;
});
const empty = !(this._hourly || []).some((f) => new Date(f.datetime) > now) || !(this._daily || []).length;
if (this._unsubFc && since > 2 * 60000 && (stale || empty)) this._subscribeForecast(true);
const shabbos = this._isShabbosMode();
const zmanim = this._zmanim(now);
const portrait = this._el.stage.classList.contains("portrait");
const th = this._theme();
this._el.stage.className = `stage ${shabbos ? "shabbos" : ""} phase-${this._phase(now, zmanim)}${portrait ? " portrait" : ""}${th ? ` themed theme-${th.theme.key}` : ""}`;
const themeId = th ? `${th.theme.key}${th.day}` : "";
if (themeId !== this._themeId) {
this._themeId = themeId;
this._set("theme", th ? zdcThemeHtml(th.theme, th.day) : "");
["--a1", "--a2", "--a3"].forEach((v, i) => (th ? this._el.stage.style.setProperty(v, th.theme.acc[i]) : this._el.stage.style.removeProperty(v)));
}
const art = th ? "" : ZDC_PARSHA_BY_KEY[zdcParshaKey(this._parsha().split(/[-–/]| ו(?=[א-ת])/)[0])] || "";
const artSvg = (cls) => `<svg viewBox="0 0 200 140" class="pm-${art} ${cls}">${ZDC_PARSHA_ART[art]}</svg>`;
this._set("pmotif", art ? artSvg("top") + artSvg("big") : "");
this._el.gdate.textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
this._set("hebrew", this._hebrewHtml(now, shabbos));
const alerts = this._alertsHtml();
const pills = this._pillsHtml();
this._set("alerts", alerts);
this._set("pills", pills);
this._el.chiprow.hidden = !alerts && !pills;
let bChanged = false;
for (const [key, pos] of [["banner", "middle"], ["bannerTop", "top"], ["bannerBot", "bottom"]]) {
const html = this._bannerHtml(now, shabbos, pos);
if (this._set(key, html)) bChanged = true;
this._el[key].hidden = !html;
}
if (bChanged) this._fit(true);
const mainChanged = this._set("main", shabbos ? this._shabbosHtml(now) : this._arcHtml(now, zmanim));
this._set("foot", this._footHtml(now));
this._fit(mainChanged);
this._fetchCalEvents();
this._updateLive(now);
}
_phase(now, zmanim) {
if (!zmanim.length) {
const h = now.getHours();
return h < 6 || h >= 20 ? "night" : h < 8 ? "dawn" : h < 18 ? "day" : "dusk";
}
const first = zmanim[0].time;
const last = zmanim[zmanim.length - 1].time;
const len = last - first;
if (now < first || now > last) return "night";
const t = (now - first) / len;
return t < 0.12 ? "dawn" : t < 0.86 ? "day" : "dusk";
}
_pillsHtml() {
const c = this._config;
const pills = [];
const holiday = this._val(c.holiday);
const upcoming = this._on(c.upcoming_yomtov) ? zdcFirstYomTov(this._val(c.upcoming_holiday), holiday) : "";
const rain = this._rainChip();
if (rain) pills.push(rain);
for (const e of this._events(new Date()).filter((x) => x.days === 0))
pills.push([e.icon || (/^\p{Extended_Pictographic}/u.test(e.name) ? "" : "🎉"), /[א-ת]/.test(e.name) ? `${e.name} · היום!` : `${e.name}${e.age ? ` · ${e.age}` : ""} · today!`, "party"]);
if (holiday) pills.push([this._theme()?.theme.key === "chanukah" ? "🕎" : "✨", holiday, "gold"]);
else if (upcoming) pills.push(["⏳", `בקרוב: ${upcoming}`, "mint"]);
if (!holiday && !upcoming && c.holiday_countdown !== false) {
const key = new Date().toDateString();
if (this._hcKey !== key) { this._hcKey = key; this._hc = zdcNextHoliday(new Date()); }
const h = this._hc;
if (h) pills.push(["📅", h.days === 1 ? `${h.name} מחר` : `עוד ${h.days} ימים ל${h.name}`, "mint"]);
}
const m = this._molad();
const mev = this._isMevorchim();
const rcA = this._state(c.rosh_chodesh)?.attributes || {};
const rcStart = new Date(rcA.Window_Start);
const rcSoon = !isNaN(rcStart) && new Date(rcA.Window_End) > new Date() && rcStart - new Date() < 8 * 86400000;
if (this._on(c.rosh_chodesh)) {
const hd = zdcGem(this._val(c.hebrew_date).split(/\s/)[0]) || zdcHebParts(new Date())?.day;
const which = m?.rc.length === 2 ? (hd === 30 ? "א׳ ד" : hd === 1 ? "ב׳ ד" : "") : "";
pills.push(["🌒", `${which}ראש חודש${m ? ` ${m.month}` : ""} · יעלה ויבוא · הלל`, "rc"]);
}
else if (mev && this._isShabbosMode()) pills.push(["🌙", `שבת מברכים${m ? ` חודש ${m.month}` : ""}`, "mevc"]);
else if (m && (mev || this._on(c.upcoming_mevorchim) || rcSoon))
pills.push(["🌙", `${mev ? `שבת מברכים ${m.month} · ` : ""}ר״ח ${m.month} ${m.rc.join(" ו")} · מולד ${m.day} ${m.tod} ${m.time}`, "molad"]);
else if (mev) pills.push(["🌙", "שבת מברכים", "molad"]);
if (this._on(c.kiddush_levana)) pills.push(["🌕", "קידוש לבנה", "levana"]);
if (this._on(c.eruv_tavshilin)) pills.push(["🍲", "עירוב תבשילין היום!", "eruv"]);
const pray = this._tefillaReminders(this._on(c.rosh_chodesh));
if (pray.length) pills.push(["📿", pray.join(" · "), "pray"]);
return pills.map(([i, t, k]) => `<span class="chip pill ${k}" dir="auto">${i ? `${i} ` : ""}${esc(t)}</span>`).join("");
}
_tefillaReminders(rcChip) {
const c = this._config;
const a = this._state(c.special_prayer)?.attributes || {};
const on = (k) => a[k] === true || String(a[k]).toLowerCase() === "true";
const out = [];
const now = new Date();
const p = zdcHebParts(now);
const geshem = this._val(c.morid_geshem);
const matar = this._val(c.tal_umatar);
if (p && /גשם/.test(geshem) && ((p.month === "Tishri" && p.day >= 22) || (p.month === "Heshvan" && p.day < 22))) out.push("מוריד הגשם");
if (p && /טל/.test(geshem) && ((p.month === "Nisan" && p.day >= 15) || (p.month === "Iyar" && p.day < 15))) out.push("מוריד הטל · ותן ברכה");
if (/טל ומטר/.test(matar) && ((now.getMonth() === 11 && now.getDate() >= 4) || (now.getMonth() === 0 && now.getDate() <= 4))) out.push("ותן טל ומטר");
if (on("עשרת ימי תשובה") && a['עשי"ת']) out.push(a['עשי"ת']);
if (on("יעלה ויבוא") && !rcChip) out.push("יעלה ויבוא");
if (on("על הניסים") || on("על הניסים - בימי מרדכי") || on("על הניסים - בימי מתתיהו")) out.push("על הניסים");
if (on("הלל השלם") && !rcChip) out.push("הלל השלם");
else if (on("הלל") && !rcChip) out.push("חצי הלל");
for (const k of ["עננו", "נחם", "אתה חוננתנו", "אתה יצרת", "פרשת המן", "אין אומרים ויהי נועם/ואתה קדוש"]) if (on(k)) out.push(k);
if (a["הושענות היום"]) out.push(`הושענות: ${a["הושענות היום"]}`);
return out;
}
_readingHtml() {
const c = this._config;
const cards = [];
const kh = this._state(c.krias_hatorah)?.attributes || {};
const clean = (s) => String(s || "").split(/\s*[•+]\s*/).map((x) => x.replace(/\s*\(פרשת השבוע\)|\s*\(מנחה דשבת\)/g, "").replace(/^[^-–]+\s[-–]\s/, "").trim()).filter(Boolean);
const shach = clean(kh.Shacharis_Source);
const mincha = clean(kh.Mincha_Source);
const haf = this._val(c.haftorah);
if (shach.length) {
const n = Number(kh.Sefer_Torah_Count) || 1;
cards.push(`<div><h4>📜 קריאת התורה${n > 1 ? ` · ${n} ספרי תורה` : ""}</h4><b>${shach.map(esc).join("<br>")}</b>${
haf && kh.Shacharis_Has_Haftorah !== false ? `<small>הפטרה: ${esc(haf)}</small>` : ""}${mincha.length ? `<small>מנחה: ${mincha.map(esc).join(", ")}</small>` : ""}</div>`);
} else if (haf) cards.push(`<div><h4>📜 הפטרה</h4><b>${esc(haf)}</b></div>`);
const avos = this._state(c.perek_avos)?.attributes?.chapter_label;
if (avos) cards.push(`<div><h4>📖 פרקי אבות</h4><b>${esc(avos)}</b></div>`);
const ya = this._state(c.yahrzeit)?.attributes || {};
const names = Object.keys(ya).filter((k) => /^יארצייט \d+$/.test(k)).sort((x, y) => parseInt(x.split(" ")[1]) - parseInt(y.split(" ")[1])).map((k) => {
const t = String(ya[k]);
const first = t.split(/\s+בן\s+/)[0];
const place = (t.match(/\)\s+(מ[^\s]+)/) || [])[1];
return first === t ? (t.length > 40 ? `${t.slice(0, 38)}…` : t) : place ? `${first} ${place}` : first;
});
if (names.length) cards.push(`<div class="yz"><h4>🕯️ יארצייט</h4>${names.slice(0, 4).map((n) => `<small>${esc(n)}</small>`).join("")}</div>`);
return cards.length ? `<div class="sinfo">${cards.join("")}</div>` : "";
}
_specialShabbos(title) {
const a = this._state(this._config.special_shabbos)?.attributes || {};
return Object.keys(a).filter((k) => k.startsWith("שבת ") && k !== "שבת מברכים" && String(a[k]).toLowerCase() === "true" && !title.includes(k))
.concat(String(a["פורים משולש"]).toLowerCase() === "true" ? ["פורים משולש"] : []);
}
_isMevorchim() {
const c = this._config;
return this._on(c.shabbos_mevorchim) || String(this._state(c.special_shabbos)?.attributes?.["שבת מברכים"]).toLowerCase() === "true";
}
_molad() {
const a = this._state(this._config.molad)?.attributes;
if (!a || a.Hours == null) return null;
const short = { זונטאג: "א׳", מאנטאג: "ב׳", דינסטאג: "ג׳", מיטוואך: "ד׳", דאנערשטאג: "ה׳", פרייטאג: "ו׳", שבת: "ש״ק", "שבת קודש": "ש״ק" };
const [, dayLong = a.Day, tod = ""] = String(a.Hebrew || "").match(/^מולד\s+(.+?)\s+(\S+),/) || [];
return {
month: a.Month_Name || "",
day: short[a.Day] || a.Day,
dayLong,
tod,
time: `${a.Hours}:${pad(a.Minutes)}`,
chalakim: Number(a.Chalakim) || 0,
rc: (a.Rosh_Chodesh_Days || []).map((d) => short[d] || d),
rcLong: (String(a.Full_Molad_Hebrew || "").split("ראש חודש,")[1] || "").trim(),
};
}
_rainChip() {
const c = this._config;
const k = c.sukkah || {};
const sukkos = this._theme()?.theme.key === "sukkos" || [k.lights_automation, k.heaters_automation].some((a) => a && this._on(a));
if (!sukkos || k.rain_alert === false) return null;
const now = new Date();
const say = k.rain_text || "פארמאכן די שלאק!";
if (["rainy", "pouring", "lightning-rainy", "hail", "snowy-rainy", "snowy"].includes(this._state(c.weather)?.state))
return ["☔", `${say} · עס רעגנט`, "rain"];
const min = Number(k.rain_chance ?? 50);
const hrs = Number(k.rain_hours ?? 3);
const f = (this._hourly || []).find((x) => {
const t = new Date(x.datetime);
return t > now - 3600000 && t < now.getTime() + hrs * 3600000 && Number(x.precipitation_probability) >= min;
});
if (!f) return null;
const t = new Date(f.datetime);
const when = t <= now ? "יעצט" : `אום ${fmtTime(t)}`;
return ["☔", `${say} · ${Math.round(f.precipitation_probability)}% רעגן ${when}`, "rain"];
}
_hebrewHtml(now, shabbos) {
const c = this._config;
const daf = this._val(c.daf_yomi);
const name = this._shabbosName();
const show = name && !(shabbos && this._shabbosTitle().includes(name.replace(/^שבת\s+/, "")));
return `
<div class="hdate">${esc(this._val(c.hebrew_date))}</div>
${show ? `<div class="hparsha">${esc(name)}</div>` : ""}
<div class="hday">${ZDC_HEB_DAYS[now.getDay()]}${daf ? ` <span class="dot">•</span> דף היומי <b>${esc(daf)}</b>` : ""}</div>`;
}
_parsha() {
const c = this._config;
return (this._val(c.parsha) || this._val(c.parsha_fallback)).replace(/^\s*פרשת\s+/, "").trim();
}
_shabbosName() {
const c = this._config;
const parsha = this._parsha();
if (parsha) return `פרשת ${parsha}`;
if (!this._on(c.upcoming_yomtov) && !this._val(c.holiday)) return "";
const name = zdcFirstYomTov(this._val(c.holiday) || this._val(c.upcoming_holiday));
return name ? `שבת ${name}` : "";
}
_shabbosTitle() {
const c = this._config;
const holiday = zdcFirstYomTov(this._val(c.holiday));
if (holiday) return holiday;
const parsha = this._parsha();
if (parsha) return `שבת פרשת ${parsha}`;
const upcoming = this._on(c.upcoming_yomtov) && zdcFirstYomTov(this._val(c.upcoming_holiday));
return upcoming || "שבת קודש";
}
_theme() {
const c = this._config;
if (c.holiday_themes === false) return null;
const attrs = this._state(c.holiday)?.attributes || {};
const isOn = (k) => String(attrs[k]).toLowerCase() === "true";
const theme = c.theme ? ZDC_THEMES.find((t) => t.key === c.theme) : ZDC_THEMES.find((t) => t.on.some(isOn));
if (!theme) return null;
let day = 0;
if (theme.key === "chanukah") {
const nights = ["א׳ דחנוכה", "ב׳ דחנוכה", "ג׳ דחנוכה", "ד׳ דחנוכה", "ה׳ דחנוכה", "ו׳ דחנוכה", "ז׳ דחנוכה", "זאת חנוכה"];
day = Number(c.theme_day) || nights.findIndex(isOn) + 1 || (isOn("ערב חנוכה") ? 0 : 1);
}
return { theme, day };
}
_bannerHtml(now, shabbos, pos = "middle") {
const when = (v) => (v ? new Date(String(v).includes("T") || String(v).includes(" ") ? v : `${v}T00:00:00`) : null);
return [].concat(this._config.banners || [])
.filter((b) => {
if (!b || !b.text || (b.position || "middle") !== pos) return false;
if (shabbos && b.shabbos === false) return false;
const from = when(b.from);
const until = when(b.until);
return !(from && now < from) && !(until && now >= until);
})
.map((b) => {
const e = b.emoji ?? "🎉";
const conf = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 2).toFixed(1)}%;animation-delay:-${((i * 1.37) % 5).toFixed(2)}s;background:${["#ffd54f", "#ff6ec7", "#4dd0e1", "#ffffff", "#69f0ae", "#b388ff"][i % 6]}"></i>`).join("");
return `<div class="banner" dir="auto">${conf}<span class="bt${/[א-ת]/.test(b.text) ? " heb" : ""}">${e ? `<span class="be">${esc(e)}</span>` : ""}${esc(b.text)}${e ? `<span class="be">${esc(e)}</span>` : ""}</span></div>`;
})
.join("");
}
_alertsHtml() {
const items = (this._config.alerts || []).filter((a) => {
const st = this._state(a.entity);
if (!st) return false;
if (a.state !== undefined) return [].concat(a.state).map(String).includes(st.state);
if (a.state_not !== undefined) return ![].concat(a.state_not).map(String).includes(st.state) && !ZDC_BAD.has(st.state);
if (a.below !== undefined) return !ZDC_BAD.has(st.state) && Number(st.state) < Number(a.below);
return st.state === "on";
});
const wx = this._weatherAlerts().map((w) => `<span class="chip alert wx ${w.severe ? "red" : "amber"}"><ha-icon icon="${w.icon}"></ha-icon>${esc(w.event)}${w.until ? ` <b>until ${esc(w.until)}</b>` : ""}</span>`);
const sk = this._sukkahChips();
if (!items.length && !wx.length && !sk) return "";
return wx.join("") + sk + `${items
.map((a) => {
const extra = a.value_entity ? this._val(a.value_entity) : a.show_state ? this._val(a.entity) : "";
const vs = a.value_entity ? this._state(a.value_entity) : a.show_state ? this._state(a.entity) : null;
const unit = vs?.attributes?.unit_of_measurement || "";
const pretty = /^[a-z0-9_]+$/.test(extra) && isNaN(extra) ? extra.replace(/_/g, " ") : extra;
let value = extra ? `${pretty}${unit ? (unit === "%" ? "" : " ") + unit : ""}` : "";
const end = vs?.attributes?.device_class === "timestamp" && extra ? new Date(extra) : null;
if (end && !isNaN(end)) {
if (end <= new Date()) value = "";
else return `<span class="chip alert ${esc(a.color || "amber")}"><ha-icon icon="${esc(a.icon || "mdi:alert-circle")}"></ha-icon>${esc(a.name || "")} <b class="cd" data-t="${end.getTime()}">${fmtCd(end - new Date())}</b></span>`;
} else if (unit === "min" && !isNaN(parseFloat(extra))) {
const m = Math.round(parseFloat(extra));
value = `${Math.floor(m / 60)}:${pad(m % 60)}`;
}
return `<span class="chip alert ${esc(a.color || "amber")}"><ha-icon icon="${esc(a.icon || "mdi:alert-circle")}"></ha-icon>${esc(a.name || "")}${value ? ` <b>${esc(value)}</b>` : ""}</span>`;
})
.join("")}`;
}
_sukkahChips() {
const k = this._config.sukkah || {};
const now = new Date();
const chip = (cls, icon, html) => `<span class="chip alert ${cls}"><ha-icon icon="${icon}"></ha-icon>${html}</span>`;
const cd = (d) => `<b class="cd" data-t="${d.getTime()}">${fmtCd(d - now)}</b>`;
const active = (a) => !a || this._on(a);
let out = "";
const ls = this._state(k.light_schedule);
if (ls && active(k.lights_automation)) {
const next = ls.attributes?.next_event ? new Date(ls.attributes.next_event) : null;
const on = ls.state === "on";
if (next && !isNaN(next)) out += chip("sukl", "mdi:string-lights", `Sukkah lights ${on ? "off" : "on"} <b>${fmtWhen(next, now)}</b>`);
else if (on) out += chip("sukl", "mdi:string-lights", "Sukkah lights on");
}
const hs = this._state(k.heater_schedule);
if (hs && active(k.heaters_automation)) {
const ts = (id) => {
const t = this._state(id)?.attributes?.timestamp;
return t ? new Date(t * 1000) : null;
};
const heating = [].concat(k.heaters || []).some((h) => this._on(h));
const next = hs.attributes?.next_event ? new Date(hs.attributes.next_event) : null;
const below = Number(k.below ?? 63);
const temp = Number(this._state(k.temperature || this._config.weather)?.attributes?.temperature);
const warm = isNaN(temp) || temp >= below;
const tempWhy = isNaN(temp) ? "no temp reading" : `now ${Math.round(temp)}°, heats below ${below}°`;
const offDue = ts(k.off_due);
const rest = ts(k.rest_until);
let html = "";
const onMin = Number(k.on_minutes ?? 20);
const restMin = Number(k.rest_minutes ?? 10);
if (heating && offDue && offDue > now) {
const nextOn = new Date(offDue.getTime() + restMin * 60000);
const then = next && nextOn < next
? (warm ? `next only if below ${below}°` : `next on ${fmtWhen(nextOn, now)}`)
: `window ends ${next ? fmtWhen(next, now) : ""}`;
html = `Heaters on until <b>${fmtWhen(offDue, now)}</b> <small>(${cd(offDue)} left) · ${then} · ${onMin} on / ${restMin} rest</small>`;
} else if (heating) html = `Heaters on <small>${onMin}-min limit</small>`;
else if (hs.state === "on" && warm) html = `Heaters waiting <small>${tempWhy}${next ? ` · window ends ${fmtWhen(next, now)}` : ""}</small>`;
else if (hs.state === "on" && rest && rest > now) html = `Heaters back on <b>${fmtWhen(rest, now)}</b> <small>(in ${cd(rest)}) · ${restMin}-min rest</small>`;
else if (hs.state === "on") html = `Heaters starting`;
else if (next && !isNaN(next)) html = `Heaters next <b>${fmtWhen(next, now)}</b> <small>${warm ? `only if below ${below}° · now ${isNaN(temp) ? "--" : Math.round(temp)}°` : "heat window"}</small>`;
if (html) out += chip(`sukh${heating ? " hot" : ""}`, "mdi:radiator", html);
}
return out;
}
_weatherAlerts() {
const c = this._config;
const list = this._state(c.nws_alerts)?.attributes?.Alerts;
if (Array.isArray(list)) {
const now = new Date();
return list.map((al) => {
const sev = String(al.Severity || "").toLowerCase();
const end = new Date(al.Ends || al.Expires || "");
let until = "";
if (!isNaN(end)) {
until = `${fmtTime(end)} ${end.getHours() < 12 ? "AM" : "PM"}`;
if (end.toDateString() !== now.toDateString()) until = `${ZDC_SHORT_DAYS[end.getDay()]} ${until}`;
}
return { event: al.Event || al.Headline || "Weather alert", severe: sev === "extreme" || sev === "severe", until, icon: wxIcon(al.Event) };
});
}
const wa = this._val(c.weather_alert);
if (!wa || wa === "off") return [];
return wa.split("•").map((e) => e.trim()).filter(Boolean).map((e) => ({ event: e, severe: true, until: "", icon: wxIcon(e) }));
}
_arcHtml(now, zmanim) {
if (zmanim.length < 2) return `<div class="empty">Configure at least two zmanim to draw the day arc.</div>`;
const first = zmanim[0].time;
const len = zmanim[zmanim.length - 1].time - first;
const next = zmanim.find((z) => z.time > now);
let prev = null;
const marks = zmanim
.map((z) => {
const p = arcPoint((z.time - first) / len);
const dx = Math.cos(p.a);
const dy = -Math.sin(p.a);
const place = (o) => [p.x + dx * (o + 50 * Math.abs(dx) * Math.sign(o)), p.y + dy * o - 8];
let off = 38;
let [lx, ly] = place(off);
if (prev && Math.hypot(lx - prev.x, ly - prev.y) < 120) {
off = -80;
[lx, ly] = place(off);
}
prev = { x: lx, y: ly };
const past = z.time <= now;
const isNext = next && z === next;
return `<g class="mark ${past ? "past" : ""} ${isNext ? "next" : ""}">
<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${(p.x + dx * (off - 16 * Math.sign(off))).toFixed(1)}" y2="${(p.y + dy * (off - 16 * Math.sign(off))).toFixed(1)}" class="lead"/>
<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isNext ? 9 : 6}"></circle>
<text x="${lx.toFixed(1)}" y="${(ly - 14).toFixed(1)}" class="lname">${esc(z.name)}</text>
<text x="${lx.toFixed(1)}" y="${(ly + 12).toFixed(1)}" class="ltime">${fmtTime(z.time)}</text>
</g>`;
})
.join("");
return `
<div class="arcwrap">
<svg viewBox="-110 -20 1220 350" class="arc" preserveAspectRatio="xMidYMid meet">
<defs>
<linearGradient id="zdcProg" x1="0" x2="1">
<stop offset="0" stop-color="#ff9a5a"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff7b54"/>
</linearGradient>
<radialGradient id="zdcSun"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#ffd76a"/><stop offset="1" stop-color="#ff9b3d"/></radialGradient>
<filter id="zdcGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<line x1="20" y1="300" x2="980" y2="300" class="horizon"/>
<path d="${arcPath(1)}" class="track"/>
<path id="prog" d="M60 300" class="prog" data-live/>
${marks}
<g id="sun" class="sun" data-live>
<circle r="46" class="sunglow" filter="url(#zdcGlow)"></circle>
<g class="rays">${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-40" width="4" height="12" rx="2" transform="rotate(${i * 30})"/>`).join("")}</g>
<circle r="20" fill="url(#zdcSun)"></circle>
</g>
<g id="moon" class="moon" transform="translate(500 110)" data-live>
<circle r="40" class="moonglow" filter="url(#zdcGlow)"></circle>
<path d="M 12 -26 A 28 28 0 1 0 12 26 A 22 22 0 1 1 12 -26 Z"></path>
</g>
</svg>
<div class="nextbox">
${next
? `<div class="nlabel">הזמן הבא</div><div class="nname">${esc(next.name)}</div>
<div class="ncount" id="ncd" data-t="${next.time.getTime()}">--:--:--</div>
<div class="nat">at ${fmtTime(next.time)}</div>`
: `<div class="nname">לילה טוב</div><div class="nat">${esc(zmanim[zmanim.length - 1].name)} ${fmtTime(zmanim[zmanim.length - 1].time)}</div>`}
</div>
</div>`;
}
_shabbosHtml(now) {
const c = this._config;
const sched = this._state(c.shul_schedule);
const title = this._shabbosTitle();
const erev = parseTime(this._val(c.candle_lighting), now);
const motzi = parseTime(this._val(c.havdalah), now);
const shkia = c.shkia ? parseTime(this._val(c.shkia), now) : null;
const target = erev && erev > now ? ["הדלקת נרות בעוד", erev]
: shkia && shkia > now && (!erev || shkia - erev < 6 * 3600000) ? ["שקיעה בעוד", shkia] : null;
const mol = this._isMevorchim() ? this._molad() : null;
const extra = (c.shabbos_zmanim || [])
.map((z) => ({ name: z.name || this._state(z.entity)?.attributes?.friendly_name || z.entity, time: parseTime(this._val(z.entity), now) }))
.filter((z) => z.time);
const days = [...(sched?.attributes?.days || [])].sort((a, b) => (a.day_order ?? 0) - (b.day_order ?? 0));
const spec = this._specialShabbos(title);
const flame = (x) => `<g transform="translate(${x} 0)">
<ellipse cx="0" cy="40" rx="46" ry="60" class="halo"/>
<path class="flame" d="M0 0 C 14 18 16 34 0 52 C -16 34 -14 18 0 0 Z"/>
<path class="flame core" d="M0 22 C 6 30 6 40 0 50 C -6 40 -6 30 0 22 Z"/>
<rect x="-3" y="48" width="6" height="10" rx="2" class="wick"/>
<rect x="-20" y="58" width="40" height="150" rx="8" class="wax"/>
<rect x="-32" y="206" width="64" height="16" rx="6" class="holder"/>
</g>`;
return `
<div class="shab" data-live>
<div class="shab-hero">
<svg viewBox="0 0 300 230" class="candles">${flame(95)}${flame(205)}</svg>
<div class="stitle${title.length > 9 ? " long" : ""}">${esc(title)}</div>
${spec.length ? `<div class="sspec">${spec.map((s) => `<span>${esc(s)}</span>`).join("")}</div>` : ""}
<div class="stimes">
<div class="st"><span>🕯️ הדלקת נרות</span><b>${fmtTime(erev)}</b><small>${erev ? ZDC_HEB_DAYS[erev.getDay()] : ""}</small></div>
${shkia ? `<div class="st sk"><span>🌇 שקיעה</span><b>${fmtTime(shkia)}</b><small>${ZDC_HEB_DAYS[shkia.getDay()]}</small></div>` : ""}
<div class="st"><span>🍷 מוצאי</span><b>${fmtTime(motzi)}</b><small>${motzi ? ZDC_HEB_DAYS[motzi.getDay()] : ""}</small></div>
</div>
${extra.length ? `<div class="szm">${extra.map((z) => `<div><span>${esc(z.name)}</span><b>${fmtTime(z.time)}</b></div>`).join("")}</div>` : ""}
${target ? `<div class="scd"><span>${target[0]}</span><b id="scd" data-t="${target[1].getTime()}">--:--:--</b></div>` : ""}
${mol ? `<div class="mev"><div class="mevt">🌙 שבת מברכים חודש ${esc(mol.month)}</div>
${mol.rcLong ? `<div class="mevl"><span>ראש חודש</span><b>${esc(mol.rcLong)}</b></div>` : ""}
<div class="mevl"><span>המולד</span><b>${esc(mol.dayLong)} ${esc(mol.tod)}</b><b class="mtime">${mol.time}</b>${mol.chalakim ? `<b>ו־${mol.chalakim} חלקים</b>` : ""}</div></div>` : ""}
</div>
<div class="scol"><div class="sched" style="--days:${Math.min(Math.max(days.length, 1), 4)}">
${days.length
? days
.map(
(d) => `<section class="sday${days.length === 1 && (d.zmanim || []).length > 5 ? " split" : ""}">
<h3>${esc(d.day_label)}</h3>
<div class="srows">${(d.zmanim || [])
.map(
(z) => {
const time = String(z.time || "").replace(/\s*[AP]\.?M\.?/gi, "").trim();
const notes = String(z.notes || "").split(/[;\n]/).map((n) => n.trim()).filter(Boolean);
return `<div class="srow"><span class="sname">${esc(z.name)}</span><b class="stime" dir="auto">${esc(time)}</b>${
notes.length ? `<div class="snotes">${notes.map((n) => `<span>${esc(n)}</span>`).join("")}</div>` : ""}</div>`;
}
)
.join("")}</div>
</section>`
)
.join("")
: `<div class="empty">אין זמנים</div>`}
</div>${this._readingHtml()}</div>
</div>`;
}
_footHtml(now) {
const c = this._config;
const tiles = [];
const shabbos = this._isShabbosMode();
const events = this._events(now).slice(0, shabbos ? Math.min(3, c.events_max || 3) : c.events_max || 6);
const tight = shabbos && events.length > 0;
const w = this._state(c.weather);
if (w) {
const a = w.attributes || {};
const icon = zdcWxIcon;
const hours = (this._hourly || []).filter((f) => new Date(f.datetime) > now).slice(0, tight ? Math.min(8, c.forecast_hours) : c.forecast_hours);
const days = (this._daily || []).slice(0, tight ? Math.min(5, c.forecast_days) : c.forecast_days);
const today = days[0];
const windMin = Number(c.wind_threshold) || ZDC_WIND_MIN[a.wind_speed_unit] || 15;
const hx = fcExtras(hours, windMin, true);
const dx = fcExtras(days, windMin);
const wind = windText(a.wind_speed, a.wind_gust_speed, windMin);
const severe = this._weatherAlerts().filter((x) => x.severe);
tiles.push(`<div class="tile weather${severe.length ? " warn" : ""}">
${severe.length ? `<div class="wxwarn"><ha-icon icon="${severe[0].icon}"></ha-icon>${severe.map((x) => esc(x.event) + (x.until ? ` <b>until ${esc(x.until)}</b>` : "")).join(" · ")}</div>` : ""}
<div class="wnow">
<ha-icon icon="${icon(w.state)}"></ha-icon>
<div><div class="wtemp">${a.temperature != null ? Math.round(a.temperature) : "--"}°</div>
<div class="wcond">${esc(String(w.state).replace("partlycloudy", "partly cloudy").replace(/-/g, " "))}${a.humidity != null ? ` · 💧${Math.round(a.humidity)}%` : ""}${wind ? ` · <span class="wwind">${wind} ${esc(a.wind_speed_unit || "")}</span>` : ""}</div></div>
${today ? `<div class="whilo"><span>▲ ${Math.round(today.temperature)}°</span><span>▼ ${Math.round(today.templow ?? today.temperature)}°</span></div>` : ""}
</div>
${hours.length ? `<div class="hours">${hours
.map((f, i) => {
const d = new Date(f.datetime);
return `<div class="hr"><small>${d.getHours() % 12 || 12}${d.getHours() < 12 ? "a" : "p"}</small><ha-icon icon="${icon(f.condition)}"></ha-icon><b>${Math.round(f.temperature)}°</b>${hx[i]}</div>`;
})
.join("")}</div>` : ""}
${days.length ? `<div class="days">${days
.map((f, i) => {
const d = new Date(f.datetime);
const low = f.templow ?? f.temperature;
return `<div class="dy"><span class="dn">${i === 0 ? "Today" : ZDC_SHORT_DAYS[d.getDay()]}</span><ha-icon icon="${icon(f.condition)}"></ha-icon>
<span class="dhi">${Math.round(f.temperature)}°</span>
<span class="bar"></span>
<span class="dlo">${Math.round(low)}°</span>
${dx[i]}</div>`;
})
.join("")}</div>` : ""}
${this._tickerHtml(hours, days, icon, hx, dx)}
</div>`);
}
const cities = this._remotes().map((r) => this._remoteHtml(r)).join("");
if ((c.rooms || []).length) {
const cols = Math.ceil(c.rooms.length / (c.rooms.length > 4 ? 2 : 1));
tiles.push(`<div class="tile rooms${cities ? " has-cities" : ""}" style="--cols:${cols};--n:${c.rooms.length}"><div class="rgrid">${c.rooms
.map((r) => {
const t = parseFloat(this._val(r.entity));
const h = parseFloat(this._val(r.humidity));
const cls = isNaN(t) ? "na" : t < 66 ? "cold" : t < 73 ? "ok" : t < 77 ? "warm" : "hot";
let mode = "";
if (r.climate) {
const cl = this._state(r.climate);
const st = cl?.state;
const modeIcons = { cool: "❄️", heat: "🔥", dry: "💨", fan_only: "🌀", auto: "♻️", heat_cool: "♻️" };
mode = !cl || ZDC_BAD.has(st)
? `<em class="mode off">offline</em>`
: st === "off"
? `<em class="mode off">off</em>`
: `<em class="mode on">${modeIcons[st] || ""} ${cl.attributes?.temperature != null ? Math.round(cl.attributes.temperature) + "°" : esc(st)}</em>`;
}
return `<div class="room ${cls}"><ha-icon icon="${esc(r.icon || "mdi:thermometer")}"></ha-icon><span>${esc(r.name)}</span><b>${isNaN(t) ? "--" : Math.round(t)}°</b>${isNaN(h) ? "" : `<small>${Math.round(h)}%</small>`}${mode}</div>`;
})
.join("")}</div>${cities ? `<div class="cities">${cities}</div>` : ""}</div>`);
}
if (events.length) {
tiles.push(`<div class="tile events">${events
.map(
(e, i) => `<div class="ev c${i % 4}"><div class="evn">${e.days === 0 ? "🎉" : e.days}<small>${e.days === 0 ? "TODAY" : e.days === 1 ? "DAY" : "DAYS"}</small></div>
<div class="evt"><b>${esc(e.icon || "")} ${esc(e.name)}</b><small>${e.when.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · <span class="evh" dir="rtl">${esc(zdcHebLabel(e.when))}</span>${e.age ? ` · ${e.age}` : ""}</small></div></div>`
)
.join("")}</div>`);
}
return `<div class="tiles n${tiles.length}">${tiles.join("")}</div>`;
}
_events(now) {
const c = this._config;
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const ck = this._evCache;
if (ck && ck.day === today.getTime() && ck.cal === this._calEvents && ck.cfg === c.events) return ck.list;
const list = [...(c.events || []), ...(this._calEvents || [])]
.map((e) => {
const heb = zdcParseHebDate(e.hebrew || e.note);
let when = heb && zdcNextHebDate(heb, today);
if (!when) {
const parts = String(e.date).split("-").map(Number);
if (parts.length === 2) {
when = new Date(now.getFullYear(), parts[0] - 1, parts[1]);
if (when < today) when = new Date(now.getFullYear() + 1, parts[0] - 1, parts[1]);
} else when = new Date(parts[0], parts[1] - 1, parts[2]);
}
const since = Number((String(e.note || e.year || "").match(/\b(19|20)\d{2}\b/) || [])[0]);
const yrs = since ? when.getFullYear() - since : 0;
const age = yrs > 0 ? (/birthday|הולדת|געבורטסטאג/i.test(e.name) ? `turns ${yrs}` : `${yrs} years`) : "";
return { ...e, days: Math.round((when - today) / 86400000), when, age };
})
.filter((e) => e.days >= 0 && !isNaN(e.days))
.sort((a, b) => a.days - b.days);
this._evCache = { day: today.getTime(), cal: this._calEvents, cfg: c.events, list };
return list;
}
_fetchCalEvents() {
const cal = this._config.events_calendar;
if (!cal || !this._hass?.callApi || this._calBusy) return;
const now = new Date();
const day = now.toDateString();
if (this._calDay === day && Date.now() - (this._calAt || 0) < 3600000) return;
this._calBusy = true;
const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const end = new Date(start.getTime() + 400 * 86400000);
this._hass
.callApi("GET", `calendars/${cal}?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`)
.then((list) => {
const next = new Map();
for (const e of list || []) {
const date = String(e.start?.date || e.start?.dateTime || "").slice(0, 10);
const key = e.uid || e.summary;
if (date && (!next.has(key) || date < next.get(key).date)) next.set(key, { name: e.summary || "", date, note: e.description || "" });
}
this._calEvents = [...next.values()];
this._calAt = Date.now();
})
.catch(() => { this._calAt = Date.now() - 55 * 60000; /* try again in 5 minutes */ })
.finally(() => { this._calDay = day; this._calBusy = false; this._dirty = true; });
}
_remotes() {
return [].concat(this._config.remote_weather || []).filter((r) => r && r.entity);
}
_remoteHtml(r) {
const st = this._state(r.entity);
if (!st || ZDC_BAD.has(st.state)) return "";
const icon = zdcWxIcon;
const a = st.attributes || {};
const days = this._rdaily?.[r.entity] || [];
const today = days[0];
const hl = (f) => `<span class="rhi">${Math.round(f.temperature)}°</span><span class="rlo">${Math.round(f.templow ?? f.temperature)}°</span>`;
const nd = days.slice(1, 6);
const next = nd.map((f) =>
`<div class="rday"><small>${ZDC_SHORT_DAYS[new Date(f.datetime).getDay()]}</small><ha-icon icon="${icon(f.condition)}"></ha-icon><span class="rhi">${Math.round(f.temperature)}°</span><span class="rlo">${Math.round(f.templow ?? f.temperature)}°</span></div>`).join("");
return `<div class="city">
<div class="rname">${esc(r.emoji || "")} ${esc(r.name || a.friendly_name || "")}</div>
<div class="rnow"><ha-icon icon="${icon(st.state)}"></ha-icon><b>${a.temperature != null ? Math.round(a.temperature) : "--"}°</b>${today ? `<span class="rhl">${hl(today)}</span>` : ""}</div>
${next ? `<div class="rdays" style="--rn:${nd.length}">${next}</div>` : ""}
</div>`;
}
_tickerHtml(hours, days, icon, hx, dx) {
if (!hours.length && !days.length) return "";
const row = (label, items) =>
items.length ? `<div class="frow"><span class="tlabel">${label}</span><div class="fitems" style="--n:${items.length}">${items.join("")}</div></div>` : "";
const hourItems = hours.map((f, i) => {
const d = new Date(f.datetime);
return `<span class="ti"><small>${d.getHours() % 12 || 12}${d.getHours() < 12 ? "a" : "p"}</small><ha-icon icon="${icon(f.condition)}"></ha-icon><b>${Math.round(f.temperature)}°</b>${hx[i]}</span>`;
});
const dayItems = days.map((f, i) => {
const d = new Date(f.datetime);
return `<span class="ti"><small>${i === 0 ? "Today" : ZDC_SHORT_DAYS[d.getDay()]}</small><ha-icon icon="${icon(f.condition)}"></ha-icon><b>${Math.round(f.temperature)}°<i>${Math.round(f.templow ?? f.temperature)}°</i></b>${dx[i]}</span>`;
});
return `<div class="ticker">${row("Hourly", hourItems)}${row("7 days", dayItems)}</div>`;
}
_updateLive(now) {
const root = this.shadowRoot;
if (!root) return;
for (const id of ["ncd", "scd"]) {
const el = root.getElementById(id);
if (el) el.textContent = fmtCountdown(Number(el.dataset.t) - now);
}
for (const el of root.querySelectorAll(".cd")) {
const left = Number(el.dataset.t) - now;
if (left <= 0) this._dirty = true;
el.textContent = fmtCd(left);
}
const sun = root.getElementById("sun");
if (!sun) return;
const zmanim = this._zmanim(now);
if (zmanim.length < 2) return;
const first = zmanim[0].time;
const t = (now - first) / (zmanim[zmanim.length - 1].time - first);
const day = t >= 0 && t <= 1;
const p = arcPoint(t);
sun.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
sun.style.opacity = day ? 1 : 0;
root.getElementById("moon").style.opacity = day ? 0 : 1;
root.getElementById("prog").setAttribute("d", arcPath(t));
}
}
const ZDC_STYLE = ` :host{display:block;position:relative;overflow:hidden}.stage{--a1:#fff3d6;--a2:#ffc46b;--a3:#ff9a5a;position:absolute;top:0;left:0;overflow:hidden;transform-origin:0 0;color:#f7f1e6;font-family:'Rubik','Heebo',system-ui,sans-serif;border-radius:var(--ha-card-border-radius,0)}.sky,.layer,.stars,.haze,.pmotif{position:absolute;inset:0}.layer{opacity:0;transition:opacity 20s ease}.night{background:radial-gradient(120% 90% at 50% 110%,#1c2150 0%,#0b0f2a 55%,#04060f 100%)}.dawn{background:linear-gradient(180deg,#1b1d4d 0%,#5b3a78 40%,#d9737a 75%,#ffb36b 100%)}.day{background:linear-gradient(180deg,#0b2a5c 0%,#1f5596 55%,#3f7fbf 100%)}.dusk{background:linear-gradient(180deg,#1a1440 0%,#4b2268 35%,#b4466a 70%,#f2945a 100%)}.candle{background:radial-gradient(90% 70% at 30% 35%,rgba(255,170,70,.30),transparent 60%),radial-gradient(120% 120% at 50% 120%,#2a1406 0%,#140a04 55%,#070302 100%)}.phase-night .night,.phase-dawn .dawn,.phase-day .day,.phase-dusk .dusk{opacity:1}.shabbos .layer{opacity:0}.shabbos .candle{opacity:1}.stars{opacity:0;transition:opacity 20s ease}.phase-night .stars{opacity:1}.phase-dawn .stars,.phase-dusk .stars{opacity:.35}.shabbos .stars{opacity:.45}.stars i{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:twinkle 4s ease-in-out infinite}@keyframes twinkle{0%,100%{opacity:.25}50%{opacity:1}}.shoot{position:absolute;top:12%;left:70%;width:140px;height:2px;border-radius:2px;background:linear-gradient(90deg,#fff,transparent);opacity:0;transform:rotate(-20deg);animation:shoot 17s linear infinite 4s}@keyframes shoot{0%,92%{opacity:0;transform:translate(0,0) rotate(-20deg)}93%{opacity:1}100%{opacity:0;transform:translate(-420px,150px) rotate(-20deg)}}.haze{background:radial-gradient(60% 40% at 50% 100%,rgba(255,190,120,.10),transparent 70%)}.content{position:relative;z-index:1;display:flex;flex-direction:column;gap:12px;padding:30px 34px;height:100%;box-sizing:border-box}header{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;flex-wrap:wrap}.hm{font-family:'Outfit','Rubik',sans-serif;font-weight:700;font-size:196px;line-height:.9;letter-spacing:-4px;text-shadow:0 0 40px rgba(255,210,150,.35);font-variant-numeric:tabular-nums}.ss{font-size:.3em;font-weight:600;letter-spacing:0;margin-left:10px;color:var(--a2);vertical-align:top;display:inline-block;margin-top:.35em}.gdate{margin-top:8px;font-family:'Outfit','Rubik',sans-serif;font-weight:500;font-size:26px;color:rgba(247,241,230,.8);letter-spacing:.5px}.hebrew{direction:rtl;text-align:right}.hdate{font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:72px;line-height:1.05;background:linear-gradient(180deg,var(--a1),var(--a2) 60%,var(--a3));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(255,170,80,.35))}.hparsha{margin-top:4px;font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:42px;color:#e6c7ff;text-shadow:0 0 18px rgba(200,150,255,.45)}.hday{margin-top:6px;font-size:24px;font-weight:500;color:rgba(247,241,230,.85)}.hday b{color:#e6c7ff;font-weight:600}.dot{color:var(--a2);margin:0 6px}.chiprow{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:-2px}.chiprow[hidden]{display:none}.chipset{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}.chipset:empty{display:none}.chipset.heb{direction:rtl;margin-left:auto}.chip{display:inline-flex;align-items:center;gap:7px;box-sizing:border-box;height:38px;padding:0 15px;border-radius:999px;font-size:17px;font-weight:500;line-height:1;white-space:nowrap;background:rgba(16,14,28,.82);border:1px solid rgba(255,255,255,.18)}.chip b{font-weight:700}.pill.gold{color:#ffd88a;border-color:rgba(255,200,110,.5);box-shadow:0 0 14px rgba(255,190,90,.25)}.pill.molad{color:#a8ecff;border-color:rgba(130,220,255,.45)}.pill.levana{color:#fff6b0;border-color:rgba(255,245,160,.45);box-shadow:0 0 14px rgba(255,245,160,.2)}.pill.rain,.pill.rc,.pill.mevc,.pill.party,.pill.eruv{height:auto;min-height:44px;padding:6px 18px;font-size:22px;font-weight:800;color:#fff;border:2px solid}.shabbos .pill.rain,.shabbos .pill.rc,.shabbos .pill.mevc,.shabbos .pill.party,.shabbos .pill.eruv{font-size:20px;padding:5px 16px}.pill.eruv{background:linear-gradient(90deg,#c2410c,#f59e0b);border-color:#ffe4c4;box-shadow:0 0 22px rgba(255,150,60,.6)}.pill.pray{color:#9ff0e0;border-color:rgba(120,230,210,.55);box-shadow:0 0 14px rgba(120,230,210,.2);font-weight:600}.pill.rain{background:linear-gradient(90deg,#1560d8,#2b8cff);border-color:#cfe6ff;box-shadow:0 0 22px rgba(60,150,255,.6)}.pill.rc,.pill.mevc{background:linear-gradient(90deg,#5b3fd6,#8a6cff);border-color:#e3dcff;box-shadow:0 0 22px rgba(150,120,255,.6)}.pill.party{background:linear-gradient(90deg,#e0457b,#ff9a3d);border-color:#ffe0ec;box-shadow:0 0 24px rgba(255,120,150,.6)}.evh{color:#e6c7ff;unicode-bidi:isolate}.pill.mint{color:#b8f5c8;border-color:rgba(150,240,180,.45)}.alert .cd{font-variant-numeric:tabular-nums}.alert ha-icon{--mdc-icon-size:20px}.alert.wx.red{background:rgba(90,10,10,.85);color:#ffd2cc;border-color:#ff6b5e;box-shadow:0 0 16px rgba(255,80,60,.45)}.wxwarn{display:flex;align-items:center;gap:8px;margin:-4px -4px 10px;padding:6px 12px;border-radius:12px;background:rgba(150,20,20,.55);border:1px solid rgba(255,110,100,.7);color:#ffe1dc;font-size:16px;font-weight:500}.wxwarn ha-icon{--mdc-icon-size:20px}.weather.warn{border-color:rgba(255,110,100,.7)}.shabbos .weather{flex-wrap:wrap}.shabbos .wxwarn{flex-basis:100%;margin:0}.wwind{color:#c9d7ff;font-weight:600;text-transform:none}em.wind{color:#c9d7ff}.alert.red{color:#ff8a80;border-color:rgba(255,120,110,.6)}.alert.amber{color:#ffd180;border-color:rgba(255,200,110,.55)}.alert.sukl{color:#ffe08a;border-color:rgba(255,215,120,.55)}.alert.sukh{color:#ffb08a;border-color:rgba(255,150,110,.5)}.alert.sukh.hot{background:rgba(90,30,10,.85);box-shadow:0 0 14px rgba(255,120,60,.35)}.chip small{font-size:.9em;opacity:.85;font-weight:400}.alert.blue{color:#8fd3ff;border-color:rgba(120,200,255,.55)}.alert.pink{color:#ff9ec7;border-color:rgba(255,150,200,.55)}footer{position:relative;z-index:2}.banners{display:flex;flex-direction:column;gap:8px}.banners.edge{flex:none;gap:0}.banners.edge.top{margin:-30px -34px 0}.banners.edge.bottom{margin:0 -34px -30px}.shabbos .banners.edge.top{margin:-20px -28px 0}.shabbos .banners.edge.bottom{margin:0 -28px -20px}.banners.edge .banner{border-radius:0;border-left:0;border-right:0;padding:4px 24px}.banners.edge.top .banner{border-top:0}.banners.edge.bottom .banner{border-bottom:0}.banners.edge .bt{font-size:36px}.shabbos .banners.edge .banner{padding:2px 20px}.shabbos .banners.edge .bt{font-size:30px}.stage:has(.banners.edge.top:not([hidden])) .tmotif{padding-top:3.6%}.banners[hidden]{display:none}.banner{position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;padding:10px 24px;border-radius:26px;background:linear-gradient(100deg,#e0457b,#ff9a3d 35%,#ffd54f 50%,#ff9a3d 65%,#e0457b);background-size:220% 100%;animation:bshine 7s ease-in-out infinite alternate;border:2px solid #fff3e0;box-shadow:0 0 34px rgba(255,140,90,.65),inset 0 1px 0 rgba(255,255,255,.5)}@keyframes bshine{from{background-position:0 0}to{background-position:100% 0}}.bt{position:relative;z-index:1;display:inline-flex;align-items:center;gap:18px;font-family:'Outfit','Rubik',sans-serif;font-weight:800;font-size:52px;line-height:1.1;color:#fff;text-align:center;text-shadow:0 2px 0 rgba(120,20,40,.55),0 4px 14px rgba(90,10,30,.5);animation:bpulse 2.4s ease-in-out infinite}.be{font-size:.9em;text-shadow:none}@keyframes bpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}.banner i{position:absolute;top:-14px;width:8px;height:14px;border-radius:2px;opacity:.85;animation:bconf 5s linear infinite}@keyframes bconf{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(130px) rotate(540deg)}}.shabbos .banner{padding:6px 20px;border-radius:22px}.shabbos .bt{font-size:40px}.bt.heb{font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;direction:rtl}.banner:not(:only-child){padding:2px 24px;border-radius:20px}.banner:not(:only-child) .bt{font-size:34px}.banners:has(.banner:not(:only-child)){gap:6px}.shabbos .banner:not(:only-child){padding:3px 20px}.shabbos .banner:not(:only-child) .bt{font-size:32px}.shabbos .banners{gap:6px}.portrait .bt{font-size:40px;flex-wrap:wrap;justify-content:center}main{flex:1;position:relative;display:flex;align-items:center;justify-content:center;min-height:0;overflow:hidden;container-type:size}main>*{flex:none}.arcwrap{position:relative;width:min(100cqw,calc(100cqh * 1220 / 350));aspect-ratio:1220 / 350;container-type:inline-size}.arc{width:100%;height:100%;display:block;overflow:visible}.horizon{stroke:rgba(255,255,255,.18);stroke-width:1.5}.track{fill:none;stroke:rgba(255,255,255,.28);stroke-width:3;stroke-dasharray:2 10;stroke-linecap:round}.prog{fill:none;stroke:url(#zdcProg);stroke-width:6;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(255,180,90,.7))}.lead{stroke:rgba(255,255,255,.18);stroke-width:1.5}.mark circle{fill:#1a1430;stroke:#ffd27a;stroke-width:3}.mark.past circle{fill:#ffd27a}.mark.next circle{fill:#fff;stroke:#ff9a5a;stroke-width:4;animation:beat 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes beat{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}.mark text{text-anchor:middle;fill:#f7f1e6}.lname{font-family:'Suez One','Frank Ruhl Libre',serif;font-size:21px;font-weight:400;direction:rtl;unicode-bidi:plaintext}.ltime{font-family:'Outfit','Rubik',sans-serif;font-size:22px;font-weight:700;fill:#ffd27a !important}.mark.past text{opacity:.45}.mark.next .lname{fill:#fff}.mark.next .ltime{fill:#ffb36b !important;font-weight:800}.sun{transition:transform 1s linear,opacity 3s}.sunglow{fill:#ffb347;opacity:.75}.rays{fill:#ffd76a;animation:spin 30s linear infinite;transform-box:view-box;transform-origin:0 0}@keyframes spin{to{transform:rotate(360deg)}}.moon{transition:opacity 3s;opacity:0}.moon path{fill:#fff4c9}.moonglow{fill:#fff4c9;opacity:.35}.nextbox{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);text-align:center;direction:rtl;width:60%}.nlabel{font-size:1.15cqw;font-weight:500;color:var(--a2)}.nname{font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:3.4cqw;line-height:1.1}.ncount{direction:ltr;font-family:'Outfit','Rubik',sans-serif;font-variant-numeric:tabular-nums;font-weight:600;font-size:3cqw;letter-spacing:2px;color:#fff;text-shadow:0 0 24px rgba(255,190,110,.6)}.nat{direction:ltr;color:rgba(247,241,230,.6);font-size:1.05cqw}.shab{width:100%;transform-origin:center center;max-width:none;box-sizing:border-box;display:grid;grid-template-columns:minmax(300px,0.75fr) 1.9fr;gap:28px;align-items:center;direction:rtl}.shab-hero{text-align:center}.candles{width:min(200px,55%);height:auto;overflow:visible}.halo{fill:rgba(255,170,70,.28);filter:blur(14px);animation:halo 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.flame{fill:#ffb347;transform-box:fill-box;transform-origin:50% 100%;animation:flicker 1.3s ease-in-out infinite alternate;filter:drop-shadow(0 0 10px #ff9a3d)}.flame.core{fill:#fff6d6;animation-duration:.9s}.wick{fill:#3a2a1a}.wax{fill:#f5ecdc}.holder{fill:#c9a24a}@keyframes flicker{0%{transform:scale(1,1) skewX(0deg)}30%{transform:scale(.96,1.06) skewX(2deg)}60%{transform:scale(1.03,.95) skewX(-2deg)}100%{transform:scale(.98,1.04) skewX(1deg)}}@keyframes halo{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}.stitle{font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:74px;line-height:1.05;margin-top:6px;background:linear-gradient(180deg,var(--a1),var(--a2) 55%,var(--a3));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 22px rgba(255,160,60,.45))}.stimes{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:10px;margin-top:18px;align-items:center}.stimes:has(.sk){grid-template-columns:1fr .72fr 1fr}.st{padding:12px 6px;border-radius:22px;background:rgba(40,24,10,.75);border:1px solid rgba(255,190,110,.35);display:flex;flex-direction:column;gap:2px}.st span{font-size:19px;white-space:nowrap;color:rgba(255,236,210,.85)}.st b{direction:ltr;font-family:'Outfit','Rubik',sans-serif;font-size:50px;letter-spacing:-1px;font-weight:700;color:#fff3e0;line-height:1.05}.st small{color:rgba(255,236,210,.6);font-size:16px}.st.sk{padding:8px 4px;background:rgba(40,24,10,.55)}.st.sk span{font-size:15px}.st.sk b{font-size:32px}.st.sk small{font-size:13px}.scd{margin-top:14px;max-width:100%;box-sizing:border-box;flex-wrap:wrap;justify-content:center;display:inline-flex;align-items:baseline;column-gap:10px;padding:8px 18px;border-radius:999px;background:linear-gradient(90deg,rgba(255,180,90,.25),rgba(255,120,80,.15));border:1px solid rgba(255,180,90,.5);box-shadow:0 0 30px rgba(255,150,70,.3)}.scd span{color:#ffd9a8;font-size:18px;white-space:nowrap}.scd b{direction:ltr;font-family:'Outfit','Rubik',sans-serif;font-variant-numeric:tabular-nums;font-size:32px;font-weight:700;color:#fff;white-space:nowrap}.szm{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin-top:10px}.szm div{padding:5px 4px;border-radius:14px;background:rgba(40,24,10,.55);border:1px solid rgba(255,190,110,.3);display:flex;flex-direction:column}.szm span{font-size:15px;color:rgba(255,236,210,.8);white-space:nowrap}.szm b{direction:ltr;font-family:'Outfit','Rubik',sans-serif;font-size:30px;font-weight:700;color:#fff3e0;line-height:1.1}.shab.many .szm span{font-size:13px}.shab.many .szm b{font-size:24px}.sspec{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:6px}.sspec span{padding:3px 14px;border-radius:999px;background:linear-gradient(90deg,#c98f2e,#f2c14e);color:#1a1206;font-weight:800;font-size:20px}.scol{min-width:0}.sinfo{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px}.sinfo>div{padding:5px 12px 7px;border-radius:16px;background:#170e06;border:1.5px solid rgba(255,190,110,.35)}.sinfo h4{margin:0 0 2px;font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:19px;color:var(--a2)}.sinfo b{display:block;font-size:22px;font-weight:700;color:#fff;line-height:1.2}.sinfo small{display:block;font-size:16px;color:#e9d9c2;line-height:1.3}.sinfo .yz small{font-size:15px}.mev{margin-top:14px;padding:10px 16px 12px;border-radius:20px;background:linear-gradient(160deg,#5b3fd6,#7b5cf0 60%,#8a6cff);border:2px solid #e3dcff;box-shadow:0 0 26px rgba(150,120,255,.6)}.mevt{font-family:'Suez One','Frank Ruhl Libre',serif;font-size:32px;line-height:1.15;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.35)}.mevl{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 8px;margin-top:6px;padding-top:5px;border-top:1px solid rgba(255,255,255,.3);font-size:23px;color:#fff}.mevl span{color:#e3dcff;font-weight:600}.mevl span::after{content:":"}.mevl b{font-weight:800}.mevl .mtime{direction:ltr;font-family:'Outfit','Rubik',sans-serif}.shab.many .mevt{font-size:26px}.shab.many .mevl{font-size:18px;flex-direction:column;align-items:center;gap:0}.shab.many .mev{padding:8px 8px 10px}.sched{display:grid;grid-template-columns:repeat(var(--days,2),minmax(0,1fr));gap:8px;align-items:start}.sday{overflow:hidden;border-radius:16px;background:#170e06;border:1.5px solid rgba(255,190,110,.5)}.sday h3{margin:0;padding:5px 12px 4px;font-family:'Suez One','Frank Ruhl Libre',serif;font-weight:400;font-size:25px;color:var(--a2);background:rgba(255,190,110,.14);border-bottom:1.5px solid rgba(255,190,110,.45)}.srow{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:10px;padding:4px 12px}.srow + .srow{border-top:1px solid rgba(255,255,255,.12)}.sday.split .srows{column-count:2;column-gap:0;column-rule:1.5px solid rgba(255,190,110,.4)}.sday.split .srow{break-inside:avoid;border-top:0;border-bottom:1px solid rgba(255,255,255,.12)}.sname{font-size:20px;font-weight:700;color:#fff;line-height:1.2}.stime{font-family:'Outfit','Rubik',sans-serif;font-weight:700;font-variant-numeric:tabular-nums;color:#ffd27a;font-size:22px;white-space:nowrap;unicode-bidi:plaintext}.snotes{grid-column:1 / -1;display:flex;flex-wrap:wrap;gap:0 10px;font-size:16px;line-height:1.25;color:#e9d9c2}.snotes span + span::before{content:"•";color:var(--a2);margin-inline-end:10px}.shab.many{grid-template-columns:minmax(220px,.48fr) 2.6fr;gap:14px}.shab.many .candles{width:min(120px,45%)}.shab.many .stitle{font-size:60px}.stitle.long{font-size:56px}.shab.many .stitle.long{font-size:44px}.shab.many .stimes{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr))}.shab.many .st.sk{order:1;grid-column:1 / -1;flex-direction:row;justify-content:center;align-items:baseline;gap:8px;padding:4px 8px}.shab.many .st.sk small{white-space:nowrap}.shab.many .st span{font-size:16px}.shab.many .st{min-width:0}.shab.many .st b{font-size:38px;letter-spacing:-1.5px}.ticker{display:none}.shabbos .content{gap:10px;padding:20px 28px}.shabbos .hm{font-size:118px}.shabbos .gdate{font-size:20px;margin-top:2px}.shabbos .hdate{font-size:50px}.shabbos .hparsha{font-size:32px;margin-top:0}.shabbos .hday{font-size:19px;margin-top:2px}.shabbos .chip{height:32px;font-size:15px;padding:0 12px}.shabbos .hours,.shabbos .days{display:none}.shabbos .tiles{grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:12px}.shabbos .tile{padding:12px 16px;border-radius:20px}.shabbos .weather{display:flex;align-items:center;gap:18px}.shabbos .wnow{flex:none;gap:10px;flex-direction:column;align-items:flex-start}.shabbos .wnow>div{display:flex;flex-direction:column}.shabbos .wnow ha-icon{display:none !important}.shabbos .wtemp{font-size:64px;font-weight:400}.shabbos .wcond{font-size:18px}.shabbos .whilo{flex-direction:row;gap:12px;font-size:22px;margin:0}.shabbos .ticker{display:flex;flex-direction:column;gap:6px;flex:1;min-width:0}.frow{display:flex;align-items:stretch;gap:8px}.frow + .frow{padding-top:6px;border-top:1px solid rgba(255,255,255,.08)}.fitems{flex:1;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2px}.ti{display:flex;flex-direction:column;align-items:center;gap:0;line-height:1.1}.ti small{color:rgba(247,241,230,.75);font-size:16px;font-weight:500}.ti ha-icon{--mdc-icon-size:30px;color:#cfe3ff}.ti b{font-size:23px;font-weight:600;white-space:nowrap}.ti i{font-style:normal;color:#8fd3ff;font-size:17px;margin-left:4px}.ti em{font-style:normal;font-size:15px;line-height:1.15;min-height:1.15em;white-space:nowrap}.tlabel{writing-mode:vertical-rl;transform:rotate(180deg);font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:var(--a2);text-align:center;padding:2px 3px;border-left:2px solid rgba(255,196,107,.45)}.shabbos .rooms{gap:6px}.shabbos .room{flex:1 1 calc(100% / 4 - 6px);padding:6px 2px;gap:0;border-radius:14px}.shabbos .room ha-icon,.shabbos .room small{display:none !important}.shabbos .room b{font-size:40px;font-weight:600}.shabbos .room span{font-size:15px;letter-spacing:.3px;color:rgba(247,241,230,.8)}.shabbos .mode{font-size:13px;padding:0 6px}.tiles{display:grid;gap:16px;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr) minmax(0,1fr);align-items:stretch}.tiles.n1,.tiles.n2{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}.tile{padding:16px 18px;border-radius:24px;background:rgba(8,8,20,.72);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.08);position:relative;overflow:hidden;contain:layout paint}.tile::before{content:"";position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--a2),transparent);opacity:.6}.wnow{display:flex;align-items:center;gap:14px}.whilo{margin-inline-start:auto;display:flex;flex-direction:column;align-items:flex-end;font-size:22px}.whilo span:first-child{color:#ffb36b}.whilo span:last-child{color:#8fd3ff}.wnow ha-icon{--mdc-icon-size:64px;color:#ffd27a;filter:drop-shadow(0 0 12px rgba(255,200,110,.5))}.wtemp{font-family:'Outfit','Rubik',sans-serif;font-size:58px;font-weight:600;line-height:1}.wcond{text-transform:capitalize;color:rgba(247,241,230,.7);font-size:17px}.hours{display:grid;grid-template-columns:repeat(auto-fit,minmax(42px,1fr));margin-top:12px;gap:2px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,.08)}.hr{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:14px}.hr small{color:rgba(247,241,230,.6)}.hr ha-icon{--mdc-icon-size:24px;color:#cfe3ff}.hr em,.dy em{font-style:normal;font-size:13px;line-height:1.2;min-height:1.2em;white-space:nowrap}.days{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px;margin-top:10px}.dy{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:16px}.dy .dn{color:rgba(247,241,230,.75);font-weight:500}.dy ha-icon{--mdc-icon-size:24px;color:#cfe3ff}.dlo{color:#8fd3ff}.dhi{color:#fff;font-weight:600}.bar{width:6px;height:34px;border-radius:3px;background:linear-gradient(0deg,#6fc3ff,#ffd27a,#ff9a5a);opacity:.85}em.rain{color:#8fd3ff}em.hum{color:#b9e6c9}.rooms{display:flex;flex-wrap:wrap;gap:10px;align-content:stretch}.room{box-sizing:border-box;flex:1 1 calc(100% / var(--cols,4) - 10px);min-width:60px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:10px 4px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid transparent}.room span{font-size:14px;text-transform:uppercase;letter-spacing:1px;color:rgba(247,241,230,.6)}.room b{font-family:'Outfit','Rubik',sans-serif;font-size:38px;font-weight:700;line-height:1.05}.room small{font-size:14px;color:rgba(247,241,230,.5)}.room ha-icon{--mdc-icon-size:29px}.room.cold{border-color:rgba(100,200,255,.4)}.room.cold ha-icon{color:#7fd0ff}.room.ok{border-color:rgba(130,220,150,.35)}.room.ok ha-icon{color:#8fe3a0}.room.warm{border-color:rgba(255,190,100,.45)}.room.warm ha-icon{color:#ffc46b}.room.hot{border-color:rgba(255,110,100,.55)}.room.hot ha-icon{color:#ff7b6b}.room.na ha-icon{color:#889}.mode{font-style:normal;font-size:11px;margin-top:2px;padding:1px 8px;border-radius:999px}.mode.on{background:rgba(120,200,255,.18);color:#8fe9ff}.mode.off{background:rgba(255,255,255,.06);color:rgba(247,241,230,.45)}.events{display:flex;flex-direction:column;gap:6px}.rooms.has-cities{flex-direction:column;flex-wrap:nowrap;gap:8px}.rgrid{display:flex;flex-wrap:wrap;gap:6px}.has-cities .room{flex-direction:row;gap:6px;padding:4px 6px;border-radius:12px}.has-cities .room ha-icon,.has-cities .room small{display:none !important}.has-cities .room span{font-size:12px;letter-spacing:.3px}.has-cities .room b{font-size:24px}.cities{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:8px;flex:1}.city{display:flex;flex-direction:column;justify-content:space-between;padding:6px 8px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);min-width:0}.rname{font-weight:600;font-size:18px;color:#ffd0c8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rnow{display:flex;align-items:center;gap:6px}.rnow ha-icon{--mdc-icon-size:34px;color:#cfe3ff}.rnow b{font-family:'Outfit','Rubik',sans-serif;font-size:40px;font-weight:700;line-height:1.05}.rhl{margin-inline-start:auto;display:flex;flex-direction:column;align-items:flex-end;font-size:17px;line-height:1.15}.rhi{color:#ffb36b;font-weight:600}.rlo{color:#8fd3ff}.rdays{display:grid;grid-template-columns:repeat(var(--rn,5),minmax(0,1fr));gap:1px;margin-top:4px}.rday{display:flex;flex-direction:column;align-items:center;font-size:15px;line-height:1.15;gap:1px}.rday small{color:rgba(247,241,230,.7);font-size:12px}.rday ha-icon{--mdc-icon-size:26px;color:#cfe3ff}.rday .rlo{font-size:13px}.stage:not(.shabbos) .cities{grid-template-columns:1fr}.stage:not(.shabbos) .city{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"name now" "days days";align-items:center;column-gap:10px}.stage:not(.shabbos) .rname{grid-area:name}.stage:not(.shabbos) .rnow{grid-area:now}.stage:not(.shabbos) .rdays{grid-area:days}.stage:not(.shabbos) .rhl{flex-direction:row;gap:8px}.shabbos .rday{font-size:13px;gap:0}.shabbos .rday ha-icon{--mdc-icon-size:20px}.shabbos .rday small,.shabbos .rday .rlo{font-size:11px}.shabbos .has-cities .room{flex:1 1 calc(100% / var(--cols,4) - 6px);padding:3px 6px}.shabbos .has-cities .room b{font-size:24px}.shabbos .has-cities .room span{font-size:12px}.shabbos .city ha-icon{display:inline-flex !important}.ev{display:flex;align-items:center;gap:14px}.evn{min-width:62px;text-align:center;font-family:'Outfit','Rubik',sans-serif;font-size:28px;font-weight:800;line-height:1}.evn small{display:block;font-size:10px;letter-spacing:2px;font-weight:500;color:rgba(247,241,230,.55);margin-top:3px}.evt{display:flex;flex-direction:column}.evt b{font-weight:500;font-size:18px}.evt small{color:rgba(247,241,230,.55);font-size:12px}.ev.c0 .evn{color:#ff9ec7;text-shadow:0 0 14px rgba(255,150,200,.5)}.ev.c1 .evn{color:#8fe9ff;text-shadow:0 0 14px rgba(140,230,255,.5)}.ev.c2 .evn{color:#d9a8ff;text-shadow:0 0 14px rgba(210,160,255,.5)}.ev.c3 .evn{color:#ffd27a;text-shadow:0 0 14px rgba(255,210,120,.5)}.shabbos .tiles.n3{grid-template-columns:minmax(0,1.6fr) minmax(0,1.1fr) minmax(0,.85fr)}.shabbos .events{justify-content:center;gap:4px}.shabbos .ev{gap:10px}.shabbos .evn{min-width:48px;font-size:26px}.shabbos .evn small{font-size:9px}.shabbos .evt b{font-size:17px}.shabbos .evt small{font-size:12px}.empty{opacity:.6;padding:40px;text-align:center}.theme{opacity:0;transition:opacity 4s ease;overflow:hidden;pointer-events:none}.themed .theme{opacity:1}.stage.themed .stars{opacity:0}.stage.theme-sukkos .stars,.stage.theme-chanukah .stars,.stage.theme-lagbaomer .stars,.stage.theme-tubav .stars,.stage.theme-roshhashana .stars,.stage.theme-yomkippur .stars{opacity:.55}.theme>*{position:absolute;inset:0}.phase-day.themed .tbg{filter:brightness(1.2) saturate(1.1)}.theme-roshhashana .tbg{background:radial-gradient(70% 50% at 50% 0%,rgba(255,209,102,.22),transparent 70%),radial-gradient(120% 100% at 50% 110%,#4a1030 0%,#1d0b2a 55%,#0a0514 100%)}.theme-yomkippur .tbg{background:conic-gradient(from 150deg at 50% -8%,transparent 0deg,rgba(255,255,255,.07) 8deg,transparent 16deg,rgba(255,255,255,.05) 26deg,transparent 34deg,rgba(255,255,255,.07) 44deg,transparent 52deg,rgba(255,255,255,.05) 60deg,transparent 68deg),radial-gradient(80% 60% at 50% 0%,#465888 0%,#1c2548 50%,#0b1024 100%)}.theme-sukkos .tbg{background:radial-gradient(60% 45% at 50% 105%,rgba(242,176,78,.28),transparent 70%),radial-gradient(45% 35% at 50% 30%,rgba(255,214,140,.12),transparent 70%),linear-gradient(180deg,#0f1a33 0%,#1d2440 45%,#33261f 80%,#3b2615 100%)}.theme-simchastorah .tbg{background:radial-gradient(60% 50% at 50% 10%,rgba(255,213,79,.28),transparent 70%),linear-gradient(160deg,#1b2a7a 0%,#3a1c6e 50%,#12103a 100%)}.theme-chanukah .tbg{background:radial-gradient(60% 45% at 50% 8%,rgba(255,190,90,.22),transparent 70%),radial-gradient(120% 100% at 50% 100%,#173a7a 0%,#0c1d45 55%,#050b1f 100%)}.theme-tubishvat .tbg{background:radial-gradient(80% 60% at 30% 0%,rgba(248,187,208,.22),transparent 65%),linear-gradient(180deg,#24503a 0%,#1a3a2c 50%,#0e2119 100%)}.theme-purim .tbg{background:radial-gradient(50% 40% at 20% 20%,rgba(255,110,199,.3),transparent 70%),radial-gradient(50% 40% at 80% 30%,rgba(77,208,225,.25),transparent 70%),linear-gradient(160deg,#3b0f5c 0%,#5a1459 50%,#1c0a33 100%)}.theme-pesach .tbg{background:radial-gradient(70% 50% at 50% 0%,rgba(243,201,105,.2),transparent 70%),linear-gradient(180deg,#3a0f24 0%,#251233 55%,#0c1530 100%)}.theme-lagbaomer .tbg{background:linear-gradient(180deg,#0a0c1f 0%,#1a0f1a 60%,#2a1208 100%)}.theme-shavuos .tbg{background:radial-gradient(70% 50% at 50% 0%,rgba(255,255,255,.18),transparent 70%),linear-gradient(180deg,#2c5a44 0%,#1d4034 50%,#10261f 100%)}.theme-tubav .tbg{background:radial-gradient(40% 35% at 50% 10%,rgba(255,244,214,.22),transparent 70%),linear-gradient(180deg,#2a1a4a 0%,#4a2350 55%,#1a0f2a 100%)}.theme-tishabav .tbg{background:linear-gradient(180deg,#1a1a1c 0%,#121213 60%,#0a0a0a 100%)}.theme-fast .tbg{background:linear-gradient(180deg,#1c2330 0%,#141a24 60%,#0b0f16 100%)}.tmotif{display:flex;justify-content:center;align-items:flex-start;padding-top:1%}.motif{width:24%;height:auto;opacity:.5;filter:drop-shadow(0 0 30px rgba(255,210,140,.25))}.motif.menorah{width:22.5%;opacity:1;filter:drop-shadow(0 0 22px rgba(255,196,90,.35))}.menorah .arm{fill:none;stroke:url(#mgold);stroke-width:7;stroke-linecap:round}.menorah .base,.menorah .cup{fill:url(#mgold)}.menorah .cand{fill:#eef3ff;opacity:.55}.menorah .cand.lit{opacity:1}.menorah .stripe{stroke:#3f7be0;stroke-width:3;opacity:.45}.menorah .stripe.lit{opacity:.95}.menorah .halo{fill:#ffc75e;opacity:.22;filter:blur(6px);animation:mhalo 2.6s ease-in-out infinite alternate}@keyframes mhalo{from{opacity:.14}to{opacity:.3}}
.theme-chanukah .tbg{background:radial-gradient(42% 40% at 50% 14%,rgba(255,196,90,.26),transparent 70%),radial-gradient(70% 40% at 50% 100%,rgba(63,123,224,.28),transparent 70%),radial-gradient(120% 100% at 50% 100%,#17408a 0%,#0c1d45 55%,#050b1f 100%)}
.theme-chanukah .stars i{background:#ffe9b0;box-shadow:0 0 7px #ffcf6b}
.theme-chanukah .tile{border-color:rgba(226,191,85,.3);background:linear-gradient(180deg,rgba(14,28,70,.8),rgba(6,10,28,.82))}
.theme-chanukah .tile::before{height:3px;opacity:.85;background:linear-gradient(90deg,transparent,#3f7be0 20%,#f3d27a 50%,#3f7be0 80%,transparent)}
.theme-chanukah .pill.gold{color:#ffe29a;border-color:rgba(243,210,122,.7);background:linear-gradient(90deg,rgba(23,64,138,.9),rgba(16,14,40,.9));box-shadow:0 0 18px rgba(255,196,90,.4)}
.theme-chanukah .fl svg{filter:drop-shadow(0 0 6px rgba(255,210,120,.35))}.motif.shofar{width:22%;opacity:.8}.motif.torah{width:17%}.motif.luchos{width:22%;opacity:.55}.motif.fullmoon{width:13%;opacity:.9;filter:drop-shadow(0 0 40px rgba(255,240,200,.5))}.tedge i{position:absolute;display:block;aspect-ratio:1}.tedge i svg,.fl svg{width:100%;height:100%;display:block}.schach i{opacity:.8}.pole{position:absolute;left:-1%;right:-1%;height:14px;border-radius:7px;background:repeating-linear-gradient(90deg,#c8a45e 0 140px,#8a6a32 140px 146px),#c8a45e;box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),inset 0 3px 0 rgba(255,240,200,.35)}.theme-sukkos .tmotif{padding-top:5.5%}.motif.lulav{width:17%;opacity:.95;filter:drop-shadow(0 0 30px rgba(242,193,78,.3))}.hang{position:absolute;top:0;width:2px;height:var(--len);background:linear-gradient(#c8b27a,#8f7a45);transform-origin:top center;animation:swing 6s ease-in-out infinite alternate}.hang svg{position:absolute;top:100%;left:50%;width:44px;height:44px;transform:translateX(-50%)}@keyframes swing{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}.tedge.kosel{top:auto;height:26%;opacity:.5}.kosel svg{width:100%;height:100%;display:block}.tedge.sea{top:auto;height:20%}.sea svg{width:100%;height:100%;display:block}.sea .w1{fill:rgba(70,130,210,.3);animation:wave 9s ease-in-out infinite alternate}.sea .w2{fill:rgba(40,90,170,.4);animation:wave 7s ease-in-out infinite alternate-reverse}@keyframes wave{from{transform:translateX(0)}to{transform:translateX(-160px)}}.tedge.fire{top:auto;height:40%;background:radial-gradient(55% 90% at 50% 100%,rgba(255,150,50,.6),rgba(255,80,20,.22) 50%,transparent 75%);animation:fireglow 1.8s ease-in-out infinite alternate}@keyframes fireglow{from{opacity:.7}to{opacity:1}}.floats{overflow:hidden}.fl{position:absolute;display:block;opacity:var(--o);animation-iteration-count:infinite}.fl.fall{top:-8%;animation-name:zfall;animation-timing-function:linear}.fl.rise{top:102%;animation-name:zrise;animation-timing-function:linear}.fl.drift{animation-name:zdrift;animation-timing-function:ease-in-out;animation-direction:alternate}@keyframes zfall{0%{transform:translate(0,0) rotate(0deg)}50%{transform:translate(var(--x),calc(var(--H,1300px) * .58)) rotate(calc(var(--r) / 2))}100%{transform:translate(0,calc(var(--H,1300px) * 1.16)) rotate(var(--r))}}@keyframes zrise{0%{transform:translate(0,0) scale(1);opacity:0}10%{opacity:var(--o)}100%{transform:translate(var(--x),calc(var(--H,1300px) * -1.12)) scale(.5);opacity:0}}@keyframes zdrift{from{transform:translate(0,0) rotate(-8deg)}to{transform:translate(var(--x),-40px) rotate(8deg)}}.theme-lagbaomer .fl svg{filter:drop-shadow(0 0 6px #ff9a3d)}.theme-yomkippur .fl svg{filter:drop-shadow(0 0 8px #fff)}.theme::after{content:"";position:absolute;inset:0;background:radial-gradient(34% 30% at 14% 9%,rgba(0,0,0,.55),transparent 72%),radial-gradient(34% 30% at 86% 9%,rgba(0,0,0,.55),transparent 72%),radial-gradient(60% 22% at 50% 62%,rgba(0,0,0,.35),transparent 75%)}.themed .hm,.themed .gdate,.themed .hday,.themed .hparsha,.themed .nextbox,.themed .chip{text-shadow:0 2px 4px rgba(0,0,0,.9),0 0 16px rgba(0,0,0,.65)}.themed .hdate,.themed .stitle{filter:drop-shadow(0 2px 3px rgba(0,0,0,.9)) drop-shadow(0 0 14px rgba(0,0,0,.6))}.themed .mark text{paint-order:stroke;stroke:rgba(0,0,0,.75);stroke-width:5px;stroke-linejoin:round}.themed .mark.past text{opacity:.7}.shabbos .tmotif{display:none}.pmotif{display:flex;justify-content:center;align-items:flex-start;padding-top:1.2%;pointer-events:none}.pmotif svg{width:19%;height:auto;opacity:.95;fill:none;stroke:#ffd27a;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(0,0,0,.9)) drop-shadow(0 2px 6px rgba(0,0,0,.6)) drop-shadow(0 0 18px rgba(255,200,110,.4))}.shabbos .pmotif{padding-top:.8%}.shabbos .pmotif svg{width:11%}.portrait .pmotif svg{width:26%;opacity:.8}.pmotif svg.big{position:absolute;left:50%;top:22%;width:62%;transform:translateX(-50%);opacity:.2;stroke-width:2.2;filter:drop-shadow(0 0 24px rgba(255,200,110,.35))}.shabbos .pmotif svg.big{display:none}.portrait .pmotif svg.big{width:90%;top:30%}.pmotif .f{fill:#ffd27a;stroke:none}.pmotif .fl{fill:#ffb347;stroke:#ffd27a;stroke-width:2}.pmotif .g{fill:#7b3f8c;stroke:#c79ad6;stroke-width:2}.pmotif .pm{fill:#b3123a;stroke:#ff8aa0;stroke-width:2}.pmotif .pk{fill:#ffd6e6;stroke:none}.pmotif .w{stroke:#8fd3ff}.pmotif .wv{fill:rgba(70,140,230,.45);stroke:#8fd3ff}.pmotif .rb1{stroke:#ff7b7b}.pmotif .rb2{stroke:#8fd3ff}.pmotif .c1{stroke:#e57373;fill:#e57373}.pmotif .c2{stroke:#64b5f6;fill:#64b5f6}.pmotif .c3{stroke:#81c784;fill:#81c784}.pmotif .c4{stroke:#ffd54f;fill:#ffd54f}.pmotif .pm-coat .c1,.pmotif .pm-coat .c2,.pmotif .pm-coat .c3{fill:none;stroke-width:6}.themed .clock,.themed .hebrew{background:rgba(6,6,16,.62);border-radius:18px;padding:4px 16px 8px;box-shadow:0 0 24px rgba(0,0,0,.5)}.shabbos .hdate{font-size:58px}.shabbos.themed .hdate{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--a1)}.shabbos .tedge.schach{opacity:.55}.portrait .tiles{grid-template-columns:1fr 1fr}.portrait .tiles .weather{grid-column:1 / -1}.portrait header{flex-direction:column}.portrait .hebrew{align-self:stretch}.portrait .shab{grid-template-columns:1fr}`;
if (!customElements.get("zman-display-card")) customElements.define("zman-display-card", ZmanDisplayCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "zman-display-card")) window.customCards.push({
type: "zman-display-card",
name: "Zman Display Card",
description: "Full-screen living wall display: sky that follows the zmanim, a day arc, Shabbos candlelight mode.",
preview: false,
});
