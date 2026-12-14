/* Akademia Arkuszy — logika strony. Bez zależności, bez budowania. */
(function () {
  'use strict';
  const A = window.ARKUSZE = window.ARKUSZE || {};
  A.cards = A.cards || [];
  A.parent = A.parent || { sections: [] };
  const P = window.POSTEP;
  const KURS = 'arkusze';
  const INFO = (window.KURSY || []).find(k => k.id === KURS) || {};

  /* ---------- Zapis postępu: ../js/postep.js ---------- */
  // Stan tego kursu dla domownika, który siedzi przy komputerze. Wczytany w startuj(), gdy treść już jest.
  // Tryb podglądu: rodzic wchodzi hasłem podglądu. Widzi wszystko, a postep.js niczego nie zapisuje.
  const podglad = () => !!(window.BRAMKA && window.BRAMKA.podglad());
  let state = null;
  const save = () => P.zapisz(KURS, state);

  /* ---------- Pomocnicze ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const main = $('#main');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Mini-formatowanie w treści: **gruby**, `kod`, [[klawisz]], {{pozycja menu}}, [tekst](https://...)
  function md(s) {
    let t = esc(s);
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\[\[(.+?)\]\]/g, '<kbd>$1</kbd>');
    t = t.replace(/\{\{(.+?)\}\}/g, '<span class="menu">$1</span>');
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return t;
  }
  const paras = arr => (arr || []).map(p => `<p>${md(p)}</p>`).join('');
  // Misje w kolejności spisu (js/content/spis.js). m.id to stała nazwa misji, m.nr to numer na stronie.
  const missions = () => P.spis(KURS).misje;
  // Stare linki i wpisy mają numer zamiast nazwy; numer sprzed nazw tłumaczy lista v1 w js/kursy.js.
  const byId = id => { const S = P.spis(KURS); return S.po[id] || (/^\d+$/.test(String(id)) ? S.po[(INFO.v1 || [])[id]] || null : null); };
  const chapterTitle = m => { const r = P.spis(KURS).rozdzialy.find(x => x.id === m.rozdzial); return r ? r.title : ''; };
  const isDone = id => !!state.done[id];
  const doneCount = () => missions().filter(m => isDone(m.id)).length;
  const nextId = () => { const n = missions().find(m => !isDone(m.id)); return n ? n.id : null; };
  const isUnlocked = id => podglad() || state.unlockAll || isDone(id) || String(id) === String(nextId());
  const fmtDate = ts => new Date(ts).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' });
  const name = () => (P.aktywny() || {}).imie || '';
  let justPrinted = null;

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
  }

  // Odznaka misji: komórka arkusza.
  function badge(n, cls) {
    return `<span class="cb ${cls || ''}" aria-hidden="true"><span>${n}</span></span>`;
  }

  // Blok do kopiowania: formuła, tekst albo linia kodu. `label` idzie do aria-label i (opcjonalnie) jako mały podpis.
  // Tabulatory i nowe linie w atrybucie zapisujemy jako encje, żeby wklejona tabelka trafiła do Arkusza w kilku komórkach.
  const escAttr = s => esc(s).replace(/\t/g, '&#9;').replace(/\n/g, '&#10;');
  function copyBlock(text, label, caption) {
    return `<div class="copybox">${caption ? `<span class="copy-label">${md(caption)}</span>` : ''}<button class="btn small copy" type="button" data-copy="${escAttr(text)}" aria-label="Kopiuj ${esc(label || 'tekst')}">Kopiuj</button><span class="copy-text">${esc(text)}</span></div>`;
  }

  /* ---------- Podgląd arkusza: mała tabelka jak w Arkuszach Google ----------
     Pola: rows, head (pierwszy wiersz to nagłówek), marks { adres: klasa }, sel, editing, fx { cell, text, refs },
     caption, note, tabs/tab. Wycinek arkusza: `cols` (litery kolumn, np. ['B', 'E', 'F', 'L']) i `rowNums`
     (numery wierszy, np. [1, 12, 13]); przeskok w literach albo numerach rysuje wąską przerwę „⋯”.
     `pins` { adres: '1' }: kółko z numerem w komórce, do opisu „tu kliknij”. `mini`: mały obrazek do słowniczka. */
  const colLetter = i => { let s = ''; i += 1; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; };
  const colIndex = L => String(L).split('').reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  const looksNumeric = v => /^-?\d[\d\s]*([,.]\d+)?\s*(zł|%|dni|pkt)?$/.test(String(v).trim());
  // Formuła w pasku fx z kolorowymi adresami, jak w Arkuszach w trakcie pisania: { E2: 'r1', F2: 'r2' }.
  function fxText(text, refs) {
    let t = esc(text);
    Object.keys(refs || {}).forEach(a => { t = t.replace(new RegExp('\\b' + a + '\\b', 'g'), `<span class="${refs[a]}t">${a}</span>`); });
    return t;
  }
  function sheetHTML(s) {
    const rows = s.rows || [];
    const ncol = Math.max.apply(null, rows.map(r => r.length).concat([1]));
    const cols = s.cols || Array.from({ length: ncol }, (_, i) => colLetter(i));
    const rnums = s.rowNums || rows.map((_, i) => i + 1);
    const marks = s.marks || {}, pins = s.pins || {};
    const gapBefore = ci => !!s.cols && ci > 0 && colIndex(cols[ci]) - colIndex(cols[ci - 1]) > 1;
    const head = `<tr><th class="rn"></th>${cols.map((c, ci) => (gapBefore(ci) ? '<th class="gap" aria-hidden="true">⋯</th>' : '') + `<th>${c}</th>`).join('')}</tr>`;
    const body = rows.map((r, ri) => {
      const rn = rnums[ri];
      const cells = cols.map((c, ci) => {
        const addr = c + rn;
        let v = r[ci] == null ? '' : String(r[ci]);
        const cls = [];
        if (s.head && ri === 0) cls.push('head');
        if (marks[addr]) cls.push(marks[addr]);
        if (s.sel === addr) cls.push('sel');
        if (s.editing === addr && s.fx) { v = s.fx.text; cls.push('fm'); }
        else if (v === '☑' || v === '☐') cls.push('chk');
        else if (!(s.head && ri === 0) && looksNumeric(v)) cls.push('num');
        const pin = pins[addr] ? `<span class="pin">${esc(pins[addr])}</span>` : '';
        const inner = s.editing === addr && s.fx ? fxText(v, s.fx.refs) : md(v);
        return (gapBefore(ci) ? '<td class="gap" aria-hidden="true"></td>' : '') + `<td class="${cls.join(' ')}">${pin}${inner}</td>`;
      }).join('');
      const gap = ri > 0 && rn - rnums[ri - 1] > 1 ? `<tr class="gaprow" aria-hidden="true"><th class="rn">⋮</th><td colspan="${cols.length + cols.filter((_, ci) => gapBefore(ci)).length}"></td></tr>` : '';
      return `${gap}<tr><th class="rn">${rn}</th>${cells}</tr>`;
    }).join('');
    const fx = s.fx ? `<div class="fx-bar"><span class="ref">${esc(s.fx.cell || '')}</span><span class="fx">fx</span><span class="formula">${fxText(s.fx.text, s.fx.refs)}</span></div>` : '';
    const cap = s.caption ? `<div class="sheet-cap">${md(s.caption)}</div>` : '';
    const tabs = s.tabs ? `<div class="sheet-tabs">${s.tabs.map((t, i) => `<span class="${i === (s.tab || 0) ? 'on' : ''}">${esc(t)}</span>`).join('')}</div>` : '';
    return `<div class="sheet-wrap${s.mini ? ' mini' : ''}">${cap}${fx}<div class="sheet-scroll"><table class="sheet${s.cols ? ' cut' : ''}" aria-label="${esc(s.caption || 'Podgląd arkusza')}"><thead>${head}</thead><tbody>${body}</tbody></table></div>${tabs}</div>${s.note ? `<p class="sheet-note">${md(s.note)}</p>` : ''}`;
  }

  /* ---------- Klocki misji ----------
     Pola `why` i `flow` misji to listy klocków. Napis to akapit. Obiekt to jeden z klocków niżej:
     { steps: [...] }  kroki z polami text, copy, tip, sheet albo sheets (obrazki przed i po), what („Co się stało?”),
                       more („Dlaczego tak?” do rozwinięcia: { q, a } albo sam tekst)
     { chat: [{ k: 'kratek' | 'ty', t }] }   rozmowa z Kratkiem, komórką-przewodnikiem
     { quiz: { q, options, ok, why, kto, sheet } }   pytanie z odpowiedziami do kliknięcia
     { glossary: [{ term, def, sheet | code }] }   nowe słowa z obrazkiem
     { ops: [{ code, t }] }   karty „co jeszcze umie formuła”
     { stage, title, goal }   początek etapu;  { learned }  ramka „Teraz już wiesz”
     { list: [...] }  lista numerowana;  { sheet } / { sheets }  podgląd arkusza;  { callout, kind }  ramka
     { play }  mini-arkusz do zabawy na stronie (opis przy playHTML)
     `flow` to lista sekcji { title, blocks } i zastępuje sekcje „Zobacz, jak to wygląda” i „Teraz Ty”. */
  const KRATEK = '<svg class="kratek" viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="5" width="38" height="36" rx="7" class="kr-body"/><ellipse cx="16" cy="20" rx="3" ry="4" class="kr-eye"/><ellipse cx="28" cy="20" rx="3" ry="4" class="kr-eye"/><circle cx="17" cy="18.5" r="1" class="kr-shine"/><circle cx="29" cy="18.5" r="1" class="kr-shine"/><path d="M15 29 q7 6 14 0" class="kr-smile"/><rect x="36" y="36" width="10" height="10" rx="1.5" class="kr-handle"/></svg>';
  function chatHTML(list) {
    let prev = null;
    return `<div class="chat">${list.map(b => {
      const who = b.k === 'ty' ? 'ty' : 'kratek', first = who !== prev; prev = who;
      return `<div class="bubble ${who === 'ty' ? 'ty' : 'kr'}${first ? ' first' : ''}">${who === 'kratek' ? `<span class="ava">${first ? KRATEK : ''}</span>` : ''}<div class="b">${first ? `<span class="who">${who === 'ty' ? 'Ty' : 'Kratek'}</span>` : ''}${md(b.t)}</div></div>`;
    }).join('')}</div>`;
  }
  function quizHTML(q) {
    const why = q.kto === 'kratek' ? chatHTML([{ k: 'kratek', t: q.why }]) : `<div class="callout ok"><p>${md(q.why)}</p></div>`;
    return `<div class="quiz" data-quiz><span class="eyebrow">${esc(q.label || 'Zagadka')}</span><p class="q">${md(q.q)}</p>${q.sheet ? sheetHTML(q.sheet) : ''}
      <div class="opts">${q.options.map((o, i) => `<button type="button" class="opt" data-opt="${i === q.ok ? 1 : 0}">${md(o)}</button>`).join('')}</div>
      <p class="q-nie hidden">${md(q.nie || 'Jeszcze nie. Spróbuj inną odpowiedź.')}</p><div class="q-why hidden">${why}</div></div>`;
  }
  const glossHTML = items => `<div class="gloss">${items.map(g => `<div class="gl"><div class="gl-pic">${g.sheet ? sheetHTML(Object.assign({ mini: true }, g.sheet)) : g.code ? `<code class="big">${esc(g.code)}</code>` : ''}</div><div class="gl-txt"><strong>${esc(g.term)}</strong><p>${md(g.def)}</p></div></div>`).join('')}</div>`;
  const opsHTML = items => `<div class="ops">${items.map(o => `<div class="op"><code>${esc(o.code)}</code><p>${md(o.t)}</p></div>`).join('')}</div>`;
  function stepHTML(s, i, mid, st) {
    const k = P.kluczKroku(s), on = !!st[k], id = `st-${mid}-${i}`;
    const pics = s.sheets ? `<div class="sheet-pair">${s.sheets.map(sheetHTML).join('')}</div>` : s.sheet ? sheetHTML(s.sheet) : '';
    const what = s.what ? `<div class="what"><span class="what-label">Co się stało?</span>${md(s.what)}</div>` : '';
    const more = s.more ? `<details class="more"><summary>${md(s.more.q || 'Dlaczego tak?')}</summary>${paras([].concat(s.more.a || s.more))}</details>` : '';
    return `<li class="step ${on ? 'done' : ''}"><input type="checkbox" id="${id}" data-step="${k}" data-m="${mid}" ${on ? 'checked' : ''} aria-label="Krok ${i + 1} zrobiony"><div class="step-body"><label for="${id}" class="step-text" style="font-weight:500;margin:0">${md(s.text)}</label>${s.copy ? copyBlock(s.copy, 'z kroku ' + (i + 1)) : ''}${s.tip ? `<div class="tip">${md(s.tip)}</div>` : ''}${pics}${what}${more}</div></li>`;
  }
  // ctx: { mid, st, n, key } – n liczy kroki przez wszystkie klocki misji, żeby pola wyboru miały różne id.
  function blocksHTML(list, ctx) {
    return (list || []).map(b => {
      if (typeof b === 'string') return `<p>${md(b)}</p>`;
      if (b.steps) return `<ol class="steps">${b.steps.map(s => stepHTML(s, ctx.n++, ctx.mid, ctx.st)).join('')}</ol>`;
      if (b.chat) return chatHTML(b.chat);
      if (b.quiz) return quizHTML(b.quiz);
      if (b.glossary) return glossHTML(b.glossary);
      if (b.ops) return opsHTML(b.ops);
      if (b.stage) return `<div class="stage"><span class="stage-no">${esc(b.stage)}</span><h3>${md(b.title || '')}</h3>${b.goal ? `<p class="muted">${md(b.goal)}</p>` : ''}</div>`;
      if (b.learned) return `<div class="callout ok learned"><p><span class="real-label">Teraz już wiesz</span>${md(b.learned)}</p></div>`;
      if (b.list) return `<ol class="tasks">${b.list.map(x => `<li>${md(x)}</li>`).join('')}</ol>`;
      if (b.sheets) return `<div class="sheet-pair">${b.sheets.map(sheetHTML).join('')}</div>`;
      if (b.sheet) return sheetHTML(b.sheet);
      if (b.callout) return `<div class="callout ${b.kind || ''}"><p>${md(b.callout)}</p></div>`;
      if (b.play) return playHTML(ctx.key + ':' + (ctx.p = (ctx.p || 0) + 1), b.play);
      return '';
    }).join('');
  }

  /* ---------- Mini-arkusz do zabawy ----------
     { cols: ['B', 'E', 'F', 'L'], heads: { B: 'Rzecz', … }, rows: [{ B, E, F }, …] (od wiersza 2),
       edit: ['F'] (kolumny do zmieniania), wynik: 'L', licz(r) → liczba, formula(n) → '=E5-F5', refs(n) → ['E5', 'F5'],
       zl: ['E', 'F', 'L'] (pokazywane jako złote), przeciagnij: true (formuła najpierw tylko w wierszu 2, reszta przyciskiem),
       start: pierwszy komunikat, komunikat: { klik(kol, n, wypelniona), zmiana(n, wiersz, wynik, wypelniona), zjechala },
       rozbierz: { tytul, czesci: [{ t: 'E2', ref: 'E2', kolor: 'r1', d: 'opis' }] } }
     Stan żyje tylko do odświeżenia strony. */
  const zabawy = {}, zabawySpec = {};
  const zlote = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' zł';
  const adres = a => { const r = /^([A-Z]+)(\d+)$/.exec(a || ''); return r ? { k: r[1], n: +r[2] } : null; };
  function playStan(key, p) {
    if (!zabawy[key]) {
      const v = {};
      p.rows.forEach((r, i) => Object.keys(r).forEach(c => { v[c + (i + 2)] = r[c]; }));
      zabawy[key] = { v, raw: {}, doWiersza: p.przeciagnij ? 2 : p.rows.length + 1, sel: null, czesc: null, anim: null, msg: p.start || '' };
    }
    return zabawy[key];
  }
  function playWiersz(z, p, n) { const r = {}; p.cols.forEach(c => { if (c !== p.wynik) r[c] = z.v[c + n]; }); return r; }
  const playWypelniona = (z, n) => n <= z.doWiersza;
  function playHTML(key, p) {
    zabawySpec[key] = p;
    const z = playStan(key, p), last = p.rows.length + 1, hl = {};
    const sel = adres(z.sel);
    const cz = z.czesc != null && p.rozbierz ? p.rozbierz.czesci[z.czesc] : null;
    // Wybrana część formuły świeci sama, bez reszty ramek.
    if (cz) { if (cz.ref) hl[cz.ref] = (cz.kolor || 'r1') + ' pulse'; }
    else if (sel && sel.k === p.wynik && playWypelniona(z, sel.n)) p.refs(sel.n).forEach((a, i) => { hl[a] = i ? 'r2' : 'r1'; });
    let fx = '';
    if (sel) {
      if (sel.k === p.wynik) fx = playWypelniona(z, sel.n) ? fxText(p.formula(sel.n), Object.fromEntries(p.refs(sel.n).map((a, i) => [a, i ? 'r2' : 'r1']))) : '';
      else fx = esc(String(z.raw[z.sel] != null ? z.raw[z.sel] : z.v[z.sel]).replace('.', ','));
    }
    const pokaz = (c, x) => x === '' || x == null ? '' : typeof x === 'number' ? (isNaN(x) ? 'błąd' : (p.zl || []).includes(c) ? zlote(x) : String(x).replace('.', ',')) : String(x);
    const gapBefore = ci => ci > 0 && colIndex(p.cols[ci]) - colIndex(p.cols[ci - 1]) > 1;
    const gTh = ci => gapBefore(ci) ? '<th class="gap" aria-hidden="true">⋯</th>' : '', gTd = ci => gapBefore(ci) ? '<td class="gap" aria-hidden="true"></td>' : '';
    let body = `<tr><th class="rn">1</th>${p.cols.map((c, ci) => gTd(ci) + `<td class="head">${esc(p.heads[c] || '')}</td>`).join('')}</tr>`;
    for (let n = 2; n <= last; n++) {
      body += `<tr><th class="rn">${n}</th>${p.cols.map((c, ci) => {
        const a = c + n, cls = [];
        if (hl[a]) cls.push(hl[a]);
        if (z.sel === a) cls.push('sel');
        if ((p.edit || []).includes(c)) {
          // Jak w Arkuszach: w zaznaczonej komórce surowa liczba do poprawiania, w pozostałych „15,00 zł”.
          const val = z.sel === a ? (z.raw[a] != null ? z.raw[a] : String(z.v[a]).replace('.', ',')) : pokaz(c, z.v[a]);
          return gTd(ci) + `<td class="${cls.concat(['ed', 'num']).join(' ')}"><input type="text" inputmode="decimal" size="8" data-play-in="${a}" value="${esc(val)}" aria-label="Komórka ${a}, ${esc(p.heads[c] || '')}"></td>`;
        }
        const x = c === p.wynik ? (playWypelniona(z, n) ? p.licz(playWiersz(z, p, n)) : '') : z.v[a];
        if (typeof x === 'number') cls.push('num');
        if (c === p.wynik && z.anim === n) cls.push('pop');
        return gTd(ci) + `<td class="${cls.join(' ')}" data-play-cell="${a}" tabindex="0">${esc(pokaz(c, x))}</td>`;
      }).join('')}</tr>`;
    }
    const pelna = z.doWiersza >= last;
    const tools = p.przeciagnij ? `<div class="play-tools"><button class="btn small" type="button" data-play-fill>${pelna ? 'Cofnij przeciąganie' : `Przeciągnij uchwyt ${p.wynik}2 w dół`}</button><button class="btn ghost small" type="button" data-play-reset>Od nowa</button></div>` : '';
    const roz = p.rozbierz ? `<div class="decode"><p class="small muted" style="margin:0 0 .4rem">${md(p.rozbierz.tytul || 'Rozbierz formułę na części. Kliknij każdą.')}</p><div class="decode-parts">${p.rozbierz.czesci.map((c, i) => `<button type="button" class="part ${c.kolor ? c.kolor + 't' : ''}${z.czesc === i ? ' on' : ''}" data-play-part="${i}">${esc(c.t)}</button>`).join('')}</div></div>` : '';
    return `<div class="play" data-play="${esc(key)}"><div class="sheet-wrap"><div class="sheet-cap">Mini-arkusz do zabawy. Klikaj komórki, zmieniaj żółte.</div><div class="fx-bar"><span class="ref">${esc(z.sel || '')}</span><span class="fx">fx</span><span class="formula">${fx}</span></div><div class="sheet-scroll"><table class="sheet play-sheet"><thead><tr><th class="rn"></th>${p.cols.map((c, ci) => gTh(ci) + `<th>${c}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div></div>${tools}<div class="play-msg" aria-live="polite">${md(z.msg)}</div>${roz}</div>`;
  }
  // Przerysowuje jedną zabawę. Kursor w polu do wpisywania zostaje tam, gdzie był.
  function playOdswiez(key) {
    const el = main.querySelector(`[data-play="${CSS.escape(key)}"]`); if (!el) return;
    const act = document.activeElement, inp = act && act.getAttribute && act.getAttribute('data-play-in'), pos = inp ? act.selectionStart : 0;
    el.outerHTML = playHTML(key, zabawySpec[key]);
    if (inp) { const nowy = main.querySelector(`[data-play="${CSS.escape(key)}"] [data-play-in="${inp}"]`); if (nowy) { nowy.focus(); nowy.setSelectionRange(pos, pos); } }
  }
  function playKlik(key, a) {
    const p = zabawySpec[key], z = zabawy[key], ad = adres(a); if (!p || !ad) return;
    z.sel = a; z.czesc = null; z.anim = null;
    z.msg = p.komunikat && p.komunikat.klik ? p.komunikat.klik(ad.k, ad.n, playWypelniona(z, ad.n)) : '';
    playOdswiez(key);
  }

  /* ---------- Sygnatura: arkusz, który wypełnia się komórka po komórce ---------- */
  function gridSVG(opts) {
    const ms = missions(); const N = ms.length;
    const cols = 3, rows = Math.ceil(N / cols);
    const cw = 56, ch = 30, rnw = 26, hh = 20, fxh = 22, pad = 4;
    const W = rnw + cols * cw + pad * 2;
    const gridTop = fxh + pad;
    const H = gridTop + hh + rows * ch + 30;
    const nid = nextId();
    let cells = '', handle = '';
    ms.forEach((m, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = pad + rnw + c * cw, y = gridTop + hh + r * ch;
      let cls = 'gs-cell', ncls = 'gs-num';
      if (isDone(m.id)) { cls += ' done'; ncls += ' done'; }
      else if (String(m.id) === String(nid)) { cls += ' next'; ncls += ' next'; }
      if (opts && String(opts.printing) === String(m.id)) cls += ' printing';
      cells += `<rect class="${cls}" x="${x}" y="${y}" width="${cw}" height="${ch}"/>`;
      cells += `<text class="${ncls}" x="${x + cw / 2}" y="${y + ch / 2 + 4}" text-anchor="middle">${m.nr}</text>`;
      if (String(m.id) === String(nid)) handle = `<rect class="gs-handle" x="${x + cw - 4}" y="${y + ch - 4}" width="7" height="7"/>`;
    });
    let heads = `<rect class="gs-head" x="${pad}" y="${gridTop}" width="${rnw}" height="${hh}"/>`;
    for (let c = 0; c < cols; c++) heads += `<rect class="gs-head" x="${pad + rnw + c * cw}" y="${gridTop}" width="${cw}" height="${hh}"/><text class="gs-head-text" x="${pad + rnw + c * cw + cw / 2}" y="${gridTop + 14}" text-anchor="middle">${colLetter(c)}</text>`;
    for (let r = 0; r < rows; r++) heads += `<rect class="gs-head" x="${pad}" y="${gridTop + hh + r * ch}" width="${rnw}" height="${ch}"/><text class="gs-head-text" x="${pad + rnw / 2}" y="${gridTop + hh + r * ch + ch / 2 + 3}" text-anchor="middle">${r + 1}</text>`;
    const doneN = doneCount() + (opts && opts.printing != null && !isDone(opts.printing) ? 1 : 0);
    const nextCell = nid != null ? colLetter(ms.findIndex(m => String(m.id) === String(nid)) % cols) + (Math.floor(ms.findIndex(m => String(m.id) === String(nid)) / cols) + 1) : '';
    const fxText = nid != null ? `${nextCell}  fx  =MISJA(${byId(nid).nr})` : `fx  =GOTOWE(${N})`;
    return `<svg class="gridsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Postęp: ${doneN} z ${N} komórek wypełnionych">
      <text class="gs-fx" x="${pad + 2}" y="${fxh - 8}">${fxText}</text>
      ${heads}${cells}${handle}
      <text class="stack-label" x="${W / 2}" y="${H - 8}" text-anchor="middle">wypełnione ${doneN} z ${N}</text>
    </svg>`;
  }

  /* ---------- Widoki ---------- */
  function viewHome() {
    const ms = missions(); const nid = nextId(); const next = nid != null ? byId(nid) : null; const dn = doneCount();
    const greet = name() ? `Cześć, <span class="hero-name">${esc(name())}</span>.` : 'Cześć.';
    let lead, cta;
    if (dn === 0) { lead = `Przed Tobą ${ms.length} misji. Każda uczy jednej rzeczy w Arkuszach Google i wypełnia jedną komórkę. Zaczynamy od rozruchu.`; }
    else if (next) { lead = `Masz wypełnione ${dn} z ${ms.length} komórek. Następna misja: <strong>${esc(next.title)}</strong>.`; }
    else { lead = `Wszystkie ${ms.length} komórek wypełnionych. Arkusz gotowy. Niezbędnik zostaje z Tobą.`; }
    cta = next ? `<a class="btn primary" href="#/misja/${next.id}">${dn === 0 ? 'Zacznij misję ' + next.nr : 'Następna misja ' + next.nr}</a>` : `<a class="btn primary" href="#/niezbednik">Otwórz Niezbędnik</a>`;
    const nameCard = name() ? '' : `<div class="card" style="margin-bottom:1.5rem"><label for="name-in">Jak mam do Ciebie mówić?</label><div class="btn-row" style="margin-top:0"><input id="name-in" type="text" maxlength="30" placeholder="Twoje imię albo ksywka" style="max-width:280px"><button class="btn" type="button" data-act="save-name">Zapisz</button></div><p class="small muted" style="margin-top:.6rem">Imię zostaje tylko w tej przeglądarce. Nikomu go nie wysyłamy.</p></div>`;
    const row = m => {
      const done = isDone(m.id), unlocked = isUnlocked(m.id), isNext = String(m.id) === String(nid);
      const cls = 'mission-row' + (done ? ' done' : '') + (isNext ? ' next' : '') + (!unlocked ? ' locked' : '');
      const tag = done ? '<span class="tag ok">zaliczona</span>' : isNext ? '<span class="tag hot">następna</span>' : !unlocked ? '<span class="tag">po kolei</span>' : '';
      const fresh = P.nowa(m, state) ? '<span class="tag new">nowa</span> ' : P.odswiezona(m, state) ? '<span class="tag new">nowe triki</span> ' : '';
      const inner = `${badge(m.nr, done ? 'done' : isNext ? 'next' : '')}<span><span class="title">${esc(m.title)}</span><br><span class="sub">${esc(m.subtitle)}</span></span><span class="meta">${m.minutes} min<br>${fresh}${tag}</span>`;
      return unlocked ? `<li><a class="${cls}" href="#/misja/${m.id}">${inner}</a></li>` : `<li><div class="${cls}" aria-disabled="true">${inner}</div></li>`;
    };
    // Rozdziały ze spisu. Kurs z jednym rozdziałem bez nazwy wygląda jak dawniej: jedna lista misji.
    const chapters = P.spis(KURS).rozdzialy.filter(r => r.misje.length);
    const list = chapters.length > 1 || (chapters[0] && chapters[0].title)
      ? chapters.map((r, i) => `<h2 class="eyebrow chapter-head"><span>Rozdział ${i + 1}: ${esc(r.title)}</span><span>${r.misje.filter(m => isDone(m.id)).length} / ${r.misje.length}</span></h2><ol class="mission-list">${r.misje.map(row).join('')}</ol>`).join('')
      : `<h2 class="eyebrow" style="font-size:.85rem">Misje, po kolei</h2><ol class="mission-list">${ms.map(row).join('')}</ol>`;
    return `<section class="hero"><div><h1>${greet}</h1><p class="lead">${lead}</p><div class="btn-row">${cta}<a class="btn ghost" href="#/niezbednik">Niezbędnik</a></div></div><div class="stack-wrap">${gridSVG({ printing: justPrinted })}</div></section>
      ${nameCard}
      ${list}`;
  }

  /* Wersje do wyboru: window.ARKUSZE.wersje[id misji] = { a: {...}, b: {...} }. Wersja nadpisuje pola misji
     i jest pod adresem #/misja/<id>/<wersja>. Pasek nad misją przełącza wersje. Tymczasowe, na czas wyboru. */
  function wersjeHTML(base, W, v) {
    const link = (key, label) => `<a class="${(key || null) === v ? 'on' : ''}" href="#/misja/${base.id}${key ? '/' + key : ''}">${esc(label)}</a>`;
    const opis = v ? W[v].wersja.opis : 'Obecna wersja misji, żeby było z czym porównać.';
    return `<div class="wersje"><span class="eyebrow">Wersje do wyboru</span><nav aria-label="Wersje misji">${link(null, 'Obecna')}${Object.keys(W).map(k => link(k, k.toUpperCase() + '. ' + W[k].wersja.nazwa)).join('')}</nav><p class="small muted">${md(opis)}</p></div>`;
  }

  function viewMission(id, ver) {
    const base = byId(id);
    if (!base) return `<div class="card"><h1>Nie ma takiej misji</h1><p><a href="#/">Wróć do listy misji</a>.</p></div>`;
    const W = (A.wersje || {})[base.id] || null, v = W && ver && W[ver] ? ver : null;
    const m = v ? Object.assign({}, base, W[v]) : base;
    const done = isDone(m.id);
    const head = `<header class="mission-head">${badge(m.nr, done ? 'done' : 'next')}<div><span class="eyebrow">Misja ${m.nr}${chapterTitle(m) ? ' · ' + esc(chapterTitle(m)) : ''}</span><h1>${esc(m.title)}</h1><p class="muted" style="margin:0">${esc(m.subtitle)}</p><div class="meta-row"><span class="tag">około ${m.minutes} min</span><span class="tag hot">${esc(m.technique)}</span>${done ? `<span class="tag ok">zaliczona ${fmtDate(state.done[m.id])}</span>` : ''}</div></div></header>`;
    if (!isUnlocked(m.id)) {
      const nid = nextId();
      return head + `<div class="callout note"><p><strong>Ta misja czeka na swoją kolej.</strong> Każda korzysta z poprzedniej, dlatego idziemy po kolei. Teraz jest misja ${byId(nid).nr}: <a href="#/misja/${nid}">${esc(byId(nid).title)}</a>.</p></div>`;
    }
    if (!state.seen[m.id] || P.odswiezona(m, state)) { state.seen[m.id] = Date.now(); save(); } // znika plakietka „nowa” albo „nowe triki”
    const st = state.steps[m.id] || {};
    const sec = (title, inner, extra) => inner ? `<section class="section ${extra || ''}"><h2>${title}</h2>${inner}</section>` : '';
    // Ramka „Kto tego używa naprawdę”: jedno-dwa zdania o tym, kto w prawdziwej pracy robi to, czego uczy misja.
    const real = m.realWorld ? `<div class="callout real"><p><span class="real-label">Kto tego używa naprawdę</span>${md(m.realWorld)}</p></div>` : '';
    const ctx = { mid: m.id, st, n: 0, key: m.id + ':' + (v || '') };
    const why = sec('Po co to', blocksHTML(m.why, ctx) + real);
    let example = '';
    if (m.example) {
      const sheets = (m.example.sheets || []).map(sheetHTML).join('');
      example = sec('Zobacz, jak to wygląda', `${paras(m.example.intro ? [m.example.intro] : [])}${sheets}${paras(m.example.note ? [m.example.note] : [])}`);
    }
    const steps = m.flow ? '' : blocksHTML([{ steps: m.steps || [] }], ctx);
    const now = m.flow ? m.flow.map(f => sec(esc(f.title), blocksHTML(f.blocks, ctx), f.cls)).join('')
      : sec('Teraz Ty', (m.steps || []).length ? `<p class="muted small">Odhaczaj kroki, gdy je zrobisz. Przycisk <strong>Kopiuj</strong> wkłada formułę do schowka. Potem klikasz komórkę w Arkuszu i wciskasz <kbd>Ctrl</kbd> + <kbd>V</kbd>.</p>${steps}` : '');
    const check = sec('Po czym poznasz, że wyszło', m.check ? `<ul class="checks">${m.check.map(c => `<li>${md(c)}</li>`).join('')}</ul>` : '');
    const variants = sec('Spróbuj też', m.variants ? `<p class="muted small">Małe zmiany tej samej sztuczki. Jedna naraz, patrz, co się zmienia.</p>${m.variants.map(v => typeof v === 'string' ? copyBlock(v, 'wariant') : `<div class="variant">${v.text ? `<p>${md(v.text)}</p>` : ''}${v.copy ? copyBlock(v.copy, 'wariant') : ''}</div>`).join('')}` : '');
    const solo = sec('Teraz bez ściągi', m.solo ? `${m.solo.kto === 'kratek' ? chatHTML([{ k: 'kratek', t: m.solo.text }]) : paras([m.solo.text])}${m.solo.hints ? `<details><summary>Podpowiedzi, gdyby się zacięło</summary><ul>${m.solo.hints.map(h => `<li>${md(h)}</li>`).join('')}</ul></details>` : ''}` : '');
    let disc = '';
    if (m.discovery) {
      const d = typeof m.discovery === 'string' ? { text: m.discovery } : m.discovery;
      disc = sec('Odkrycie', `<p>Na koniec każdej misji jedna rzecz, która otwiera nowe drzwi.</p><p>${md(d.text)}</p>${d.copy ? copyBlock(d.copy, 'odkrycia') : ''}`);
    }
    const parent = m.parent ? `<div class="callout"><p><strong>Pokaż rodzicowi.</strong> ${md(m.parent)}</p></div>` : '';
    let finish;
    if (!done) {
      finish = `<div class="card finish"><h2>Zaliczasz misję?</h2><p class="muted">Zaliczaj, gdy zrobisz ćwiczenie w prawdziwym Arkuszu, nie tylko przeczytasz.</p><button class="btn primary" type="button" data-act="finish" data-m="${m.id}">Zaliczam misję ${m.nr}</button></div>`;
    } else {
      const after = missions()[m.nr + 1];
      const kopia = justPrinted != null && P.czasNaKopie() ? '<p class="small" style="margin:0 auto 1rem">Od ostatniej kopii przybyło kilka misji. <a href="../#rodzina">Zrób kopię kodu zapisu</a>, zajmie dziesięć sekund.</p>' : '';
      finish = `<div class="card finish done">${justPrinted != null && String(justPrinted) === String(m.id) ? `<div class="stack-wrap">${gridSVG({ printing: m.id })}</div>` : ''}<h2>Misja ${m.nr} zaliczona</h2><p class="muted">Komórka wypełniona. ${after ? 'Następna czeka, ale nie musi być dziś.' : 'To była ostatnia komórka. Arkusz gotowy.'}</p>${kopia}<div class="btn-row" style="justify-content:center">${after ? `<a class="btn primary" href="#/misja/${after.id}">Misja ${after.nr}: ${esc(after.title)}</a>` : ''}<a class="btn ghost" href="#/">Lista misji</a><button class="btn ghost small" type="button" data-act="unfinish" data-m="${m.id}">Cofnij zaliczenie</button></div></div>`;
    }
    return head + (W ? wersjeHTML(base, W, v) : '') + why + (m.flow ? '' : example) + now + check + variants + solo + disc + parent + finish;
  }

  function viewNiezbednik() {
    const nid = nextId();
    const cards = A.cards.filter(c => byId(c.mission)).sort((a, b) => byId(a.mission).nr - byId(b.mission).nr).map(c => {
      const nr = byId(c.mission).nr;
      const open = podglad() || state.unlockAll || isDone(c.mission) || String(c.mission) === String(nid);
      if (!open) return `<article class="tcard locked"><span class="eyebrow">Misja ${nr}</span><h2>${esc(c.title)}</h2><p class="when">Odblokujesz w misji ${nr}.</p></article>`;
      return `<article class="tcard"><span class="eyebrow">Misja ${nr}</span><h2>${esc(c.title)}</h2><p class="when">${md(c.when)}</p>${c.copy ? copyBlock(c.copy, c.title) : ''}${c.more ? `<p class="small muted" style="margin:0">${md(c.more)}</p>` : ''}<button class="btn ghost small share" type="button" data-share="${esc(c.id)}">Udostępnij kartę</button></article>`;
    }).join('');
    return `<h1>Niezbędnik</h1><p class="lead muted" style="max-width:60ch">Wszystkie formuły i ścieżki w menu z misji w jednym miejscu. Wracaj tu, gdy nie pamiętasz, jak coś zrobić. Karty odblokowują się razem z misjami.</p><div class="btn-row" style="margin-bottom:1.5rem"><button class="btn ghost small" type="button" onclick="window.print()">Drukuj ściągę</button></div><div class="cards">${cards}</div>`;
  }

  function viewRodzic() {
    const P = A.parent || {};
    const intro = paras(P.intro);
    const rows = missions().map(m => `<tr><td><strong>${m.nr}. ${esc(m.title)}</strong><br><span class="small muted">${esc(m.technique)}</span></td><td>${md(m.forParent && m.forParent.teaches || '')}</td><td>${md(m.forParent && m.forParent.ask || '')}</td></tr>`).join('');
    const table = `<div class="table-wrap"><table><thead><tr><th>Misja</th><th>Czego uczy</th><th>O co zapytać po misji</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    const sections = (P.sections || []).map(s => `<section class="section"><h2>${esc(s.title)}</h2>${s.html || paras(s.paras)}${s.table ? table : ''}</section>`).join('');
    const controls = `<section class="section"><h2>Ustawienia dla rodzica</h2><div class="card"><label class="switch"><input type="checkbox" data-act="unlock-all" ${state.unlockAll ? 'checked' : ''}> Odblokuj wszystkie misje naraz (domyślnie idą po kolei)</label><p class="small muted" style="margin:.8rem 0 0">Dotyczy domownika, który teraz siedzi przy komputerze${name() ? ` (${esc(name())})` : ''}. Domownicy, linki-zakładki i kod zapisu całej Akademii są na stronie startowej, w <a href="../#rodzina">Rodzina i kopia</a>.</p></div></section>
      <section class="section"><h2>Zmiana hasła</h2><div class="card"><div class="field"><label for="pw-new">Nowe hasło</label><input id="pw-new" type="text" maxlength="40" placeholder="nowe hasło" autocomplete="off" spellcheck="false"></div><button class="btn" type="button" data-act="pw-line">Pokaż linię do wklejenia</button><div id="pw-out"></div></div></section>`;
    return `<h1>${esc(P.title || 'Dla rodzica')}</h1>${intro}${sections}${controls}`;
  }

  function viewUstawienia() {
    return `<h1>Ustawienia</h1>
      <section class="section"><div class="card"><div class="field"><label for="name-in">Imię albo ksywka</label><input id="name-in" type="text" maxlength="30" value="${esc(name())}" placeholder="Jak mam do Ciebie mówić?"></div><button class="btn" type="button" data-act="save-name">Zapisz imię</button><p class="small muted" style="margin:.8rem 0 0">Imię jest wspólne dla wszystkich kursów Akademii.</p></div></section>
      <section class="section"><h2>Kopia postępu</h2><p class="muted">Postęp żyje w tej przeglądarce. Kod zapisu przenosi go na inny komputer albo odzyskuje po wyczyszczeniu przeglądarki. Jeden kod obejmuje wszystkie kursy i wszystkich domowników.</p><div class="card"><a class="btn small" href="../#rodzina">Kod zapisu i domownicy</a></div></section>
      <section class="section"><h2>Hasło</h2><div class="card"><p class="muted">Ta przeglądarka pamięta, że hasło zostało już wpisane. Zablokuj, jeśli chcesz, żeby strona zapytała o nie przy następnym otwarciu. Blokada dotyczy obu kursów i strony startowej.</p><button class="btn ghost small" type="button" data-act="lock">Zablokuj stronę</button></div></section>
      <section class="section"><h2>Od nowa</h2><div class="card"><p class="muted">Kasuje zaliczone misje i odhaczone kroki tego kursu${name() ? ` dla: ${esc(name())}` : ''}. Inne kursy i inni domownicy zostają.</p><button class="btn ghost small" type="button" data-act="reset">Wyzeruj postęp</button></div></section>`;
  }

  /* ---------- Kopiowanie ---------- */
  function copyText(text, btn, msg) {
    const ok = () => { if (btn) { const old = btn.textContent; btn.textContent = 'Skopiowano'; btn.classList.add('did'); setTimeout(() => { btn.textContent = old; btn.classList.remove('did'); }, 1600); } toast(msg || 'Skopiowane. Kliknij komórkę w Arkuszu i wciśnij Ctrl + V.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(ok, () => fallback()); } else { fallback(); }
    function fallback() {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.left = '-9999px'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { toast('Nie udało się skopiować. Zaznacz tekst i użyj Ctrl + C.'); }
      document.body.removeChild(ta);
    }
  }

  /* ---------- Zdarzenia ---------- */
  main.addEventListener('click', e => {
    const opt = e.target.closest('[data-opt]');
    if (opt) {
      const q = opt.closest('[data-quiz]'), dobra = opt.getAttribute('data-opt') === '1';
      opt.classList.add(dobra ? 'right' : 'wrong');
      q.querySelector('.q-nie').classList.toggle('hidden', dobra);
      if (dobra) { q.querySelector('.q-why').classList.remove('hidden'); q.querySelectorAll('.opt').forEach(b => { b.disabled = true; }); }
      return;
    }
    const pl = e.target.closest('[data-play]');
    if (pl) {
      const key = pl.getAttribute('data-play'), p = zabawySpec[key], z = zabawy[key];
      const cell = e.target.closest('[data-play-cell]'); if (cell) { playKlik(key, cell.getAttribute('data-play-cell')); return; }
      const part = e.target.closest('[data-play-part]');
      if (part) { const i = +part.getAttribute('data-play-part'); z.czesc = i; z.sel = p.wynik + '2'; z.anim = null; z.msg = p.rozbierz.czesci[i].d; playOdswiez(key); return; }
      if (e.target.closest('[data-play-reset]')) { delete zabawy[key]; playOdswiez(key); return; }
      if (e.target.closest('[data-play-fill]')) {
        const last = p.rows.length + 1;
        if (z.doWiersza >= last) { z.doWiersza = 2; z.sel = p.wynik + '2'; z.anim = null; z.msg = p.start || ''; playOdswiez(key); return; }
        // Formuła zjeżdża wiersz po wierszu, a pasek fx pokazuje, jak zmienia się numer wiersza.
        clearInterval(z.timer);
        z.timer = setInterval(() => {
          if (!main.querySelector(`[data-play="${CSS.escape(key)}"]`)) { clearInterval(z.timer); return; }
          z.doWiersza++; z.sel = p.wynik + z.doWiersza; z.anim = z.doWiersza; z.czesc = null;
          if (z.doWiersza >= last) { clearInterval(z.timer); z.msg = (p.komunikat && p.komunikat.zjechala) || ''; }
          playOdswiez(key);
        }, 450);
        return;
      }
      return;
    }
    const cp = e.target.closest('[data-copy]');
    if (cp) { copyText(cp.getAttribute('data-copy'), cp); return; }
    const sh = e.target.closest('[data-share]');
    if (sh) { copyText(new URL('../karta/?k=' + KURS + '.' + sh.getAttribute('data-share'), location.href).href, sh, 'Link do karty skopiowany. Otwiera się bez hasła, możesz go komuś wysłać.'); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.getAttribute('data-act');
    if (podglad() && (act === 'reset' || act === 'save-name')) {
      toast('Tryb podglądu. Tutaj nic się nie zapisuje.'); return;
    }
    if (act === 'save-name') {
      const v = ($('#name-in').value || '').trim().slice(0, 30); P.zmienImie(P.aktywny().id, v); naglowek(); toast(v ? `Zapisane. Cześć, ${v}.` : 'Imię wyczyszczone.'); render(); return;
    }
    if (act === 'finish') {
      const id = b.getAttribute('data-m'); state.done[id] = Date.now(); justPrinted = id; save(); render(); return;
    }
    if (act === 'unfinish') {
      const id = b.getAttribute('data-m'); delete state.done[id]; justPrinted = null; save(); toast('Cofnięte. Misja znów jest otwarta.'); render(); return;
    }
    if (act === 'pw-line') {
      const v = ($('#pw-new').value || '').trim();
      if (!v) { toast('Wpisz nowe hasło.'); return; }
      if (!window.BRAMKA) { toast('Bramka nie jest wczytana.'); return; }
      // Sam skrót, bez hasła obok: ta linia trafia do publicznego repozytorium.
      const line = `  var HASH_UCZEN   = '${window.BRAMKA.hash(v)}';`;
      $('#pw-out').innerHTML = `<p class="small muted" style="margin:1rem 0 0">Wklej tę linię w pliku <code>js/gate.js</code> (ten sam plik obsługuje oba kursy i stronę startową), w miejsce linii zaczynającej się od <code>var HASH_UCZEN</code>. Hasło podglądu siedzi linijkę niżej, w <code>HASH_PODGLAD</code>. Po zmianie każdy wpisuje nowe hasło jeszcze raz.</p>` + copyBlock(line, 'linia z hasłem');
      return;
    }
    if (act === 'lock') {
      if (window.BRAMKA) window.BRAMKA.zamknij();
      location.reload(); return;
    }
    if (act === 'reset') {
      if (confirm('Na pewno wyzerować postęp tego kursu? Imię i inne kursy zostaną.')) { P.wyzeruj(KURS); state = P.stan(KURS); toast('Wyzerowane.'); render(); } return;
    }
  });
  main.addEventListener('change', e => {
    const step = e.target.closest('[data-step]');
    if (step) {
      const mid = step.getAttribute('data-m'); state.steps[mid] = state.steps[mid] || {}; state.steps[mid][step.getAttribute('data-step')] = step.checked; save();
      step.closest('.step').classList.toggle('done', step.checked); return;
    }
    if (e.target.matches('[data-act="unlock-all"]')) {
      if (podglad()) { e.target.checked = true; toast('W trybie podglądu wszystkie misje i tak są otwarte.'); return; } state.unlockAll = e.target.checked; save(); toast(state.unlockAll ? 'Wszystkie misje odblokowane.' : 'Misje znów idą po kolei.'); }
  });
  main.addEventListener('input', e => {
    const inp = e.target.closest('[data-play-in]'); if (!inp) return;
    const key = inp.closest('[data-play]').getAttribute('data-play'), p = zabawySpec[key], z = zabawy[key];
    const a = inp.getAttribute('data-play-in'), ad = adres(a), t = inp.value.trim();
    z.raw[a] = inp.value; z.v[a] = t === '' ? 0 : Number(t.replace(/\s/g, '').replace(',', '.'));
    z.sel = a; z.czesc = null; z.anim = null;
    const w = playWiersz(z, p, ad.n), ok = playWypelniona(z, ad.n);
    z.msg = p.komunikat && p.komunikat.zmiana ? p.komunikat.zmiana(ad.n, w, ok ? p.licz(w) : null, ok) : '';
    playOdswiez(key);
  });
  main.addEventListener('focusin', e => {
    const inp = e.target.closest('[data-play-in]'); if (!inp) return;
    const key = inp.closest('[data-play]').getAttribute('data-play'), z = zabawy[key];
    if (z && z.sel !== inp.getAttribute('data-play-in')) playKlik(key, inp.getAttribute('data-play-in'));
  });
  main.addEventListener('keydown', e => {
    const cell = e.target.closest && e.target.closest('[data-play-cell]');
    if (cell && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playKlik(cell.closest('[data-play]').getAttribute('data-play'), cell.getAttribute('data-play-cell')); return; }
    if (e.key === 'Enter' && e.target.id === 'name-in') { e.preventDefault(); $('[data-act="save-name"]').click(); }
  });

  /* ---------- Router ---------- */
  function render() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!state) return; // treść jeszcze się wczytuje
    const view = parts[0] || 'home';
    // Stary link z numerem misji (#/misja/3): podmieniamy na stałą nazwę.
    if (view === 'misja' && byId(parts[1]) && parts[1] !== byId(parts[1]).id) { parts[1] = byId(parts[1]).id; history.replaceState(null, '', '#/misja/' + parts[1]); }
    let html, navKey = view;
    if (view === 'misja') { html = viewMission(parts[1], parts[2]); navKey = 'home'; }
    else if (view === 'niezbednik') html = viewNiezbednik();
    else if (view === 'rodzic') html = viewRodzic();
    else if (view === 'ustawienia') html = viewUstawienia();
    else { html = viewHome(); navKey = 'home'; }
    main.innerHTML = html;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.getAttribute('data-nav') === navKey));
    document.title = view === 'misja' && byId(parts[1]) ? `Misja ${byId(parts[1]).nr}: ${byId(parts[1]).title} · Akademia Arkuszy` : 'Akademia Arkuszy';
    window.scrollTo(0, 0);
    if (justPrinted != null && !(view === 'misja' || view === 'home')) justPrinted = null;
  }
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/misja')) justPrinted = null; render(); });

  /* ---------- Start ---------- */
  // Przycisk z imieniem w nagłówku, gdy domowników jest kilku: klik pyta od nowa, kto się uczy.
  function naglowek() {
    const stary = $('.top .kto-chip'); if (stary) stary.remove();
    const nav = $('.top .nav'); if (nav) nav.insertAdjacentHTML('beforeend', P.przycisk());
  }
  function startuj() {
    state = P.stan(KURS);
    naglowek();
    render();
  }
  // Najpierw bramka i pytanie, kto się uczy (postep.js), potem treść kursu z listy w js/kursy.js.
  P.gotowe(() => P.tresc(KURS).then(startuj, err => {
    main.innerHTML = `<div class="card"><h1>Nie udało się wczytać kursu</h1><p>${esc(err.message)} Odśwież stronę.</p></div>`;
  }));
})();
