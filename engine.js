'use strict';
// The task engine: explore a model first, then six tasks that climb in level, hints in three steps,
// an explanation of the typical mistake, repetition of missed tasks and "Det här kan du nu".
// Built on core.js (game(), stars, sound, feedback, finish); the content is in app.js.

const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const nf = (x) => fmt(x);   // 19600 -> "19 600"
const LV = [null, ['Nivå 1', 'åk 7'], ['Nivå 2', 'åk 8'], ['Nivå 3', 'åk 9'], ['Kluring', 'fördjupning']];
const lvName = (l) => `${LV[l][0]} · ${LV[l][1]}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- screens ----------
const myStore = makeStore('varansvag:');
const reached = myStore.get('reached', {});
const klar = myStore.get('klar', {});
for (const s of document.querySelectorAll('section.st')) {
  s.innerHTML = `<div class="head"><h2>${s.dataset.title}</h2><span class="lvl" id="${s.id}-lvl"></span></div>
    <div class="prog" id="${s.id}-prog"></div>
    <div class="split"><div class="taskbox card" id="${s.id}-task"></div>${s.classList.contains('nomodel') ? '' : `<div class="model card" id="${s.id}-model"></div>`}</div>`;
}
const STATION_IDS = ['lok', 'vagar', 'tshirt', 'mobil', 'konsek', 'losn', 'quiz'];
function showReach() {
  for (const id of STATION_IDS) {
    const el = $('reach-' + id); if (!el) continue;
    el.textContent = reached[id] ? `Högsta nivå: ${LV[reached[id]][0]}${klar[id] ? ' · klar ✓' : ''}` : '';
  }
}

// ---------- drag with a finger or a mouse (pointer events); tap works too ----------
// onDrop(targetElement|null, x, y) is called when the item is let go; a short tap calls onTap instead.
function draggable(el, { onDrop, onTap, onMove }) {
  let start = null, ghost = null, moved = false;
  el.addEventListener('pointerdown', (e) => {
    if (el.disabled) return;
    start = { x: e.clientX, y: e.clientY }; moved = false;
    try { el.setPointerCapture(e.pointerId); } catch { /* not a real pointer */ }
  });
  el.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    if (!moved) { moved = true; ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.removeAttribute('id'); document.body.append(ghost); el.classList.add('dragging'); }
    ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`;
    onMove?.(e.clientX, e.clientY);
  });
  const end = (e, cancel) => {
    if (!start) return;
    const wasMoved = moved; start = null;
    if (ghost) { ghost.remove(); ghost = null; }
    el.classList.remove('dragging');
    if (cancel) return;
    if (wasMoved) onDrop?.(document.elementFromPoint(e.clientX, e.clientY), e.clientX, e.clientY);
    else onTap?.();
  };
  el.addEventListener('pointerup', (e) => end(e, false));
  el.addEventListener('pointercancel', (e) => end(e, true));
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap?.(); } });
}

// ---------- a board to sort cards into cells (used by tasks and by the Konsekvenser model) ----------
// cards: [{ t, cell }]  cells: [{ key, label }]  -> { placed: Map(cardIndex -> cellKey), lock(), reveal() }
function sortBoard(host, cards, cells, { cols = 3, onChange } = {}) {
  const placed = new Map(); let sel = null; let off = false;
  host.innerHTML = `<div class="pool"></div><div class="cells" style="--cols:${cols}">${cells.map((c) => `<div role="button" tabindex="0" class="cellbox" data-cell="${c.key}" aria-label="${esc(c.aria || c.label)}"><span class="clab">${c.label}</span><span class="cin"></span></div>`).join('')}</div>`;
  const pool = host.querySelector('.pool');
  const cardEls = cards.map((c, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'card-chip'; b.dataset.k = k; b.innerHTML = c.t; b.setAttribute('aria-pressed', 'false');
    draggable(b, {
      onTap: () => { if (off) return; sel = sel === k ? null : k; cardEls.forEach((x, j) => x.setAttribute('aria-pressed', String(j === sel))); },
      onDrop: (target) => { if (off) return; const cell = target?.closest?.('[data-cell]'); if (cell && host.contains(cell)) put(k, cell.dataset.cell); else if (target?.closest?.('.pool') === pool) put(k, null); },
    });
    return b;
  });
  function put(k, key) {
    if (key) placed.set(k, key); else placed.delete(k);
    cardEls[k].classList.remove('right', 'wrong'); sel = null; draw(); onChange?.(placed);
  }
  function draw() {
    cardEls.forEach((b, k) => { b.setAttribute('aria-pressed', 'false'); const key = placed.get(k); (key ? host.querySelector(`[data-cell="${key}"] .cin`) : pool).append(b); });
    pool.classList.toggle('empty', placed.size === cards.length);
  }
  host.querySelectorAll('[data-cell]').forEach((cell) => {
    cell.addEventListener('click', (e) => {
      if (off) return;
      if (e.target.closest('.card-chip')) return;   // a tap on a placed card selects it instead
      if (sel !== null) put(sel, cell.dataset.cell);
    });
    cell.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === cell && !off && sel !== null) { e.preventDefault(); put(sel, cell.dataset.cell); } });
  });
  pool.addEventListener('click', (e) => { if (!off && sel !== null && !e.target.closest('.card-chip')) put(sel, null); });
  draw();
  return { placed, cardEls,
    lock() { off = true; cardEls.forEach((b) => { b.disabled = true; }); },
    unlock() { off = false; cardEls.forEach((b) => { b.disabled = false; }); },
    mark() { cardEls.forEach((b, k) => { b.classList.remove('right', 'wrong'); if (placed.has(k)) b.classList.add(placed.get(k) === cards[k].cell ? 'right' : 'wrong'); }); },
    reveal() { cards.forEach((c, k) => placed.set(k, c.cell)); draw(); cardEls.forEach((b) => { b.classList.remove('wrong'); b.classList.add('right'); }); },
    reset() { placed.clear(); draw(); },
  };
}

// ---------- the round: explore first, then six tasks that climb ----------
function round({ sid, gens, n = 6, model = null, explore = null, learned = '', opinion = null }) {
  const box = $(sid + '-task'), prog = $(sid + '-prog'), badge = $(sid + '-lvl');
  const startLevel = Math.max(1, Math.min(3, (reached[sid] || 1) - 1));
  let level = sid === 'quiz' ? Math.max(2, startLevel) : startLevel;
  let top = level, got = 0, hintsAll = 0, streak = 0, bestStreak = 0, idx = 0, extras = 0, lastGen = null, alive = true;
  const plan = Array.from({ length: n }, () => ({ scored: true, res: null }));
  G.cleanups.push(() => { alive = false; model?.free(); });
  const setBadge = (l) => { badge.textContent = lvName(l); badge.classList.toggle('kluring', l === 4); };
  function drawProg() {
    const sym = { first: '✓', late: '↻', shown: '–' };
    prog.innerHTML = plan.map((s, k) => {
      const cls = s.res || (k === idx ? 'cur' : 'todo');
      const label = `${s.scored ? 'Uppgift' : 'Repetition'} ${k + 1}: ${s.res === 'first' ? 'rätt på första försöket' : s.res === 'late' ? 'rätt efter flera försök' : s.res === 'shown' ? 'lösningen visades' : k === idx ? 'nu' : 'kommer'}`;
      return `<span class="dot ${cls}${s.scored ? '' : ' rep'}" role="img" aria-label="${label}">${s.res ? sym[s.res] : k === idx ? '▸' : '·'}</span>`;
    }).join('') + (streak >= 2 ? `<span class="streak">🔥 ${streak} i rad</span>` : '');
  }
  function pickGen(lv) { const list = gens[lv]; let g = pick(list); if (list.length > 1 && g === lastGen) g = pick(list.filter((x) => x !== lastGen)); return g; }

  function showTask() {
    if (!alive) return;
    const slot = plan[idx];
    if (!slot.level) slot.level = level;
    if (!slot.gen) slot.gen = pickGen(slot.level);
    lastGen = slot.gen;
    const lv = slot.level; const t = slot.gen(lv);
    if (window.__vvDebug) window.__vvDebug.t = t;   // read only by the automated test run
    top = Math.max(top, lv); setBadge(lv); drawProg();
    if (model) { if (t.model) t.model(model); else model.idle(); }
    const no = plan.slice(0, idx + 1).filter((s) => s.scored).length;
    box.innerHTML = `<p class="kicker">${slot.scored ? `Uppgift ${no} av ${n}` : '↻ Repetition: en liknande uppgift igen (räknas inte)'}${lv === 4 ? ' · <span class="klu">Kluring</span>' : ''}</p>
      <div class="prompt">${t.prompt}</div><div class="answer"></div><div class="hints"></div>
      <p class="feedback" aria-live="polite"></p>
      <div class="row actions"><button type="button" class="ghost hintbtn"></button><button type="button" class="primary next" hidden>Nästa</button></div>`;
    const ans = box.querySelector('.answer'), fb = box.querySelector('.feedback'), hb = box.querySelector('.hintbtn'), nx = box.querySelector('.next'), hl = box.querySelector('.hints');
    let attempts = 0, hints = 0, over = false, board = null;
    const H = (h) => (typeof h === 'function' ? h() : h);
    const hintLabel = () => { hb.textContent = `💡 Ledtråd ${hints + 1} av ${t.hints.length}`; hb.hidden = hints >= t.hints.length; };
    hintLabel();
    hb.onclick = () => { if (over) return; hl.insertAdjacentHTML('beforeend', `<p class="hint"><b>Ledtråd ${hints + 1}:</b> ${H(t.hints[hints])}</p>`); hints++; hintsAll++; sk('hint'); hintLabel(); };
    function lockAll() { over = true; hb.hidden = true; board?.lock(); ans.querySelectorAll('button').forEach((b) => { b.disabled = true; }); t.lock?.(model); }
    function right() { if (over) return; lockAll(); G.feedback(fb, true, `<b>✓ Rätt!</b> ${H(t.why)}`); end(attempts === 0 ? 'first' : 'late'); }
    function wrong(msg) {
      if (over) return; attempts++; sk('hint');
      if (attempts >= 2) {
        lockAll(); t.reveal?.(ans, model);
        G.feedback(fb, false, `<b>✗ ${msg || 'Inte riktigt.'}</b><br><b>Lösning:</b> ${H(t.solution) || ''} ${H(t.why)}`);
        end('shown');
      } else G.feedback(fb, false, `<b>✗ ${msg || 'Inte riktigt.'}</b> Prova igen – eller ta en ledtråd.`);
    }
    function end(res) {
      slot.res = res;
      if (slot.scored && res === 'first') got++;
      if (res === 'first') { streak++; bestStreak = Math.max(bestStreak, streak); } else streak = 0;
      if (res === 'first' && hints <= 1) level = Math.min(4, lv + 1);
      else if (res === 'shown' || attempts >= 2) level = Math.max(1, lv - 1);
      else level = lv;
      if (slot.scored && res !== 'first' && extras < 2) { plan.push({ scored: false, level: lv, gen: slot.gen, res: null }); extras++; }
      drawProg();
      nx.hidden = false; nx.textContent = idx < plan.length - 1 ? 'Nästa uppgift →' : 'Se resultatet';
      nx.onclick = () => { idx++; if (idx < plan.length) showTask(); else done(); };
    }
    if (t.kind === 'choice') {
      ans.innerHTML = '<div class="choices"></div>'; const c = ans.firstChild;
      const flagged = t.options.some((o) => typeof o === 'object' && o.ok === true);   // a fixed order names its right answer
      const opts = t.options.map((o, k) => ({ ...(typeof o === 'string' ? { t: o } : o), ok: flagged ? o.ok === true : k === 0 }));
      for (const o of (t.keepOrder ? opts : shuffle(opts))) {
        const b = document.createElement('button'); b.type = 'button'; b.innerHTML = o.t; b.dataset.ok = o.ok ? '1' : '';
        b.onclick = () => {
          if (over || b.classList.contains('wrong')) return;
          if (o.ok) { b.classList.add('right'); right(); } else { b.classList.add('wrong'); wrong(o.miss); if (over) c.querySelector('[data-ok="1"]').classList.add('right'); }
        };
        c.append(b);
      }
    } else if (t.kind === 'chips') {
      ans.innerHTML = `<div class="chips">${t.items.map((x, k) => `<button type="button" class="chip tog" data-k="${k}" aria-pressed="false">${x.t}</button>`).join('')}</div><button type="button" class="primary submit">Svara</button>`;
      ans.querySelectorAll('.tog').forEach((b) => { b.onclick = () => { if (!over) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); }; });
      ans.querySelector('.submit').onclick = () => {
        if (over) return;
        const sel = [...ans.querySelectorAll('.tog[aria-pressed="true"]')].map((b) => t.items[+b.dataset.k]);
        if (!sel.length) { G.feedback(fb, false, 'Markera minst ett alternativ först.'); return; }
        const bad = sel.find((x) => !x.ok);
        if (bad) return wrong(bad.miss || `”${bad.t}” hör inte dit.`);
        const miss = t.items.filter((x) => x.ok).length - sel.length;
        if (miss) return wrong(miss === 1 ? 'Ett rätt alternativ saknas.' : `${miss} rätta alternativ saknas.`);
        right();
      };
      t.reveal = () => ans.querySelectorAll('.tog').forEach((b) => b.setAttribute('aria-pressed', String(!!t.items[+b.dataset.k].ok)));
    } else if (t.kind === 'order') {
      // tap the steps in the right order; the list fills up; "Börja om" empties it
      let seq = [];
      ans.innerHTML = `<ol class="seq"></ol><div class="chips opool">${t.items.map((x, k) => `<button type="button" class="chip ostep" data-k="${k}">${x.t}</button>`).join('')}</div>
        <div class="row"><button type="button" class="ghost oreset">↺ Börja om</button><button type="button" class="primary submit">Svara</button></div>`;
      const ol = ans.querySelector('.seq');
      const order = shuffle(t.items.map((_, k) => k)); const opool = ans.querySelector('.opool');
      order.forEach((k) => opool.append(opool.querySelector(`[data-k="${k}"]`)));
      const draw = () => {
        ol.innerHTML = seq.map((k) => `<li>${t.items[k].t}</li>`).join('') + (seq.length < t.items.length ? '<li class="empty">…</li>' : '');
        opool.querySelectorAll('.ostep').forEach((b) => { b.hidden = seq.includes(+b.dataset.k); });
      };
      opool.querySelectorAll('.ostep').forEach((b) => { b.onclick = () => { if (!over) { seq.push(+b.dataset.k); draw(); } }; });
      ans.querySelector('.oreset').onclick = () => { if (!over) { seq = []; draw(); } };
      ans.querySelector('.submit').onclick = () => {
        if (over) return;
        if (seq.length < t.items.length) { G.feedback(fb, false, 'Lägg alla steg i ordning först.'); return; }
        const at = seq.findIndex((k, i) => k !== i);
        if (at < 0) return right();
        const it = t.items[seq[at]];
        wrong(`Steg ${at + 1} ska inte vara ”${it.t}”. ${it.miss || ''}`);
        if (!over) { seq = []; draw(); }
      };
      t.reveal = () => { seq = t.items.map((_, k) => k); draw(); };
      draw();
    } else if (t.kind === 'sort') {
      ans.innerHTML = '<div class="sortwrap"></div><button type="button" class="primary submit">Svara</button>';
      board = sortBoard(ans.querySelector('.sortwrap'), t.cards, t.cells, { cols: t.cols || 3 });
      ans.querySelector('.submit').onclick = () => {
        if (over) return;
        if (board.placed.size < t.cards.length) { G.feedback(fb, false, 'Lägg alla kort i en ruta först – dra dem, eller tryck på ett kort och sedan på en ruta.'); return; }
        board.mark();
        const bad = t.cards.findIndex((c, k) => board.placed.get(k) !== c.cell);
        if (bad < 0) return right();
        const c = t.cards[bad]; const was = board.placed.get(bad);
        wrong(t.missFor ? t.missFor(c, was) : `”${c.t}” hör inte hemma där.`);
        if (!over) setTimeout(() => { if (!over) board.unlock(); }, 50);
      };
      t.reveal = () => board.reveal();
    } else if (t.kind === 'live') {
      ans.innerHTML = `<p class="tip">${t.tip}</p>`;
      t.setup(model, { right, wrong });
    }
  }

  function done() {
    const bonus = hintsAll === 0 && got >= n - 2 ? 1 : 0;
    reached[sid] = Math.max(reached[sid] || 0, top); myStore.set('reached', reached);
    if (bestStreak >= 4) { klar[sid] = true; myStore.set('klar', klar); }
    badge.textContent = `Högsta nivå: ${LV[top][0]}`; drawProg();
    model?.idle();
    G.finish(sid, got + bonus, n + 1, box, `stjärnor<br><span class="sub">${got} av ${n} rätt på första försöket${bonus ? ' + 1 ⭐ för att du klarade dig utan ledtrådar' : hintsAll ? ` · ${hintsAll} ${hintsAll === 1 ? 'ledtråd' : 'ledtrådar'}` : ''}. Högsta nivå: <b>${lvName(top)}</b>.${bestStreak >= 4 ? ' Stationen är klar ✓ (minst fyra rätt i rad).' : ' Fyra rätt i rad gör stationen klar.'}</span>
      <p class="learned"><b>Det här kan du nu:</b> ${learned}</p>${opinion ? '<div class="opinion"></div>' : ''}`);
    if (opinion) showOpinion(box.querySelector('.opinion'), opinion);
    showReach();
  }

  function startExplore() {
    model.idle(); badge.textContent = 'Utforska'; badge.classList.remove('kluring'); prog.innerHTML = '';
    box.innerHTML = `<p class="kicker">Utforska först</p><div class="prompt">${explore.text}</div>
      <div class="predict"><p class="pq"><b>Gissa först:</b> ${explore.q}</p><div class="choices"></div><p class="feedback" aria-live="polite"></p></div>
      <button type="button" class="primary go">Starta uppgifterna →</button>`;
    const c = box.querySelector('.choices'), fb = box.querySelector('.feedback'); let said = false;
    explore.options.forEach((o, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = o; b.dataset.ok = k ? '' : '1';
      b.onclick = () => {
        if (said) return; said = true;
        c.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.dataset.ok) x.classList.add('right'); });
        if (k) b.classList.add('wrong');
        fb.className = 'feedback ' + (k ? 'no' : 'ok');
        fb.innerHTML = `${k ? '<b>Inte riktigt – men bra att du gissade först.</b>' : '<b>✓ Bra gissat!</b>'} ${explore.why}`;
      };
      c.append(b);
    });
    shuffle([...c.children]).forEach((b) => c.append(b));
    box.querySelector('.go').onclick = () => showTask();
  }
  if (explore && model) startExplore(); else showTask();
}

// "Vad tycker du – och varför?" – no right answer: every choice gets a reason for and a reason against
function showOpinion(host, op) {
  host.innerHTML = `<p class="oq"><b>Vad tycker du – och varför?</b> ${op.q}</p><div class="choices"></div><div class="oans" aria-live="polite"></div>`;
  const c = host.querySelector('.choices'), out = host.querySelector('.oans');
  op.options.forEach((o) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.innerHTML = o.t;
    b.onclick = () => {
      c.querySelectorAll('button').forEach((x) => x.classList.toggle('picked', x === b));
      out.innerHTML = `<p><b>Ett skäl för:</b> ${o.pro}</p><p><b>Ett skäl emot:</b> ${o.con}</p><p class="fine">Det finns inget facit här. Prata med någon som valde annorlunda – vilket skäl väger tyngst för er?</p>`;
    };
    c.append(b);
  });
}

// ---------- a multiple-choice task from a bank item { q, o: [right, {t, miss}, …], h: [3 hints], why } ----------
const mc = (item) => ({ kind: 'choice', prompt: item.q, options: item.o, hints: item.h, why: item.why, solution: `Rätt svar: ${typeof item.o[0] === 'string' ? item.o[0] : item.o[0].t}.`, model: item.model });
