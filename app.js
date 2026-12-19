'use strict';
(async()=>{
    const STORAGE_KEY = 'star1sm_free_records_v1';
    const MAX_SCORES = [150,150,150,100,100,100];
    const FREE_MARK = '小红书@Star1sm';
    const FREE_LIMIT = 3;

    function checkProfile(p) {
      const exam=e=>e && typeof e.name==='string' && typeof e.rank==='string' &&
        Array.isArray(e.scores) && e.scores.length===6 && e.scores.every((n,i)=>Number.isFinite(n)&&n>=0&&n<=MAX_SCORES[i]);
      return p && ['id','profileLabel','studentName','combo','targetSchool','advice'].every(k=>typeof p[k]==='string') &&
        Array.from(document.getElementById('comboSelect').options).some(o=>o.value===p.combo) &&
        Array.isArray(p.exams) && p.exams.every(exam) &&
        (p.archivedExams==null||Array.isArray(p.archivedExams)&&p.archivedExams.every(exam)) &&
        ['swiss-paper','book-paper','cream-frame','sky-frame','obsidian'].includes(p.style) &&
        Number.isFinite(p.targetScore)&&p.targetScore>=0&&p.targetScore<=750 &&
        [0,52,80].includes(p.framePadding) && Number.isInteger(p.trendIdx)&&p.trendIdx>=-1&&p.trendIdx<=5&&
        Array.isArray(p.todos)&&p.todos.every(t=>typeof t.text==='string'&&typeof t.done==='boolean') &&
        Array.isArray(p.simBoosts)&&p.simBoosts.length===6&&p.simBoosts.every(n=>Number.isFinite(n)&&n>=0)&&
        (!p.customBg||/^data:image\/(png|webp|jpeg|avif|gif|bmp);base64,/.test(p.customBg));
    }


    function makeDefaultProfile(label = '示例档案') {
      return {
        id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        profileLabel: label,
        style: 'swiss-paper',
        layoutMode: 'full',
        showReview: false,
        framePadding: 0,
        trendIdx: -1,
        customBg: '',
        studentName: '高三模考复盘单',
        targetSchool: '985工科',
        targetScore: 635,
        combo: '物,化,生',
        watermark: FREE_MARK,
        advice: '本次失分主要集中在数学中档计算与物理过程拆解，下周不盲目刷整套新卷，先吃透这次错题。',
        todos: [
          { done: false, text: '数学选填限时 35 分钟，草稿纸分区防抄错' },
          { done: false, text: '物理大题先画受力与过程图，稳拿中档步骤分' },
          { done: true,  text: '英语保持每天精读 1 篇完形，稳住优势手感' }
        ],
        simBoosts: [0, 0, 0, 0, 0, 0],
        exams: [
          { name: '十月联考', rank: '校排 94', scores: [106, 106, 122, 72, 76, 79] },
          { name: '期中统考', rank: '校排 76', scores: [108, 113, 124, 71, 80, 81] },
          { name: '高三一模', rank: '校排 52', scores: [110, 119, 128, 79, 82, 84] }
        ]
      };
    }

    function loadStore() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length && parsed.profiles.every(checkProfile)) return parsed;
        }
      } catch (e) {}
      const first = makeDefaultProfile('示例档案');
      return { activeId: first.id, profiles: [first] };
    }

    let store = loadStore();
    let editingExamIdx = -1;
    const imgCache = {};

    function cur() {
      let p = store.profiles.find(x => x.id === store.activeId);
      if (!p) { p = store.profiles[0]; store.activeId = p.id; }
      if (!p.simBoosts || p.simBoosts.length !== 6) p.simBoosts = [0,0,0,0,0,0];
      if (!Array.isArray(p.todos)) p.todos = [];
      if (typeof p.framePadding !== 'number') p.framePadding = 0;
      if (p.layoutMode !== 'cover') p.layoutMode = 'full';
      if (typeof p.showReview !== 'boolean') p.showReview = true;
      p.watermark=FREE_MARK;
      if (typeof p.trendIdx !== 'number') p.trendIdx = -1;
      return p;
    }

    function saveStore() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      } catch (e) {
        const slim = { activeId: store.activeId, profiles: store.profiles.map(p => ({ ...p, customBg: '' })) };
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(slim)); } catch (err) {}
      }
    }

    function getSubjects() {
      const [s3, s4, s5] = cur().combo.split(',');
      const map = { '物': '物理', '化': '化学', '生': '生物', '政': '政治', '地': '地理', '史': '历史' };
      return ['语文', '数学', '英语', map[s3] || s3, map[s4] || s4, map[s5] || s5];
    }

    function sum(arr) {
      return Math.round(arr.reduce((a, b) => a + Number(b || 0), 0) * 10) / 10;
    }

    function getCountdown() {
      const now = new Date();
      let y = now.getFullYear();
      let target = new Date(y, 5, 7);
      if (now > target) target = new Date(y + 1, 5, 7);
      return { days: Math.ceil((target - now) / 86400000), year: target.getFullYear() };
    }

    function formatDateDot() {
      const d = new Date();
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    }

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.remove('show'), 2200);
    }

    function loadImage(src) {
      return new Promise((resolve) => {
        if (!src) { resolve(null); return; }
        if (imgCache[src]) { resolve(imgCache[src]); return; }
        const img = new Image();
        img.onload = () => { imgCache[src] = img; resolve(img); };
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }

    function generateAutoAdvice() {
      const st = cur();
      if (!st.exams.length) return '录入模考成绩后可生成简短复盘。';
      const subjects = getSubjects();
      const latest = st.exams[st.exams.length - 1];
      const total = sum(latest.scores);
      const gap = Math.round((st.targetScore - total) * 10) / 10;
      const ranked = subjects.map((name, i) => ({
        name, rate: latest.scores[i] / MAX_SCORES[i]
      })).sort((a, b) => a.rate - b.rate);
      const w1 = ranked[0], w2 = ranked[1], best = ranked[ranked.length - 1];
      const head = gap > 0 ? `距目标（${st.targetScore}分）差 ${gap} 分，` : `已达到目标线（${st.targetScore}分），`;
      return `${head}当前得分率最低的是${w1.name}（${Math.round(w1.rate * 100)}%）与${w2.name}（${Math.round(w2.rate * 100)}%），下阶段优先补齐这两科的中档题漏洞，${best.name}保持日常手感即可。`;
    }

    function allowNewExam(){
      if(cur().exams.length<FREE_LIMIT)return true;
      showToast('体验版可保留 3 次模考，请修改或删除一条记录后再添加');
      return false;
    }
    function isPreview(p){
      return p.style!=='swiss-paper'||p.layoutMode==='cover'||p.showReview||p.customBg||p.trendIdx!==-1||sum(p.simBoosts)>0;
    }
    function syncOutputUI(){
      const p=cur(), preview=Boolean(isPreview(p));
      document.getElementById('basicNote').hidden=!preview;
      const copy=document.getElementById('btnCopyImg'),save=document.getElementById('btnExport');
      save.disabled=copy.disabled=!p.exams.length;
      copy.textContent=preview?'复制基础图':'复制图片';
      save.textContent=preview?'导出基础 PNG':'导出 PNG';
    }
    function basicImage(){
      const p=cur();
      if(!isPreview(p))return document.getElementById('previewCanvas');
      const basic={...p,style:'swiss-paper',layoutMode:'full',framePadding:0,customBg:'',showReview:false,trendIdx:-1,simBoosts:[0,0,0,0,0,0]};
      const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
      paintSheet(canvas,'full',null,basic);
      return canvas;
    }

    function syncLayoutChips() {
      const mode = cur().layoutMode;
      document.querySelectorAll('#layoutChips .chip').forEach(btn => {
        const active = btn.dataset.layout === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function syncFormFields() {
      document.getElementById('showReview').checked = cur().showReview;
      syncLayoutChips();
      const st = cur();
      document.getElementById('studentName').value = st.studentName;
      document.getElementById('targetSchool').value = st.targetSchool;
      document.getElementById('targetScore').value = st.targetScore;
      document.getElementById('comboSelect').value = st.combo;
      document.getElementById('watermark').value = FREE_MARK;
      document.getElementById('adviceText').value = st.advice;

      const presets = window.PRESET_BACKGROUNDS || {};
      if (presets.cream) document.getElementById('swatchCream').style.backgroundImage = `url("${presets.cream}")`;
      if (presets.sky) document.getElementById('swatchSky').style.backgroundImage = `url("${presets.sky}")`;
      if (presets.dark) document.getElementById('swatchDark').style.backgroundImage = `url("${presets.dark}")`;

      document.querySelectorAll('#styleGrid .style-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.style === st.style);
      });
      document.querySelectorAll('#frameSizeChips .chip').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.frame) === st.framePadding);
      });

    }

    function renderSidebar() {
      const st = cur();
      const subjects = getSubjects();
      subjects.forEach((s, i) => {
        document.getElementById(`lbl${i}`).textContent = `${s}(${MAX_SCORES[i]})`;
      });

      renderExamList(subjects);
      renderSliders(subjects);
      renderTodos();
      renderTrendSubjectChips(subjects);

      const summary = document.getElementById('stageExamSummary');
      if (st.exams.length) {
        const latest = st.exams[st.exams.length - 1];
        summary.textContent = `${st.profileLabel} · ${latest.name} ${sum(latest.scores)} 分`;
      } else {
        summary.textContent = `${st.profileLabel} · 暂无成绩`;
      }

    }

    function renderExamList(subjects) {
      const st = cur();
      const historyHint = document.getElementById('historyHint');
      historyHint.hidden=false;
      historyHint.textContent=st.exams.length+' / 3 次 · '+(st.profileLabel==='示例档案'?'清空示例后可录入自己的成绩':'仅保留三次，建议定期导出备份');
      document.getElementById('btnClear').textContent=st.profileLabel==='示例档案'?'清空示例':'清空';
      const box = document.getElementById('examList');
      if (!st.exams.length) {
        box.innerHTML = '<div style="font-size:12.5px;color:var(--muted);padding:8px 0;">暂无模考记录</div>';
        return;
      }
      box.replaceChildren();
      st.exams.forEach((e,i)=>{
        const row=document.createElement('div');
        row.className='exam-item'+(editingExamIdx===i?' editing':'');
        row.innerHTML='<div class="exam-meta" title="点击修改这条成绩"><span class="exam-name"></span><span class="exam-sub"></span></div><div class="exam-right"><span class="exam-total"></span><button class="link-btn danger">删</button></div>';
        const name=row.querySelector('.exam-name');
        name.textContent=e.name;
        if(e.rank){const rank=document.createElement('span');rank.className='exam-rank-tag';rank.textContent=e.rank;name.append(rank)}
        row.querySelector('.exam-sub').textContent=subjects.map((s,k)=>s[0]+e.scores[k]).join(' ');
        row.querySelector('.exam-total').textContent=sum(e.scores);
        row.querySelector('.exam-meta').onclick=()=>startEditExam(i);
        row.querySelector('button').onclick=()=>deleteExam(i);
        box.append(row)
      });
    }

    window.startEditExam = function(idx) {
      const st = cur();
      const e = st.exams[idx];
      if (!e) return;
      editingExamIdx = idx;
      document.getElementById('manualGrid').classList.add('open');
      document.getElementById('btnToggleManual').textContent = '收起';
      document.getElementById('formModeTitle').textContent = `正在修改：${e.name}`;
      document.getElementById('btnManualAdd').textContent = '保存修改';
      document.getElementById('btnCancelEdit').style.display = 'inline-block';
      document.getElementById('inName').value = e.name;
      document.getElementById('inRank').value = e.rank || '';
      for (let i = 0; i < 6; i++) document.getElementById(`in${i}`).value = e.scores[i];
      renderExamList(getSubjects());
    };

    function exitEditMode() {
      editingExamIdx = -1;
      document.getElementById('formModeTitle').textContent = '添加模考';
      document.getElementById('btnManualAdd').textContent = '确认添加';
      document.getElementById('btnCancelEdit').style.display = 'none';
      document.getElementById('inName').value = '';
      document.getElementById('inRank').value = '';
      for (let i = 0; i < 6; i++) document.getElementById(`in${i}`).value = '';
    }

    window.deleteExam = function(idx) {
      const st = cur();
      if(!confirm('删除这条考试记录？'))return;
      st.exams.splice(idx, 1);
      if(st.exams.length===0)st.profileLabel='我的档案';
      if (editingExamIdx === idx) exitEditMode();
      else if (editingExamIdx > idx) editingExamIdx--;
      saveStore(); renderSidebar(); renderCardCanvas();
    };

    function renderSliders(subjects) {
      const st = cur();
      const box = document.getElementById('slidersList');
      if (!st.exams.length) {
        box.innerHTML = '<div style="font-size:12.5px;color:var(--muted);">先在「成绩」页录入一次模考</div>';
        document.getElementById('simBarDesc').textContent = '暂无成绩';
        document.getElementById('simBarTotal').textContent = '--';
        return;
      }
      const latest = st.exams[st.exams.length - 1];
      const base = sum(latest.scores);

      for (let i = 0; i < 6; i++) {
        const room = Math.max(0, Math.floor(MAX_SCORES[i] - latest.scores[i]));
        if (st.simBoosts[i] > room) st.simBoosts[i] = room;
      }

      const updateBar = () => {
        const g = sum(st.simBoosts);
        const tot = Math.round((base + g) * 10) / 10;
        const rem = Math.round((st.targetScore - tot) * 10) / 10;
        document.getElementById('simBarDesc').textContent = rem <= 0
          ? `已达目标线（超 +${Math.abs(rem)} 分）`
          : `距 ${st.targetScore} 分还差 ${rem} 分`;
        document.getElementById('simBarTotal').textContent = g > 0 ? `${tot} (+${g})` : `${tot}`;
      };

      box.innerHTML = '';
      subjects.forEach((name, i) => {
        const curSc = latest.scores[i];
        const room = Math.max(0, Math.floor(MAX_SCORES[i] - curSc));
        const boost = st.simBoosts[i] || 0;
        const row = document.createElement('div');
        row.className = 'slider-row';
        row.innerHTML = `
          <div class="slider-top">
            <span>${name}</span>
            <span id="slv_${i}">${curSc} → ${curSc + boost}${boost > 0 ? `<span class="gain">+${boost}</span>` : ''}</span>
          </div>
          <input type="range" min="0" max="${room}" step="1" value="${boost}" />
        `;
        const rng = row.querySelector('input');
        rng.addEventListener('input', () => {
          const val = Number(rng.value);
          st.simBoosts[i] = val;
          document.getElementById(`slv_${i}`).innerHTML =
            `${curSc} → ${curSc + val}${val > 0 ? `<span class="gain">+${val}</span>` : ''}`;
          updateBar(); saveStore(); renderCardCanvas();
        });
        box.appendChild(row);
      });
      updateBar();
    }

    function renderTodos() {
      const st = cur();
      const box = document.getElementById('todoList');
      box.innerHTML = '';
      st.todos.forEach((item, idx) => {
        const row = document.createElement('div');
        row.className = 'todo-item';
        row.innerHTML = `
          <input type="checkbox" ${item.done ? 'checked' : ''} />
          <input type="text" value="${item.text.replace(/"/g, '&quot;')}" placeholder="填写一条具体行动项..." />
          <button class="link-btn danger" title="删除">×</button>
        `;
        const chk = row.querySelector('input[type="checkbox"]');
        const txt = row.querySelector('input[type="text"]');
        const del = row.querySelector('button');
        chk.addEventListener('change', () => { st.todos[idx].done = chk.checked; saveStore(); renderCardCanvas(); });
        txt.addEventListener('input', () => { st.todos[idx].text = txt.value; saveStore(); renderCardCanvas(); });
        del.addEventListener('click', () => { st.todos.splice(idx, 1); saveStore(); renderTodos(); renderCardCanvas(); });
        box.appendChild(row);
      });
    }

    function renderTrendSubjectChips(subjects) {
      const st = cur();
      const box = document.getElementById('trendSubjectChips');
      box.innerHTML = '';
      [{ idx: -1, label: '总分' }, ...subjects.map((s, i) => ({ idx: i, label: s }))].forEach(item => {
        const btn = document.createElement('button');
        btn.className = `chip ${st.trendIdx === item.idx ? 'active' : ''}`;
        btn.textContent = item.label;
        btn.addEventListener('click', () => {
          st.trendIdx = item.idx;
          saveStore(); renderTrendSubjectChips(subjects); renderCardCanvas();
        });
        box.appendChild(btn);
      });
    }

    // =====================================================================
    // SWISS / EDITORIAL 3:4 LIVE CANVAS RENDERER (1080 x 1440)
    // =====================================================================
    function rRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else ctx.rect(x, y, w, h);
    }

    function drawCover(ctx, img, W, H) {
      const ir = img.width / img.height, cr = W / H;
      let sw, sh, sx, sy;
      if (ir > cr) {
        sh = img.height; sw = sh * cr; sx = (img.width - sw) / 2; sy = 0;
      } else {
        sw = img.width; sh = sw / cr; sx = 0; sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
    }

    function wrapLines(ctx, text, maxW, maxLines) {
      const out = [];
      for (const p of text.split('\n')) {
        let line = '';
        for (const ch of p) {
          if (ctx.measureText(line + ch).width > maxW && line) {
            out.push(line);
            if (out.length >= maxLines) return out;
            line = ch;
          } else line += ch;
        }
        if (line && out.length < maxLines) out.push(line);
        if (out.length >= maxLines) return out;
      }
      return out;
    }

    const CARD_THEMES = {
      'cream-frame': {
        presetKey: 'cream', outerFallback: '#EAE0D2',
        sheetBg: 'rgba(255, 254, 251, 0.96)', sheetBorder: 'rgba(255, 255, 255, 0.92)',
        ink: '#26211D', ink2: '#5C524A', muted: '#978C82',
        line: '#E8E2D8', accent: '#A86442', sim: '#4A7C64', up: '#4A7C64', down: '#B85A4A',
        serif: '"Georgia", "Songti SC", "STSong", serif',
        sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      },
      'sky-frame': {
        presetKey: 'sky', outerFallback: '#D7E0E9',
        sheetBg: 'rgba(255, 255, 255, 0.95)', sheetBorder: 'rgba(255, 255, 255, 0.95)',
        ink: '#1E2733', ink2: '#505E70', muted: '#8996A8',
        line: '#E4EAF0', accent: '#3B6A94', sim: '#3E7C6C', up: '#3E7C6C', down: '#B95B5B',
        serif: '"Georgia", "Songti SC", "STSong", serif',
        sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      },
      'book-paper': {
        presetKey: '', outerFallback: '#EDE5D7',
        sheetBg: '#F9F5EC', sheetBorder: '#E5DCCB',
        ink: '#2E261F', ink2: '#63564B', muted: '#998C7F',
        line: '#E5DDD0', accent: '#9E613E', sim: '#4D7C62', up: '#4D7C62', down: '#B55748',
        serif: '"Georgia", "Songti SC", "STSong", serif',
        sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      },
      'swiss-paper': {
        presetKey: '', outerFallback: '#ECEBE6',
        sheetBg: '#FAFAF8', sheetBorder: '#E2E0DA',
        ink: '#161616', ink2: '#4F4F4F', muted: '#8C8C8C',
        line: '#E4E2DC', accent: '#C2412D', sim: '#2F6F56', up: '#2F6F56', down: '#C2412D',
        serif: '"Georgia", "Songti SC", "STSong", serif',
        sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      },
      'obsidian': {
        presetKey: 'dark', outerFallback: '#0D0F14',
        sheetBg: 'rgba(18, 20, 26, 0.94)', sheetBorder: 'rgba(255, 255, 255, 0.11)',
        ink: '#F2F2F0', ink2: '#B4B7C0', muted: '#767B88',
        line: '#262933', accent: '#D4A564', sim: '#63B38F', up: '#63B38F', down: '#D97B73',
        serif: '"Georgia", "Songti SC", "STSong", serif',
        sans: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif'
      }
    };

    // Same grain for the on-screen sheet, copied image and both PNGs.
    const paperTile = (() => {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 128;
      const g = tile.getContext('2d');
      const pixels = g.createImageData(128, 128);
      let seed = 7163;
      for (let i = 0; i < pixels.data.length; i += 4) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        const gray = seed >>> 24;
        pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = gray;
        pixels.data[i+3] = 255;
      }
      g.putImageData(pixels, 0, 0);
      return tile;
    })();

    function finishPaper(ctx, x, y, w, h, radius, dark) {
      ctx.save();
      rRect(ctx, x, y, w, h, radius);
      ctx.clip();
      ctx.globalCompositeOperation = dark ? 'source-over' : 'multiply';
      ctx.globalAlpha = 0.025;
      ctx.fillStyle = ctx.createPattern(paperTile, 'repeat');
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // Limited tangents keep the curve inside each interval, even at a peak.
    function drawScoreCurve(ctx, pts, T) {
      if (!pts.length) return;
      ctx.save();
      const slope = pts.slice(1).map((p,i) => (p.y - pts[i].y) / (p.x - pts[i].x));
      const tangent = pts.map((p,i) => {
        if (!i) return slope[0] || 0;
        if (i === pts.length - 1) return slope[i - 1];
        const a = slope[i-1], b = slope[i];
        return a*b <= 0 ? 0 : 2*a*b/(a+b);
      });
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i-1], b = pts[i], arm = (b.x-a.x) * 0.29;
        ctx.bezierCurveTo(a.x+arm, a.y+tangent[i-1]*arm,
                          b.x-arm, b.y-tangent[i]*arm, b.x, b.y);
      }
      ctx.strokeStyle = T.ink;
      ctx.lineWidth = 2.1;
      ctx.stroke();
      pts.forEach((p,i) => {
        const last = i === pts.length - 1;
        if (last) {
          ctx.globalAlpha = 0.14;
          ctx.fillStyle = T.accent;
          ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI*2); ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, last ? 5 : 3.8, 0, Math.PI*2);
        ctx.fillStyle = last ? T.accent : '#fff';
        ctx.fill();
        if (!last) { ctx.lineWidth = 1.55; ctx.stroke(); }
      });
      ctx.restore();
    }

    function coverSentence(ctx, advice, width) {
      const first = (advice || '').trim().split(/\n|(?<=[。！？!?])/u)[0];
      if (!first) return [];
      if (ctx.measureText(first).width <= width) return [first];
      const chars = Array.from(first);
      let best, penalty = Infinity;
      for (let i = 1; i < Math.min(chars.length, 90); i++) {
        const a = chars.slice(0,i).join(''), b = chars.slice(i).join('');
        if (/^[，。；：、！？,.!?]/.test(b)) continue;
        const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
        if (wa > width) break;
        if (wb > width) continue;
        const cost = Math.abs(wa-wb) + (/[，；：,]$/.test(a) ? 0 : width*.42);
        if (cost < penalty) { best = [a,b]; penalty = cost; }
      }
      if (best) return best;
      const lines = wrapLines(ctx,first,width-ctx.measureText('…').width,2);
      lines[lines.length-1] = lines[lines.length-1].replace(/[，、；：]$/,'') + '…';
      return lines;
    }

    function drawFrontPage(ctx, T, st, cd, title, signature, x, y, w, h) {
      ctx.save();
      const cx = x+w/2, inset = 64, textW = w-2*inset;
      const yAt = part => y+h*(st.showReview ? part : part*1.12);
      ctx.fillStyle = T.ink;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.font = `600 27px ${T.sans}`;
      ctx.letterSpacing = '1px';
      ctx.fillText(title, x+inset, y+84, textW-235);
      ctx.fillStyle = T.ink2;
      ctx.textAlign = 'right';
      ctx.font = `400 18px ${T.sans}`;
      ctx.letterSpacing = '0.5px';
      ctx.fillText(`${cd.year} 高考倒计时 ${cd.days} 天`, x+w-inset, y+83);

      ctx.textAlign = 'center';
      if (st.exams.length) {
        const totals = st.exams.map(e => sum(e.scores));
        const total = totals[totals.length-1];
        const gap = Math.round((st.targetScore-total)*10)/10;
        ctx.letterSpacing = '-3px';
        ctx.font = `700 140px ${T.serif}`;
        ctx.fillStyle = T.ink;
        const bounds = ctx.measureText(String(total));
        ctx.fillText(String(total), cx, yAt(.35)+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2);
        ctx.letterSpacing = '1.3px';
        ctx.font = `500 23px ${T.sans}`;
        ctx.fillStyle = T.accent;
        ctx.fillText(gap > 0 ? `距目标还差 ${gap} 分` : gap < 0 ? `已超目标 ${-gap} 分` : '已达目标', cx, yAt(.475));

        const values = st.trendIdx === -1 ? totals : st.exams.map(e => e.scores[st.trendIdx]);
        const lo = Math.min(...values), hi = Math.max(...values);
        const range = Math.max(hi-lo, st.trendIdx === -1 ? 40 : 12);
        const points = values.map((v,i) => ({
          x: cx + (values.length === 1 ? 0 : i/(values.length-1)-.5)*w*.54,
          y: yAt(.63) - (v-(lo+hi)/2)*h*.104/range
        }));
        drawScoreCurve(ctx, points, T);
        ctx.font = `400 24px ${T.sans}`;
        ctx.letterSpacing = '0.6px';
        ctx.fillStyle = T.ink2;
        const lines = st.showReview ? coverSentence(ctx,st.advice,textW) : [];
        lines.forEach((s,i) => ctx.fillText(s,cx,yAt(.825)+(i-(lines.length-1)/2)*39));
      } else {
        ctx.font = `400 22px ${T.sans}`;
        ctx.fillText('在左侧录入一次模考成绩即可生成复盘单',cx,yAt(.5));
      }
      ctx.font = `500 17px ${T.sans}`;
      ctx.letterSpacing = '1px';
      ctx.fillStyle = T.muted;
      ctx.fillText(signature,cx,y+h-64,textW);
      ctx.restore();
    }

    let previewRevision = 0;
    function cardPhoto(st) {
      const theme = CARD_THEMES[st.style] || CARD_THEMES['swiss-paper'];
      return st.customBg || (window.PRESET_BACKGROUNDS || {})[theme.presetKey] || '';
    }

    async function renderCardCanvas() {
      syncOutputUI();
      const rev = ++previewRevision, st = cur();
      const src = cardPhoto(st);
      const photo = src && (st.framePadding || st.layoutMode === 'cover') ? await loadImage(src) : null;
      if (rev !== previewRevision) return false;
      paintSheet(document.getElementById('previewCanvas'), st.layoutMode, photo);
      return true;
    }

    function paintSheet(canvas, mode, photo, st=cur()) {
      const ctx = canvas.getContext('2d');
      const W = 1080, H = 1440;
      const T = CARD_THEMES[st.style] || CARD_THEMES['swiss-paper'];
      const subjects = getSubjects();
      const cd = getCountdown();
      const cover = mode === 'cover';
      const margin = cover ? 100 + st.framePadding * .5 : st.framePadding;
      const sx = margin, sy = cover ? 262 + st.framePadding * .5 : margin;
      const sw = W - margin * 2, sh = cover ? 1000 - st.framePadding : H - margin * 2;
      const radius = cover ? 4 : (margin ? 14 : 0);
      ctx.save();
      ctx.clearRect(0, 0, W, H);
      if (margin > 0 && photo) drawCover(ctx, photo, W, H);
      else {
        ctx.fillStyle = T.outerFallback;
        ctx.fillRect(0, 0, W, H);
      }

      if (margin > 0) {
        ctx.save();
        ctx.shadowColor = st.style === 'obsidian' ? 'rgba(0,0,0,0.58)' : 'rgba(38, 30, 22, 0.19)';
        ctx.shadowBlur = 46;
        ctx.shadowOffsetY = 16;
        rRect(ctx, sx, sy, sw, sh, radius);
        ctx.fillStyle = T.sheetBg;
        ctx.fill();
        ctx.restore();

        rRect(ctx, sx, sy, sw, sh, radius);
        ctx.strokeStyle = T.sheetBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.fillStyle = T.sheetBg;
        ctx.fillRect(0, 0, W, H);
      }

      const displayTitle=st.studentName || '高三模考复盘单';
      const footerLeft = FREE_MARK;
      if (cover) drawFrontPage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh);
      else drawFullPage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh, subjects);
      finishPaper(ctx, sx, sy, sw, sh, radius, st.style === 'obsidian');
      ctx.restore();
      drawPreviewNotice(ctx, W, H, T);
    }

    function drawFullPage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh, subjects) {
      const margin = sx, W = 1080, H = 1440;
      const padX = margin >= 70 ? 54 : (margin > 0 ? 62 : 76);
      const padY = (margin >= 70 ? 48 : (margin > 0 ? 56 : 68)) + (st.showReview ? 0 : 34);
      const L = sx + padX;
      const R = sx + sw - padX;
      const CW = R - L;
      let Y = sy + padY;

      function hRule(yPos, heavy = false) {
        ctx.strokeStyle = heavy ? T.ink : T.line;
        ctx.lineWidth = heavy ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(L, yPos); ctx.lineTo(R, yPos); ctx.stroke();
      }

      // 3. TOP MASTHEAD
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillStyle = T.ink;
      ctx.font = `700 28px ${T.sans}`;
      ctx.fillText(displayTitle, L, Y + 24);

      ctx.textAlign = 'right';
      ctx.fillStyle = T.muted;
      ctx.font = `500 17px ${T.sans}`;
      ctx.fillText(`${cd.year} 高考倒计时 ${cd.days} 天`, R, Y + 22);

      Y += 44;
      hRule(Y, true);
      Y += 32;

      if (!st.exams.length) {
        ctx.textAlign = 'center';
        ctx.fillStyle = T.muted;
        ctx.font = `500 23px ${T.sans}`;
        ctx.fillText('在左侧录入一次模考成绩即可生成复盘单', W / 2, H / 2);
        return;
      }

      const latest = st.exams[st.exams.length - 1];
      const prev = st.exams.length >= 2 ? st.exams[st.exams.length - 2] : null;
      const total = sum(latest.scores);
      const simGain = sum(st.simBoosts);
      const simTotal = Math.round((total + simGain) * 10) / 10;
      const gap = Math.round((st.targetScore - total) * 10) / 10;
      const dLast = prev ? Math.round((total - sum(prev.scores)) * 10) / 10 : null;
      const dFirst = st.exams.length >= 2 ? Math.round((total - sum(st.exams[0].scores)) * 10) / 10 : null;

      // 4. HERO SCORE LEDGER
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted;
      ctx.font = `500 17px ${T.sans}`;
      const examCaption = latest.rank ? `${latest.name}  ·  ${latest.rank}` : `最新考试  ·  ${latest.name}`;
      ctx.fillText(examCaption, L, Y + 15);

      ctx.fillStyle = T.ink;
      ctx.save();
      ctx.letterSpacing = '-1.8px';
      ctx.font = `700 ${margin >= 70 ? 104 : 112}px ${T.serif}`;
      const numW = Math.min(ctx.measureText(String(total)).width, CW * .53 - 96);
      ctx.fillText(String(total), L - 4, Y + 126, numW);
      ctx.restore();

      ctx.fillStyle = T.muted;
      ctx.font = `400 25px ${T.serif}`;
      ctx.fillText('/ 750', L + numW + 8, Y + 122);

      const splitX = L + CW * 0.53;
      ctx.strokeStyle = T.line;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(splitX, Y + 6); ctx.lineTo(splitX, Y + 130); ctx.stroke();

      const lx = splitX + 30;
      const ledgerRows = [
        ['冲刺目标', `${st.targetSchool}  ${st.targetScore}分`, T.ink],
        [
          simGain > 0 ? '模拟提分' : '目标差距',
          simGain > 0
            ? `${simTotal} 分（+${simGain}）`
            : (gap > 0 ? `还差 ${gap} 分` : `超目标 +${Math.abs(gap)} 分`),
          simGain > 0 ? T.sim : (gap > 0 ? T.accent : T.sim)
        ],
        [
          '成绩波动',
          dLast === null
            ? '首次建档'
            : `较上次 ${dLast >= 0 ? '+' : ''}${dLast}  累计 ${dFirst >= 0 ? '+' : ''}${dFirst}`,
          T.ink2
        ]
      ];

      ledgerRows.forEach(([k, v, col], idx) => {
        const ry = Y + 26 + idx * 44;
        ctx.save();
        ctx.textAlign = 'left';
        ctx.fillStyle = T.muted;
        ctx.font = `500 16px ${T.sans}`;
        ctx.letterSpacing = '0.9px';
        ctx.fillText(k, lx, ry);
        const start = lx + ctx.measureText(k).width + 12;
        ctx.textAlign = 'right';
        ctx.fillStyle = col;
        ctx.font = `600 20px ${T.sans}`;
        ctx.letterSpacing = '0.25px';
        const limit = R - start - 36;
        const end = R - Math.min(limit, ctx.measureText(v).width) - 12;
        ctx.fillText(v, R, ry, limit);
        ctx.strokeStyle = T.muted;
        ctx.globalAlpha = 0.32;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(start, ry - 6.5); ctx.lineTo(end, ry - 6.5); ctx.stroke();
        ctx.restore();
      });

      Y += st.showReview ? 158 : 198;
      hRule(Y);
      Y += st.showReview ? 24 : 52;

      // 5. 6-SUBJECT HORIZONTAL TRANSCRIPT STRIP
      const weakestIdx = latest.scores
        .map((sc, i) => ({ i, rate: sc / MAX_SCORES[i] }))
        .sort((a, b) => a.rate - b.rate)[0].i;

      const colW = CW / 6;
      subjects.forEach((name, i) => {
        const cx = L + colW * i + colW / 2;
        const sc = latest.scores[i];
        const mx = MAX_SCORES[i];
        const boost = st.simBoosts[i] || 0;
        const delta = prev ? Math.round((sc - prev.scores[i]) * 10) / 10 : null;
        const pct = Math.round((sc / mx) * 100);
        const isWeak = i === weakestIdx;

        if (i > 0) {
          ctx.strokeStyle = T.line; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(L + colW * i, Y + 4); ctx.lineTo(L + colW * i, Y + 106); ctx.stroke();
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = T.muted;
        ctx.font = `500 17px ${T.sans}`;
        ctx.fillText(name, cx, Y + 20);
        if (isWeak) {
          ctx.fillStyle = T.accent;
          ctx.fillRect(cx - 9, Y + 30, 18, 2.5);
        }

        ctx.fillStyle = T.ink;
        ctx.font = `700 34px ${T.serif}`;
        ctx.fillText(`${sc}`, cx, Y + 66);

        if (boost > 0) {
          ctx.fillStyle = T.sim;
          ctx.font = `600 16px ${T.sans}`;
          ctx.fillText(`+${boost} → ${sc + boost}`, cx, Y + 96);
        } else if (delta !== null && delta !== 0) {
          ctx.fillStyle = delta > 0 ? T.up : T.down;
          ctx.font = `600 15.5px ${T.sans}`;
          ctx.fillText(`${delta > 0 ? '+' : ''}${delta}  ·  ${pct}%`, cx, Y + 96);
        } else {
          ctx.fillStyle = T.muted;
          ctx.font = `500 15.5px ${T.sans}`;
          ctx.fillText(`${pct}%`, cx, Y + 96);
        }
      });

      Y += st.showReview ? 120 : 154;
      hRule(Y);
      Y += st.showReview ? 28 : 60;

      // 6. DUAL VISUALIZATION ROW
      const vizH = st.showReview ? (margin >= 70 ? 286 : 304) : (margin >= 70 ? 380 : 416);
      const leftW = CW * 0.56;
      const rightStart = L + leftW + 32;
      const rightW = R - rightStart;

      const trendLabel = st.trendIdx === -1 ? '历次总分走势' : `${subjects[st.trendIdx]}成绩走势`;
      ctx.textAlign = 'left';
      ctx.fillStyle = T.ink;
      ctx.font = `600 18px ${T.sans}`;
      ctx.fillText(trendLabel, L, Y + 15);

      ctx.save();
      drawMinimalTrend(ctx, L, Y + 30, leftW - 8, vizH - 36, st.trendIdx, T, st);
      ctx.restore();

      ctx.strokeStyle = T.line; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(L + leftW + 12, Y + 4); ctx.lineTo(L + leftW + 12, Y + vizH - 12); ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = T.ink;
      ctx.font = `600 18px ${T.sans}`;
      ctx.fillText('学科均衡度', rightStart, Y + 15);

      drawMinimalRadar(
        ctx,
        rightStart + rightW / 2,
        Y + vizH * 0.57,
        Math.min(rightW * 0.34, margin >= 70 ? 94 : 102),
        subjects,
        latest.scores,
        T, st
      );

      Y += vizH + 12;
      if (st.showReview) hRule(Y);
      Y += 30;

      // 7. BOTTOM REVIEW SECTION
      const footY = sy + sh - (margin >= 70 ? 28 : (margin > 0 ? 34 : 42));
      if (st.showReview) {
        const maxReviewBottom = footY - 50;

        ctx.textAlign = 'left';
        ctx.fillStyle = T.ink;
        ctx.font = `600 18px ${T.sans}`;
        ctx.fillText('下阶段重点调整', L, Y + 14);

        let ty = Y + 46;
        const activeTodos = st.todos.filter(t => t.text && t.text.trim()).slice(0, 4);
        const todoStep = activeTodos.length > 3 ? 37 : 41;

        activeTodos.forEach((item) => {
          if (ty > maxReviewBottom - 40) return;
          const bx = L, by = ty - 14;
          rRect(ctx, bx, by, 17, 17, 3);
          if (item.done) {
            ctx.fillStyle = T.ink; ctx.fill();
            ctx.strokeStyle = st.style === 'obsidian' ? '#12141A' : '#FFFFFF';
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.moveTo(bx + 3.5, by + 9);
            ctx.lineTo(bx + 7, by + 12.5);
            ctx.lineTo(bx + 13.5, by + 5);
            ctx.stroke();
          } else {
            ctx.strokeStyle = T.ink2; ctx.lineWidth = 1.5; ctx.stroke();
          }

          ctx.fillStyle = item.done ? T.muted : T.ink;
          ctx.font = `500 19px ${T.sans}`;
          const txt = wrapLines(ctx, item.text.trim(), CW - 34, 1)[0] || '';
          ctx.fillText(txt, L + 30, ty);
          ty += todoStep;
        });

        const note = (st.advice || '').trim();
        if (note && ty + 24 < maxReviewBottom) {
          ty += 10;
          ctx.fillStyle = T.ink2;
          ctx.font = `400 18.5px ${T.sans}`;
          const maxNoteLines = Math.max(1, Math.min(3, Math.floor((maxReviewBottom - ty) / 30)));
          const noteLines = wrapLines(ctx, note, CW - 26, maxNoteLines);
          const barH = Math.max(22, (noteLines.length - 1) * 30 + 20);
          ctx.strokeStyle = T.accent; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(L + 1, ty - 13); ctx.lineTo(L + 1, ty - 13 + barH); ctx.stroke();

          noteLines.forEach((ln, k) => {
            ctx.fillText(ln, L + 18, ty + 4 + k * 30);
          });
        }
      }

      // Footer
      hRule(footY - 32);
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted;
      ctx.font = `500 15.5px ${T.sans}`;
      ctx.fillText(footerLeft, L, footY);

      ctx.textAlign = 'right';
      ctx.fillText(formatDateDot(), R, footY);

    }

    function drawPreviewNotice(ctx, W, H, T) {
      // Free images keep the diagonal credit, including basic exports and clipboard copies.
      {
        ctx.save();
        ctx.translate(W/2, H/2);
        ctx.rotate(-Math.PI/6);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 23px ' + T.sans;
        ctx.letterSpacing = '0.5px';
        ctx.fillStyle = T.ink;
        ctx.globalAlpha = cur().style === 'obsidian' ? 0.10 : 0.082;
        for (let row = -8; row <= 8; row++) {
          for (let col = -4; col <= 4; col++) {
            ctx.fillText(FREE_MARK, col*345 + (row%2)*172, row*145);
          }
        }
        ctx.restore();
      }
    }

    function drawMinimalTrend(ctx, x, y, w, h, trendIdx, T, st) {
      const values = st.exams.map(e => trendIdx === -1 ? sum(e.scores) : e.scores[trendIdx]);
      const labels = st.exams.map(e => e.name);
      const maxFull = trendIdx === -1 ? 750 : MAX_SCORES[trendIdx];
      const targetVal = trendIdx === -1 ? st.targetScore : Math.round((st.targetScore / 750) * maxFull);

      const padL = 40, padR = 20, padT = 24, padB = 32;
      const pw = w - padL - padR, ph = h - padT - padB;
      const yMin = Math.max(0, Math.floor((Math.min(...values, targetVal) - (trendIdx === -1 ? 35 : 10)) / 10) * 10);
      const yMax = Math.min(maxFull, Math.ceil((Math.max(...values, targetVal) + (trendIdx === -1 ? 25 : 8)) / 10) * 10);
      const span = Math.max(yMax - yMin, 20);

      const pts = values.map((v, i) => ({
        x: values.length === 1 ? x + padL + pw / 2 : x + padL + (i / (values.length - 1)) * pw,
        y: y + padT + ph - ((v - yMin) / span) * ph,
        v, label: labels[i]
      }));

      ctx.strokeStyle = T.line; ctx.lineWidth = 1;
      ctx.fillStyle = T.muted; ctx.font = `500 13.5px ${T.sans}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (let k = 0; k <= 2; k++) {
        const val = Math.round(yMin + (span * k) / 2);
        const py = y + padT + ph - ((val - yMin) / span) * ph;
        ctx.beginPath(); ctx.moveTo(x + padL, py); ctx.lineTo(x + w - padR, py); ctx.stroke();
        ctx.fillText(val, x + padL - 9, py);
      }

      const ty = y + padT + ph - ((targetVal - yMin) / span) * ph;
      ctx.save();
      ctx.strokeStyle = T.accent; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x + padL, ty); ctx.lineTo(x + w - padR, ty); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = T.accent; ctx.font = `600 13.5px ${T.sans}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      const reference = '参考线 ' + targetVal;
      const right = x + w - padR;
      const refWidth = ctx.measureText(reference).width;
      const near = pts.some(p => p.x >= right - refWidth - 24 && Math.abs(p.y - ty) < 34);
      if (near) {
        ctx.fillText(reference, right, y - 13);
        ctx.save();
        ctx.setLineDash([5, 5]); ctx.strokeStyle = T.accent; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(right-refWidth-38, y-21); ctx.lineTo(right-refWidth-8, y-21); ctx.stroke();
        ctx.restore();
      } else ctx.fillText(reference, right, ty - 5);

      drawScoreCurve(ctx, pts, T);
      const dx = pw / Math.max(1, pts.length - 1);
      const numberStep = Math.ceil(48 / dx);
      const labelStep = Math.ceil(75 / dx);
      pts.forEach((p, i) => {
        const isLast = i === pts.length - 1;
        ctx.fillStyle = isLast ? T.accent : T.ink;
        ctx.font = `700 15.5px ${T.sans}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        if ((pts.length - 1 - i) % numberStep === 0) {
          ctx.fillText(p.v, p.x, p.y - 12);
        }

        ctx.fillStyle = T.muted;
        ctx.font = `500 13.5px ${T.sans}`;
        ctx.textBaseline = 'top';
        if ((pts.length - 1 - i) % labelStep === 0) {
          ctx.fillText(p.label.slice(0, 5), p.x, y + padT + ph + 11);
        }
      });
    }

    function drawMinimalRadar(ctx, cx, cy, r, subjects, scores, T, st) {
      const curRates = scores.map((s, i) => Math.min(1, Math.max(0.08, s / MAX_SCORES[i])));
      const simRates = scores.map((s, i) => Math.min(1, Math.max(0.08, (s + (st.simBoosts[i] || 0)) / MAX_SCORES[i])));
      const hasSim = sum(st.simBoosts) > 0;
      const targetRate = Math.min(1, st.targetScore / 750);

      ctx.save();
      ctx.setLineDash([2.5, 3.5]);
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 0.9;
      for (let lv = 1; lv <= 3; lv++) {
        const lr = (r * lv) / 3;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 3;
          const px = cx + lr * Math.cos(a), py = cy + lr * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = T.line; ctx.stroke();
      }
      ctx.restore();

      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
        ctx.save();
        ctx.globalAlpha = 0.5; ctx.lineWidth = 0.9;
        ctx.setLineDash([2.5, 3.5]);
        ctx.strokeStyle = T.line; ctx.stroke();
        ctx.restore();

        const lx = cx + (r + 22) * Math.cos(a), ly = cy + (r + 20) * Math.sin(a);
        ctx.fillStyle = T.ink2; ctx.font = `600 14.5px ${T.sans}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(subjects[i], lx, ly);
      }

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        const px = cx + r * targetRate * Math.cos(a), py = cy + r * targetRate * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = T.accent; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();

      if (hasSim) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 3;
          const px = cx + r * simRates[i] * Math.cos(a), py = cy + r * simRates[i] * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        // Only shade the projected increase so the two fills do not stack.
        const gain = new Path2D();
        for (const rates of [simRates, curRates]) {
          rates.forEach((rate, i) => {
            const a = -Math.PI / 2 + i * Math.PI / 3;
            const x = cx + r * rate * Math.cos(a), y = cy + r * rate * Math.sin(a);
            if (i === 0) gain.moveTo(x, y); else gain.lineTo(x, y);
          });
          gain.closePath();
        }
        ctx.fillStyle = 'rgba(74, 124, 100, 0.06)'; ctx.fill(gain, 'evenodd');
        ctx.strokeStyle = T.sim; ctx.setLineDash([4, 3]); ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
      }

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        const px = cx + r * curRates[i] * Math.cos(a), py = cy + r * curRates[i] * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = st.style === 'obsidian' ? 'rgba(242,242,240,0.08)' : 'rgba(24,24,27,0.08)';
      ctx.fill();
      ctx.strokeStyle = T.ink; ctx.lineWidth = 2.2; ctx.stroke();
    }

    // ================= EVENTS =================

    document.querySelectorAll('#sideTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#sideTabs .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`pane-${btn.dataset.tab}`).classList.add('active');
      });
    });

    ['studentName', 'targetSchool', 'targetScore', 'comboSelect', 'adviceText'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        const st = cur();
        st.studentName = document.getElementById('studentName').value;
        st.targetSchool = document.getElementById('targetSchool').value;
        st.targetScore = Math.min(750, Math.max(300, Number(document.getElementById('targetScore').value) || 600));
        st.combo = document.getElementById('comboSelect').value;

        st.advice = document.getElementById('adviceText').value;
        saveStore(); renderSidebar(); renderCardCanvas();
      });
    });

    function parseQuick() {
      if (!allowNewExam()) return;
      const raw = document.getElementById('quickInput').value.trim();
      if (!raw) return;
      const nums = raw.match(/\d+(?:\.\d+)?/g);
      if (!nums || nums.length < 6) { showToast('需要 6 科数字，例如：二模 112 125 130 84 85 87'); return; }
      const st = cur();
      const scores = nums.slice(-6).map((v, i) => Math.min(MAX_SCORES[i], Math.max(0, Number(v))));
      const first = raw.split(/[\s,，:：]+/)[0];
      const name = (first && !/^\d/.test(first) && !/^[语数英物化生政地史]\d/.test(first))
        ? first.slice(0, 10) : `第${st.exams.length + 1}次模考`;
      st.exams.push({ name, rank: '', scores });
      st.simBoosts = [0,0,0,0,0,0];
      document.getElementById('quickInput').value = '';
      saveStore(); renderSidebar(); renderCardCanvas();
      showToast(`已添加「${name}」`);
    }

    document.getElementById('btnQuickAdd').addEventListener('click', parseQuick);
    document.getElementById('quickInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); parseQuick(); } });

    document.getElementById('btnToggleManual').addEventListener('click', (e) => {
      const open = document.getElementById('manualGrid').classList.toggle('open');
      e.target.textContent = open ? '收起' : '逐科填写';
      if (!open && editingExamIdx !== -1) exitEditMode();
    });

    document.getElementById('btnCancelEdit').addEventListener('click', () => {
      exitEditMode(); renderExamList(getSubjects());
    });

    document.getElementById('btnManualAdd').addEventListener('click', () => {
      const st = cur();
      if (!st.exams[editingExamIdx] && !allowNewExam()) return;
      const name = document.getElementById('inName').value.trim() || `第${st.exams.length + 1}次模考`;
      const rank = document.getElementById('inRank').value.trim();
      const scores = [];
      for (let i = 0; i < 6; i++) {
        const raw = document.getElementById(`in${i}`).value;
        if (raw === '' || isNaN(Number(raw))) { showToast('请填完 6 科分数'); return; }
        scores.push(Math.min(MAX_SCORES[i], Math.max(0, Number(raw))));
      }
      if (editingExamIdx >= 0 && st.exams[editingExamIdx]) {
        st.exams[editingExamIdx] = { name, rank, scores };
        showToast(`已更新「${name}」`);
        exitEditMode();
      } else {
        st.exams.push({ name, rank, scores });
        st.simBoosts = [0,0,0,0,0,0];
        document.getElementById('inName').value = '';
        document.getElementById('inRank').value = '';
        for (let i = 0; i < 6; i++) document.getElementById(`in${i}`).value = '';
        showToast(`已添加「${name}」`);
      }
      saveStore(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('btnSmartSim').addEventListener('click', () => {
      const st = cur();
      if (!st.exams.length) return;
      const latest = st.exams[st.exams.length - 1];
      const gap = Math.ceil(st.targetScore - sum(latest.scores));
      if (gap <= 0) { st.simBoosts = [0,0,0,0,0,0]; saveStore(); renderSidebar(); renderCardCanvas(); showToast('已达到目标总分'); return; }
      const targetRate = Math.min(0.95, st.targetScore / 750);
      const weights = latest.scores.map((sc, i) => Math.max(0.03, (targetRate + 0.06) - sc / MAX_SCORES[i]) * (MAX_SCORES[i] - sc));
      const sumW = weights.reduce((a, b) => a + b, 0) || 1;
      const boosts = [0,0,0,0,0,0];
      let alloc = 0;
      for (let i = 0; i < 6; i++) {
        boosts[i] = Math.min(Math.floor(MAX_SCORES[i] - latest.scores[i]), Math.round((weights[i] / sumW) * gap));
        alloc += boosts[i];
      }
      let g = 0;
      while (alloc < gap && g++ < 200) {
        let best = -1, minR = 99;
        for (let i = 0; i < 6; i++) {
          if (latest.scores[i] + boosts[i] + 1 <= MAX_SCORES[i]) {
            const r = (latest.scores[i] + boosts[i]) / MAX_SCORES[i];
            if (r < minR) { minR = r; best = i; }
          }
        }
        if (best < 0) break;
        boosts[best]++; alloc++;
      }
      st.simBoosts = boosts;
      saveStore(); renderSidebar(); renderCardCanvas();
      showToast(`已补齐 +${alloc} 分`);
    });

    document.getElementById('btnResetSim').addEventListener('click', () => {
      cur().simBoosts = [0,0,0,0,0,0];
      saveStore(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('showReview').addEventListener('change', e => {
      cur().showReview = e.target.checked;
      saveStore(); renderCardCanvas();
    });

    document.getElementById('btnAddTodo').addEventListener('click', () => {
      const st = cur();
      if (st.todos.length >= 4) { showToast('卡片最多展示 4 条清单，精简更聚焦'); return; }
      st.todos.push({ done: false, text: '' });
      saveStore(); renderTodos(); renderCardCanvas();
    });

    document.getElementById('btnAutoAdvice').addEventListener('click', () => {
      const st = cur();
      st.advice = generateAutoAdvice();
      document.getElementById('adviceText').value = st.advice;
      saveStore(); renderCardCanvas();
    });

    document.querySelectorAll('#styleGrid .style-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const st = cur();
        st.style = btn.dataset.style;
        st.customBg = '';
        if (st.style === 'swiss-paper' || st.style === 'book-paper') {
          if (st.framePadding === 52) st.framePadding = 0;
        } else if (st.framePadding === 0) {
          st.framePadding = 52;
        }
        syncFormFields(); renderSidebar(); saveStore(); renderCardCanvas();
      });
    });

    document.querySelectorAll('#frameSizeChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        cur().framePadding = Number(btn.dataset.frame);
        syncFormFields(); saveStore(); renderCardCanvas();
      });
    });

    document.getElementById('btnUploadBg').addEventListener('click', () => {
      document.getElementById('bgFileInput').click();
    });

    document.getElementById('bgFileInput').addEventListener('change', (e) => {
      const st = cur();
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        if (st !== cur()) return;
        st.customBg = r.result;
        if (st.framePadding === 0) st.framePadding = 52;
        syncFormFields(); renderSidebar(); saveStore(); renderCardCanvas();
        showToast('已更换相纸背景图');
      };
      r.readAsDataURL(f);
      e.target.value = '';
    });

    document.getElementById('btnClearBg').addEventListener('click', () => {
      cur().customBg = '';
      saveStore(); renderSidebar(); renderCardCanvas();
      showToast('已恢复默认背景');
    });

    document.getElementById('btnExportJson').addEventListener('click', () => {
      const slim = { activeId: store.activeId, profiles: store.profiles.map(p => ({ ...p, customBg: '' })) };
      const blob = new Blob([JSON.stringify(slim, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `模考复盘档案备份_${formatDateDot()}.json`;
      a.click();
      showToast('档案备份已导出');
    });

    document.getElementById('btnImportJson').addEventListener('click', () => {
      document.getElementById('jsonFileInput').click();
    });

    document.getElementById('jsonFileInput').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (data && Array.isArray(data.profiles) && data.profiles.length) {
            if (!data.profiles.every(checkProfile)) {
              showToast('备份文件格式不正确'); return;
            }
            if(data.profiles.length!==1||data.profiles[0].exams.length>FREE_LIMIT||data.profiles[0].archivedExams?.length){
              showToast('体验版支持导入一个档案，最多 3 次模考。原数据未变动。');return;
            }
            if (!confirm('导入将替换当前浏览器里的全部档案，确定继续？')) return;
            store = data; exitEditMode();
            saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
            showToast(`已导入 ${data.profiles.length} 个档案`);
          } else showToast('备份文件格式不正确');
        } catch (err) { showToast('解析备份文件失败'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });

    document.getElementById('btnDemo').addEventListener('click', () => {
      const st = cur();
      if(!confirm('确定用示例数据替换当前档案吗？'))return;
      const fresh = makeDefaultProfile(st.profileLabel);

      fresh.id = st.id; fresh.style = st.style; fresh.framePadding = st.framePadding;
      const idx = store.profiles.findIndex(p => p.id === st.id);
      store.profiles[idx] = fresh;
      exitEditMode(); saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast('已重置为示例数据');
    });

    document.getElementById('btnClear').addEventListener('click', () => {
      if (!confirm('清空当前档案的全部成绩记录？')) return;
      const st = cur();
      if(st.profileLabel==='示例档案'){st.profileLabel='我的档案';st.todos=[];st.advice='';st.targetSchool=''}
      st.exams = []; st.simBoosts = [0,0,0,0,0,0];
      exitEditMode(); saveStore(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('btnCopyImg').addEventListener('click', async () => {
      if(!cur().exams.length)return;
      const canvas = basicImage();
      try {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('已复制图片，可直接 Ctrl+V 发到 QQ / 微信');
      } catch (err) {
        showToast('浏览器未允许复制，请使用「导出 PNG」');
      }
    });

    document.getElementById('btnExport').addEventListener('click', async () => {
      if(!cur().exams.length)return;
      const st = cur();
      const a = document.createElement('a');
      a.href = basicImage().toDataURL('image/png');
      a.download = (st.studentName || '模考复盘单') + '_成绩单.png';
      a.click();
      showToast('已导出 1080×1440 高清 PNG');
    });

    // ZIP (store). PNG is already compressed. This also works under file://.
    document.querySelectorAll('#layoutChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        cur().layoutMode = btn.dataset.layout;
        syncLayoutChips();
        saveStore();
        renderCardCanvas();
      });
    });

    syncFormFields();
    renderSidebar();
    await renderCardCanvas();
})();
