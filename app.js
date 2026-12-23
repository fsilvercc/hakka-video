/* 客語影音學習站｜頁面程式（一般不需要改；內容請改 data.js） */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 看過紀錄（存在瀏覽器） ----------
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('hakka_seen') || '{}'); } catch (e) { return {}; } },
    set(k) { try { const o = store.get(); o[k] = 1; localStorage.setItem('hakka_seen', JSON.stringify(o)); } catch (e) { } },
  };

  // ---------- Google 試算表（選用） ----------
  function parseCSV(text) {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += c;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    const head = (rows.shift() || []).map(h => h.trim());
    return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  }
  const findSeries = name => SERIES.find(s => s.name === name || s.id === name || ('系列' + '一二三四五六七八九十'[SERIES.indexOf(s)]) === name);
  const epNum = v => { const m = String(v).match(/\d+/); return m ? +m[0] : 0; };
  async function loadSheets() {
    const jobs = [];
    if (SHEETS.vocab) jobs.push(fetch(SHEETS.vocab).then(r => r.text()).then(t => {
      const rows = parseCSV(t), touched = new Set();
      rows.forEach(r => {
        const s = findSeries(r['系列']); if (!s) return;
        const ep = s.episodes.find(e => e.n === epNum(r['集數'])); if (!ep) return;
        if (!touched.has(ep)) { ep.vocab = []; touched.add(ep); }
        ep.vocab.push([r['客語'], r['華語'], r['拼音'], r['類別'], r['備註']]);
      });
    }).catch(() => { }));
    if (SHEETS.measure) jobs.push(fetch(SHEETS.measure).then(r => r.text()).then(t => {
      const rows = parseCSV(t), touched = new Set();
      rows.forEach(r => {
        const s = findSeries(r['系列']); if (!s) return;
        const ep = s.episodes.find(e => e.n === epNum(r['集數'])); if (!ep) return;
        if (!touched.has(ep)) { ep.measure = []; touched.add(ep); }
        ep.measure.push([r['量詞'], r['華語'], r['常搭配'], r['拼音']]);
      });
    }).catch(() => { }));
    await Promise.all(jobs);
  }

  // ---------- 小元件 ----------
  const video = (id, cover, title) => `<div class="video" data-yt="${esc(id)}">
    <button aria-label="播放 ${esc(title)}"><img src="${esc(cover)}" alt=""><span></span></button></div>`;
  function bindVideos(onPlay) {
    app.querySelectorAll('.video').forEach(v => v.querySelector('button').addEventListener('click', () => {
      v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.yt}?autoplay=1&rel=0" title="影片" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      onPlay && onPlay();
    }));
  }
  const epCard = (s, e, seen) => `<a class="card" href="#/${s.id}/e${e.n}">
      ${seen[s.id + 'e' + e.n] ? '<span class="done">已看過</span>' : ''}
      <img src="${esc(e.cover || s.cover)}" alt="" loading="lazy">
      <div class="body"><div class="s">第 ${e.n} 集</div><div class="t">${esc(e.title)}</div>
      ${e.zh !== e.title ? `<div class="s">${esc(e.zh)}</div>` : ''}</div></a>`;
  const lineHTML = l => `<div class="line"><div class="hk"><span class="tag k">客</span>${esc(l[0])}</div><div class="zh"><span class="tag z">華</span>${esc(l[1])}</div></div>`;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- 頁面 ----------
  function home() {
    const seen = store.get(); const s0 = SERIES[0];
    app.innerHTML = `
      <section class="hero">
        <div><span class="pill red">${esc(SITE.school)}</span>
          <h1>${esc(SITE.title)}</h1>
          <p>用動畫學客語：跟著夏茉老師和布魯斯，在生活情境裡聽、念、用客語。每集都有華客雙語字幕、詞彙表和小測驗。</p>
          <a class="btn orange" href="#/${s0.id}">從「${esc(s0.name)}」開始 →</a></div>
        <img src="${esc(s0.cover)}" alt="${esc(s0.name)}">
      </section>
      <h2>影片系列</h2>
      <div class="grid">
        ${SERIES.map((s, i) => {
          const n = s.episodes.filter(e => seen[s.id + 'e' + e.n]).length;
          return `<a class="card" href="#/${s.id}"><img src="${esc(s.cover)}" alt="" loading="lazy">
            <div class="body"><div class="s">系列${'一二三四五六七八九十'[i]}・${esc(s.accent)}・${s.episodes.length} 集</div>
            <div class="t">${esc(s.name)}</div><div class="s">已看 ${n} / ${s.episodes.length} 集</div></div></a>`;
        }).join('')}
        <div class="card" style="cursor:default"><div class="coming">更多系列製作中</div>
          <div class="body"><div class="t">敬請期待</div><div class="s">新影片上架後會出現在這裡</div></div></div>
      </div>`;
  }

  function series(s) {
    const seen = store.get(); const i = SERIES.indexOf(s);
    app.innerHTML = `
      <div class="crumb"><a href="#/">首頁</a> › 系列${'一二三四五六七八九十'[i]}</div>
      <img class="banner" src="${esc(s.banner || s.cover)}" alt="${esc(s.name)}">
      <div class="panel"><h2>系列簡介</h2><p>${esc(s.intro)}</p>
        <ul class="facts">${s.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
      ${s.playlist ? `<div class="panel"><h2>全系列播放清單</h2><div class="video"><iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${esc(s.playlist)}" title="播放清單" allowfullscreen></iframe></div></div>` : ''}
      <h2>${s.episodes.length} 集一覽</h2>
      <div class="grid">${s.episodes.map(e => epCard(s, e, seen)).join('')}</div>
      <div class="panel"><h2>製作群</h2><div class="credits">${s.credits.map(c => `<b>${esc(c[0])}</b><span>${esc(c[1])}</span>`).join('')}</div></div>`;
  }

  function episode(s, e) {
    const eps = s.episodes, k = eps.indexOf(e), prev = eps[k - 1], next = eps[k + 1];
    const tabs = [];
    if (e.vocab && e.vocab.length) tabs.push(['vocab', e.vocabTitle || '本集詞彙'], ['flash', '閃卡練習']);
    if (e.measure) tabs.push(['measure', '量詞']);
    if (e.lines || e.pattern || e.proverb) tabs.push(['lines', '句型']);
    tabs.push(['quiz', '小測驗']);
    app.innerHTML = `
      <div class="crumb"><a href="#/">首頁</a> › <a href="#/${s.id}">${esc(s.name)}</a> › 第 ${e.n} 集</div>
      <div class="ep-head"><span class="epno">第${e.n}集</span><h1>${esc(e.title)}</h1></div>
      <div><span class="pill gold">客語・${esc(s.accent)}</span> <span class="pill line">${esc(e.tag || '')}</span></div>
      <div class="ep-grid">
        <div>${video(e.yt, e.cover || s.cover, e.title)}
          <div class="panel"><h2>本集重點</h2><p>${esc(e.summary)}</p>
          <a class="muted" href="https://youtu.be/${esc(e.yt)}" target="_blank" rel="noopener">在 YouTube 開啟 ↗</a></div></div>
        <div class="side"><div class="panel">
          <div class="tabs">${tabs.map((t, i) => `<button data-t="${t[0]}" class="${i ? '' : 'on'}">${t[1]}</button>`).join('')}</div>
          <div id="tab"></div></div></div>
      </div>
      <div class="nav-ep">
        ${prev ? `<a class="btn ghost" href="#/${s.id}/e${prev.n}">← 第${prev.n}集 ${esc(prev.title)}</a>` : `<a class="btn ghost" href="#/${s.id}">← 回系列頁</a>`}
        ${next ? `<a class="btn" href="#/${s.id}/e${next.n}">第${next.n}集 ${esc(next.title)} →</a>` : `<a class="btn" href="#/${s.id}">回系列頁 →</a>`}
      </div>`;
    bindVideos(() => store.set(s.id + 'e' + e.n));
    const show = t => {
      app.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      const box = $('#tab');
      if (t === 'vocab') box.innerHTML = vocabTable(e.vocab);
      if (t === 'measure') box.innerHTML = `<table><tr><th>量詞</th><th>華語</th><th>常搭配</th><th>拼音</th></tr>${e.measure.map(m => `<tr><td class="hk">${esc(m[0])}</td><td>${esc(m[1])}</td><td>${esc(m[2])}</td><td class="py">${esc(m[3] || '—')}</td></tr>`).join('')}</table>
        <p class="muted" style="font-size:13px">拼音標「—」的量詞待老師確認後補上。</p>`;
      if (t === 'lines') box.innerHTML = (e.pattern ? `<div class="muted">萬用句型四步驟</div><div class="pattern">${e.pattern.map(p => `<span>${esc(p)}</span>`).join('')}</div>` : '')
        + (e.lines || []).map(lineHTML).join('')
        + (e.proverb ? `<h2 style="margin-top:16px">客家俗諺</h2>${lineHTML(e.proverb)}` : '');
      if (t === 'flash') flash(box, e.vocab);
      if (t === 'quiz') quiz(box, s, e);
    };
    app.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.t)));
    show(tabs[0][0]);
  }

  function vocabTable(v) {
    const hasPy = v.some(x => x[2]); const hasCat = false;
    return `<table><tr><th>客語</th><th>華語</th>${hasPy ? '<th>拼音</th>' : ''}${hasCat ? '<th>類別</th>' : ''}</tr>
      ${v.map(x => `<tr><td class="hk">${esc(x[0])}</td><td>${esc(x[1])}</td>${hasPy ? `<td class="py">${esc(x[2] || '')}${x[4] ? `<div class="note">${esc(x[4])}</div>` : ''}</td>` : ''}${hasCat ? `<td>${esc(x[3] || '')}</td>` : ''}</tr>`).join('')}</table>`;
  }

  function flash(box, v) {
    let i = 0, cards = v.slice();
    const draw = () => {
      const c = cards[i];
      box.innerHTML = `<div class="flash"><div class="c" id="fc">
          <div class="f"><div><div class="small">客語</div><div class="big">${esc(c[0])}</div><div class="small">點一下看答案</div></div></div>
          <div class="b"><div><div class="small">華語</div><div class="big">${esc(c[1])}</div><div class="small">${esc(c[2] || '')}</div></div></div></div></div>
        <div class="flash-ctl"><button class="btn ghost" id="fp">←</button><span>${i + 1} / ${cards.length}</span><button class="btn ghost" id="fn">→</button>
        <button class="btn orange" id="fs">洗牌</button></div>`;
      $('#fc').onclick = () => $('#fc').classList.toggle('flip');
      $('#fp').onclick = () => { i = (i - 1 + cards.length) % cards.length; draw(); };
      $('#fn').onclick = () => { i = (i + 1) % cards.length; draw(); };
      $('#fs').onclick = () => { cards = shuffle(cards); i = 0; draw(); };
    };
    draw();
  }

  function buildQuiz(s, e) {
    if (e.quiz) return shuffle(e.quiz).map(q => ({ q: q[0], a: q[1], opts: shuffle(q[2]), hint: '選出正確的量詞' }));
    let pool = e.quizFrom === 'series' ? s.episodes.flatMap(x => (x.n > 1 ? x.vocab || [] : [])) : (e.vocab || []);
    pool = pool.filter(x => x[0] !== x[1]).length >= 4 && e.quizFrom !== 'series' ? pool : pool;
    const items = shuffle(pool).slice(0, Math.min(8, pool.length));
    return items.map((x, k) => {
      const zh2hk = k % 2 === 0;
      const ans = zh2hk ? x[0] : x[1];
      const others = shuffle(pool.filter(y => (zh2hk ? y[0] : y[1]) !== ans)).slice(0, 3).map(y => zh2hk ? y[0] : y[1]);
      return { q: zh2hk ? x[1] : x[0], a: ans, opts: shuffle([ans, ...new Set(others)]), hint: zh2hk ? '這個華語詞，客語怎麼講？' : '這個客語詞是什麼意思？' };
    });
  }

  function quiz(box, s, e) {
    const qs = buildQuiz(s, e); let i = 0, score = 0;
    const draw = () => {
      if (i >= qs.length) {
        const msg = score === qs.length ? '全對！當好！' : score >= qs.length * 0.6 ? '當好，再練一擺會更熟！' : '再看一擺影片，加油！';
        box.innerHTML = `<div class="result"><div class="muted">答對</div><div class="big">${score} / ${qs.length}</div><p>${msg}</p>
          <button class="btn orange" id="again">再玩一次</button></div>`;
        $('#again').onclick = () => quiz(box, s, e); return;
      }
      const q = qs[i];
      box.innerHTML = `<div class="score"><span>第 ${i + 1} 題 / 共 ${qs.length} 題</span><span>答對 ${score}</span></div>
        <div class="bar"><i style="width:${i / qs.length * 100}%"></i></div>
        <div class="muted">${esc(q.hint)}</div><div class="q">${esc(q.q)}</div>
        <div class="opts">${q.opts.map(o => `<button>${esc(o)}</button>`).join('')}</div>`;
      box.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const ok = b.textContent === q.a; if (ok) score++;
        box.querySelectorAll('.opts button').forEach(x => { x.disabled = true; if (x.textContent === q.a) x.classList.add('ok'); });
        if (!ok) b.classList.add('ng');
        setTimeout(() => { i++; draw(); }, ok ? 700 : 1400);
      });
    };
    draw();
  }

  function vocabAll() {
    const rows = [];
    SERIES.forEach((s, si) => s.episodes.forEach(e => {
      (e.vocab || []).forEach(v => rows.push({ s, si, e, hk: v[0], zh: v[1], py: v[2] || '', cat: v[3] || (e.n === 1 ? '生活用語' : ''), note: v[4] || '' }));
      (e.measure || []).forEach(m => rows.push({ s, si, e, hk: m[0], zh: m[1], py: m[3] || '', cat: '量詞', note: m[2] ? '常搭配：' + m[2] : '' }));
    }));
    app.innerHTML = `<div class="crumb"><a href="#/">首頁</a> › 詞彙總表</div><h1>詞彙總表</h1>
      <div class="panel"><div class="filters">
        <select id="fs"><option value="">全部系列</option>${SERIES.map((s, i) => `<option value="${i}">${esc(s.name)}</option>`).join('')}</select>
        <select id="fc"><option value="">全部類別</option>${[...new Set(rows.map(r => r.cat).filter(Boolean))].map(c => `<option>${esc(c)}</option>`).join('')}</select>
        <input id="fq" placeholder="搜尋客語或華語，例如：蕹菜、香蕉">
      </div><div id="vt"></div></div>`;
    const draw = () => {
      const fs = $('#fs').value, fc = $('#fc').value, fq = $('#fq').value.trim();
      const list = rows.filter(r => (fs === '' || r.si == fs) && (!fc || r.cat === fc) && (!fq || (r.hk + r.zh + r.py).includes(fq)));
      $('#vt').innerHTML = `<p class="muted">共 ${list.length} 個詞</p><table><tr><th>客語</th><th>華語</th><th>拼音</th><th>類別</th><th>出處</th></tr>
        ${list.map(r => `<tr><td class="hk">${esc(r.hk)}</td><td>${esc(r.zh)}${r.note ? `<div class="muted" style="font-size:13px">${esc(r.note)}</div>` : ''}</td><td class="py">${esc(r.py)}</td><td>${esc(r.cat)}</td>
          <td><a href="#/${r.s.id}/e${r.e.n}">第${r.e.n}集</a></td></tr>`).join('')}</table>`;
    };
    ['fs', 'fc', 'fq'].forEach(id => $('#' + id).addEventListener('input', draw));
    draw();
  }

  function about() {
    app.innerHTML = `<div class="crumb"><a href="#/">首頁</a> › 關於</div><h1>關於本站</h1>
      <div class="panel"><p>${esc(SITE.title)}收錄${esc(SITE.school)}製作的客語教學動畫，提供學生課堂與在家自學使用。影片皆有華客雙語字幕，每集附詞彙表、閃卡與小測驗。</p>
      <p>客語語音使用客家委員會「客語語音雲」，客語用字與拼音由本校客語老師提供與校對。</p>
      <p>聯絡信箱：<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p></div>`;
  }

  // ---------- 路由 ----------
  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    document.querySelectorAll('nav a').forEach(x => x.classList.toggle('on', x.dataset.nav === (a === 'vocab' || a === 'about' ? a : 'home')));
    let title = SITE.title;
    const s = SERIES.find(x => x.id === a);
    if (a === 'vocab') { vocabAll(); title = '詞彙總表｜' + title; }
    else if (a === 'about') { about(); title = '關於｜' + title; }
    else if (s && b) {
      const e = s.episodes.find(x => 'e' + x.n === b);
      if (e) { episode(s, e); title = `第${e.n}集 ${e.title}｜${s.name}`; } else series(s);
    } else if (s) { series(s); title = s.name + '｜' + title; }
    else home();
    document.title = title; window.scrollTo(0, 0);
  }

  $('#siteTitle').textContent = SITE.title;
  $('#footText').innerHTML = `© ${new Date().getFullYear()} ${esc(SITE.school)}｜<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>`;
  // 瀏覽計數器（hits.sh）：上傳到 GitHub 後才開始計數；在自己電腦預覽（localhost、檔案開啟）不計。
  (function counter() {
    const h = location.hostname;
    if (!h || h === 'localhost' || h.startsWith('127.')) return;
    const key = h + location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
    const q = 'view=today-total&label=today%20%2F%20total&color=e86e28&labelColor=5c3a24&style=flat-square';
    const box = document.createElement('div'); box.className = 'counter';
    box.innerHTML = `<span>網站瀏覽人次</span><a href="https://hits.sh/${key}/" target="_blank" rel="noopener" title="今日 / 累計">
      <img src="https://hits.sh/${key}.svg?${q}" alt="網站瀏覽人次" height="20"></a>`;
    $('.foot').appendChild(box);
  })();
  window.addEventListener('hashchange', route);
  route();
  loadSheets().then(() => { if (SHEETS.vocab || SHEETS.measure) route(); });
})();
