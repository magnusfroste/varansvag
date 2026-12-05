'use strict';
// Varans väg – the content: six stations and a mixed challenge. Engine: engine.js (on core.js); map: world.js.
// Every number a task shows is computed here from the data tables, so the answer and the explanation agree.

// the version line at the end of the grown-up section comes from the same <meta> as the start screen's
(() => { const v = document.querySelector('meta[name="skolappar:version"]')?.content, d = document.querySelector('meta[name="skolappar:updated"]')?.content;
  const el = document.querySelector('.version-in'); if (el && v) el.textContent = `Version ${v}${d ? ` · uppdaterad ${d}` : ''}`; })();

const svgPoint = (svg, e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// =========================================================================================
// Station 1: Var ska fabriken ligga? – lokaliseringsfaktorer on a map of an imagined country
// =========================================================================================
const FACT = [['R', 'Råvaror och energi'], ['A', 'Arbetskraft'], ['T', 'Transporter'], ['K', 'Kunder']];
const FNAME = Object.fromEntries(FACT);
// scores 0–3: how good the place is at each factor. R depends on which raw material the business needs.
const PLACES = {
  gruv: { name: 'Gruvorten', icon: '⛏️', x: 118, y: 62, A: 1, T: 1, K: 0, R: { malm: 3, timmer: 1, el: 1, tyg: 1, mjol: 1 },
    desc: 'Järnmalm i berget. Få invånare. En järnväg ner till kusten.' },
  hamn: { name: 'Hamnstaden', icon: '⚓', x: 300, y: 96, A: 2, T: 3, K: 1, R: { malm: 2, timmer: 0, el: 1, tyg: 2, mjol: 1 },
    desc: 'Landets stora hamn. Malmen kommer hit på järnvägen. Motorväg till Huvudstaden.' },
  huvud: { name: 'Huvudstaden', icon: '🏙️', x: 250, y: 212, A: 1, T: 2, K: 3, R: { malm: 0, timmer: 0, el: 1, tyg: 1, mjol: 1 },
    desc: 'Landets största stad: flest kunder, men höga löner och dyra lokaler.' },
  sma: { name: 'Småstaden', icon: '🏘️', x: 112, y: 262, A: 3, T: 1, K: 1, R: { malm: 0, timmer: 0, el: 1, tyg: 1, mjol: 1 },
    desc: 'Låga löner och många som söker jobb. Långt till hamnen.' },
  alv: { name: 'Älvbygden', icon: '🌲', x: 84, y: 160, A: 1, T: 1, K: 0, R: { malm: 0, timmer: 3, el: 3, tyg: 1, mjol: 1 },
    desc: 'Stora skogar och en älv med vattenkraft: gott om billig el.' },
};
const PKEYS = Object.keys(PLACES);
// w: how much each factor weighs (out of 10). why: one line per factor, used for hints and for the typical mistake
const INDS = {
  stal: { name: 'Stålverk', def: 'stålverket', emoji: '🔥', raw: 'malm', w: { R: 5, A: 1, T: 4, K: 0 }, why: {
    R: 'Järnmalm är tung och det går åt mycket av den – det lönar sig att inte frakta den långt.',
    T: 'Stålet är tungt och säljs till hela världen, så en hamn är viktig.',
    A: 'Ett modernt stålverk sköts av ganska få anställda.',
    K: 'Kunderna, till exempel bilfabriker och byggföretag, finns ofta i andra länder.' } },
  bageri: { name: 'Bageri', def: 'bageriet', emoji: '🥖', raw: 'mjol', w: { R: 0, A: 1, T: 1, K: 8 }, why: {
    K: 'Bröd ska vara färskt och köps varje dag – bageriet måste ligga nära dem som köper.',
    R: 'Mjöl är lätt att frakta och går att köpa överallt.',
    A: 'Ett bageri behöver inte särskilt många anställda.',
    T: 'Bröd körs bara korta sträckor – en stor hamn spelar ingen roll.' } },
  klad: { name: 'Klädfabrik', def: 'klädfabriken', emoji: '👕', raw: 'tyg', w: { R: 1, A: 7, T: 2, K: 0 }, why: {
    A: 'Att sy kräver många händer – lönerna är den stora kostnaden.',
    T: 'Kläderna ska ut till kunder i andra länder, så transporterna spelar roll – men mindre än lönerna.',
    R: 'Tyget är lätt och billigt att frakta in.',
    K: 'Kunderna finns ofta i andra länder – kläderna skeppas dit.' } },
  kund: { name: 'Kundtjänst', def: 'kundtjänsten', emoji: '🎧', raw: 'mjol', w: { R: 0, A: 8, T: 1, K: 1 }, why: {
    A: 'Nästan hela kostnaden är löner. Samtalen går över nätet, så kundtjänsten kan ligga nästan var som helst.',
    T: 'Samtal och mejl behöver ingen hamn eller motorväg.',
    R: 'En kundtjänst behöver inga råvaror.',
    K: 'Kunderna ringer – de behöver inte bo i närheten.' } },
  sag: { name: 'Sågverk', def: 'sågverket', emoji: '🪵', raw: 'timmer', w: { R: 7, A: 1, T: 2, K: 0 }, why: {
    R: 'Stockarna är tunga och skrymmande – sågverket ligger nära skogen.',
    T: 'Brädorna ska ut till kunderna, så vägar och järnväg behövs.',
    A: 'Ett modernt sågverk har ganska få anställda.',
    K: 'Virket säljs över hela landet och utomlands.' } },
  data: { name: 'Datacenter', def: 'datacentret', emoji: '💾', raw: 'el', w: { R: 6, A: 1, T: 1, K: 0 }, why: {
    R: 'Ett datacenter drar enorma mängder el till datorer och kylning – billig el väger tyngst.',
    T: 'Data skickas i kablar – det behövs bra uppkoppling men ingen hamn.',
    A: 'Ett datacenter sköts av ganska få anställda.',
    K: 'Kunderna använder tjänsterna över nätet, var de än bor.' } },
};
const IKEYS = Object.keys(INDS);
const sumW = (ind) => FACT.reduce((s, [f]) => s + INDS[ind].w[f], 0);
function placeScore(p, f, ind, mods) {
  const m = mods?.[p] || {};
  if (f === 'R') { const raw = INDS[ind].raw; return m.R && m.R[raw] !== undefined ? m.R[raw] : PLACES[p].R[raw]; }
  return m[f] ?? PLACES[p][f];
}
const total = (p, ind, mods) => FACT.reduce((s, [f]) => s + INDS[ind].w[f] * placeScore(p, f, ind, mods), 0);
const pct = (p, ind, mods) => Math.round((100 * total(p, ind, mods)) / (3 * sumW(ind)));
const ranking = (ind, mods) => [...PKEYS].sort((a, b) => total(b, ind, mods) - total(a, ind, mods));
const topFactors = (ind) => FACT.map(([f]) => f).sort((a, b) => INDS[ind].w[b] - INDS[ind].w[a]);
// what changes in the country (Nivå 3): each changes the scores of a place
const CHANGES = [
  { text: 'Lönerna i Småstaden stiger till samma nivå som i Hamnstaden.', mods: { sma: { A: 2 } }, inds: ['klad', 'kund'] },
  { text: 'Gruvan i Gruvorten tar slut. Malmen måste köpas från andra länder och kommer med fartyg till Hamnstaden.', mods: { gruv: { R: { malm: 0 } }, hamn: { R: { malm: 3 } } }, inds: ['stal'] },
  { text: 'En ny kraftledning ger Hamnstaden lika billig el som Älvbygden.', mods: { hamn: { R: { el: 3 } } }, inds: ['data'] },
  { text: 'En motorväg och en järnväg byggs till Småstaden, så transporterna blir lika bra som i Hamnstaden.', mods: { sma: { T: 3 } }, inds: ['klad', 'stal'] },
  { text: 'Skogen runt Älvbygden huggs ut, och nu växer den mesta skogen runt Gruvorten.', mods: { alv: { R: { timmer: 1 } }, gruv: { R: { timmer: 3 } } }, inds: ['sag'] },
];

function LokModel(el) {
  let ind = 'stal', at = null, mode = 'free', cb = null, mods = null, hideW = false, hideS = false, mark = null;
  el.innerHTML = `<p class="tlabel">Välj verksamhet</p><div class="chips indchips">${IKEYS.map((k) => `<button type="button" class="chip ind" data-ind="${k}" aria-pressed="false">${INDS[k].emoji} ${INDS[k].name}</button>`).join('')}</div>
    <div class="lokwrap"><svg class="lokmap" viewBox="0 0 400 300" role="img" aria-label="Karta över ett påhittat land med fem platser">
      <rect width="400" height="300" class="lsea"/>
      <path class="lland" d="M0 0H322L340 38L326 74L338 112L320 150L342 192L318 238L334 300H0Z"/>
      <g class="mount">${[[40, 70], [62, 58], [84, 74], [30, 100], [150, 40], [175, 52]].map(([x, y]) => `<path d="M${x - 16} ${y + 12}L${x} ${y - 12}L${x + 16} ${y + 12}Z"/><path class="snow" d="M${x - 5} ${y - 4}L${x} ${y - 12}L${x + 5} ${y - 4}Z"/>`).join('')}</g>
      <path class="river" d="M36 86C60 120 70 140 84 160S96 230 70 300"/>
      <g class="trees">${[[52, 150], [64, 186], [108, 182], [118, 148], [46, 206], [100, 128], [132, 196]].map(([x, y]) => `<path d="M${x} ${y - 11}L${x + 8} ${y + 4}H${x - 8}Z"/><rect x="${x - 1.5}" y="${y + 4}" width="3" height="5"/>`).join('')}</g>
      <path class="rail" d="M118 62C170 70 230 70 300 96"/><path class="railties" d="M118 62C170 70 230 70 300 96"/>
      <path class="road big" d="M300 96C290 140 270 170 250 212"/><path class="road" d="M250 212C200 240 160 250 112 262"/><path class="road" d="M84 160C110 190 110 230 112 262"/>
      <g class="ships"><text x="350" y="70">🚢</text><text x="362" y="160">🚢</text></g>
      <g class="places">${PKEYS.map((k) => { const p = PLACES[k]; return `<g class="place" data-p="${k}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${p.name}"><circle r="22" class="pc"/><text class="pi" y="7">${p.icon}</text><text class="pl" y="38">${p.name}</text><g class="newb" hidden><rect x="10" y="-30" width="30" height="16" rx="8"/><text x="25" y="-18">NY</text></g></g>`; }).join('')}</g>
      <g class="fac" tabindex="-1"><circle r="17" class="fc"/><text class="fi" y="6"></text></g>
    </svg></div>
    <div class="factors"></div><p class="mnote"></p>`;
  const svg = el.querySelector('svg'), fac = el.querySelector('.fac'), facs = el.querySelector('.factors'), note = el.querySelector('.mnote');
  const placeEls = Object.fromEntries([...el.querySelectorAll('.place')].map((g) => [g.dataset.p, g]));
  function moveFac(x, y) { fac.setAttribute('transform', `translate(${x} ${y})`); }
  function draw() {
    el.querySelectorAll('.ind').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.ind === ind)); b.disabled = mode !== 'free'; });
    fac.querySelector('.fi').textContent = INDS[ind].emoji;
    if (at) moveFac(PLACES[at].x + 20, PLACES[at].y - 22); else moveFac(368, 262);
    for (const k of PKEYS) {
      placeEls[k].classList.toggle('at', k === at); placeEls[k].classList.toggle('best', k === mark?.best); placeEls[k].classList.toggle('miss', k === mark?.miss);
      placeEls[k].querySelector('.newb').style.display = mods && mods[k] ? '' : 'none';
    }
    const w = INDS[ind].w;
    facs.innerHTML = `<div class="frow fhead"><span>Faktor</span><span>Väger för ${INDS[ind].def}</span><span>${at ? PLACES[at].name : 'Platsen'}</span></div>` + FACT.map(([f, name]) => {
      const s = at ? placeScore(at, f, ind, mods) : null;
      return `<div class="frow"><span class="fname">${name}</span><span class="wt" role="img" aria-label="${hideW ? 'dolt' : `väger ${w[f]} av 10`}">${hideW ? '<em>?</em>' : `<i style="width:${w[f] * 10}%"></i><b>${w[f]}</b>`}</span><span class="here" aria-label="${s === null || hideS ? 'okänt' : `${s} av 3`}">${s === null || hideS ? '–' : '★'.repeat(s) + '☆'.repeat(3 - s)}</span></div>`;
    }).join('') + `<div class="ftot">${at && !hideS ? `<span class="tbar"><i style="width:${pct(at, ind, mods)}%"></i></span><b>${PLACES[at].name} passar ${pct(at, ind, mods)} %</b>` : '<span class="fine">Dra fabriken till en plats – eller tryck på platsen.</span>'}</div>`;
    note.innerHTML = at ? `<b>${PLACES[at].icon} ${PLACES[at].name}:</b> ${PLACES[at].desc}` : (mods ? '<b>NY</b> = här har något ändrats.' : 'Tips: läs vad som finns på varje plats.');
  }
  function choose(k) {
    if (mode === 'locked') return;
    at = k; draw();
    if (mode === 'ask') cb?.(k);
  }
  el.querySelectorAll('.ind').forEach((b) => { b.onclick = () => { if (mode !== 'free') return; ind = b.dataset.ind; draw(); }; });
  for (const k of PKEYS) {
    placeEls[k].addEventListener('click', () => choose(k));
    placeEls[k].addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(k); } });
  }
  // drag the factory with a finger or the mouse; it snaps to the nearest place
  let dragging = false;
  fac.addEventListener('pointerdown', (e) => { if (mode === 'locked') return; dragging = true; try { fac.setPointerCapture(e.pointerId); } catch { /* not a real pointer */ } fac.classList.add('drag'); e.preventDefault(); });
  fac.addEventListener('pointermove', (e) => { if (!dragging) return; const p = svgPoint(svg, e); moveFac(p.x, p.y); });
  const drop = (e) => {
    if (!dragging) return; dragging = false; fac.classList.remove('drag');
    const p = svgPoint(svg, e); let bestK = null, bd = 60;
    for (const k of PKEYS) { const d = Math.hypot(PLACES[k].x - p.x, PLACES[k].y - p.y); if (d < bd) { bd = d; bestK = k; } }
    if (bestK) choose(bestK); else draw();
  };
  fac.addEventListener('pointerup', drop); fac.addEventListener('pointercancel', () => { dragging = false; fac.classList.remove('drag'); draw(); });
  draw();
  return {
    idle() { mode = 'free'; cb = null; mods = null; hideW = false; hideS = false; mark = null; at = null; el.classList.remove('asking'); draw(); },
    show(k, o = {}) { mode = o.lock ? 'locked' : 'show'; ind = k; mods = o.mods || null; hideW = !!o.hideW; hideS = !!o.hideS; mark = null; at = null; el.classList.remove('asking'); draw(); },
    ask(k, onPick, o = {}) { mode = 'ask'; ind = k; cb = onPick; mods = o.mods || null; hideW = false; hideS = true; mark = null; at = null; el.classList.add('asking'); draw(); },
    reveal(best, miss = null) { mode = 'locked'; hideW = false; hideS = false; mark = { best, miss }; at = best; el.classList.remove('asking'); draw(); },
    markMiss(p) { mark = { miss: p }; hideS = false; at = p; draw(); },
    unhide() { hideW = false; hideS = false; draw(); },
    free() {},
  };
}

// ---------- station 1 tasks ----------
const defOf = (k) => INDS[k].def;
function gPlace(lv) {
  const ind = pick(lv <= 1 ? ['bageri', 'sag', 'klad'] : IKEYS); const r = ranking(ind); const best = r[0];
  const [f1, f2] = topFactors(ind);
  return { kind: 'live', ans: best, tip: `Dra ${INDS[ind].emoji} på kartan till den plats som passar bäst – eller tryck på platsen.`,
    prompt: `Var ska <b>${defOf(ind)}</b> ligga? Titta på hur mycket varje faktor väger – och på vad som finns på platserna.`,
    setup: (m, api) => m.ask(ind, (p) => {
      if (p === best) { m.reveal(best); api.right(); return; }
      const strong = FACT.map(([f]) => f).sort((a, b) => placeScore(p, b, ind) * INDS[ind].w[b] - placeScore(p, a, ind) * INDS[ind].w[a])[0];
      const msg = placeScore(p, f1, ind) < 3
        ? `${PLACES[p].name} får ${pct(p, ind)} %. ${placeScore(p, strong, ind) >= 2 && strong !== f1 ? `Platsen är bra på ${FNAME[strong].toLowerCase()}, men` : 'För'} ${defOf(ind)} väger ${FNAME[f1].toLowerCase()} tyngst. ${INDS[ind].why[f1]}`
        : `${PLACES[p].name} får ${pct(p, ind)} %. Den är bäst på ${FNAME[f1].toLowerCase()}, men ${FNAME[f2].toLowerCase()} väger också mycket – och där är den svag.`;
      m.markMiss(p); api.wrong(msg);
    }),
    reveal: (a, m) => m.reveal(best),
    hints: [`Titta på staplarna ”Väger”: vilken faktor väger tyngst för ${defOf(ind)}?`, INDS[ind].why[f1],
      `Det står mellan ${PLACES[r[0]].name} och ${PLACES[r[1]].name}. Vilken av dem är bäst på både ${FNAME[f1].toLowerCase()} och ${FNAME[f2].toLowerCase()}?`],
    solution: `${PLACES[best].name}.`,
    why: `${PLACES[best].name} passar ${pct(best, ind)} %, ${PLACES[r[1]].name} ${pct(r[1], ind)} %. ${INDS[ind].why[f1]}` };
}
function gTopFactor() {
  const ind = pick(IKEYS); const [f1, f2] = topFactors(ind);
  return { kind: 'choice', model: (m) => m.show(ind, { hideW: true }), lock: (m) => m?.unhide(),
    prompt: `Vilken lokaliseringsfaktor väger tyngst för <b>${defOf(ind)}</b> ${INDS[ind].emoji}?`,
    options: [FNAME[f1], ...FACT.filter(([f]) => f !== f1).map(([f, name]) => ({ t: name, miss: `${INDS[ind].why[f]} ${FNAME[f1]} väger mer.` }))],
    hints: ['Tänk på vad som kostar mest – eller vad som är svårast att flytta.', `Vad behöver ${defOf(ind)} mest av: råvaror och energi, många anställda, transporter eller kunder i närheten?`, INDS[ind].why[f1]],
    why: `${INDS[ind].why[f1]} Därefter väger ${FNAME[f2].toLowerCase()} mest.` };
}
function gTwo() {
  const ind = pick(['stal', 'klad', 'sag']); const [f1, f2] = topFactors(ind);
  return { kind: 'chips', model: (m) => m.show(ind, { hideW: true }), lock: (m) => m?.unhide(),
    prompt: `Vilka <b>två</b> faktorer väger tyngst för <b>${defOf(ind)}</b> ${INDS[ind].emoji}? Markera två och tryck Svara.`,
    items: FACT.map(([f, name]) => ({ t: name, ok: f === f1 || f === f2, miss: f === f1 || f === f2 ? '' : `${name} väger lite: ${INDS[ind].why[f]}` })),
    hints: ['En faktor väger tyngst – men det finns en till som väger mycket.', INDS[ind].why[f1], INDS[ind].why[f2]],
    solution: `${FNAME[f1]} och ${FNAME[f2].toLowerCase()}.`,
    why: `${INDS[ind].why[f1]} ${INDS[ind].why[f2]}` };
}
function gChange() {
  const ch = pick(CHANGES); const ind = pick(ch.inds);
  const before = ranking(ind)[0], after = ranking(ind, ch.mods), best = after[0];
  const others = shuffle(PKEYS.filter((k) => k !== best && k !== before)).slice(0, before === best ? 3 : 2);
  const opts = [PLACES[best].name, ...(before !== best ? [{ t: PLACES[before].name, miss: `Det var den bästa platsen <i>före</i> ändringen. Räkna om: nu får ${PLACES[before].name} ${pct(before, ind, ch.mods)} % och ${PLACES[best].name} ${pct(best, ind, ch.mods)} %.` }] : []),
    ...others.map((k) => ({ t: PLACES[k].name, miss: `${PLACES[k].name} får bara ${pct(k, ind, ch.mods)} % för ${defOf(ind)}.` }))];
  return { kind: 'choice', model: (m) => m.show(ind, { mods: ch.mods, hideS: true }), lock: (m) => m?.unhide(),
    prompt: `<b>Något ändras:</b> ${ch.text}<br>Var passar <b>${defOf(ind)}</b> ${INDS[ind].emoji} bäst nu?`,
    options: opts,
    hints: [`Vilka faktorer väger mest för ${defOf(ind)}? Titta på staplarna.`, 'Vilken av faktorerna påverkas av ändringen – och för vilken plats?', `Före ändringen var ${PLACES[before].name} bäst. Blir någon annan plats bättre nu?`],
    solution: `${PLACES[best].name}.`,
    why: before === best
      ? `${PLACES[best].name} är fortfarande bäst (${pct(best, ind, ch.mods)} %) – ändringen räcker inte för att ändra vad som väger tyngst för ${defOf(ind)}.`
      : `Efter ändringen får ${PLACES[best].name} ${pct(best, ind, ch.mods)} % och ${PLACES[before].name} ${pct(before, ind, ch.mods)} %. När en faktor ändras kan företag flytta.` };
}
const LOK_MC = [
  { lv: 2, q: 'Varför ligger sågverk oftast nära skogen?', o: ['Stockarna är tunga och skrymmande – det är dyrt att frakta dem långt', { t: 'Kunderna bor i skogen', miss: 'Virket säljs över hela landet och utomlands.' }, { t: 'Lönerna är högst där', miss: 'Höga löner lockar inte företag – de är en kostnad.' }, { t: 'Det finns flest hamnar i skogen', miss: 'Hamnar finns vid kusten.' }],
    h: ['Tänk på vad som är tyngst att flytta.', 'Råvaror som är tunga eller skrymmande drar fabriken till sig.', 'En stock väger mycket mer än de brädor man sågar ut.'], why: 'När råvaran är tung eller skrymmande lönar det sig att förädla den nära där den finns.' },
  { lv: 4, q: 'Stålverket i Luleå får järnmalm från gruvorna i Malmfälten. Varför ligger det just i Luleå?', o: ['Där möts järnvägen från gruvorna och en hamn – tunga råvaror och tungt stål behöver inte fraktas långt', { t: 'Där bor flest kunder i Sverige', miss: 'Stockholm, Göteborg och Malmö har fler invånare. Stålet säljs i hela världen.' }, { t: 'Lönerna är lägst i Sverige där', miss: 'Lönerna skiljer inte så mycket inom Sverige – och arbetskraften väger lite för ett stålverk.' }, { t: 'Det är varmast där', miss: 'Luleå ligger långt norrut – klimatet är inte skälet.' }],
    h: ['Vad väger tyngst för ett stålverk?', 'Malmen kommer från Malmfälten på Malmbanan.', 'Råvaror och transporter.'], why: 'Malmen kommer på järnväg från Malmfälten, och från hamnen kan kol och andra varor fraktas med fartyg. Råvaror och transporter väger tyngst för ett stålverk.' },
  { lv: 4, q: 'Meta (Facebook) öppnade 2013 ett stort datacenter i Luleå. Vad lockade?', o: ['Kallt klimat som hjälper till att kyla datorerna, och gott om el från vattenkraft', { t: 'Närheten till kunderna', miss: 'Kunderna använder tjänsterna över nätet, var de än bor.' }, { t: 'Låga löner', miss: 'Ett datacenter har få anställda – lönerna väger lite.' }, { t: 'Järnmalmen', miss: 'Ett datacenter behöver ingen malm – men mycket el.' }],
    h: ['Vad drar ett datacenter mest av?', 'Datorer blir varma och måste kylas.', 'El och kyla.'], why: 'Ett datacenter drar mycket el och måste kylas. I Norrbotten är det kallt, och vattenkraften ger gott om el.' },
  { lv: 3, q: 'Varför sys många av de kläder som säljs i Sverige i Bangladesh?', o: ['Lönerna är låga och många söker arbete – och att sy kräver många händer', { t: 'Bomullen odlas i Sverige och skickas dit', miss: 'Bomull växer inte i Sverige – den behöver värme.' }, { t: 'Kunderna bor i Bangladesh', miss: 'De här kläderna säljs i Europa och USA.' }, { t: 'Det är kortast väg till Sverige', miss: 'Kläderna fraktas flera veckor med fartyg till Europa.' }],
    h: ['Vad är den största kostnaden när man syr kläder?', 'Sömnad är svår att göra med maskiner.', 'Arbetskraften väger tyngst.'], why: 'För klädfabriker väger arbetskraften tyngst. Bangladesh har låga löner och är en av världens största klädexportörer, efter Kina.' },
  { lv: 3, q: 'Varför finns det bagerier i nästan varje stad, men bara några få stålverk i Sverige?', o: ['Bröd måste vara färskt och ligga nära kunderna – stål kan fraktas långt och säljas i hela världen', { t: 'Det är förbjudet att bygga stålverk i städer', miss: 'Det är inte förbjudet – det handlar om vad som lönar sig.' }, { t: 'Svenskar äter mer bröd än stål', miss: 'Sant men skämtsamt – svaret ligger i lokaliseringsfaktorerna.' }, { t: 'Bagerier behöver järnmalm', miss: 'Bagerier behöver mjöl, som går att köpa överallt.' }],
    h: ['Vilken faktor väger tyngst för ett bageri?', 'Kan man frakta färskt bröd i en vecka?', 'Kunder för bageriet – råvaror och transporter för stålverket.'], why: 'Lokaliseringsfaktorerna väger olika: bageriet styrs av kunderna, stålverket av råvaror och transporter.' },
  { lv: 4, q: 'Ett företag flyttar sin kundtjänst från Sverige till ett land där lönerna är mycket lägre. Vad gör det möjligt?', o: ['Samtalen går över nätet, så kundtjänsten behöver inte ligga nära kunderna', { t: 'Kunderna flyttar med', miss: 'Kunderna bor kvar – de ringer bara till ett annat land.' }, { t: 'Råvarorna finns i det nya landet', miss: 'En kundtjänst behöver inga råvaror.' }, { t: 'Transporterna blir billigare', miss: 'Det transporteras inga varor – bara samtal och data.' }],
    h: ['Vad är den stora kostnaden i en kundtjänst?', 'Behöver den ligga nära kunderna?', 'Tänk på internet.'], why: 'När avståndet inte spelar roll väger arbetskraften tyngst. Därför kan tjänster flyttas mellan länder, inte bara fabriker.' },
];
const fromBank = (bank, keep) => { const f = bank.filter(keep); return mc(pick(f.length ? f : bank)); };
const lokMc = (lv) => fromBank(LOK_MC, (x) => (lv >= 4 ? x.lv >= 3 : x.lv <= lv));

// =========================================================================================
// Station 2: Handelsvägarna – four routes on the world map
// =========================================================================================
// Routes as [lon, lat] points. Distances: rounded from Port Economics, Management and Policy (Shanghai–Rotterdam 10 600 and
// 13 800 sjömil), Panama Canal Authority (New York–San Francisco 9 500 / 22 500 km), CHNL/Northern Sea Route (Shanghai–Hamburg 7 300 / 10 800 sjömil).
const R_EU_SUEZ = [[1.5, 50.8], [-2, 50], [-5.5, 49.2], [-9, 46], [-10.5, 43], [-10, 38], [-7, 36.2], [-5.6, 35.95], [-2, 36.2], [3, 37.6], [9, 38.2], [12, 37.2], [16, 35], [22, 34], [28, 33], [32.3, 31.6], [32.5, 30.3], [32.6, 29.9], [33.2, 28.5], [34.3, 27.3], [36.5, 24], [38.8, 20], [41, 16], [43.3, 12.7], [45, 12.3], [50, 12.8], [53, 12.5], [60, 11], [70, 8], [78, 5.2], [80.6, 5.2], [86, 5.8], [95, 6.5], [98.5, 5.5], [100.5, 3.2], [102.5, 2], [103.8, 1.1], [105, 1.5], [107, 4], [109.5, 8], [111, 12], [114, 17], [118, 20.5], [121, 21], [122.6, 23.5], [123, 27], [122.5, 30.5], [121.7, 31.2]];
const R_EU_CAPE = [[1.5, 50.8], [-2, 50], [-5.5, 49.2], [-9, 46], [-12, 40], [-15, 32], [-19, 22], [-19.5, 14], [-15, 6], [-5, 2], [5, -2], [8, -10], [10, -18], [13, -28], [16, -34], [19, -36], [24, -36], [32, -33], [40, -29], [48, -28], [55, -20], [65, -10], [72, -3], [80, 3], [86, 5.8], [95, 6.5], [98.5, 5.5], [100.5, 3.2], [102.5, 2], [103.8, 1.1], [105, 1.5], [107, 4], [109.5, 8], [111, 12], [114, 17], [118, 20.5], [121, 21], [122.6, 23.5], [123, 27], [122.5, 30.5], [121.7, 31.2]];
const ROTTERDAM = [[4.4, 51.9], [3, 51.7]];
const HAMBURG = [[9.9, 53.6], [8, 54.2], [4, 53], [2.5, 51.6]];
const R_PANAMA = [[-74, 40.5], [-72, 37], [-70, 25], [-67.5, 19.5], [-70, 15], [-76, 12], [-79.8, 9.6], [-79.6, 9], [-79.4, 8.6], [-80, 7], [-86, 9], [-92, 13], [-100, 15.5], [-107, 19], [-111, 22], [-115, 27], [-119, 32], [-122.5, 37.7]];
const R_HORN = [[-74, 40.5], [-65, 35], [-50, 20], [-36, 2], [-33, -6], [-36, -14], [-38, -22], [-45, -27], [-52, -36], [-60, -42], [-63, -49], [-65, -56.5], [-68, -57.5], [-73, -56], [-77, -50], [-77, -40], [-74, -30], [-73, -20], [-79, -12], [-82, -4], [-85, 3], [-92, 10], [-100, 15.5], [-107, 19], [-111, 22], [-115, 27], [-119, 32], [-122.5, 37.7]];
const R_NSR = [[9.9, 53.6], [8, 54.2], [6, 55], [4, 57.5], [4, 61.5], [7, 64], [11, 67.5], [15, 70], [20, 71.2], [26, 72], [33, 71], [42, 71], [50, 70.6], [57, 69.9], [64, 71.5], [72, 74.5], [80, 75], [90, 76.6], [100, 78.3], [104, 78.4], [112, 77.3], [120, 74.5], [130, 73], [140, 73.5], [150, 72.3], [160, 70.5], [170, 70.8], [180, 69.8], [188, 67.5], [190, 65.5], [189.5, 64], [186, 61], [183, 59], [175, 56], [168, 53], [160, 48], [152, 44], [146, 40], [142.5, 36], [139, 33], [133, 31], [126, 31], [121.7, 31.2]];
const R_RAIL = [[106.5, 29.6], [108.9, 34.3], [103.8, 36.1], [87.6, 43.8], [82.5, 45.2], [71.4, 51.2], [61, 55], [37.6, 55.8], [27.6, 53.9], [21, 52.2], [6.8, 51.4]];
const TRIPS = {
  suez: { tab: 'Suez', name: 'Suezkanalen', from: 'Rotterdam', to: 'Shanghai', shortVia: 'Genom Suezkanalen', longVia: 'Runt Afrika (Godahoppsudden)', short: 19600, long: 25600,
    shortLine: [...ROTTERDAM, ...R_EU_SUEZ], longLine: [...ROTTERDAM, ...R_EU_CAPE], mark: [32.5, 30.4], toggle: ['Stäng kanalen', 'Öppna kanalen'],
    info: 'Suezkanalen i Egypten öppnades 1869 och är ungefär 19 mil lång. Den förbinder <b>Medelhavet och Röda havet</b> – kortaste sjövägen mellan Europa och Asien. 2021 fastnade fartyget Ever Given och stängde kanalen i sex dagar. Under 2023–2024 attackerades fartyg i Röda havet, och många tog vägen runt Afrika.' },
  panama: { tab: 'Panama', name: 'Panamakanalen', from: 'New York', to: 'San Francisco', shortVia: 'Genom Panamakanalen', longVia: 'Runt Kap Horn', short: 9500, long: 22500,
    shortLine: R_PANAMA, longLine: R_HORN, mark: [-79.6, 9.1], toggle: ['Stäng kanalen', 'Öppna kanalen'],
    info: 'Panamakanalen öppnades 1914 och är ungefär 8 mil lång. Den förbinder <b>Atlanten (Karibiska havet) och Stilla havet</b>. Slussar lyfter fartygen 26 meter upp till Gatúnsjön, och varje fartyg som passerar använder sötvatten från sjön. Under torkan 2023–2024 fick därför betydligt färre fartyg passera.' },
  nordost: { tab: 'Nordost', name: 'Nordostpassagen', from: 'Hamburg', to: 'Shanghai', shortVia: 'Genom Nordostpassagen', longVia: 'Genom Suezkanalen', short: 13500, long: 20000,
    shortLine: R_NSR, longLine: [...HAMBURG, ...R_EU_SUEZ], mark: [80, 75], toggle: ['Vinter: isen ligger', 'Sommar: isen smälter'],
    info: 'Nordostpassagen går längs <b>Rysslands kust i Norra ishavet</b>, från Barents hav till Berings sund. Den är en tredjedel kortare än vägen via Suez, men går bara att segla några månader på sommaren och hösten, ofta med isbrytare. Ryssland styr trafiken. Svensken A. E. Nordenskiöld seglade den först, med fartyget Vega 1878–1879. När isen smälter av klimatförändringen kan fler fartyg ta vägen – och riskerna för olyckor i känslig natur ökar.' },
  siden: { tab: 'Sidenvägen', name: 'Nya sidenvägen', from: 'Chongqing', to: 'Duisburg', rail: 11000, shortLine: R_RAIL, longLine: [...ROTTERDAM, ...R_EU_SUEZ], mark: [70, 47], toggle: null,
    info: 'Nya sidenvägen (Bälte och väg) är <b>Kinas satsning sedan 2013</b> på järnvägar, hamnar och vägar mellan Kina, Asien, Afrika och Europa. Godståg går från till exempel Chongqing till Duisburg i Tyskland – ungefär 11 000 km på ungefär två till tre veckor. Det är snabbare än fartyg och billigare än flyg. Kinesiska statliga företag äger också stora delar av hamnar, till exempel Pireus i Grekland. Kritiker menar att en del länder har fått stora lån som är svåra att betala tillbaka.' },
};
const TKEYS = Object.keys(TRIPS);
const daysOf = (km, v) => Math.round(km / (v * 24));
const lc1 = (s) => s[0].toLowerCase() + s.slice(1);   // 'Genom Suezkanalen' -> 'genom Suezkanalen'

function WorldModel(el) {
  let trip = 'suez', closed = false, speed = 30, mode = 'free', cb = null, raf = 0, hideN = false, picked = null, answer = null;
  el.innerHTML = `<div class="tabs" role="tablist">${TKEYS.map((k) => `<button type="button" class="tab" role="tab" data-trip="${k}" aria-selected="false">${TRIPS[k].tab}</button>`).join('')}</div>
    <div class="mapwrap">${worldSvg('<g class="routes"></g><g class="ends"></g><g class="marks"></g><g class="ship"><circle r="6"/><circle r="2.5" class="sd"/></g>', 'world', 'Världskarta med handelsvägar')}</div>
    <div class="row tools"><button type="button" class="ghost toggle"></button></div>
    <label class="sl spdrow">Fartygets fart: <b class="spd"></b><input type="range" min="20" max="45" step="1" value="30" class="speed" aria-label="Fartygets fart i km i timmen"></label>
    <div class="readout" aria-live="polite"></div>`;
  const svg = el.querySelector('svg'), routes = el.querySelector('.routes'), ends = el.querySelector('.ends'), marks = el.querySelector('.marks'), ship = el.querySelector('.ship');
  const tog = el.querySelector('.toggle'), sp = el.querySelector('.speed'), out = el.querySelector('.readout');
  const path = (pts, cls) => `<path class="${cls}" d="${lineOf(pts)}"/>`;
  // Where each marker's name goes, so no two names cross on the small map.
  const MKL = { panama: 'y="26" text-anchor="middle"', nordost: 'x="12" y="4" text-anchor="start"' };
  const dot = ([lon, lat], name, anchor = 'start', dy = -7) => `<g transform="translate(${px(lon)} ${py(lat)})"><circle r="4.5" class="end"/><text class="endl" x="${anchor === 'start' ? 8 : -8}" y="${dy}" text-anchor="${anchor}">${name}</text></g>`;
  function draw() {
    const t = TRIPS[trip];
    el.querySelectorAll('.tab').forEach((b) => { b.setAttribute('aria-selected', String(b.dataset.trip === trip)); b.disabled = mode === 'tap'; });
    if (trip === 'siden') {
      routes.innerHTML = path(t.longLine, 'rt long') + path(t.shortLine, 'rt rail');
      ends.innerHTML = dot(t.shortLine[0], 'Chongqing', 'end') + dot(t.shortLine[t.shortLine.length - 1], 'Duisburg', 'end') + dot([23.6, 37.9], 'Pireus', 'end');
    } else {
      const useShort = !closed;
      routes.innerHTML = path(t.longLine, 'rt ' + (useShort ? 'long' : 'active')) + path(t.shortLine, 'rt ' + (useShort ? 'active' : 'blocked'));
      const a = t.shortLine[0], b = t.shortLine[t.shortLine.length - 1];
      ends.innerHTML = dot(a, t.from, ['Rotterdam', 'Hamburg'].includes(t.from) ? 'end' : 'start') + (t.to === 'San Francisco' ? dot(b, t.to, 'start', 16) : dot(b, t.to, 'end'))
        + (closed ? `<text class="xmark" x="${px(t.mark[0])}" y="${py(t.mark[1]) + 5}" text-anchor="middle">✕</text>` : '');
    }
    const showNames = mode !== 'tap' || picked;
    marks.innerHTML = TKEYS.map((k) => { const [lon, lat] = TRIPS[k].mark; const cls = `mk${k === trip && mode !== 'tap' ? ' on' : ''}${picked === k ? (k === answer ? ' ok' : ' no') : ''}${mode === 'tap' && picked && k === answer ? ' ok' : ''}`;
      return `<g class="${cls}" data-k="${k}" transform="translate(${px(lon)} ${py(lat)})" ${mode === 'tap' ? `role="button" tabindex="0" aria-label="Plats ${TKEYS.indexOf(k) + 1}"` : ''}><circle r="${mode === 'tap' ? 12 : 7}"/>${showNames ? `<text class="mkl" ${MKL[k] || 'y="-13" text-anchor="middle"'}>${TRIPS[k].name}</text>` : ''}</g>`; }).join('');
    tog.hidden = !t.toggle || mode === 'tap'; if (t.toggle) tog.textContent = closed ? t.toggle[1] : t.toggle[0];
    el.querySelector('.spdrow').hidden = trip === 'siden' || mode === 'tap';
    el.querySelector('.spd').textContent = `${speed} km/h (ungefär ${Math.round(speed / 1.852)} knop)`;
    if (mode === 'tap') out.innerHTML = '<p class="fine">Tryck på en av de runda markeringarna.</p>';
    else if (trip === 'siden') out.innerHTML = `<p><b>🚆 Tåg ${t.from}–${t.to}:</b> ungefär ${nf(t.rail)} km, ungefär två till tre veckor.</p><p><b>🚢 Fartyg Kina–Europa:</b> ungefär en månad eller mer. <b>✈️ Flyg:</b> någon dag, men dyrast och störst utsläpp per kilo.</p><p class="info">${t.info}</p>`;
    else {
      const sd = daysOf(t.short, speed), ld = daysOf(t.long, speed), dd = daysOf(t.long - t.short, speed);
      out.innerHTML = `<p class="${closed ? 'off' : 'on'}"><b>${closed ? '✕' : '▶'} ${t.shortVia}:</b> ${hideN ? '? km' : `ungefär ${nf(t.short)} km – ${sd} dygn`}${closed ? ' – stängd' : ''}</p>
        <p class="${closed ? 'on' : 'off'}"><b>${closed ? '▶ ' : ''}${t.longVia}:</b> ${hideN ? '? km' : `ungefär ${nf(t.long)} km – ${ld} dygn`}</p>
        ${hideN ? '<p class="fine">Siffrorna och fakta visas när du har svarat.</p>' : `<p><b>Skillnad:</b> ungefär ${nf(t.long - t.short)} km, ungefär ${dd} dygn.</p><p class="info">${t.info}</p>`}`;
    }
    runShip();
  }
  function runShip() {
    cancelAnimationFrame(raf);
    const t = TRIPS[trip]; const line = trip === 'siden' ? t.shortLine : (closed ? t.longLine : t.shortLine);
    const p = routes.querySelector(trip === 'siden' ? '.rail' : '.active');
    if (!p || mode === 'tap') { ship.style.display = 'none'; return; }
    ship.style.display = '';
    const len = p.getTotalLength(); const km = trip === 'siden' ? t.rail : (closed ? t.long : t.short);
    const dur = Math.min(9000, Math.max(2500, (km / (speed * 24)) * 160));
    if (reduceMotion()) { const q = p.getPointAtLength(len); ship.setAttribute('transform', `translate(${q.x} ${q.y})`); return; }
    const t0 = performance.now();
    const step = (now) => {
      if (!el.isConnected || el.offsetParent === null) return;   // the station was left: stop
      const f = ((now - t0) % (dur + 700)) / dur; const q = p.getPointAtLength(Math.min(1, f) * len);
      ship.setAttribute('transform', `translate(${q.x} ${q.y})`); raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); void line;
  }
  el.querySelectorAll('.tab').forEach((b) => { b.onclick = () => { if (mode === 'tap') return; trip = b.dataset.trip; closed = false; draw(); }; });
  tog.onclick = () => { closed = !closed; draw(); };
  sp.oninput = () => { speed = +sp.value; draw(); };
  const tapAt = (k) => { if (mode !== 'tap' || picked === answer) return; cb?.(k); };
  marks.addEventListener('click', (e) => { const g = e.target.closest('[data-k]'); if (g) tapAt(g.dataset.k); });
  marks.addEventListener('keydown', (e) => { const g = e.target.closest('[data-k]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapAt(g.dataset.k); } });
  draw();
  return {
    idle() { mode = 'free'; cb = null; hideN = false; picked = null; answer = null; draw(); },
    set(k, o = {}) { mode = 'show'; trip = k; closed = !!o.closed; hideN = !!o.hideN; if (o.speed) { speed = o.speed; sp.value = speed; } picked = null; draw(); },
    tap(onPick, ans) { mode = 'tap'; cb = onPick; answer = ans; picked = null; hideN = false; draw(); },
    pick(k) { picked = k; draw(); },
    reveal() { picked = answer; draw(); },
    unhide() { hideN = false; draw(); },
    free() { cancelAnimationFrame(raf); },
  };
}

// ---------- station 2 tasks ----------
const MKDESC = { suez: 'Suezkanalen, mellan Medelhavet och Röda havet', panama: 'Panamakanalen, mellan Atlanten och Stilla havet', nordost: 'Nordostpassagen, längs Rysslands kust i Norra ishavet', siden: 'Nya sidenvägen – järnvägen genom Centralasien mellan Kina och Europa' };
function gTapRoute() {
  const k = pick(TKEYS);
  return { kind: 'live', ans: k, tip: 'Tryck på en av de runda markeringarna på kartan.', prompt: `Var på kartan ligger <b>${TRIPS[k].name}</b>?`,
    setup: (m, api) => m.tap((p) => { m.pick(p); if (p === k) api.right(); else api.wrong(`Det där är ${MKDESC[p]}.`); }, k),
    reveal: (a, m) => m.reveal(),
    hints: [k === 'panama' ? 'Den ligger där Nordamerika och Sydamerika möts.' : k === 'suez' ? 'Den ligger där Afrika och Asien möts.' : k === 'nordost' ? 'Den ligger långt norrut, vid Norra ishavet.' : 'Den går över land, mitt i Asien.',
      k === 'panama' ? 'Leta efter det smala landet mellan Atlanten och Stilla havet.' : k === 'suez' ? 'Leta i Egypten, mellan Medelhavet och Röda havet.' : k === 'nordost' ? 'Följ Rysslands nordkust.' : 'Mellan Kina och Europa – i Kazakstan.',
      `${MKDESC[k]}.`],
    solution: `${MKDESC[k]}.`, why: TRIPS[k].info };
}
function gConnects() {
  const SEAS = { suez: 'Medelhavet och Röda havet', panama: 'Atlanten och Stilla havet' };
  const k = pick(['suez', 'panama']); const other = k === 'suez' ? 'panama' : 'suez';
  return { kind: 'choice', model: (m) => m.set(k, { hideN: true }), lock: (m) => m?.unhide(), prompt: `Vilka hav förbinder <b>${TRIPS[k].name}</b>?`,
    options: [SEAS[k], { t: SEAS[other], miss: `Det är ${TRIPS[other].name}.` }, { t: 'Nordsjön och Östersjön', miss: 'Det gör Kielkanalen i Tyskland.' }, { t: 'Svarta havet och Medelhavet', miss: 'Där går Bosporen och Dardanellerna – naturliga sund, inte en kanal.' }],
    hints: [k === 'suez' ? 'Kanalen ligger i Egypten.' : 'Kanalen ligger i Centralamerika.', k === 'suez' ? 'Norr om Egypten ligger ett hav, öster om det ett smalt hav.' : 'På ena sidan Karibiska havet, på andra sidan ett jättehav.', 'Titta på kartan.'],
    why: TRIPS[k].info };
}
function gSaving() {
  const k = pick(['suez', 'panama', 'nordost']); const t = TRIPS[k]; const d = t.long - t.short;
  return { kind: 'choice', model: (m) => m.set(k, { hideN: true }), lock: (m) => m?.unhide(),
    prompt: `Resan ${t.from}–${t.to} är ungefär <b>${nf(t.short)} km</b> ${lc1(t.shortVia)} och ungefär <b>${nf(t.long)} km</b> ${lc1(t.longVia)}. Hur mycket kortare är den korta vägen?`,
    options: [`Ungefär ${nf(d)} km`, { t: `Ungefär ${nf(t.long + t.short)} km`, miss: 'Du har lagt ihop vägarna – men frågan gäller skillnaden.' }, { t: `Ungefär ${nf(t.long)} km`, miss: 'Det är hela den långa vägen, inte skillnaden.' }, { t: `Ungefär ${nf(Math.round(d / 2 / 100) * 100)} km`, miss: 'Räkna om: lång väg minus kort väg.' }],
    hints: ['Skillnaden får du med subtraktion.', 'Lång väg minus kort väg.', `${nf(t.long)} − ${nf(t.short)} = ?`],
    why: `${nf(t.long)} − ${nf(t.short)} = ${nf(d)} km. Det är ungefär ${Math.round((100 * d) / t.long)} % kortare än den långa vägen.` };
}
function gDays(lv) {
  const k = pick(['suez', 'panama', 'nordost']); const t = TRIPS[k]; const v = pick([25, 28, 30, 32, 35, 36, 40]);
  const diff = t.long - t.short, perDay = v * 24, ans = daysOf(diff, v);
  const cands = [[Math.round(diff / v), `Du har nog delat med ${v} – då får du timmar, inte dygn. Ett dygn har 24 timmar.`],
    [daysOf(t.long, v), 'Det är hela den långa resan – frågan gäller hur mycket <i>längre</i> den blir.'],
    [daysOf(t.short, v), 'Det är hela den korta resan – frågan gäller skillnaden.'], [ans * 2, 'Räkna om: skillnaden i km delat med antal km per dygn.'], [ans + 5, 'Räkna om: skillnaden i km delat med antal km per dygn.']];
  const seen = new Set([ans]); const wrong = [];
  for (const [n, miss] of cands) if (!seen.has(n) && wrong.length < 3) { seen.add(n); wrong.push({ t: `Ungefär ${nf(n)} dygn`, miss }); }
  return { kind: 'choice', model: (m) => m.set(k, { closed: k !== 'nordost', hideN: true, speed: v }), lock: (m) => m?.unhide(),
    prompt: `${k === 'nordost' ? 'Vintern kommer och isen lägger sig i Nordostpassagen.' : `${t.name} stängs.`} Ett containerfartyg håller ungefär <b>${v} km/h</b>. Resan ${t.from}–${t.to} är ungefär ${nf(t.short)} km ${lc1(t.shortVia)} och ungefär ${nf(t.long)} km ${lc1(t.longVia)}. Hur många dygn <b>längre</b> tar den långa vägen?`,
    options: [`Ungefär ${nf(ans)} dygn`, ...wrong],
    hints: ['Räkna först ut hur mycket längre den långa vägen är.', `${nf(t.long)} − ${nf(t.short)} = ${nf(diff)} km. Hur långt kommer fartyget på ett dygn?`, `På ett dygn: ${v} · 24 = ${perDay} km. Dela ${nf(diff)} med ${perDay}.`],
    why: `${nf(diff)} km ÷ ${perDay} km per dygn ≈ ${nf(ans)} dygn. Fler dygn till sjöss betyder mer bränsle, högre kostnader och varor som kommer senare.` };
}
function gFuel() {
  const k = pick(['suez', 'panama', 'nordost']); const t = TRIPS[k]; const p = Math.round((100 * (t.long - t.short)) / t.short);
  const opts = [`Ungefär ${p} %`]; const used = new Set([p]);
  const wrongs = [[Math.round((100 * (t.long - t.short)) / t.long), 'Du har delat med den långa vägen – jämför med den korta, som fartyget brukar ta.'], [Math.round((100 * t.long) / t.short), 'Det är hela den långa vägen jämfört med den korta. Hur mycket <i>mer</i> är det?'], [p + 25, 'Räkna om: skillnaden delat med den korta vägen.'], [Math.max(5, p - 20), 'Räkna om: skillnaden delat med den korta vägen.']];
  for (const [n, miss] of wrongs) if (!used.has(n) && opts.length < 4) { used.add(n); opts.push({ t: `Ungefär ${n} %`, miss }); }
  return { kind: 'choice', model: (m) => m.set(k, { hideN: true }), lock: (m) => m?.unhide(),
    prompt: `Ett fartyg som brukar åka ${lc1(t.shortVia)} (ungefär ${nf(t.short)} km) måste ta vägen ${lc1(t.longVia)} (ungefär ${nf(t.long)} km). Om bränslet räcker en viss sträcka per ton och farten är densamma – ungefär hur många <b>procent mer</b> bränsle går åt?`,
    options: opts,
    hints: ['Samma fart och samma fartyg: bränslet följer sträckan.', `Hur många km längre? ${nf(t.long)} − ${nf(t.short)} = ${nf(t.long - t.short)}.`, `Dela skillnaden med den vanliga vägen: ${nf(t.long - t.short)} / ${nf(t.short)}.`],
    why: `${nf(t.long - t.short)} / ${nf(t.short)} ≈ ${p} %. Mer bränsle betyder större utsläpp av koldioxid – och om fartyget kör fortare för att hinna i tid går det åt ännu mer.` };
}
const VAG_MC = [
  { lv: 2, q: 'Vad hände när fartyget Ever Given fastnade i Suezkanalen 2021?', o: ['Kanalen var stängd i sex dagar och hundratals fartyg fick vänta', { t: 'Kanalen fick stängas för alltid', miss: 'Fartyget drogs loss efter sex dagar och kanalen öppnades igen.' }, { t: 'Fartygen tog Panamakanalen i stället', miss: 'Panamakanalen ligger på andra sidan jorden – den hjälper inte mellan Europa och Asien.' }, { t: 'Ingenting märktes i Europa', miss: 'Varor försenades – kön syntes i hela världshandeln.' }],
    h: ['Fartyget låg på tvären i kanalen.', 'Hur länge tog det att få loss det?', 'Ungefär en vecka.'], why: 'En enda olycka i en smal kanal stoppade en stor del av handeln mellan Europa och Asien i nästan en vecka. Det visar hur sårbar handeln är.' },
  { lv: 2, q: 'Under 2023–2024 attackerades fartyg i Röda havet. Vad gjorde många rederier?', o: ['De tog vägen runt Afrika, som är längre och dyrare', { t: 'De tog Nordostpassagen på vintern', miss: 'På vintern ligger isen – den vägen går bara att använda en del av året.' }, { t: 'De slutade frakta varor till Europa', miss: 'Varorna fraktades fortfarande – men längre väg.' }, { t: 'De flög alla varor i stället', miss: 'Flyg är alldeles för dyrt för de flesta varor.' }],
    h: ['Röda havet leder till Suezkanalen.', 'Om man inte kan ta Suez – vilken väg finns kvar?', 'Godahoppsudden.'], why: 'Utan Röda havet och Suez återstår vägen runt Afrika – ungefär 6 000 km och omkring 10 dygn längre mellan Kina och Europa enligt UNCTAD.' },
  { lv: 3, q: 'Varför fick färre fartyg passera Panamakanalen under torkan 2023–2024?', o: ['Slussarna använder sötvatten från Gatúnsjön, och sjön var för låg', { t: 'Havet sjönk av torkan', miss: 'Havsytan sjunker inte av torka – det är sjön i mitten som fyller slussarna.' }, { t: 'Fartygen blev för stora', miss: 'Det var vattnet som tog slut, inte fartygen som växte.' }, { t: 'Kanalen frös', miss: 'Panama ligger nära ekvatorn – där fryser inget.' }],
    h: ['Kanalen ligger högre än havet.', 'Fartygen lyfts upp av slussar.', 'Slussarna fylls med vatten från en sjö.'], why: 'Varje fartyg som passerar använder stora mängder sötvatten. När det regnar för lite räcker inte vattnet i Gatúnsjön.' },
  { lv: 3, q: 'Varför kan Nordostpassagen bara användas en del av året?', o: ['Havet är täckt av is större delen av året', { t: 'Ryssland stänger den varje helg', miss: 'Det är isen som avgör.' }, { t: 'Det är för varmt på sommaren', miss: 'Tvärtom – på sommaren smälter isen.' }, { t: 'Det är för långt', miss: 'Den är faktiskt kortare än vägen via Suez.' }],
    h: ['Den går vid Norra ishavet.', 'Vad finns i ishavet?', 'Isen smälter på sommaren.'], why: 'Isen gör att vägen bara går att segla några månader på sommaren och hösten, ofta med isbrytare.' },
  { lv: 3, q: 'Vad är Nya sidenvägen?', o: ['Kinas satsning på järnvägar, hamnar och vägar mellan Asien, Afrika och Europa', { t: 'En gammal handelsväg för siden som inte används längre', miss: 'Den gamla sidenvägen var en karavanväg för tusentals år sedan. Den nya är byggen från 2013 och framåt.' }, { t: 'En kanal genom Ryssland', miss: 'Det finns ingen sådan kanal.' }, { t: 'En flyglinje mellan Kina och USA', miss: 'Den handlar om järnvägar, hamnar och vägar.' }],
    h: ['Den startades 2013.', 'Ett land i Asien står bakom den.', 'Godståg från Kina till Europa är en del av den.'], why: 'Nya sidenvägen (Bälte och väg) är Kinas satsning sedan 2013. Godståg går till exempel mellan Chongqing och Duisburg på ungefär två till tre veckor.' },
  { lv: 4, q: 'Varför väljer ett företag tåget på Nya sidenvägen i stället för fartyg eller flyg?', o: ['Tåget är snabbare än fartyget och billigare än flyget', { t: 'Tåget är billigast av alla', miss: 'Fartyget är billigast per container – men långsammast.' }, { t: 'Tåget är snabbast av alla', miss: 'Flyget är snabbast – men dyrast.' }, { t: 'Tåget kan ta mest gods', miss: 'Ett stort containerfartyg tar mycket mer än ett tåg.' }],
    h: ['Jämför tid och pris för fartyg, tåg och flyg.', 'Fartyg: ungefär en månad. Flyg: någon dag. Tåg?', 'Tåg: ungefär två till tre veckor.'], why: 'Tåget är en mellanväg: snabbare än fartyg, billigare än flyg. Det passar varor som behövs ganska snabbt men inte är så dyra att de flygs.' },
  { lv: 4, q: 'Isen i Arktis minskar. Vilket är ett skäl att vara orolig över fler fartyg i Nordostpassagen?', o: ['En olycka eller ett oljeutsläpp i is och kyla är mycket svår att sanera', { t: 'Fartygen blir för långsamma', miss: 'Vägen är kortare – det är inte problemet.' }, { t: 'Det finns inga hamnar i Asien', miss: 'Vägen går till hamnar i Kina, Japan och Korea.' }, { t: 'Kortare väg ger mer utsläpp', miss: 'Kortare väg ger oftast mindre bränsle per resa.' }],
    h: ['Tänk på naturen i Arktis.', 'Vad händer om ett fartyg läcker olja i isen?', 'Det är svårt att nå fram och olja bryts ner långsamt i kyla.'], why: 'Kortare väg kan spara bränsle, men Arktis är känsligt och avlägset. Det är en målkonflikt mellan ekonomi och natur.' },
];
const vagMc = (lv) => fromBank(VAG_MC, (x) => (lv >= 4 ? x.lv >= 3 : x.lv <= Math.max(2, lv)));

// =========================================================================================
// Stations 3 and 4: a product's path – the T-shirt and the phone
// =========================================================================================
const TSHIRT = { name: 'En t-shirts väg', view: [-15, 70, 125, -5],
  steps: [
    { key: 'odla', title: 'Bomullen odlas', emoji: '🌱', places: [[78, 22, 'Indien'], [114, 36, 'Kina']], where: 'Indien och Kina (även Brasilien och USA)',
      why: 'Bomull behöver värme, mycket sol och mycket vatten – ofta konstbevattning. Indien och Kina odlar mest bomull i världen.', miss: 'Allt börjar med råvaran.' },
    { key: 'tyg', title: 'Garn och tyg', emoji: '🧵', places: [[118, 29.5, 'Kina'], [73, 19.5, 'Indien']], where: 'Kina och Indien',
      why: 'Bomullen spinns till garn, stickas eller vävs till tyg och färgas – i stora fabriker, ofta i samma länder som odlar bomullen. Färgningen kräver mycket vatten och kemikalier.', miss: 'Bomullen måste bli garn och tyg innan något kan sys.' },
    { key: 'sy', title: 'Sömnad', emoji: '✂️', places: [[90.4, 23.8, 'Bangladesh'], [105.8, 21, 'Vietnam'], [104.9, 11.6, 'Kambodja']], where: 'Bangladesh, Kina, Vietnam och Kambodja',
      why: 'Att sy är svårt att göra helt med maskiner – det kräver många händer. Lönerna är låga, och Bangladesh är en av världens största klädexportörer, efter Kina.', miss: 'Tyget måste finnas innan det kan sys.' },
    { key: 'frakt', title: 'Fartyget', emoji: '🚢', places: [[64, 13, 'Arabiska havet']], via: [[91.5, 21.5], [88, 17], [82, 9], [80.6, 5.4], [74, 8]], where: 'Containerfartyg genom Suezkanalen – eller runt Afrika',
      why: 'Ett containerfartyg tar tusentals containrar på en gång, så frakten per plagg blir mycket billig. Resan till Europa tar flera veckor.', miss: 'Fartyget fraktar färdiga kläder – de måste vara sydda först.' },
    { key: 'butik', title: 'Butiken', emoji: '🛍️', places: [[15, 59.5, 'Sverige']], via: [[52, 12.6], [45, 12.3], [43.3, 12.7], [41, 16], [38.8, 20], [36.5, 24], [34.3, 27.3], [32.6, 29.9], [32.4, 31.4], [28, 33], [22, 34], [16, 35], [12, 37.2], [9, 38.2], [3, 37.6], [-2, 36.2], [-5.6, 35.95], [-9.5, 37.5], [-10.5, 43], [-9, 46], [-5.5, 49.2], [-2, 50], [1.5, 50.8], [4, 53], [7, 55.5], [9, 57.6], [11.4, 57.8]], where: 'Sverige – i butiken eller på nätet',
      why: 'Kunderna finns där pengarna finns: i rikare länder. Av priset går den största delen till butiken, märket, frakten och momsen – en mycket liten del till dem som sydde.', miss: 'Kläderna måste fraktas hit innan de kan säljas.' },
    { key: 'efter', title: 'Efteråt', emoji: '♻️', places: [[11.5, 55.5, 'Sverige']], where: 'Hos dig – sedan second hand, textilinsamling eller soporna',
      why: 'Kläder kan lagas, säljas vidare eller lämnas till textilinsamling – sedan 2025 ansvarar kommunerna i Sverige för det. Ju längre ett plagg används, desto mindre blir klimatpåverkan per gång.', miss: 'Det här händer sist, när du har använt plagget.' },
  ],
  tap: ['odla', 'tyg', 'sy', 'butik'] };
const MOBIL = { name: 'En mobils väg', view: [-80, 72, 160, -45],
  steps: [
    { key: 'gruva', title: 'Gruvorna', emoji: '⛏️', places: [[25.5, -10.7, 'Kongo-Kinshasa: kobolt'], [-68.5, -23.5, 'Chile: litium'], [121, -30, 'Australien: litium'], [110, 41.8, 'Kina: sällsynta jordartsmetaller']], where: 'Kongo-Kinshasa, Chile, Australien, Kina med flera',
      why: 'Metallerna finns där berggrunden har dem – en gruva kan inte flyttas. Ungefär tre fjärdedelar av världens kobolt bryts i Kongo-Kinshasa, mest litium i Australien och Chile, och Kina bryter mest sällsynta jordartsmetaller.', miss: 'Allt börjar med metallerna ur berget.' },
    { key: 'delar', title: 'Chip och delar', emoji: '🔌', places: [[121, 24.2, 'Taiwan'], [127.5, 36.5, 'Sydkorea'], [138.5, 36.2, 'Japan']], where: 'Taiwan, Sydkorea och Japan',
      why: 'Avancerade chip kräver mycket dyra fabriker, högutbildade ingenjörer och lång erfarenhet. De flesta av världens mest avancerade chip görs i Taiwan; Sydkorea och Japan gör minnen, skärmar och andra delar.', miss: 'Metallerna behövs för att göra chip och batterier.' },
    { key: 'montering', title: 'Montering', emoji: '🔧', places: [[113.6, 34.7, 'Kina'], [80.2, 13.1, 'Indien'], [105.8, 21, 'Vietnam']], where: 'Mest i Kina, allt mer i Indien och Vietnam',
      why: 'Att sätta ihop en mobil kräver många arbetare och stora fabriker nära dem som gör delarna. De flesta mobiler monteras i Kina; Indien och Vietnam växer.', miss: 'Delarna måste finnas innan mobilen kan sättas ihop.' },
    { key: 'frakt', title: 'Frakten', emoji: '✈️', places: [[70, 47, 'över Asien']], where: 'Ofta med flyg, annars med fartyg',
      why: 'Mobiler är små, lätta och dyra. Därför flygs många – det går fort, och frakten blir en liten del av priset.', miss: 'Mobilen fraktas när den är färdig.' },
    { key: 'butik', title: 'Märket och butiken', emoji: '🛍️', places: [[18, 59.3, 'Sverige']], where: 'Kunderna i Sverige – märket ofta i USA, Sydkorea eller Kina',
      why: 'Företaget som har designat mobilen och äger märket tar en stor del av priset. Kunderna finns i hela världen, men mest pengar finns i rikare länder.', miss: 'Mobilen måste fraktas hit innan den kan säljas.' },
    { key: 'efter', title: 'Återvinningen', emoji: '♻️', places: [[11.5, 55.5, 'Sverige'], [-0.2, 5.6, 'Ghana']], where: 'Återvinningscentralen – eller elskrot som skickas bort',
      why: 'En mobil innehåller metaller som kan återvinnas. I Sverige lämnas elavfall på återvinningscentralen eller i butiken. En del elskrot skickas olagligt till länder i Afrika och Asien, där den plockas isär utan skydd.', miss: 'Det här händer sist, när mobilen är uttjänt.' },
  ],
  tap: ['gruva', 'delar', 'montering', 'butik'] };

function ChainModel(el, chain) {
  let cur = 0, mode = 'free', cb = null, tapped = null, answer = null;
  const [l0, la0, l1, la1] = chain.view; const vb = `${px(l0)} ${py(la0)} ${px(l1) - px(l0)} ${py(la1) - py(la0)}`;
  el.innerHTML = `<div class="mapwrap">${worldSvg('<defs><marker id="ah-' + chain.steps[0].key + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" class="ahead"/></marker></defs><g class="arrows"></g><g class="marks"></g>', 'world chain', `Karta: ${chain.name}`).replace(/viewBox="[^"]+"/, `viewBox="${vb}"`)}</div>
    <div class="steps-row">${chain.steps.map((s, k) => `<button type="button" class="stepbtn" data-k="${k}" aria-pressed="false"><span aria-hidden="true">${s.emoji}</span> ${k + 1}. ${s.title}</button>`).join('')}</div>
    <div class="stepinfo why" aria-live="polite"></div>`;
  const svg = el.querySelector('svg'), arrows = el.querySelector('.arrows'), marks = el.querySelector('.marks'), info = el.querySelector('.stepinfo');
  const main = (s) => s.places[0];
  const U = (px(l1) - px(l0)) / 280;   // 1 at the T-shirt's crop; larger maps get larger marks and text
  svg.style.setProperty('--u', U);
  function draw() {
    const tapMode = mode === 'tap', quiet = mode === 'quiet';
    el.querySelector('.steps-row').hidden = quiet || tapMode;
    arrows.innerHTML = tapMode || quiet ? '' : chain.steps.slice(1).map((s, k) => {
      const a = main(chain.steps[k]), b = main(s); const x1 = px(a[0]), y1 = py(a[1]), x2 = px(b[0]), y2 = py(b[1]);
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.18, my = (y1 + y2) / 2 - (x2 - x1) * 0.18;
      const d = s.via ? lineOf([[a[0], a[1]], ...s.via, [b[0], b[1]]]) : `M${x1} ${y1}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2} ${y2}`;
      return `<path class="arr${k + 1 <= cur ? ' lit' : ''}" d="${d}" marker-end="url(#ah-${chain.steps[0].key})"/>`;
    }).join('');
    marks.innerHTML = chain.steps.map((s, k) => {
      if (tapMode && !chain.tap.includes(s.key)) return '';
      if (quiet) return `<g class="st">${s.places.map(([lon, lat]) => `<circle class="sub" cx="${px(lon)}" cy="${py(lat)}" r="${3 * U}"/>`).join('')}</g>`;
      const cls = tapMode ? `tp${tapped === s.key ? (s.key === answer ? ' ok' : ' no') : ''}${tapped && s.key === answer ? ' ok' : ''}` : `st${k === cur ? ' on' : ''}${k < cur ? ' past' : ''}`;
      return `<g class="${cls}" data-key="${s.key}">${s.places.slice(tapMode ? 0 : 1, tapMode ? 1 : undefined).map(([lon, lat]) => `<circle class="sub" cx="${px(lon)}" cy="${py(lat)}" r="${(tapMode ? 4.5 : 2.6) * U}"/>`).join('')}
        ${tapMode ? '' : `<g transform="translate(${px(main(s)[0])} ${py(main(s)[1])}) scale(${U})"><circle r="5"/><text y="2.3" text-anchor="middle">${k + 1}</text></g>`}
        ${(!tapMode && k === cur) || (tapMode && tapped && (s.key === answer || s.key === tapped)) ? s.places.map(([lon, lat, name]) => `<text class="pl" x="${px(lon)}" y="${py(lat) - 6 * U}" text-anchor="middle">${name}</text>`).join('') : ''}</g>`;
    }).join('');
    el.querySelectorAll('.stepbtn').forEach((b) => { b.setAttribute('aria-pressed', String(+b.dataset.k === cur && !tapMode)); b.disabled = tapMode; });
    const s = chain.steps[cur];
    info.innerHTML = quiet ? '<p class="fine">Stegen och förklaringarna visas här när du har svarat.</p>' : tapMode ? '<p class="fine">Tryck på kartan, nära den plats du menar.</p>'
      : `<p><b>${cur + 1}. ${s.emoji} ${s.title}</b> – ${s.where}</p><p><b>Varför där?</b> ${s.why}</p>${cur < chain.steps.length - 1 ? '<button type="button" class="ghost nextstep">Nästa steg →</button>' : ''}`;
    info.querySelector('.nextstep')?.addEventListener('click', () => { cur = Math.min(chain.steps.length - 1, cur + 1); draw(); });
  }
  el.querySelectorAll('.stepbtn').forEach((b) => { b.onclick = () => { if (mode === 'tap') return; cur = +b.dataset.k; draw(); }; });
  svg.addEventListener('click', (e) => {
    if (mode !== 'tap' || tapped === answer) return;
    const p = svgPoint(svg, e); let best = null, bd = Infinity;
    for (const s of chain.steps) { if (!chain.tap.includes(s.key)) continue; const [lon, lat] = main(s); const d = Math.hypot(px(lon) - p.x, py(lat) - p.y); if (d < bd) { bd = d; best = s.key; } }
    if (best && bd < 40 * U) cb?.(best);
  });
  draw();
  return {
    idle() { mode = 'free'; cb = null; tapped = null; answer = null; draw(); },
    quiet() { mode = 'quiet'; cb = null; tapped = null; draw(); },
    show(key) { mode = 'show'; cur = chain.steps.findIndex((s) => s.key === key); if (cur < 0) cur = 0; draw(); },
    tap(onPick, ans) { mode = 'tap'; cb = onPick; tapped = null; answer = ans; draw(); },
    pick(k) { tapped = k; draw(); },
    reveal() { tapped = answer; draw(); },
    free() {},
  };
}

// ---------- chain tasks (made for either product) ----------
const stepOf = (chain, key) => chain.steps.find((s) => s.key === key);
function gOrderChain(chain) {
  return () => {
    const steps = chain.steps.slice(0, chain === TSHIRT ? 5 : 5);
    return { kind: 'order', model: (m) => m.quiet(), lock: (m) => m?.idle(), prompt: `Lägg stegen i rätt ordning: tryck på dem i den ordning de sker – från råvara till kund.`,
      items: steps.map((s) => ({ t: `${s.emoji} ${s.title}`, miss: s.miss })),
      hints: ['Vad måste finnas först av allt?', `Råvaran först: ${steps[0].title.toLowerCase()}.`, `Sedan: ${steps[1].title.toLowerCase()}, och sist ${steps[steps.length - 1].title.toLowerCase()}.`],
      solution: steps.map((s) => s.title).join(' → ') + '.',
      why: `${steps.map((s) => s.title).join(' → ')}. Varje steg sker där just det steget blir billigast eller bäst.` };
  };
}
const WHERE_Q = {
  odla: ['Var odlas mest bomull i världen?', 'Indien och Kina', [['Sverige och Norge', 'Bomull behöver värme och mycket sol – det är för kallt här.'], ['Bangladesh och Kambodja', 'Där sys många kläder – men bomullen odlas mest i Indien och Kina.'], ['Grönland och Island', 'Där är det alldeles för kallt för bomull.']]],
  tyg: ['Var spinns och vävs mycket av bomullen till garn och tyg?', 'Kina och Indien', [['Sverige', 'Det finns några väverier här, men det mesta tyget till billiga t-shirts görs i Asien.'], ['Brasilien', 'Brasilien odlar bomull, men de stora textilfabrikerna finns främst i Kina och Indien.'], ['Saudiarabien', 'Där görs inget av en t-shirts väg.']]],
  sy: ['I vilket land sys många av de t-shirts som säljs i Sverige?', 'Bangladesh', [['Sverige', 'Lönerna i Sverige är höga – sömnaden har flyttat till länder med lägre löner.'], ['Australien', 'Australien har höga löner och ligger långt från Europas kunder.'], ['Chile', 'Chile är känt för koppar och litium, inte för sömnad.']]],
  butik: ['Var finns kunderna som köper t-shirten i det här exemplet?', 'I Sverige', [['I Bangladesh', 'Kläderna sys där, men de här säljs i Europa.'], ['I Indien', 'Där odlades bomullen.'], ['På fartyget', 'Fartyget fraktar bara.']]],
  gruva: ['I vilket land bryts ungefär tre fjärdedelar av världens kobolt, som behövs till mobilbatterier?', 'Kongo-Kinshasa', [['Sverige', 'Sverige har gruvor, men inte mycket kobolt.'], ['Taiwan', 'Taiwan gör chip, men har inga stora koboltgruvor.'], ['Bangladesh', 'Bangladesh är känt för sömnad, inte gruvor.']]],
  delar: ['Var görs de flesta av världens mest avancerade chip?', 'Taiwan', [['Kongo-Kinshasa', 'Där bryts kobolt – chipen görs någon annanstans.'], ['Chile', 'Chile har litium, men inga stora chipfabriker.'], ['Sverige', 'Här designas en del elektronik, men de mest avancerade chipen görs i Taiwan.']]],
  montering: ['I vilket land monteras de flesta mobiler?', 'Kina', [['Sverige', 'Mobiler säljs här, men monteras nästan aldrig här.'], ['Chile', 'Chile har litium – men monterar inte mobiler.'], ['Australien', 'Australien bryter litium, men lönerna är höga och fabrikerna få.']]],
};
const WHY_Q = {
  odla: ['Varför odlas bomull i länder som Indien?', 'Bomull behöver värme, mycket sol och mycket vatten', [['Där bor flest kunder som köper t-shirts', 'Kunderna styr inte var bomull växer – klimatet gör det.'], ['Bomull växer bara i städer', 'Bomull odlas på stora fält på landsbygden.'], ['Det är nära Sverige', 'Indien ligger långt från Sverige.']]],
  sy: ['Varför sys många kläder i Bangladesh?', 'Låga löner och många som söker arbete – sömnad kräver många händer', [['Bomullen växer bäst där', 'Bomullen odlas mest i Indien och Kina – tyget fraktas till sömnaden.'], ['Kunderna bor där', 'Kläderna säljs mest i Europa och USA.'], ['Det är kort väg till Sverige', 'Kläderna fraktas flera veckor till Europa.']]],
  frakt: ['Varför fraktas kläder från Asien till Europa oftast med fartyg?', 'Det är billigast per plagg – ett fartyg tar tusentals containrar', [['Det är snabbast', 'Flyg är mycket snabbare – men dyrare.'], ['Det finns ingen annan väg', 'Tåg och flyg finns – men fartyg är billigast.'], ['Fartyg släpper inte ut något', 'Fartyg släpper ut koldioxid och andra ämnen – men mindre per kilo och km än flyg och lastbil.']]],
  gruva: ['Varför bryts kobolt just i Kongo-Kinshasa?', 'Där finns det mycket kobolt i berggrunden', [['Där bor flest mobilköpare', 'Kunderna styr inte var en metall finns i berget.'], ['Där finns världens största chipfabriker', 'Chipen görs i Taiwan och Sydkorea.'], ['Det är billigast att frakta därifrån', 'Det är långt till fabrikerna – men metallen finns bara där den finns.']]],
  delar: ['Varför görs avancerade chip i Taiwan och inte där lönerna är lägst?', 'Det krävs mycket dyra fabriker, ingenjörer och lång erfarenhet', [['Där finns kobolten', 'Kobolten bryts i Kongo-Kinshasa.'], ['Kunderna bor där', 'Chipen hamnar i mobiler i hela världen.'], ['Det behövs många arbetare med låg lön', 'Chipfabriker är mycket automatiserade – kunnandet väger tyngre än lönerna.']]],
  montering: ['Varför monteras många mobiler i Kina?', 'Stora fabriker med många arbetare, nära dem som gör delarna', [['Där finns all kobolt', 'Kobolten bryts mest i Kongo-Kinshasa.'], ['Lönerna är högst där', 'Höga löner lockar inte fabriker – de är en kostnad.'], ['Där designas alla mobiler', 'Märkena finns i flera länder, till exempel USA och Sydkorea.']]],
  frakt2: ['Varför flygs många mobiler, men nästan inga t-shirts?', 'Mobiler är små och dyra, så frakten blir en liten del av priset', [['Mobiler tål inte vatten', 'De ligger i containrar – vattnet är inte problemet.'], ['Det är förbjudet att frakta mobiler med fartyg', 'Det är tillåtet, och många fraktas så.'], ['Flyg är billigare än fartyg', 'Flyg är mycket dyrare per kilo.']]],
};
function gWhere(chain) {
  return () => {
    const key = pick(Object.keys(WHERE_Q).filter((k) => stepOf(chain, k)));
    const [q, right, wrongs] = WHERE_Q[key];
    return { kind: 'choice', model: (m) => m.quiet(), prompt: q, options: [right, ...wrongs.map(([t, miss]) => ({ t, miss }))],
      hints: ['Tänk på vad steget behöver mest: råvaror, arbetskraft, kunnande eller kunder.', stepOf(chain, key).why.split('. ')[0] + '.', 'Titta på kartan och stegen under den.'],
      why: `${stepOf(chain, key).where}. ${stepOf(chain, key).why}`, lock: (m) => m?.show(key) };
  };
}
function gWhy(chain) {
  return () => {
    const keys = Object.keys(WHY_Q).filter((k) => (chain === TSHIRT ? ['odla', 'sy', 'frakt'] : ['gruva', 'delar', 'montering', 'frakt2']).includes(k));
    const key = pick(keys); const [q, right, wrongs] = WHY_Q[key]; const sk2 = key === 'frakt2' ? 'frakt' : key;
    return { kind: 'choice', model: (m) => m.quiet(), lock: (m) => m?.show(sk2), prompt: q, options: [right, ...wrongs.map(([t, miss]) => ({ t, miss }))],
      hints: ['Vilken lokaliseringsfaktor väger tyngst för det här steget?', 'Råvaror, arbetskraft, transporter eller kunder?', stepOf(chain, sk2).why.split('. ')[0] + '.'],
      why: stepOf(chain, sk2).why };
  };
}
function gTapStep(chain) {
  return () => {
    const key = pick(chain.tap); const s = stepOf(chain, key);
    return { kind: 'live', ans: key, tip: 'Tryck på kartan där det steget sker. De runda prickarna är möjliga svar.', prompt: `Var sker steget <b>${s.emoji} ${s.title.toLowerCase()}</b>? Tryck på rätt plats på kartan.`,
      setup: (m, api) => m.tap((p) => { m.pick(p); if (p === key) api.right(); else { const o = stepOf(chain, p); api.wrong(`Där – ${o.places[0][2]} – sker steget ”${o.title.toLowerCase()}”.`); } }, key),
      reveal: (a, m) => m.reveal(),
      hints: [`Tänk på vad steget behöver: ${s.why.split('. ')[0].toLowerCase()}.`, `Svaret: ${s.where}.`, `Leta efter ${s.places[0][2].split(':')[0]} på kartan.`],
      solution: `${s.places[0][2]}.`, why: `${s.where}. ${s.why}` };
  };
}
const CHAIN_MC = {
  tshirt: [
    { lv: 3, q: 'Vad hände i Rana Plaza i Bangladesh 2013?', o: ['En byggnad med klädfabriker rasade och över 1 100 människor dog', { t: 'En fabrik fick Sveriges första miljöpris', miss: 'Rana Plaza är känt för en av de värsta olyckorna i klädindustrins historia.' }, { t: 'Arbetarna fick dubbla löner', miss: 'Det var en olycka – byggnaden rasade.' }, { t: 'En översvämning stoppade bomullsskörden', miss: 'Det var en byggnad som rasade, inte en översvämning.' }],
      h: ['Det var en olycka.', 'Arbetarna hade sett sprickor i väggarna dagen innan.', 'Byggnaden rasade.'], why: 'Över 1 100 människor dog när byggnaden rasade. Efteråt skrev över 200 klädföretag under ett avtal om säkerhetskontroller i fabrikerna i Bangladesh.' },
    { lv: 3, q: 'Vad hände med Aralsjön i Centralasien?', o: ['Den krympte kraftigt när floderna leddes bort för att bevattna bomullsfält', { t: 'Den blev större av mer regn', miss: 'Den har krympt till en bråkdel av vad den var.' }, { t: 'Den frös till is för alltid', miss: 'Den har torkat ut, inte frusit.' }, { t: 'Den blev en hamn för containerfartyg', miss: 'Sjön ligger långt från havet – och har torkat ut.' }],
      h: ['Bomull behöver mycket vatten.', 'Vattnet togs från floderna som rann till sjön.', 'Sjön fick för lite vatten.'], why: 'Floderna leddes om till bomullsfält, och sjön krympte till en bråkdel. Det är ett av världens tydligaste exempel på hur odling kan skada miljön.' },
    { lv: 3, q: 'Ungefär hur mycket vatten går åt för att odla bomullen till en t-shirt, enligt WWF?', o: ['Ungefär 2 700 liter', { t: 'Ungefär 3 liter', miss: 'Det är mycket mer – bomull är en törstig växt.' }, { t: 'Ungefär 27 liter', miss: 'Det är mycket mer – en t-shirt behöver bomull från ett stort fält som bevattnas.' }, { t: 'Ungefär 270 000 liter', miss: 'Det är för mycket – men en t-shirt kräver ändå tusentals liter.' }],
      h: ['Bomull växer i varma, torra trakter och bevattnas.', 'Svaret är i tusental.', 'Enligt WWF räcker det för en person att dricka i ungefär två och ett halvt år.'], why: 'Ungefär 2 700 liter – mest för att bevattna fälten. Därför är det bra att använda kläder länge.' },
    { lv: 4, q: 'Om lönen till dem som syr en t-shirt fördubblades – varför skulle priset i butiken bara stiga lite?', o: ['Lönen till dem som syr är bara en mycket liten del av priset', { t: 'Butiken betalar lönen', miss: 'Fabriken betalar lönen – men den är en liten del av priset ändå.' }, { t: 'Priset skulle fördubblas', miss: 'Bara om lönen var hela priset – och den är en mycket liten del.' }, { t: 'Momsen försvinner', miss: 'Momsen finns kvar.' }],
      h: ['Vilka delar består priset av?', 'Butik, märke, frakt, moms, material – och lön till sömnaden.', 'Hur stor är lönedelen?'], why: 'Den största delen av priset går till butiken, märket, frakten och momsen. Lönen till dem som syr är en mycket liten del, så även en stor löneökning ger ett litet påslag i butiken.' },
    { lv: 4, q: 'När lönerna stiger i ett land flyttar sömnaden ofta vidare till ett annat. Varför?', o: ['För klädfabriker väger arbetskraften tyngst, så de söker låga löner', { t: 'Bomullen tar slut', miss: 'Bomullen odlas i andra länder och fraktas till sömnaden.' }, { t: 'Kunderna flyttar', miss: 'Kunderna finns kvar i Europa och USA.' }, { t: 'Fartygen hittar inte fram', miss: 'Fartygen kan gå till många hamnar.' }],
      h: ['Tänk på lokaliseringsfaktorerna.', 'Vilken faktor väger tyngst för en klädfabrik?', 'Arbetskraften.'], why: 'Sömnad kräver många händer, så lönerna väger tyngst. När de stiger kan företagen flytta – det har hänt från Sverige till Asien, och vidare mellan länder i Asien.' },
  ],
  mobil: [
    { lv: 3, q: 'Varför kallas en del metaller i elektronik för konfliktmineraler?', o: ['Handeln med dem har gett pengar till väpnade grupper, till exempel i östra Kongo-Kinshasa', { t: 'De orsakar bråk mellan grannar', miss: 'Det handlar om väpnade konflikter, inte grannbråk.' }, { t: 'De går inte att återvinna', miss: 'Metallerna går att återvinna – namnet handlar om var pengarna går.' }, { t: 'De är radioaktiva', miss: 'Tenn, tantal, volfram och guld är inte farligt radioaktiva.' }],
      h: ['Det handlar om var pengarna från gruvorna hamnar.', 'Ordet konflikt syftar på krig.', 'EU har regler för tenn, tantal, volfram och guld.'], why: 'Tenn, tantal, volfram och guld har finansierat väpnade grupper. EU kräver sedan 2021 att företag som importerar dem kontrollerar var de kommer ifrån.' },
    { lv: 3, q: 'Vad har människorättsorganisationer som Amnesty visat om en del koboltgruvor i Kongo-Kinshasa?', o: ['Barn arbetar i små gruvor, ofta utan skydd', { t: 'Gruvorna drivs helt av robotar', miss: 'Många små gruvor grävs för hand.' }, { t: 'Arbetarna har höga löner och kort arbetstid', miss: 'Tvärtom – villkoren är ofta mycket dåliga.' }, { t: 'All kobolt kommer från återvinning', miss: 'Det mesta bryts ur berget.' }],
      h: ['Det handlar om sociala konsekvenser.', 'Vem arbetar i gruvorna?', 'Barnarbete.'], why: 'Rapporter har visat barnarbete och farliga villkor i små koboltgruvor. Det är en social konsekvens av handeln med mobiler och batterier.' },
    { lv: 3, q: 'I Chile utvinns litium ur saltsjöar i Atacamaöknen. Vad är en vanlig oro?', o: ['Det går åt mycket vatten i en av världens torraste trakter', { t: 'Snön smälter', miss: 'Atacama är en öken – nästan inget regn eller snö.' }, { t: 'Det blir för många kunder', miss: 'Oron gäller naturen och dem som bor där.' }, { t: 'Litium är giftigt för fartyg', miss: 'Oron gäller vattnet i öknen.' }],
      h: ['Atacama är en öken.', 'Vad är det brist på i en öken?', 'Vatten.'], why: 'Utvinningen använder mycket vatten i en torr trakt där jordbrukare och urfolk också behöver det – en ekologisk och social konsekvens.' },
    { lv: 4, q: 'Varför går det inte att flytta koboltbrytningen till ett land med bättre arbetsvillkor?', o: ['Metallen finns där berggrunden har den – en gruva kan inte flyttas', { t: 'Det är förbjudet', miss: 'Det handlar om geologi, inte om lagar.' }, { t: 'Kunderna vill inte', miss: 'Kunderna styr inte var metallen finns.' }, { t: 'Det går – men ingen har tänkt på det', miss: 'Kobolt finns bara där den finns i berget.' }],
      h: ['Var finns råvaran?', 'Kan man välja var en metall finns?', 'Råvaran styr gruvans plats.'], why: 'Gruvor ligger där råvaran finns. Därför handlar lösningarna om bättre villkor där – kontroller, regler och återvinning – och inte om att flytta gruvan.' },
    { lv: 4, q: 'Vad händer med en del elskrot från rika länder?', o: ['Det skickas olagligt till länder i Afrika och Asien och plockas isär utan skydd', { t: 'Allt återvinns i Sverige', miss: 'Mycket återvinns – men en del skickas olagligt bort.' }, { t: 'Det skickas till rymden', miss: 'Nej.' }, { t: 'Det smälts ner till nya fartyg', miss: 'En del metall återvinns, men det är inte svaret här.' }],
      h: ['Det handlar om det sista steget.', 'Elskrot innehåller både värdefulla och farliga ämnen.', 'Tänk på Ghana och Agbogbloshie.'], why: 'Elskrot innehåller farliga ämnen. När det plockas isär utan skydd skadas människor och miljö. Därför finns regler om insamling – och därför är det bra att lämna in mobilen.' },
  ],
};
const chainMc = (k) => (lv) => fromBank(CHAIN_MC[k], (x) => (lv >= 4 ? x.lv >= 3 : x.lv <= Math.max(3, lv)));

// =========================================================================================
// Station 5: Konsekvenser – ecological, economic, social; positive and negative
// =========================================================================================
const DIM = { eko: ['🌿 Ekologiskt', 'naturen: luft, vatten, mark, klimat, djur och växter'], ekon: ['💰 Ekonomiskt', 'pengar: jobb, inkomster, priser, vinster och handel'], soc: ['🤝 Socialt', 'människors hälsa, trygghet, rättigheter, utbildning och jämställdhet'] };
const EFFECTS = [
  ['Floden nedanför färgeriet blir förorenad av kemikalier.', 'eko', -1],
  ['Tusentals människor får jobb i den nya fabriken.', 'ekon', 1],
  ['Landet tjänar pengar på att exportera kläder.', 'ekon', 1],
  ['Kläderna blir billiga för kunderna i Sverige.', 'ekon', 1],
  ['Gruvan stänger och hela orten förlorar sina jobb.', 'ekon', -1],
  ['Ett rederi förlorar pengar när kanalen stängs och leveranserna blir sena.', 'ekon', -1],
  ['Fartygen släpper ut koldioxid och svavel.', 'eko', -1],
  ['Skog huggs ner för att ge plats åt en gruva.', 'eko', -1],
  ['Bomullsfälten bevattnas så mycket att en sjö torkar ut.', 'eko', -1],
  ['Gamla mobiler lämnas in så att metallerna kan användas igen.', 'eko', 1],
  ['Fartygen kör långsammare och drar mindre bränsle.', 'eko', 1],
  ['Bomullen odlas utan kemiska bekämpningsmedel.', 'eko', 1],
  ['Arbetarna har långa dagar och fabriken saknar brandskydd.', 'soc', -1],
  ['Barn arbetar i gruvan i stället för att gå i skolan.', 'soc', -1],
  ['Familjer tvingas flytta från sina hem när gruvan växer.', 'soc', -1],
  ['Många kvinnor får för första gången en egen lön och bestämmer mer själva.', 'soc', 1],
  ['Barnen i byn kan gå i skolan eftersom föräldrarna har ett jobb.', 'soc', 1],
  ['Arbetarna får rätt att gå med i en fackförening.', 'soc', 1],
];
const cellKey = (dim, sign) => `${dim}${sign > 0 ? '+' : '-'}`;
const CELLS = ['+', '-'].flatMap((sg) => Object.keys(DIM).map((d) => ({ key: `${d}${sg}`, label: `${DIM[d][0]} ${sg === '+' ? '＋' : '−'}`, aria: `${DIM[d][0].slice(3)} ${sg === '+' ? 'positivt' : 'negativt'}` })));
const effName = (dim, sign) => `${DIM[dim][0].slice(3).toLowerCase()} ${sign > 0 ? 'positivt' : 'negativt'}`;
function effMiss(e, chosenKey) {
  const [t, dim, sign] = e; const cd = chosenKey.slice(0, -1), cs = chosenKey.endsWith('+') ? 1 : -1;
  if (cd === dim) return `Rätt perspektiv, men ”${t}” är ${sign > 0 ? 'positivt' : 'negativt'}.`;
  const note = (cd === 'soc' && dim === 'ekon') || (cd === 'ekon' && dim === 'soc') ? ' Tumregel: jobb, lön och priser är ekonomiskt – hälsa, trygghet och rättigheter är socialt.' : '';
  void cs;
  return `”${t}” handlar om ${DIM[dim][1]} – det är ${effName(dim, sign)}.${note}`;
}
const toCard = (e) => ({ t: e[0], cell: cellKey(e[1], e[2]), e });

function SortModel(el) {
  let board = null;
  el.innerHTML = `<p class="mnote"><b>Följder av produktion och handel.</b> Dra korten till rätt ruta – eller tryck på ett kort och sedan på en ruta.</p>
    <div class="sortwrap"></div><div class="row"><button type="button" class="primary check">Kolla</button><button type="button" class="ghost newcards">↻ Nya kort</button></div><div class="sortfb" aria-live="polite"></div>`;
  const fb = el.querySelector('.sortfb');
  function deal() {
    const pool = shuffle(EFFECTS.filter((e) => e[0] !== EFFECTS[1][0])); const set = [EFFECTS[1]];
    for (const d of ['eko', 'soc', 'ekon']) for (const s of [1, -1]) { const e = pool.find((x) => x[1] === d && x[2] === s && !set.includes(x)); if (e && set.length < 6) set.push(e); }
    const cards = shuffle(set.slice(0, 6)).map(toCard);
    board = sortBoard(el.querySelector('.sortwrap'), cards, CELLS, { cols: 3 }); fb.innerHTML = '';
    el.querySelector('.check').onclick = () => {
      board.mark(); const wrong = cards.filter((c, k) => board.placed.has(k) && board.placed.get(k) !== c.cell);
      const left = cards.length - board.placed.size;
      fb.innerHTML = wrong.length ? wrong.map((c) => `<p>✗ ${effMiss(c.e, board.placed.get(cards.indexOf(c)))}</p>`).join('') : `<p>✓ ${board.placed.size ? 'Alla kort du lagt är rätt.' : 'Lägg några kort först.'}${left ? ` ${left} kort kvar.` : ''}</p>`;
    };
  }
  el.querySelector('.newcards').onclick = deal;
  deal();
  return { idle() { el.classList.remove('dim'); }, free() {} };
}
// ---------- station 5 tasks ----------
function gDim() {
  const e = pick(EFFECTS);
  return { kind: 'choice', keepOrder: true, prompt: `Vilket perspektiv på hållbar utveckling handlar det här om?<br><q>${e[0]}</q>`,
    options: Object.keys(DIM).map((d) => (d === e[1] ? { t: DIM[d][0], ok: true } : { t: DIM[d][0], miss: effMiss(e, cellKey(d, e[2])) })),
    hints: ['Ekologiskt = naturen. Ekonomiskt = pengar och jobb. Socialt = hur människor har det.', 'Fråga dig: vem eller vad påverkas – naturen, plånboken eller människors hälsa och rättigheter?', `Det handlar om ${DIM[e[1]][1]}.`],
    why: `Det handlar om ${DIM[e[1]][1]} – ${effName(e[1], e[2])}.` };
}
function gSign() {
  const e = pick(EFFECTS); const right = effName(e[1], e[2]);
  const others = shuffle(CELLS.map((c) => c.key).filter((k) => k !== cellKey(e[1], e[2]))).slice(0, 3);
  return { kind: 'choice', prompt: `Vilken ruta hör det här till?<br><q>${e[0]}</q>`,
    options: [right[0].toUpperCase() + right.slice(1), ...others.map((k) => { const d = k.slice(0, -1), s = k.endsWith('+') ? 1 : -1; const n = effName(d, s); return { t: n[0].toUpperCase() + n.slice(1), miss: effMiss(e, k) }; })],
    hints: ['Två frågor: vilket perspektiv – och är det bra eller dåligt?', 'Ekologiskt = naturen. Ekonomiskt = pengar och jobb. Socialt = hur människor har det.', `Perspektivet är ${DIM[e[1]][0].slice(3).toLowerCase()}.`],
    why: `${e[0]} – ${right}.` };
}
function gSortN(n) {
  return () => {
    const pool = shuffle(EFFECTS); const set = [];
    for (const e of pool) { if (set.length >= n) break; if (!set.some((x) => x[1] === e[1] && x[2] === e[2])) set.push(e); }
    const cards = set.map(toCard);
    return { kind: 'sort', cards, cells: CELLS, cols: 3, prompt: `Sortera de ${n} korten: dra varje kort till rätt ruta – eller tryck på ett kort och sedan på en ruta. Tryck Svara när alla ligger.`,
      missFor: (c, was) => effMiss(c.e, was),
      hints: ['Ekologiskt = naturen. Ekonomiskt = pengar och jobb. Socialt = hur människor har det.', 'Ta ett kort i taget: vem eller vad påverkas? Är det bra eller dåligt?', `Börja med ”${cards[0].t}” – det är ${effName(cards[0].e[1], cards[0].e[2])}.`],
      solution: cards.map((c) => `${c.t} → ${effName(c.e[1], c.e[2])}`).join('; ') + '.',
      why: 'Samma händelse kan ha följder i alla tre perspektiven – därför behöver man titta på alla tre när man resonerar om hållbar utveckling.' };
  };
}
const KONS_MC = [
  { lv: 3, q: 'En ny gruva öppnar nära en by. Vilket är ett <b>socialt negativt</b> exempel?', o: ['Familjer tvingas flytta från sina hem', { t: 'Byn får nya jobb', miss: 'Jobb räknas som ekonomiskt – och det är positivt.' }, { t: 'Skogen huggs ner', miss: 'Det handlar om naturen – ekologiskt.' }, { t: 'Landet tjänar pengar på export', miss: 'Det är ekonomiskt positivt.' }],
    h: ['Socialt = hur människor har det.', 'Negativt = något blir sämre.', 'Vad händer med människornas hem?'], why: 'Att tvingas flytta påverkar människors trygghet och liv – socialt negativt.' },
  { lv: 3, q: 'Vilket exempel visar att samma sak kan vara <b>positiv på ett sätt och negativ på ett annat</b>?', o: ['Billiga kläder är bra för plånboken men kan betyda låga löner och mer avfall', { t: 'Ren luft är bra för alla', miss: 'Det är bara positivt.' }, { t: 'En olycka i en fabrik är dålig', miss: 'Det är bara negativt.' }, { t: 'Regn får växter att växa', miss: 'Det handlar inte om produktion och handel.' }],
    h: ['Leta efter något med ett ”men”.', 'Vem vinner och vem förlorar?', 'Tänk på priset i butiken – och lönerna i fabriken.'], why: 'Det är en målkonflikt: det som är ekonomiskt bra för köparen kan vara socialt och ekologiskt dåligt någon annanstans.' },
  { lv: 4, q: 'Vad menas med <b>hållbar utveckling</b>?', o: ['Att dagens behov tillgodoses utan att framtida generationers möjligheter förstörs', { t: 'Att allt ska tillverkas i Sverige', miss: 'Hållbarhet handlar inte om var – utan om att inte förbruka framtiden.' }, { t: 'Att företag ska tjäna så mycket som möjligt', miss: 'Ekonomin är ett av tre perspektiv – inte det enda.' }, { t: 'Att saker ska hålla länge', miss: 'Det är en del av det, men begreppet är större.' }],
    h: ['Begreppet kommer från FN-rapporten ”Vår gemensamma framtid” (1987).', 'Det handlar om både nu och sedan.', 'Framtida generationer.'], why: 'Det är FN:s definition från 1987. Den har tre perspektiv: ekologiskt, ekonomiskt och socialt.' },
  { lv: 4, q: 'Ett företag flyttar sin fabrik från ett land med strikta miljöregler till ett land med svaga regler. Vilket perspektiv vinner – och vilket förlorar?', o: ['Ekonomiskt vinner företaget, ekologiskt förlorar naturen', { t: 'Ekologiskt vinner, ekonomiskt förlorar', miss: 'Svaga miljöregler är sällan bra för naturen.' }, { t: 'Alla vinner', miss: 'Någon får betala – här naturen och de som bor nära.' }, { t: 'Ingen påverkas', miss: 'Utsläppen hamnar någonstans.' }],
    h: ['Varför flyttar företaget?', 'Strikta regler kostar pengar.', 'Vem får betala när reglerna är svaga?'], why: 'Företaget sparar pengar, men utsläppen ökar. Därför arbetar EU och FN med gemensamma regler – så att det inte lönar sig att flytta smutsen.' },
];
const konsMc = (lv) => fromBank(KONS_MC, (x) => (lv >= 4 ? x.lv >= 3 : x.lv <= lv));

// =========================================================================================
// Station 6: Lösningar – who can do what, and the trade-offs
// =========================================================================================
const ACTORS = { foretag: '🏢 Ett företag', land: '🏛️ Ett land', jag: '🙋 Jag' };
const ACTIONS = [
  ['Granska fabrikerna som syr åt dem och kräva säkra byggnader', 'foretag', 'Företaget väljer och betalar sina leverantörer – det kan ställa krav.'],
  ['Betala leverantörerna så att arbetarna kan få en lön att leva på', 'foretag', 'Det är företaget som köper av fabriken och bestämmer priset.'],
  ['Byta från flyg till fartyg eller tåg för frakten', 'foretag', 'Företaget bestämmer hur varorna fraktas.'],
  ['Göra mobiler som är lätta att laga', 'foretag', 'Det är företaget som designar mobilen.'],
  ['Stifta lagar om att stora företag ska ta ansvar för sina leverantörer', 'land', 'Bara riksdag och regering (eller EU) kan stifta lagar.'],
  ['Bestämma minimilöner och se till att de följs', 'land', 'Lagar om löner och kontroller är politikernas uppgift.'],
  ['Bygga järnvägar så att mer gods kan gå på tåg', 'land', 'Järnvägar byggs mest av staten.'],
  ['Kräva att elavfall samlas in och återvinns', 'land', 'Regler om avfall stiftas av politikerna.'],
  ['Använda kläderna länge och laga det som går sönder', 'jag', 'Det bestämmer du själv.'],
  ['Köpa begagnat', 'jag', 'Det är ditt eget val.'],
  ['Lämna in den gamla mobilen till återvinning', 'jag', 'Det kan du göra själv på återvinningscentralen eller i butiken.'],
  ['Välja varor med miljö- eller rättvisemärkning', 'jag', 'Det är ditt eget val när du handlar.'],
];
const FRAC = { 2: 'hälften så stor', 3: 'en tredjedel så stor', 4: 'en fjärdedel så stor', 5: 'en femtedel så stor' };

function SolModel(el) {
  let tab = 'vem', uses = 30, board = null;
  el.innerHTML = `<div class="tabs" role="tablist"><button type="button" class="tab" data-tab="vem" role="tab">Vem kan göra vad?</button><button type="button" class="tab" data-tab="anv" role="tab">Använd längre</button></div><div class="solbody"></div>`;
  const body = el.querySelector('.solbody');
  function draw() {
    el.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    if (tab === 'vem') {
      const set = shuffle(Object.keys(ACTORS).flatMap((a) => shuffle(ACTIONS.filter((x) => x[1] === a)).slice(0, 2)));
      const cards = set.map((x) => ({ t: x[0], cell: x[1], x }));
      body.innerHTML = '<p class="mnote">Dra varje åtgärd till den som kan göra den – eller tryck på kortet och sedan på rutan.</p><div class="sortwrap"></div><div class="row"><button type="button" class="primary check">Kolla</button><button type="button" class="ghost newcards">↻ Nya kort</button></div><div class="sortfb" aria-live="polite"></div>';
      board = sortBoard(body.querySelector('.sortwrap'), cards, Object.entries(ACTORS).map(([key, label]) => ({ key, label })), { cols: 3 });
      body.querySelector('.check').onclick = () => { board.mark(); const fb = body.querySelector('.sortfb'); const wrong = cards.filter((c, k) => board.placed.has(k) && board.placed.get(k) !== c.cell);
        fb.innerHTML = wrong.length ? wrong.map((c) => `<p>✗ ”${c.t}” – ${ACTORS[c.cell].slice(3).toLowerCase()}: ${c.x[2]}</p>`).join('') : `<p>✓ ${board.placed.size ? 'Rätt så långt!' : 'Lägg några kort först.'}</p>`; };
      body.querySelector('.newcards').onclick = draw;
    } else {
      body.innerHTML = `<p class="mnote">När en t-shirt tillverkas blir det utsläpp, vattenåtgång och kemikalier – det mesta av en t-shirts klimatpåverkan sker i tillverkningen. Den påverkan delas på alla gånger du använder den.</p>
        <label class="sl">Antal gånger t-shirten används: <b class="un"></b><input type="range" min="5" max="150" step="5" value="${uses}" class="uses" aria-label="Antal gånger t-shirten används"></label>
        <div class="usebars"><p>👕 Tillverkningens påverkan per gång du har den på dig</p><span class="tbar big"><i></i></span><p class="uout" aria-live="polite"></p></div>
        <p class="fine">Förenklad modell: den räknar bara med tillverkningen. Tvätt och frakt tillkommer.</p>`;
      const upd = () => {
        const per = 100 / uses, ref = 100 / 30;
        body.querySelector('.un').textContent = uses;
        body.querySelector('.tbar i').style.width = `${Math.min(100, per * 5).toFixed(1)}%`;
        body.querySelector('.uout').innerHTML = `<b>${fmt(per, per < 1 ? 2 : 1)} %</b> av t-shirtens tillverkning per gång${uses === 30 ? '' : ` – ${uses > 30 ? `${fmt(ref / per, 1)} gånger mindre` : `${fmt(per / ref, 1)} gånger mer`} än om den används 30 gånger`}.`;
      };
      body.querySelector('.uses').oninput = (e) => { uses = +e.target.value; upd(); };
      upd();
    }
  }
  el.querySelectorAll('.tab').forEach((b) => { b.onclick = () => { tab = b.dataset.tab; draw(); }; });
  draw();
  return { idle() {}, set(t, u) { tab = t; if (u) uses = u; draw(); }, free() {} };
}
// ---------- station 6 tasks ----------
function gActor() {
  const a = pick(ACTIONS);
  return { kind: 'choice', keepOrder: true, model: (m) => m.idle(), prompt: `Vem kan göra det här?<br><q>${a[0]}</q>`,
    options: Object.keys(ACTORS).map((k) => (k === a[1] ? { t: ACTORS[k], ok: true } : { t: ACTORS[k], miss: k === 'jag' ? `Du kan påverka genom vad du köper och säger – men inte göra just det här. ${a[2]}` : k === 'land' ? `Politikerna kan stifta lagar om det, men det är inte de som gör det. ${a[2]}` : `Ett företag kan inte göra det. ${a[2]}` })),
    hints: ['Företag bestämmer över sina varor och leverantörer. Länder stiftar lagar och bygger. Du bestämmer över dina egna val.', 'Vem har makten att göra just det här?', a[2]],
    why: a[2] };
}
function gUse() {
  const n1 = pick([10, 20, 25, 30, 40, 50]), f = pick([2, 3, 4, 5]), n2 = n1 * f;
  const opts = [FRAC[f], { t: `${f} gånger så stor`, miss: 'Tvärtom – påverkan delas på fler gånger, så varje gång får en mindre del.' }, { t: 'Lika stor', miss: 'Tillverkningen är densamma, men den delas på fler gånger.' }];
  const other = [2, 3, 4, 5].filter((x) => x !== f); opts.push({ t: FRAC[pick(other)], miss: `Du använder den ${f} gånger så många gånger: ${n2} / ${n1} = ${f}.` });
  return { kind: 'choice', model: (m) => m.set('anv', n1), prompt: `Du brukar använda en t-shirt ungefär <b>${n1}</b> gånger. Nu använder du den <b>${n2}</b> gånger i stället. Hur stor blir tillverkningens påverkan <b>per gång</b>?`,
    options: opts,
    hints: ['Tillverkningen händer en gång – sedan delas påverkan på alla gånger du använder plagget.', `Hur många gånger fler? ${n2} / ${n1} = ${f}.`, `Delas på ${f} gånger så många användningar → varje gång får 1/${f}.`],
    why: `${n2} / ${n1} = ${f}, så varje gång bär 1/${f} av vad den gjorde förut – ${FRAC[f]}. Därför säger Naturvårdsverket att det bästa för klimatet är att köpa färre kläder och använda dem länge.` };
}
function gSortActors() {
  const set = Object.keys(ACTORS).map((a) => pick(ACTIONS.filter((x) => x[1] === a)));
  const cards = shuffle(set).map((x) => ({ t: x[0], cell: x[1], x }));
  return { kind: 'sort', model: (m) => m.idle(), cards, cells: Object.entries(ACTORS).map(([key, label]) => ({ key, label })), cols: 3,
    prompt: 'Vem kan göra vad? Dra varje åtgärd till rätt ruta – eller tryck på kortet och sedan på rutan.',
    missFor: (c) => `”${c.t}” – ${ACTORS[c.cell].slice(3).toLowerCase()}: ${c.x[2]}`,
    hints: ['Företag bestämmer över sina varor och leverantörer.', 'Länder stiftar lagar och bygger järnvägar. Du bestämmer över dina egna val.', `”${cards[0].t}” – ${ACTORS[cards[0].cell].slice(3).toLowerCase()}.`],
    solution: cards.map((c) => `${c.t} → ${ACTORS[c.cell].slice(3).toLowerCase()}`).join('; ') + '.',
    why: 'Alla tre behövs: företagen ändrar hur varorna görs, länderna sätter reglerna och du väljer vad du köper och hur länge du använder det.' };
}
const LOSN_MC = [
  { lv: 2, q: 'Vad är det bästa du själv kan göra för att minska klimatpåverkan från dina kläder, enligt Naturvårdsverket?', o: ['Köpa färre plagg och använda dem länge', { t: 'Tvätta dem oftare', miss: 'Tvätt drar energi – det mesta av påverkan sker ändå när plagget tillverkas.' }, { t: 'Slänga dem i soporna i stället för att lämna in dem', miss: 'Tvärtom – lämna in, sälj vidare eller laga.' }, { t: 'Köpa många billiga plagg', miss: 'Varje nytt plagg ger ny tillverkning – den stora delen av påverkan.' }],
    h: ['Var uppstår den största delen av klimatpåverkan – i tillverkningen eller hemma?', 'Tillverkningen.', 'Hur gör man så att det tillverkas färre plagg?'], why: 'Det mesta av påverkan sker i tillverkningen. Varje plagg som används längre gör att färre nya behöver tillverkas.' },
  { lv: 3, q: 'Svenska kunder bojkottar alla kläder från ett land där villkoren i fabrikerna är dåliga. Vad kan bli en negativ följd?', o: ['Arbetarna förlorar jobben utan att villkoren blir bättre', { t: 'Kläderna blir dyrare i Bangladesh', miss: 'Bojkotten påverkar framför allt dem som syr – de kan förlora sina jobb.' }, { t: 'Fartygen får kortare väg', miss: 'Det har inget med bojkotten att göra.' }, { t: 'Ingen negativ följd alls', miss: 'Det finns en målkonflikt: jobben försvinner.' }],
    h: ['Vem tjänar pengar på att sy kläderna?', 'Vad händer om ingen köper?', 'Tänk socialt och ekonomiskt för arbetarna.'], why: 'Det är en målkonflikt: bojkott kan sätta press, men kan också göra att arbetarna förlorar jobben. Därför försöker många i stället ställa krav på bättre villkor.' },
  { lv: 3, q: 'Efter Rana Plaza 2013 skrev över 200 klädföretag under ett avtal i Bangladesh. Vad handlade det om?', o: ['Oberoende kontroller av brand- och byggnadssäkerhet i fabrikerna', { t: 'Att flytta all sömnad till Europa', miss: 'Sömnaden blev kvar – avtalet skulle göra fabrikerna säkrare.' }, { t: 'Att sänka priserna i butikerna', miss: 'Avtalet handlade om säkerhet, inte priser.' }, { t: 'Att bygga en ny kanal', miss: 'Avtalet handlade om fabrikernas säkerhet.' }],
    h: ['Vad gick fel i Rana Plaza?', 'Byggnaden rasade.', 'Säkerhet.'], why: 'Avtalet gav oberoende inspektörer rätt att kontrollera fabrikerna och kräva åtgärder – ett exempel på hur företag och fack kan arbeta tillsammans.' },
  { lv: 3, q: 'Ett företag byter från flyg till fartyg för att frakta sina varor. Vad är målkonflikten?', o: ['Utsläppen minskar, men varorna kommer fram mycket senare', { t: 'Utsläppen ökar och varorna kommer fram senare', miss: 'Fartyg släpper ut mycket mindre per kilo och km än flyg.' }, { t: 'Det finns ingen målkonflikt', miss: 'Något blir sämre: tiden.' }, { t: 'Varorna blir dyrare och kommer fram fortare', miss: 'Fartyg är billigare och långsammare.' }],
    h: ['Jämför flyg och fartyg i tid och utsläpp.', 'Fartyg är långsamma men släpper ut mindre per kilo.', 'Vad vinner man och vad förlorar man?'], why: 'Fartyg släpper ut mycket mindre per kilo och km än flyg, men tar veckor i stället för dagar. En målkonflikt är när två bra mål drar åt olika håll.' },
  { lv: 4, q: 'Vad är en <b>målkonflikt</b>?', o: ['När två mål som båda är bra drar åt olika håll, så att man måste välja eller kompromissa', { t: 'När två länder krigar om ett mål', miss: 'Ordet handlar om mål som krockar, inte om krig.' }, { t: 'När ett mål är fel', miss: 'Båda målen kan vara bra – de krockar bara.' }, { t: 'När alla är överens', miss: 'Tvärtom – målen krockar.' }],
    h: ['Tänk på billiga kläder och bra löner.', 'Båda är bra – men går de ihop?', 'Man måste väga dem mot varandra.'], why: 'Till exempel billiga varor (ekonomiskt) mot bättre löner och mindre utsläpp (socialt och ekologiskt). Hållbar utveckling handlar ofta om att väga sådana mål mot varandra.' },
  { lv: 4, q: 'EU har beslutat att vissa varor ska gå att reparera och att reservdelar ska finnas (”rätt att reparera”). Vilket perspektiv gynnas mest?', o: ['Ekologiskt – färre nya varor behöver tillverkas och mindre blir avfall', { t: 'Bara företagens vinster', miss: 'Företag som säljer nya varor kan tvärtom sälja färre.' }, { t: 'Inget – det ändrar inget', miss: 'Varor som lagas behöver inte ersättas med nya.' }, { t: 'Transporterna blir snabbare', miss: 'Regeln handlar om att laga, inte om transporter.' }],
    h: ['Vad händer om en mobil kan lagas i stället för att slängas?', 'Färre nya mobiler behöver tillverkas.', 'Tänk på gruvorna och avfallet.'], why: 'När varor lagas behövs färre nya – mindre gruvbrytning, mindre avfall. Det kan också ge jobb för dem som reparerar, ett socialt och ekonomiskt plus.' },
];
const losnMc = (lv) => fromBank(LOSN_MC, (x) => (lv >= 4 ? x.lv >= 3 : x.lv <= Math.max(2, lv)));

// =========================================================================================
// The stations
// =========================================================================================
const LEARN = {
  lok: 'förklara hur råvaror, arbetskraft, transporter och kunder styr var företag lägger sin produktion – och varför de väger olika för olika verksamheter (GE.7-9.1.3).',
  vagar: 'peka ut Suezkanalen, Panamakanalen, Nordostpassagen och Nya sidenvägen och räkna ut vad de betyder för världshandeln – och vad som händer när en väg stängs (GE.7-9.1.3, GE.7-9.1.5).',
  tshirt: 'beskriva en t-shirts handelsmönster: var bomullen odlas och varför, var tyget görs och kläderna sys och varför, och var kunderna finns (GE.7-9.1.3, GE.7-9.1.5).',
  mobil: 'beskriva en mobils handelsmönster: var metallerna bryts och varför, var chip görs och mobilen monteras, var kunderna finns och vad som händer sedan (GE.7-9.1.3, GE.7-9.1.5).',
  konsek: 'sortera konsekvenser av produktion och handel som ekologiska, ekonomiska och sociala, positiva och negativa (GE.7-9.1.3, GE.7-9.2.4).',
  losn: 'resonera om vad företag, länder och du själv kan göra för en mer hållbar produktion och handel – och om målkonflikterna (GE.7-9.2.4).',
  quiz: 'kombinera lokaliseringsfaktorer, handelsvägar, varors väg, konsekvenser och lösningar (GE.7-9.1.3, GE.7-9.1.5, GE.7-9.2.4).',
};
let M = {};
const OPINIONS = {
  konsek: { q: 'Fabriken ger tusentals jobb men förorenar floden. Ska den få finnas kvar?', options: [
    { t: 'Ja – jobben är viktigast just nu', pro: 'Familjer får inkomster och barnen kan gå i skolan.', con: 'Föroreningen skadar människors hälsa och naturen i många år.' },
    { t: 'Ja, men bara om den renar sitt vatten', pro: 'Både jobben och floden kan räddas.', con: 'Reningen kostar – fabriken kan flytta till ett land utan krav.' },
    { t: 'Nej – stäng den', pro: 'Floden och de som bor där kan återhämta sig.', con: 'Tusentals människor förlorar sina jobb.' }] },
  losn: { q: 'Vem har störst ansvar för att kläder görs mer hållbart – företagen, länderna eller vi som köper?', options: [
    { t: 'Företagen', pro: 'De väljer leverantörer, material och frakt – och tjänar på varorna.', con: 'Ett företag som gör dyrare men bättre varor kan förlora kunder till ett billigare.' },
    { t: 'Länderna', pro: 'Lagar gäller alla företag, så ingen kan fuska sig billigare.', con: 'Lagar tar lång tid, och länder har olika regler.' },
    { t: 'Vi som köper', pro: 'Om vi köper färre och bättre saker måste företagen ändra sig.', con: 'Det är svårt att veta hur en vara är gjord – och alla har inte råd att välja dyrare.' }] },
};
const chainGens = (chain, key) => ({ 1: [gOrderChain(chain), gWhere(chain)], 2: [gTapStep(chain), gWhy(chain), gWhere(chain)], 3: [gTapStep(chain), gWhy(chain), chainMc(key)], 4: [chainMc(key), gWhy(chain)] });
const G = game({ id: 'varansvag', stations: [
  { id: 'lok', max: 7, start: () => round({ sid: 'lok', model: M.lok, learned: LEARN.lok,
    gens: { 1: [gPlace, gTopFactor], 2: [gPlace, gTwo, lokMc], 3: [gChange, gPlace, lokMc], 4: [lokMc, gChange] },
    explore: { text: 'Välj en verksamhet och dra fabriken till olika platser på kartan – eller tryck på en plats. Staplarna visar hur mycket varje faktor väger för just den verksamheten, och stjärnorna hur bra platsen är på den.',
      q: 'Var tror du att ett <b>bageri</b> 🥖 passar bäst?', options: ['I Huvudstaden', 'I Småstaden', 'I Hamnstaden', 'I Älvbygden'],
      why: `Bröd ska vara färskt och säljs varje dag, så kunderna väger tyngst: Huvudstaden får ${pct('huvud', 'bageri')} %. Pröva i modellen – och jämför sedan med stålverket.` } }) },
  { id: 'vagar', max: 7, start: () => round({ sid: 'vagar', model: M.vagar, learned: LEARN.vagar,
    gens: { 1: [gTapRoute, gConnects], 2: [gSaving, gDays, vagMc, gTapRoute], 3: [gDays, vagMc, gFuel], 4: [gFuel, vagMc, gDays] },
    explore: { text: 'Välj en handelsväg med flikarna. Stäng kanalen och se vilken väg fartyget måste ta i stället. Ändra farten med reglaget – dygnen räknas om direkt.',
      q: 'Suezkanalen stängs. Hur mycket längre tar resan Rotterdam–Shanghai runt Afrika för ett fartyg som håller 30 km/h?', options: [`Ungefär ${daysOf(TRIPS.suez.long - TRIPS.suez.short, 30)} dygn längre`, 'Ungefär 1 dygn längre', `Ungefär ${Math.round(daysOf(TRIPS.suez.long, 30))} dygn längre`],
      why: `Runt Afrika är ungefär ${nf(TRIPS.suez.long - TRIPS.suez.short)} km längre. På ett dygn går fartyget 30 · 24 = 720 km, så ${nf(TRIPS.suez.long - TRIPS.suez.short)} / 720 ≈ ${daysOf(TRIPS.suez.long - TRIPS.suez.short, 30)} dygn. Under Röda havet-krisen 2023–2024 fick många fartyg ta just den vägen.` } }) },
  { id: 'tshirt', max: 7, start: () => round({ sid: 'tshirt', model: M.tshirt, learned: LEARN.tshirt, gens: chainGens(TSHIRT, 'tshirt'),
    explore: { text: 'Följ t-shirten steg för steg: tryck på stegen under kartan eller på ”Nästa steg”. Varje steg visar var det sker – och varför just där.',
      q: 'Var tror du att en t-shirt som säljs i Sverige troligast har sytts?', options: ['I ett land i Asien, till exempel Bangladesh', 'I Sverige', 'I USA'],
      why: 'De flesta kläder som säljs i Sverige sys i Asien – Kina och Bangladesh är världens största klädexporterande länder. Titta på lappen i en tröja!' } }) },
  { id: 'mobil', max: 7, start: () => round({ sid: 'mobil', model: M.mobil, learned: LEARN.mobil, gens: chainGens(MOBIL, 'mobil'),
    explore: { text: 'Följ mobilen steg för steg: tryck på stegen under kartan. Varje steg visar var det sker – och varför just där.',
      q: 'Varifrån kommer metallerna och delarna i en mobil?', options: ['Från många länder över hela världen', 'Från ett enda land, där mobilen monteras', 'Från landet där den säljs'],
      why: 'Metallerna bryts där de finns i berggrunden (till exempel kobolt i Kongo-Kinshasa och litium i Australien och Chile), chipen görs i Taiwan och Sydkorea och mobilen monteras oftast i Kina.' } }) },
  { id: 'konsek', max: 7, start: () => round({ sid: 'konsek', model: M.konsek, learned: LEARN.konsek, opinion: OPINIONS.konsek,
    gens: { 1: [gDim, gSign], 2: [gSign, gSortN(3), gDim], 3: [gSortN(4), konsMc, gSign], 4: [konsMc, gSortN(5)] },
    explore: { text: 'Hållbar utveckling har tre perspektiv: <b>ekologiskt</b> (naturen), <b>ekonomiskt</b> (pengar och jobb) och <b>socialt</b> (hur människor har det). Sortera korten i modellen och tryck Kolla.',
      q: '”Tusentals människor får jobb i den nya fabriken.” Vilket perspektiv?', options: ['Ekonomiskt', 'Socialt', 'Ekologiskt'],
      why: 'Jobb och inkomster räknas som ekonomiskt. Men det kan få sociala följder – till exempel att barnen kan gå i skolan.' } }) },
  { id: 'losn', max: 7, start: () => round({ sid: 'losn', model: M.losn, learned: LEARN.losn, opinion: OPINIONS.losn,
    gens: { 1: [gActor, gUse], 2: [gSortActors, losnMc, gUse], 3: [losnMc, gSortActors, gUse], 4: [losnMc] },
    explore: { text: 'Två verktyg: <b>Vem kan göra vad?</b> – dra åtgärderna till den som kan göra dem. <b>Använd längre</b> – se vad som händer med tillverkningens påverkan per gång när en t-shirt används fler gånger.',
      q: 'Du använder en t-shirt 60 gånger i stället för 30. Vad händer med tillverkningens påverkan per gång?', options: ['Den halveras', 'Den fördubblas', 'Den är lika stor'],
      why: 'Tillverkningen sker en gång. Delas den på dubbelt så många användningar blir det hälften per gång. Pröva reglaget under ”Använd längre”.' } }) },
  { id: 'quiz', max: 9, start: () => round({ sid: 'quiz', n: 8, learned: LEARN.quiz,
    gens: { 1: [gTopFactor, gConnects, gWhere(TSHIRT), gDim, gActor],
      2: [gTopFactor, gTwo, lokMc, gConnects, gSaving, gDays, vagMc, gOrderChain(TSHIRT), gWhere(MOBIL), gWhy(TSHIRT), gSign, gSortN(3), gUse, gSortActors],
      3: [lokMc, gDays, vagMc, gWhy(MOBIL), chainMc('tshirt'), chainMc('mobil'), gSortN(4), konsMc, losnMc],
      4: [lokMc, gFuel, vagMc, chainMc('tshirt'), chainMc('mobil'), konsMc, losnMc] } }) },
] });
M = { lok: LokModel($('lok-model')), vagar: WorldModel($('vagar-model')), tshirt: ChainModel($('tshirt-model'), TSHIRT), mobil: ChainModel($('mobil-model'), MOBIL), konsek: SortModel($('konsek-model')), losn: SolModel($('losn-model')) };
showReach();
if (typeof window !== 'undefined') window.__vvData = { INDS, PLACES, CHANGES, TRIPS, ranking, pct, total, daysOf, EFFECTS, ACTIONS };
