const app = document.querySelector('#app');
const BENCHMARKS = {
  angleshot: { name:'动态点击', task:'Angleshot', values:[350,475,575,675], board:'https://voltaic.gg/leaderboards/scenarios?id=3&trainer=aimlabs' },
  wideshot: { name:'静态点击', task:'Wideshot', values:[650,850,1025,1150], board:'https://voltaic.gg/leaderboards/scenarios?id=6&trainer=aimlabs' },
  verttrack: { name:'精细追踪', task:'Verttrack', values:[1900,2225,2550,2775], board:'https://voltaic.gg/leaderboards/scenarios?id=9&trainer=aimlabs' },
  jettrack: { name:'反应追踪', task:'Jettrack', values:[2000,2300,2600,2825], board:'https://voltaic.gg/leaderboards/scenarios?id=11&trainer=aimlabs' },
  pokeswitch: { name:'快速切换', task:'Pokeswitch', values:[2000,2250,2525,2700], board:'https://voltaic.gg/leaderboards/scenarios?id=15&trainer=aimlabs' },
  boltswitch: { name:'闪避切换', task:'Boltswitch', values:[1950,2225,2500,2700], board:'https://voltaic.gg/leaderboards/scenarios?id=17&trainer=aimlabs' }
};
const RANKS = ['铁牌', '铜牌', '银牌', '金牌'];
const TASKS = [
  { id: 'wideshot', name: '静态点击', en: '静止目标点击', desc: '在分散的静止目标之间快速移动并点击。', ref:BENCHMARKS.wideshot },
  { id: 'angleshot', name: '动态点击', en: '移动目标点击', desc: '快速瞄准并点击短暂出现的移动目标。', ref:BENCHMARKS.angleshot },
  { id: 'verttrack', name: '精细追踪', en: '平稳纵向追踪', desc: '跟随较大的目标平稳上下移动，练习细微修正。', ref:BENCHMARKS.verttrack },
  { id: 'jettrack', name: '反应追踪', en: '多向变速追踪', desc: '跟随目标横纵移动并频繁变向，练习快速修正。', ref:BENCHMARKS.jettrack },
  { id: 'pokeswitch', name: '快速切换', en: '连续目标切换', desc: '在多个分散目标之间快速切换并命中。', ref:BENCHMARKS.pokeswitch },
  { id: 'boltswitch', name: '闪避切换', en: '移动目标切换', desc: '在移动干扰下识别当前目标并快速切换。', ref:BENCHMARKS.boltswitch }
];
const state = { index: -1, results: {}, timers: [], token: 0 };

function clearTimers() {
  state.timers.forEach(id => { clearTimeout(id); clearInterval(id); cancelAnimationFrame(id); });
  state.timers = [];
  state.token++;
}
function later(fn, ms) { const id = setTimeout(fn, ms); state.timers.push(id); return id; }
function el(id) { return document.getElementById(id); }
function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }

function renderWelcome() {
  state.index = -1;
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow">FPS 基础能力测评 · 网页演示版</div>
        <h1>看见你的<br><em>瞄准与反应</em></h1>
        <p class="lead">用几分钟完成 6 项 Aimlabs 风格瞄准测试。每项结束后查看本项段位估计、对应官方门槛与公开排行榜。</p>
  <div class="hero-stats">
          <div class="hero-stat"><strong>06</strong><span>项瞄准测试</span></div>
          <div class="hero-stat"><strong>~05<span style="font-size:12px"> min</span></strong><span>体验时长</span></div>
          <div class="hero-stat"><strong>03</strong><span>瞄准维度参照</span></div>
        </div>
        <button class="primary-btn" id="begin">开始测评 <span class="arrow">→</span></button>
        <p class="privacy-note">只在本页临时计算，不上传数据。桌面鼠标体验较好；公开参考来自 Aimlabs 与 Voltaic 用户，不是青少年常模。</p>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <div class="visual-top"><span>TRAINING RANGE / 01</span><span>1600 × 900</span></div>
        <div class="visual-grid"></div><div class="target target-a"></div><div class="target target-b"></div><div class="target target-c"></div><div class="crosshair"></div>
        <div class="visual-caption">反应速度 · 移动追踪 · 操作控制</div>
      </div>
    </section>
    <div class="info-strip"><strong>对照说明</strong>　瞄准任务是网页内的简化近似测试。它们不是 Aimlabs 官方场景，参照分数用于帮助理解大致区间，不能当作正式 Voltaic 段位或精确高手差距。</div>`;
  el('begin').onclick = startTest;
}

function startTest() {
  clearTimers(); state.results = {}; state.index = 0; renderTask();
}
function taskChrome(task, area, action, helper) {
  return `<div class="task-head"><div><div class="task-label">${task.en}</div><div class="progress-track"><div class="progress-fill" style="width:${(state.index / TASKS.length) * 100}%"></div></div></div><div class="task-progress">${String(state.index + 1).padStart(2, '0')} <span style="color:#566274">/ 06</span></div></div>
    <section class="panel task-card"><div class="task-card-top"><div><h1 class="task-title">${task.name}</h1><p class="task-desc">${task.desc}</p></div><span class="round-badge" id="round-label">准备</span></div>${area}<div class="task-actions"><span class="helper" id="task-helper">${helper || '保持自然节奏，不需要抢答。'}</span><span class="key-guide" id="task-keys"></span></div><div class="task-notice">这是简化网页任务，记录当前页面中的操作表现。</div></section>`;
}
function renderTask() {
  clearTimers();
  const task = TASKS[state.index];
  if (!task) { renderReport(); return; }
  renderTaskInstructions(task);
}
function taskGuide(task) {
  const guides = {
    angleshot: { steps: ['目标会在测试区不同位置短暂出现。', '看到目标后尽快点击；每次命中后目标会换位。', '共 12 次机会，记录命中、误点和命中速度。'], sample: '<div class="guide-sample"><span class="guide-target"></span><span>快速点击出现的目标</span></div>', control: '鼠标左键' },
    wideshot: { steps: ['目标会随机出现在测试区不同位置。', '移动鼠标并点击目标；命中后出现下一个目标。', '共 12 个目标，尽量兼顾速度和准确。'], sample: '<div class="guide-sample"><span class="guide-target"></span><span>静止目标 · 快速移动</span></div>', control: '鼠标左键' },
    verttrack: { steps: ['目标在中间区域平稳上下移动，横向摆动较小。', '提前观察方向，移动鼠标让准星保持在目标附近。', '测试共 12 秒，报告显示目标覆盖率。'], sample: '<div class="guide-sample"><span class="guide-track-target"></span><span class="guide-cross">＋</span><span>平稳跟随上下移动</span></div>', control: '移动鼠标' },
    jettrack: { steps: ['目标会横向和纵向同时移动，并频繁改变方向。', '不要只预判固定路线，持续观察并跟随目标。', '测试共 12 秒，报告显示目标覆盖率。'], sample: '<div class="guide-sample"><span class="guide-track-target"></span><span class="guide-cross">＋</span><span>及时跟随多向变速</span></div>', control: '移动鼠标' },
    pokeswitch: { steps: ['三个圆点中，带青色双圈的是当前目标。', '只点击当前高亮目标；命中后高亮会切换。', '共 12 次切换，点错目标会记录错误。'], sample: '<div class="guide-mapping"><span class="switch-target active" style="position:relative;left:auto;top:auto;transform:none">1</span><span>当前目标</span><span class="switch-target" style="position:relative;left:auto;top:auto;transform:none">2</span><span>其他目标</span></div>', control: '鼠标左键' },
    boltswitch: { steps: ['目标会在多个位置之间快速切换。', '识别青色双圈当前目标并点击；其他目标不要点。', '共 12 次切换，记录命中率和错误次数。'], sample: '<div class="guide-mapping"><span class="switch-target active" style="position:relative;left:auto;top:auto;transform:none">1</span><span>只点高亮目标</span></div>', control: '鼠标左键' }
  };
  return guides[task.id];
}
function renderTaskInstructions(task) {
  const guide = taskGuide(task);
  app.innerHTML = `<div class="task-head"><div><div class="task-label">${task.en} · 操作说明</div><div class="progress-track"><div class="progress-fill" style="width:${(state.index / TASKS.length) * 100}%"></div></div></div><div class="task-progress">${String(state.index + 1).padStart(2, '0')} <span style="color:#566274">/ 06</span></div></div>
    <section class="panel instruction-card"><div class="instruction-heading"><div><div class="task-label">开始前先看规则</div><h1 class="task-title">${task.name}</h1><p class="task-desc">${task.desc}</p></div><span class="instruction-duration">本项约 ${task.id==='track'?'12 秒':task.id==='tap'?'20–30 秒':'10–20 秒'}</span></div>
      <div class="instruction-layout"><div class="instruction-steps"><div class="instruction-subtitle">操作规则</div>${guide.steps.map((step,i)=>`<div class="instruction-step"><span>${String(i+1).padStart(2,'0')}</span><p>${step}</p></div>`).join('')}</div><div class="instruction-example"><div class="instruction-subtitle">操作示意</div>${guide.sample}<div class="instruction-control"><span>操作方式</span><strong>${guide.control}</strong></div></div></div>
      <div class="instruction-footer"><span>读完后再开始；正式计时不会在本页启动。</span><button class="primary-btn" id="start-this-task">开始本项 <span class="arrow">→</span></button></div>
    </section>`;
  el('start-this-task').onclick = () => beginTask(task);
}
function beginTask(task) {
  clearTimers();
  const area = `<div class="task-area" id="stage"><div class="stage-content" id="stage-content"></div><div class="stage-hint" id="stage-hint">${state.index + 1} / 6</div></div>`;
  app.innerHTML = taskChrome(task, area, '', '先看本项说明，再用鼠标开始。');
  const token = state.token;
  const done = result => { if (token !== state.token) return; state.results[task.id] = result; showTaskResult(task,result); };
  if (task.id === 'angleshot') runTap(done, true);
  if (task.id === 'wideshot') runTap(done, false);
  if (task.id === 'verttrack') runTrack(done, false);
  if (task.id === 'jettrack') runTrack(done, true);
  if (task.id === 'pokeswitch') runSwitch(done, false);
  if (task.id === 'boltswitch') runSwitch(done, true);
}
function showTransition() {
  clearTimers();
  const next = state.index + 1;
  if (next >= TASKS.length) { state.index = next; renderReport(); return; }
  const task = TASKS[next];
  app.innerHTML = `<div class="task-head"><div><div class="task-label">下一项测试</div><div class="progress-track"><div class="progress-fill" style="width:${(next / TASKS.length) * 100}%"></div></div></div><div class="task-progress">${String(next + 1).padStart(2, '0')} <span style="color:#566274">/ 06</span></div></div><section class="panel" style="min-height:400px;display:grid;place-items:center;text-align:center;padding:24px"><div><div class="eyebrow" style="justify-content:center">${String(next + 1).padStart(2, '0')} / 06</div><h2 style="font-size:32px;margin:18px 0 8px">${task.name}</h2><p style="color:#8e9aac;font-size:12px;margin-bottom:28px">${task.desc}</p><button class="primary-btn" id="next-task">继续 <span class="arrow">→</span></button></div></section>`;
  el('next-task').onclick = () => { state.index = next; renderTask(); };
}
function showTaskResult(task,result) {
  clearTimers();
  const tier = taskRank(task,result);
  const tracking = task.id.includes('track');
  const value = tracking ? Math.round((result.coverage||0)*100) : Math.round((result.hits/(result.total||1))*100);
  const estimatedScore = estimateVoltaicScore(task,result);
  const next = tier < 3 ? task.ref.values[tier+1] : null;
  const distance = result.rts?.length ? '档位同时参考命中率与中位反应时间' : next === null ? '已达到本网页最高估计档' : `估算分 ${estimatedScore.toLocaleString()} · 下一档门槛 ${next.toLocaleString()}`;
  const metric = tracking ? `目标覆盖率 ${value}%` : `命中率 ${Math.round((result.accuracy ?? value/100)*100)}%（${result.hits}/${result.total} 命中） · 中位反应 ${Math.round(result.median||median(result.rts)||0)} 毫秒`;
  const leaderboard = VOLTAIC_TOP10[task.id] || [];
  const estimate = estimateLeaderboardPosition(task, estimatedScore, leaderboard, tier);
  const rows = leaderboard.map(([player, score], i) => `<tr><td>${i+1}</td><td>${escapeHTML(player)}</td><td>${score.toLocaleString()}</td></tr>`).join('');
  app.innerHTML = `<div class="task-head"><div><div class="task-label">本项结果</div><div class="progress-track"><div class="progress-fill" style="width:${((state.index+1)/TASKS.length)*100}%"></div></div></div><div class="task-progress">${String(state.index+1).padStart(2,'0')} <span style="color:#566274">/ 06</span></div></div><section class="panel task-result-card"><div class="eyebrow">${task.name} · 完成本项</div><h1 class="task-title" style="margin-top:14px">${RANKS[tier]} <span style="color:#8290a2;font-size:17px;font-weight:400">体验版段位估计</span></h1><p class="task-desc">${metric} · ${distance}</p><div class="task-result-reference"><strong>本次成绩与前十名对照</strong><div class="my-board-estimate"><span>你的网页实测</span><strong>${estimate.score.toLocaleString()} 估算分</strong><b>${estimate.label}</b></div><p class="rank-desc">估算分由网页表现按本任务的演示映射线换算，再用 Voltaic 公开门槛判档；不是 Aimlabs 官方成绩或真实排名。</p><div class="leaderboard-scroll"><table class="leaderboard-table"><thead><tr><th>名次</th><th>玩家</th><th>榜单分数</th></tr></thead><tbody>${rows}</tbody></table></div><span class="snapshot-date">Voltaic Aimlabs S3 · 前十静态快照（2026-12-24）· 数据源：<a href="https://aimlab-tracker.saibot.site/benchmarks/voltaic?level=novice" target="_blank" rel="noreferrer">Aimlab Tracker 公开任务榜单</a></span><a href="${task.ref.board}" target="_blank" rel="noreferrer">打开 Voltaic 原始榜单 ↗</a></div><p class="task-notice">网页任务与 Aimlabs 官方场景不同；演示映射按公开门槛与任务难度预设，未用同一批玩家双测验证；段位和名次仅供大致参考。上方前十名为抓取后保存在本地的静态名单，本次运行不会重新抓取。</p><button class="primary-btn" id="continue-after-result">${state.index === TASKS.length-1 ? '查看总报告' : '继续下一项'} <span class="arrow">→</span></button></section>`;
  el('continue-after-result').onclick = () => state.index === TASKS.length-1 ? renderReport() : showTransition();
}
function stageCenter(html) { const center = el('stage-content'); center.innerHTML = html; return center; }
function setRound(text) { const node = el('round-label'); if (node) node.textContent = text; }
function median(nums) { if (!nums.length) return null; const a = [...nums].sort((x,y)=>x-y); return a.length % 2 ? a[(a.length-1)/2] : (a[a.length/2-1]+a[a.length/2])/2; }

function runReaction(done) {
  const rts = []; let early = 0, timeout = 0, round = 0;
  const next = () => {
    if (round >= 4) { done({ rts, early, timeout, median: median(rts) }); return; }
    round++; setRound(`试次 ${round} / 4`); stageCenter('<div class="test-center"><div style="font-size:12px;color:#8492a5;letter-spacing:.08em">准备</div><p>等待目标出现…</p></div>');
    let visible = false, began = 0;
    const click = () => {
      if (!visible) { early++; clearTimeout(stim); clearTimeout(expire); el('stage').removeEventListener('pointerdown', click); later(next, 260); return; }
      rts.push(performance.now() - began); clearTimeout(expire); el('stage').removeEventListener('pointerdown', click); later(next, 260);
    };
    el('stage').addEventListener('pointerdown', click);
    const stim = later(() => { visible = true; began = performance.now(); stageCenter('<div class="stimulus" aria-label="视觉刺激"></div>'); }, 650 + Math.random() * 850);
    const expire = later(() => { if (!visible) return; timeout++; el('stage').removeEventListener('pointerdown', click); later(next, 260); }, 1900);
  };
  next();
}
function runChoice(done) {
  const trials = [{key:'f',symbol:'●',shape:'circle',answer:'F'},{key:'j',symbol:'▲',shape:'triangle',answer:'J'}];
  const rts = []; let correct = 0, errors = 0, misses = 0, i = 0, began = 0, open = false, expire;
  const next = () => {
    open = false;
    if (i >= 6) { window.removeEventListener('keydown', onKey); done({ correct, errors, misses, rts, accuracy: correct / 6 }); return; }
    const trial = trials[Math.random() < .5 ? 0 : 1]; i++; setRound(`试次 ${i} / 6`);
    stageCenter(`<div class="test-center"><div class="stimulus-shape ${trial.shape}">${trial.symbol}</div><p>选择对应按键</p><div style="margin-top:21px"><span class="rule-key">F</span><span class="rule-key">J</span></div></div>`);
    began = performance.now(); open = true;
    expire = later(() => { if (open) { misses++; open = false; later(next, 250); } }, 2200);
  };
  const onKey = e => {
    const key = e.key.toLowerCase(); if (e.repeat || !open || !['f','j'].includes(key)) return;
    const currentSymbol = document.querySelector('.stimulus-shape')?.textContent;
    const expected = currentSymbol === '●' ? 'f' : 'j';
    open = false; clearTimeout(expire); rts.push(performance.now() - began);
    if (key === expected) correct++; else errors++;
    later(next, 240);
  };
  window.addEventListener('keydown', onKey); el('task-keys').innerHTML = '<b>F</b> / <b>J</b>'; next();
}
function runAttention(done) {
  let i = 0, correct = 0, errors = 0, misses = 0; const rts = [];
  const next = () => {
    if (i >= 3) { done({ correct, errors, misses, rts, accuracy: correct / 3 }); return; }
    i++; setRound(`搜索 ${i} / 3`);
    const target = Math.floor(Math.random() * 9);
    const items = Array.from({length:9}, (_,n) => n === target ? '<span style="color:#ff626c">●</span>' : (n % 2 ? '<span style="color:#5596dd">●</span>' : '<span style="color:#e77879">■</span>'));
    const began = performance.now();
    stageCenter(`<div class="attention-grid">${items.map((item,n)=>`<button class="attention-item" data-i="${n}" aria-label="图形 ${n+1}">${item}</button>`).join('')}</div>`);
    let settled = false;
    document.querySelectorAll('.attention-item').forEach(btn => btn.onclick = () => {
      if (settled) return; settled = true; const hit = Number(btn.dataset.i) === target; if (hit) correct++; else errors++; rts.push(performance.now() - began); later(next, 350);
    });
    later(() => { if (!settled) { settled = true; misses++; later(next, 350); } }, 2600);
  };
  next();
}
function runTap(done, dynamic = false) {
  let hits = 0, misses = 0, i = 0, targetTimeout, runTimeout, mover, rts = [], roundStarted = 0; const total = 12;
  const stage = el('stage');
  const next = () => {
    clearTimeout(targetTimeout);
    clearInterval(mover);
    if (i >= total) { clearTimeout(runTimeout); stage.onclick = null; done({ hits, misses, total, rts, median: median(rts), accuracy: hits / total }); return; }
    i++; setRound(`目标 ${i} / ${total}`); const x = 12 + Math.random() * 76, y = 17 + Math.random() * 66;
    stage.innerHTML = `<div class="stage-content"><button class="target-click ${dynamic?'dynamic-target':''}" style="left:${x}%;top:${y}%" aria-label="点击目标"></button></div><div class="stage-hint">左键点击圆形目标</div>`;
    if (dynamic) mover = setInterval(() => { const target = stage.querySelector('.target-click'); if (target) { target.style.left = `${12+Math.random()*76}%`; target.style.top = `${17+Math.random()*66}%`; } }, 650);
    roundStarted = performance.now();
    stage.onclick = e => { if (e.target.closest('.target-click')) { hits++; rts.push(performance.now() - roundStarted); next(); } else misses++; };
    targetTimeout = later(() => { misses++; next(); }, dynamic ? 1450 : 1800);
  };
  runTimeout = later(() => { i = total; stage.onclick = null; clearInterval(mover); done({ hits, misses, total, rts, median: median(rts), accuracy: hits / total }); }, 22000);
  next();
}
function runTrack(done, reactive = false) {
  const stage = el('stage'); const center = stageCenter(''); const target = document.createElement('div'); target.className = 'target-dot'; const targetSize = reactive ? 40 : 32; const tolerance = reactive ? 31 : 25; target.style.width = `${targetSize}px`; target.style.height = `${targetSize}px`; center.append(target);
  let pointer = null, covered = 0, samples = 0, running = true; const start = performance.now(); const duration = 12000;
  setRound('12 秒');
  stage.onpointermove = e => { const rect = stage.getBoundingClientRect(); pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top }; };
  const tick = now => {
    if (!running) return;
    const elapsed = now - start; const rect = stage.getBoundingClientRect();
    const x = reactive
      ? rect.width * (.5 + .34 * Math.sin(elapsed / 450) + .09 * Math.sin(elapsed / 150))
      : rect.width * (.5 + .05 * Math.sin(elapsed / 650));
    const y = reactive
      ? rect.height * (.5 + .30 * Math.cos(elapsed / 390) + .10 * Math.sin(elapsed / 130))
      : rect.height * (.5 + .30 * Math.sin(elapsed / 850));
    target.style.left = `${x}px`; target.style.top = `${y}px`;
    samples++;
    if (pointer && Math.hypot(pointer.x-x, pointer.y-y) <= tolerance) covered++;
    const remain = Math.max(0, (duration - elapsed) / 1000); setRound(`${remain.toFixed(1)} 秒`);
    if (elapsed >= duration) { running = false; stage.onpointermove = null; const coverage = samples ? covered / samples : 0; done({ covered, samples, coverage, effectiveSeconds: duration / 1000 }); return; }
    const id = requestAnimationFrame(tick); state.timers.push(id);
  };
  let startTimer = later(() => { const id = requestAnimationFrame(tick); state.timers.push(id); }, 400);
  stage.insertAdjacentHTML('beforeend', '<div class="stage-hint">移动鼠标，让准星覆盖目标</div>');
}
function runSwitch(done, evasive = false) {
  const total = 20; let hits = 0, errors = 0, misses = 0, rts = [], i = 0, began = performance.now(), targetTimeout, mover, lastActive = -1;
  const positions = [[14,21],[36,27],[66,17],[84,48],[56,73],[19,76]];
  const next = () => {
    clearTimeout(targetTimeout);
    clearInterval(mover);
    if (i >= total) { const average = rts.length ? rts.reduce((a,b)=>a+b,0)/rts.length : 0; const accuracy = hits / Math.max(1,total+errors+misses); done({ hits, errors, misses, total, rts, average, median: median(rts), accuracy }); return; }
    let active; do { active = Math.floor(Math.random()*positions.length); } while (active === lastActive); lastActive = active;
    setRound(`切换 ${i+1} / ${total}`);
    stageCenter(positions.map((p,n)=>`<button class="switch-target ${n===active?'active':''}" style="left:${p[0]}%;top:${p[1]}%" data-n="${n}" aria-label="目标 ${n+1}"><span>${n+1}</span></button>`).join(''));
    began = performance.now();
    document.querySelectorAll('.switch-target').forEach(btn => btn.onclick = () => {
      if (Number(btn.dataset.n) !== active) { errors++; return; }
      hits++; rts.push(performance.now() - began); i++; next();
    });
    if (evasive) mover = setInterval(() => {
      const btn = document.querySelector(`.switch-target[data-n="${active}"]`);
      if (btn) {
        const x = Math.max(12, Math.min(88, positions[active][0] + (Math.random()-.5)*18));
        const y = Math.max(14, Math.min(86, positions[active][1] + (Math.random()-.5)*18));
        btn.style.left = `${x}%`; btn.style.top = `${y}%`;
      }
    }, 750);
    targetTimeout = later(() => { misses++; i++; next(); }, evasive ? 2200 : 1600);
  };
  next();
}
function runLearn(done) {
  const began = performance.now(); let firstCorrect = null, correct = 0, errors = 0, misses = 0, i = 0, rts = [], open = false, expire;
  const trials = ['green-triangle','blue-circle','blue-circle','green-triangle','green-triangle','blue-circle'];
  const next = () => {
    open = false;
    if (i >= trials.length) { window.removeEventListener('keydown', onKey); done({ correct, errors, misses, rts, accuracy: correct / trials.length, comprehensionMs: firstCorrect }); return; }
    const trial = trials[i++]; setRound(`学习 ${i} / ${trials.length}`); open = true; const trialStart = performance.now();
    stageCenter(`<div class="test-center"><div class="stimulus-shape ${trial==='green-triangle'?'triangle':'circle'}" style="color:${trial==='green-triangle'?'#71dfb1':'#77a7ff'}">${trial==='green-triangle'?'▲':'●'}</div><p>按规则选择按键</p><div style="margin-top:17px"><span class="rule-key">F</span><span class="rule-key">J</span></div></div>`);
    expire = later(() => { if (open) { misses++; open = false; later(next, 250); } }, 2200);
    runLearn.currentTrialStart = trialStart;
  };
  const onKey = e => {
    const key = e.key.toLowerCase(); if (e.repeat || !open || !['f','j'].includes(key)) return;
    const isGreen = document.querySelector('.stimulus-shape')?.textContent === '▲'; const expected = isGreen ? 'f' : 'j'; const rt = performance.now() - runLearn.currentTrialStart;
    open = false; clearTimeout(expire); rts.push(rt);
    if (key === expected) { correct++; if (firstCorrect === null) firstCorrect = performance.now() - began; } else errors++;
    later(next, 260);
  };
  window.addEventListener('keydown', onKey);
  el('task-helper').textContent = '新规则：绿色三角按 F；蓝色圆形按 J。'; el('task-keys').innerHTML = '<b>F</b> / <b>J</b>'; next();
}

function resultFor(key) { return state.results[key] || {}; }
function qualityAnchors(id) {
  return {
    wideshot:[35,55,73,96], angleshot:[45,65,80,99],
    verttrack:[35,55,72,90], jettrack:[25,40,58,78],
    pokeswitch:[40,60,78,95], boltswitch:[42,62,80,97]
  }[id];
}
function webQuality(task,result) {
  if (task.id.includes('track')) return Math.max(0,Math.min(100,(result.coverage||0)*100));
  const accuracy = (result.accuracy ?? (result.total ? result.hits/result.total : 0))*100;
  const rt = result.median ?? median(result.rts||[]);
  const speed = rt ? Math.max(0,Math.min(100,(1600-rt)/12)) : 0;
  const speedWeight = task.id.includes('switch') ? .5 : .4;
  return Math.max(0,Math.min(100,accuracy*(1-speedWeight)+speed*speedWeight));
}
function estimateVoltaicScore(task,result) {
  const q = webQuality(task,result), anchors = qualityAnchors(task.id), gates = task.ref.values;
  if (q <= anchors[0]) return Math.round(gates[0]*q/anchors[0]);
  for (let i=0;i<3;i++) if (q <= anchors[i+1]) {
    const part=(q-anchors[i])/(anchors[i+1]-anchors[i]);
    return Math.round(gates[i]+part*(gates[i+1]-gates[i]));
  }
  return Math.round(gates[3]+(q-anchors[3])/(100-anchors[3])*gates[3]*.15);
}
function taskRank(task,result) {
  const score = estimateVoltaicScore(task,result);
  let tier=0;
  task.ref.values.forEach((gate,i)=>{ if(score>=gate) tier=i; });
  return tier;
}
function estimateLeaderboardPosition(task, score, leaderboard = VOLTAIC_TOP10[task.id] || [], tier = 0) {
  const above = leaderboard.filter(([, boardScore]) => score > boardScore).length;
  if (tier < 3) return { score, label: '未达金牌门槛，不估前十名次' };
  return { score, label: above ? `约第 ${above + 1} 名（估算）` : '估算在前十之外' };
}
function estimateRank() {
  const categories = TASKS.map(task => ({ name:task.name, tier:taskRank(task,resultFor(task.id)) }));
  const tier = Math.floor(categories.reduce((sum,item)=>sum+item.tier,0)/categories.length);
  return { tier, label:RANKS[tier], categories };
}
function summaryText() {
  const rank = estimateRank();
  return `本次完成了 <strong>6 项 Aimlabs 风格瞄准测试</strong>。将网页表现映射到公开门槛后估算，整体约为 <strong>${rank.label}（体验版）</strong>。每项结果都附该任务的官方等级门槛与排行榜入口。`;
}
function aimCard(task) {
  const result = resultFor(task.id), tier = taskRank(task,result);
  const value = task.id.includes('track') ? Math.round((result.coverage||0)*100) : Math.round((result.accuracy ?? (result.hits||0)/(result.total||1))*100);
  const position = estimateLeaderboardPosition(task,estimateVoltaicScore(task,result),VOLTAIC_TOP10[task.id]||[],tier);
  const metric = task.id.includes('track') ? `${Math.round((result.coverage||0)*100)}<small>% 覆盖</small>` : `${Math.round((result.accuracy||0)*100)}<small>% 命中率</small>`;
  const note = task.id.includes('track') ? `${result.effectiveSeconds||12} 秒追踪 · 覆盖率` : `${result.hits||0}/${result.total||12} 命中 · 误点 ${result.errors||0} 次 · 超时 ${result.misses||0} 次 · 中位反应 ${Math.round(result.median||0)} 毫秒`;
  return `<article class="panel result-card aim-card"><div class="result-card-head"><div><h3>${task.name}</h3><p class="result-note">参照：${task.ref.task} · ${task.en}</p></div><span class="category-pill">${RANKS[tier]}估计</span></div><div class="metric-line"><div class="metric-value">${metric}</div><div class="metric-caption">本次网页实测</div></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(4,Math.min(100,(result.accuracy||result.coverage||0)*100))}%"></div></div><div class="estimate-mini">榜单映射分 <strong>${position.score.toLocaleString()}</strong><span>${position.label}</span></div><div class="result-foot"><span>${note}</span><a href="${task.ref.board}" target="_blank" rel="noreferrer">查看该项公开榜单 ↗</a></div></article>`;
}
function plainCard(name, value, unit, caption, note, width) {
  return `<article class="panel result-card"><div class="result-card-head"><div><h3>${name}</h3><p class="result-note">${note}</p></div><span class="category-pill">网页实测</span></div><div class="metric-line"><div class="metric-value">${value}<small>${unit}</small></div><div class="metric-caption">${caption}</div></div><div class="bar-track"><div class="bar-fill" style="width:${Math.max(4,Math.min(100,width))}%;background:linear-gradient(90deg,#5877aa,#91a3bf)"></div></div></article>`;
}
function referenceRows() {
  return TASKS.map(task => `<div class="ref-row"><div class="ref-row-title"><strong>${task.name} · ${task.ref.task}</strong><a href="${task.ref.board}" target="_blank" rel="noreferrer">排行榜 ↗</a></div><div class="threshold-list">${task.ref.values.map((value,i)=>`<div><span>${RANKS[i]}</span><strong>${value}</strong></div>`).join('')}</div></div>`).join('');
}
function renderReport() {
  clearTimers();
  const rankEstimate = estimateRank();
  app.innerHTML = `
    <div class="report-top"><div><div class="eyebrow">测评完成</div><h1 class="report-title">本次测评报告</h1><p class="report-sub">6 项 Aimlabs 风格瞄准测试 · 结果按本次操作计算</p></div><div class="report-tags"><div class="estimated-rank"><span>体验版段位估计</span><strong>${rankEstimate.label}</strong><small>按六项网页成绩综合估算</small></div></div></div>
    <section class="panel summary-card"><div><div class="summary-kicker">本次总结</div><p class="summary-copy">${summaryText()}</p></div><div class="summary-icon">↗</div></section>
    <div class="section-heading"><h2>分项表现</h2><span>没有合成总分 · 每项单独查看</span></div>
    <div class="results-grid">${TASKS.map(aimCard).join('')}</div>
    <section class="panel ref-panel"><div class="ref-header"><div><h2>公开竞技参照</h2><p>官方门槛用于演示分档映射，全站玩家分布仅作背景参考</p></div><span class="ref-badge">公开数据</span></div>
      <div class="reference-columns"><div><div class="reference-block"><h3>Voltaic Aimlabs 第三季 · 六项官方分数门槛</h3>${referenceRows()}<p class="rank-desc">每项都可点开对应场景排行榜。网页任务是核心机制复刻，场景计分仍与官方游戏不同；本页段位是近似估计，不是官方分数排名。</p></div>
        <div class="ref-warning">点击和切换的体验档位现在同时看命中率与中位反应时间，追踪看持续采样的覆盖率。体验分档仍是演示规则，未经过同任务样本校准。官方金牌门槛不是职业顶尖分数。</div></div>
        <div><div class="reference-block"><h3>Aimlabs 全站段位统计（背景信息）</h3><p class="rank-desc ref-explainer">这几项数字描述 Aimlabs 平台的排名玩家，不是本次网页测试的排名，也不会参与段位计算。</p><div class="ref-stat"><strong>270,106 人</strong><span>官方文章当时统计的电脑端已排名玩家样本</span></div><div class="ref-stat"><strong>约前 3%</strong><span>达到 Topaz 4（中级起始段位）或更高段位的玩家比例</span></div><div class="ref-stat"><strong>约 0.17%</strong><span>处于 Elite（精英）段位的玩家比例</span></div></div></div></div>
      <div class="sources">来源：<a href="https://voltaic.gg/benchmarks/aimlabs_s3" target="_blank" rel="noreferrer">Voltaic Aimlabs S3 任务门槛</a> · <a href="https://voltaic.gg/leaderboards/aimlabs_s3" target="_blank" rel="noreferrer">Voltaic 实时 S3 排行榜</a> · <a href="https://aimlabs.com/articles/aimlabs/what-does-your-aimlabs-benchmarks-rank-actually-mean/" target="_blank" rel="noreferrer">Aimlabs 段位分布说明</a><br>官方文章发表于 2026-04-08，样本数量和比例是文章当时的全站统计快照，不代表全部 FPS 玩家；与本页简化测试无直接换算关系。</div>
    </section>
    <div class="report-actions"><span class="note">本地演示不保存个人资料；刷新页面会清空本次结果。</span><button class="secondary-btn" id="restart">重新测一次 <span class="arrow">↻</span></button></div>`;
  el('restart').onclick = renderWelcome;
}

renderWelcome();

