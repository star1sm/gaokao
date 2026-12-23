'use strict';
(function () {

    const _d = (a, k) => String.fromCharCode(...a.map((v, i) => v ^ ((k + i * 7) & 255)));
    const _cfg = {
      freeFooterText: '小红书 @Star1sm · 模考复盘工具',
      buyHintText: '获取方式：前往小红书 @Star1sm 主页橱窗下单 9.9 元（订单备注想绑定的昵称），获取专属激活码。'
    };
    const _p1 = [28,41,80,72,66,33,214,216,198,222,232,231,240,132,141,246,253,141,143,215];
    const _p2 = [206,219,174,166,144,243,254,251,146,156,138,132,130,165,175,191,176,78,88,60,37,46,21];
    const _p3 = [8,20,26,23,43,51,60,45,207,205,221];
    const STORAGE_KEY = 'gaokao_studio_profiles_v7';
    const LICENSE_KEY = 'gaokao_studio_license_v7';

    const EXAM_MODES = {
      gaokao: {
        titleDefault: '高三模考复盘单',
        targetSchool: '985工科',
        targetScore: 635,
        maxScores: [150, 150, 150, 100, 100, 100],
        totalMax: 750,
        quickPlaceholder: '粘贴如：二模 112 125 130 84 85 87',
        examPlaceholder: '高三二模',
        advice: '本次失分主要集中在数学中档计算与物理过程拆解，下周不盲目刷整套新卷，先吃透这次错题。',
        todos: [
          { done: false, text: '数学选填限时 35 分钟，草稿纸分区防抄错' },
          { done: false, text: '物理大题先画受力与过程图，稳拿中档步骤分' },
          { done: true,  text: '英语保持每天精读 1 篇完形，稳住优势手感' }
        ],
        demoExams: [
          { name: '十月联考', rank: '校排 94', scores: [106, 106, 122, 72, 76, 79] },
          { name: '期中统考', rank: '校排 76', scores: [108, 113, 124, 71, 80, 81] },
          { name: '高三一模', rank: '校排 52', scores: [110, 119, 128, 79, 82, 84] }
        ]
      },
      gaoyi: {
        titleDefault: '高一全科复盘单',
        targetSchool: '重点班 / 985',
        targetScore: 860,
        subjects: ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史', '地理'],
        maxScores: [150, 150, 150, 100, 100, 100, 100, 100, 100],
        totalMax: 1050,
        quickPlaceholder: '粘贴 9 科：期中 112 118 126 82 80 84 78 81 79',
        examPlaceholder: '高一期末',
        advice: '九科里物理与化学衔接坡度最大，选科前先把语数英主科稳住，小科按教材框架整理错题。',
        todos: [
          { done: false, text: '数学函数与不等式每天练 2 道中档解答题' },
          { done: false, text: '物理力学受力分析独立画图，不直接套结论' },
          { done: true,  text: '英语每天坚持 15 分钟词汇与长难句积累' }
        ],
        demoExams: [
          { name: '十月月考', rank: '级排 145', scores: [105, 108, 121, 71, 74, 79, 76, 78, 75] },
          { name: '期中统考', rank: '级排 112', scores: [108, 115, 124, 76, 78, 82, 78, 80, 77] },
          { name: '期末模考', rank: '级排 86',  scores: [112, 122, 128, 81, 82, 85, 80, 82, 80] }
        ]
      },
      zhongkao: {
        titleDefault: '初三中考复盘单',
        targetSchool: '市重点高中',
        targetScore: 620,
        subjects: ['语文', '数学', '英语', '物理', '化学', '道法', '历史'],
        maxScores: [120, 120, 120, 100, 100, 60, 60],
        totalMax: 680,
        quickPlaceholder: '粘贴 7 科：一模 102 108 112 88 86 52 54',
        examPlaceholder: '初三一模',
        advice: '主科基础较稳，但数学几何综合与物理电学实验题丢分明显，考前重点刷近三年本地真题。',
        todos: [
          { done: false, text: '数学几何压轴前两问保证满分，规范书写步骤' },
          { done: false, text: '物理电路动态分析每天精做 3 道真题' },
          { done: true,  text: '道法历史整理开卷速查目录，减少翻书时间' }
        ],
        demoExams: [
          { name: '期中考试', rank: '校排 88', scores: [96, 98, 106, 80, 79, 48, 50] },
          { name: '期末联考', rank: '校排 62', scores: [99, 104, 110, 84, 84, 51, 52] },
          { name: '初三一模', rank: '校排 41', scores: [103, 109, 113, 89, 88, 53, 54] }
        ]
      },
      xiaoxue: {
        titleDefault: '小学阶段复盘单',
        targetSchool: '期末全优冲刺',
        targetScore: 288,
        subjects: ['语文', '数学', '英语'],
        maxScores: [100, 100, 100],
        totalMax: 300,
        quickPlaceholder: '粘贴 3 科：单元测 94 98 95',
        examPlaceholder: '期末考试',
        advice: '字词默写和基础口算都比较稳，主要在数学应用题审题和语文阅读漏答上丢了几分，考前慢读题干两遍。',
        todos: [
          { done: false, text: '每天 10 分钟口算与竖式练习，争取计算零失误' },
          { done: false, text: '数学应用题先圈出关键词和单位，再下笔列算式' },
          { done: true,  text: '语文古诗与易错字词每晚听写 10 个' }
        ],
        demoExams: [
          { name: '一单元测', rank: '', scores: [88, 91, 90] },
          { name: '期中考试', rank: '', scores: [92, 95, 93] },
          { name: '期末模考', rank: '', scores: [95, 98, 96] }
        ]
      },
      kaoyan: {
        titleDefault: '考研模考复盘单',
        targetSchool: '985工学硕士',
        targetScore: 390,
        subjects: ['政治', '英语', '数学/专一', '专业课'],
        maxScores: [100, 100, 150, 150],
        totalMax: 500,
        quickPlaceholder: '粘贴 4 科：模考 72 78 116 122',
        examPlaceholder: '考前模考三',
        advice: '数学选填耗时偏长导致后两道大题来不及细算，接下来全真限时卡表，把真题错题二刷吃透。',
        todos: [
          { done: false, text: '数学每天上午 8:30-11:30 严格卡表练套卷' },
          { done: false, text: '政治肖四/核心考点选择题错题二刷不过夜' },
          { done: true,  text: '英语大小作文打磨固定高分句式模板' }
        ],
        demoExams: [
          { name: '十月摸底', rank: '', scores: [64, 71, 98, 108] },
          { name: '十一月模拟', rank: '', scores: [69, 75, 109, 116] },
          { name: '十二月冲刺', rank: '', scores: [73, 79, 118, 123] }
        ]
      }
    };

    function getModeKey(st) {
      return (st && EXAM_MODES[st.examMode]) ? st.examMode : 'gaokao';
    }

    function getModeSpec(st) {
      return EXAM_MODES[getModeKey(st)];
    }

    function getMaxScores(st = cur()) {
      return getModeSpec(st).maxScores;
    }

    function getTotalMax(st = cur()) {
      return getModeSpec(st).totalMax;
    }

    function _v(inputStr, pArr, pKey) {
      const s = _d(pArr, pKey) + '::' + inputStr.trim().toLowerCase();
      let h1 = 0x811c9dc5 >>> 0;
      let h2 = 0x9e3779b1 >>> 0;
      for (let i = 0; i < s.length; i++) {
        const c = s.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 ^= (c + i * 31);
        h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
      }
      h1 = (h1 ^ (h1 >>> 16)) >>> 0;
      h2 = (h2 ^ (h2 >>> 13)) >>> 0;
      const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
      let out = '';
      let n1 = h1, n2 = h2;
      for (let i = 0; i < 4; i++) { out += chars[n1 % chars.length]; n1 = Math.floor(n1 / chars.length); }
      out += '-';
      for (let i = 0; i < 4; i++) { out += chars[n2 % chars.length]; n2 = Math.floor(n2 / chars.length); }
      return 'GK-' + out;
    }

    const _mk = _v(_d(_p3, 73), _p2, 137);

    function loadLicense() {
      try {
        const raw = localStorage.getItem(LICENSE_KEY);
        if (raw) {
          const lic = JSON.parse(raw);
          if (lic.mode === 'master' && lic.code === _mk) return lic;
          if (lic.mode === 'buyer' && lic.nick && lic.code === _v(lic.nick, _p1, 91)) return lic;
        }
      } catch (e) {}
      return { mode: 'free', nick: '', code: '' };
    }

    let license = loadLicense();
    const isPro = () => license.mode === 'buyer' || license.mode === 'master';
    const isMaster = () => license.mode === 'master';
    const FREE_MARK = '小红书@Star1sm';
    const DEFAULT_PRO_SIGNATURE = _cfg.freeFooterText;

    function cardSignature(profile) {
      return isPro() ? profile.watermark : FREE_MARK;
    }

    function makeDefaultProfile(label = '示例档案', examMode = 'gaokao') {
      const mode = EXAM_MODES[examMode] ? examMode : 'gaokao';
      const spec = EXAM_MODES[mode];
      return {
        id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        profileLabel: label,
        examMode: mode,
        style: 'swiss-paper',
        layoutMode: 'full',
        showReview: true,
        framePadding: 0,
        trendIdx: -1,
        customBg: '',
        studentName: spec.titleDefault,
        targetSchool: spec.targetSchool,
        targetScore: spec.targetScore,
        combo: '物,化,生',
        watermark: DEFAULT_PRO_SIGNATURE,
        advice: spec.advice,
        todos: JSON.parse(JSON.stringify(spec.todos)),
        simBoosts: new Array(spec.maxScores.length).fill(0),
        exams: JSON.parse(JSON.stringify(spec.demoExams))
      };
    }

    function loadStore() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length) return parsed;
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
      if (!EXAM_MODES[p.examMode]) p.examMode = 'gaokao';
      const n = getMaxScores(p).length;
      if (!p.simBoosts || p.simBoosts.length !== n) p.simBoosts = new Array(n).fill(0);
      if (!Array.isArray(p.todos)) p.todos = [];
      if (typeof p.framePadding !== 'number') p.framePadding = 0;
      if (p.layoutMode !== 'cover' && p.layoutMode !== 'compare') p.layoutMode = 'full';
      if (typeof p.showReview !== 'boolean') p.showReview = true;
      // Migrate the previous example signature without replacing a blank or custom signature.
      if (typeof p.watermark !== 'string' || (!p.signatureEdited &&
          (p.watermark === '985工科 · 模考复盘记录' || p.watermark === '小红书 @Starism · 模考复盘工具'))) {
        p.watermark = DEFAULT_PRO_SIGNATURE;
      }
      syncHistory(p);
      if (typeof p.trendIdx !== 'number' || p.trendIdx >= n) p.trendIdx = -1;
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

    function getSubjects(st = cur()) {
      const mode = getModeKey(st);
      if (mode !== 'gaokao') return EXAM_MODES[mode].subjects.slice();
      const [s3, s4, s5] = (st.combo || '物,化,生').split(',');
      const map = { '物': '物理', '化': '化学', '生': '生物', '政': '政治', '地': '地理', '史': '历史' };
      return ['语文', '数学', '英语', map[s3] || s3, map[s4] || s4, map[s5] || s5];
    }

    function sum(arr) {
      return Math.round(arr.reduce((a, b) => a + Number(b || 0), 0) * 10) / 10;
    }

    function getCountdown(st = cur()) {
      const mode = getModeKey(st);
      const now = new Date();
      let y = now.getFullYear();
      if (mode === 'gaoyi') {
        return { text: `高一全科 · 满分 1050` };
      }
      if (mode === 'xiaoxue') {
        return { text: `小学三科 · 满分 300` };
      }
      if (mode === 'zhongkao') {
        let target = new Date(y, 5, 20);
        if (now > target) target = new Date(y + 1, 5, 20);
        const days = Math.ceil((target - now) / 86400000);
        return { text: `${target.getFullYear()} 中考倒计时 ${days} 天` };
      }
      if (mode === 'kaoyan') {
        let target = new Date(y, 11, 20);
        if (now > target) target = new Date(y + 1, 11, 20);
        const days = Math.ceil((target - now) / 86400000);
        return { text: `${target.getFullYear() + 1} 考研倒计时 ${days} 天` };
      }
      let target = new Date(y, 5, 7);
      if (now > target) target = new Date(y + 1, 5, 7);
      const days = Math.ceil((target - now) / 86400000);
      return { text: `${target.getFullYear()} 高考倒计时 ${days} 天` };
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
      const subjects = getSubjects(st);
      const maxScores = getMaxScores(st);
      const latest = st.exams[st.exams.length - 1];
      const total = sum(latest.scores);
      const gap = Math.round((st.targetScore - total) * 10) / 10;
      const ranked = subjects.map((name, i) => ({
        name, rate: (latest.scores[i] || 0) / maxScores[i]
      })).sort((a, b) => a.rate - b.rate);
      const w1 = ranked[0], w2 = ranked[1] || ranked[0], best = ranked[ranked.length - 1];
      const head = gap > 0 ? `距目标（${st.targetScore}分）差 ${gap} 分，` : `已达到目标线（${st.targetScore}分），`;
      return `${head}当前得分率最低的是${w1.name}（${Math.round(w1.rate * 100)}%）与${w2.name}（${Math.round(w2.rate * 100)}%），下阶段优先补齐这两科的中档题漏洞，${best.name}保持日常手感即可。`;
    }

    const FREE_LIMIT = 3;
    const LIMIT_TITLE = '免费版最多记录 3 次模考，解锁 Pro 陪跑整个高三';

    // Preserve older scores on downgrade. Only the three active slots are editable.
    function syncHistory(p) {
      if (isPro()) {
        if (p.archivedExams && p.archivedExams.length) {
          if (editingExamIdx >= 0) editingExamIdx += p.archivedExams.length;
          p.exams = p.archivedExams.concat(p.exams);
          delete p.archivedExams;
        }
      } else if (p.exams.length > FREE_LIMIT) {
        const older = p.exams.splice(0, p.exams.length - FREE_LIMIT);
        p.archivedExams = (p.archivedExams || []).concat(older);
      }
    }

    function allowNewExam() {
      if (isPro() || cur().exams.length < FREE_LIMIT) return true;
      openProModal(LIMIT_TITLE);
      return false;
    }

    function activeProEffects(st, mode = st.layoutMode) {
      const effects = [];
      if (st.style !== 'swiss-paper') effects.push('相纸版式');
      if (st.customBg) effects.push('自定义背景');
      if (mode === 'cover') effects.push('极简封面卡');
      if (mode === 'compare') effects.push('对比战报卡');
      if (st.trendIdx !== -1) effects.push('单科走势');
      if (sum(st.simBoosts) > 0) effects.push('提分测算');
      if (st.showReview) effects.push('复盘清单与评语');
      return effects;
    }

    function needsProForCurrentCard(mode) {
      return !isPro() && activeProEffects(cur(), mode).length > 0;
    }

    function allowOutput(pair = false) {
      const mode = pair ? 'cover' : cur().layoutMode;
      if (!needsProForCurrentCard(mode)) return true;
      const title = pair ? '解锁 Pro，成套导出封面与内页' : '解锁 Pro，导出或复制当前复盘单';
      const effects = activeProEffects(cur(), mode);
      openProModal(title, '当前使用了' + effects.join('、') + '。');
      return false;
    }

    function syncOutputUI() {
      const locked = needsProForCurrentCard();
      document.getElementById('btnExport').textContent = locked ? '解锁并导出 PNG' : '导出 PNG';
      document.getElementById('btnCopyImg').title = locked ? '解锁 Pro 后复制当前图片' : '复制图片';
      const mBtn = document.getElementById('btnMobileExport');
      if (mBtn) mBtn.textContent = locked ? '解锁导出' : '保存图片';
    }

    function openProModal(customTitle, hint = '') {
      const info = document.getElementById('outputHint');
      info.hidden = !hint;
      info.textContent = hint;
      if (hint) {
        const st = cur();
        const steps = [];
        if (st.style !== 'swiss-paper') steps.push('选用极简白纸');
        if (st.customBg) steps.push('恢复默认背景');
        if (st.layoutMode !== 'full') steps.push('切回完整复盘单');
        if (st.trendIdx !== -1) steps.push('切回总分走势');
        if (sum(st.simBoosts) > 0) steps.push('清零提分测算');
        if (st.showReview) steps.push('在「复盘」中关闭清单与评语展示');
        info.textContent += steps.length ? '免费导出基础成绩单，请' + steps.join('、') + '。' : '你仍可单独导出基础成绩单。';
      }
      document.getElementById('buyHintText').textContent = _cfg.buyHintText;
      const already = document.getElementById('proAlreadyBox');
      const form = document.getElementById('proUnlockForm');
      const manage = document.getElementById('proManageActions');

      if (isPro()) {
        document.getElementById('proModalTitle').textContent = isMaster() ? '管理员无限模式' : 'Pro 完整版已激活';
        already.style.display = 'block';
        already.textContent = isMaster()
          ? '已开启作者自用管理员模式：无昵称绑定限制，可自由创建多学生档案与导出全部版式。'
          : `已激活专属 Pro 版（绑定昵称：${license.nick}），已解锁无限次模考、多档案、所有版式及无水印高清导出。`;
        form.style.display = 'none';
        manage.style.display = 'flex';
      } else {
        document.getElementById('proModalTitle').textContent = customTitle || '解锁 Pro 完整版';
        already.style.display = 'none';
        form.style.display = 'block';
        manage.style.display = 'none';
      }
      document.getElementById('proModal').classList.add('open');
      document.querySelector('#proModal .modal').scrollTop = 0;
      document.getElementById('btnClosePro').focus();
    }

    function syncLicenseUI() {
      const btn = document.getElementById('btnOpenPro');
      if (isMaster()) {
        btn.textContent = '管理员';
        btn.classList.add('unlocked');
      } else if (isPro()) {
        btn.textContent = 'Pro 已解锁';
        btn.classList.add('unlocked');
      } else {
        btn.textContent = '解锁 Pro';
        btn.classList.remove('unlocked');
      }

      document.querySelectorAll('.pro-tag').forEach(el => {
        el.style.display = isPro() ? 'none' : 'inline-block';
      });

      const wmInput = document.getElementById('watermark');
      const wmPill = document.getElementById('watermarkProPill');
      wmInput.disabled = !isPro();
      wmPill.style.display = isPro() ? 'none' : 'inline-block';

      const titleInput = document.getElementById('studentName');
      const bindHint = document.getElementById('titleBindHint');
      if (license.mode === 'buyer') {
        titleInput.disabled = true;
        bindHint.textContent = `已绑定：${license.nick}`;
      } else {
        titleInput.disabled = false;
        bindHint.textContent = '';
      }
    }

    // ================= SIDEBAR RENDERING =================
    function renderProfileSelect() {
      const sel = document.getElementById('profileSelect');
      sel.disabled = !isPro() && store.profiles.length > 1;
      sel.innerHTML = store.profiles.map(p =>
        `<option value="${p.id}" ${p.id === store.activeId ? 'selected' : ''}>${p.profileLabel}</option>`
      ).join('');
      document.getElementById('btnDelProfile').style.display = isPro() && store.profiles.length > 1 ? 'inline' : 'none';
    }

    function syncLayoutChips() {
      const mode = cur().layoutMode;
      document.querySelectorAll('#layoutChips .chip').forEach(btn => {
        const active = btn.dataset.layout === mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function renderManualSubjectFields() {
      const st = cur();
      const subjects = getSubjects(st);
      const maxScores = getMaxScores(st);
      const wrap = document.getElementById('manualSubjectFields');
      const prevVals = [];
      for (let i = 0; i < 12; i++) {
        const el = document.getElementById(`in${i}`);
        if (el) prevVals[i] = el.value;
      }
      wrap.style.gridTemplateColumns = subjects.length === 4 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)';
      wrap.innerHTML = subjects.map((s, i) => `
        <div class="field">
          <label id="lbl${i}">${s}(${maxScores[i]})</label>
          <input id="in${i}" type="number" step="0.5" min="0" max="${maxScores[i]}" value="${prevVals[i] != null ? prevVals[i] : ''}" />
        </div>
      `).join('');
    }

    function applyPresetSwatches() {
      const presets = window.PRESET_BACKGROUNDS || {};
      const isHttp = location.protocol !== 'file:';
      const cream = presets.cream || (isHttp ? './assets/bg-cream.jpg' : '');
      const sky = presets.sky || (isHttp ? './assets/bg-sky.jpg' : '');
      const dark = presets.dark || (isHttp ? './assets/bg-dark.jpg' : '');
      if (cream) document.getElementById('swatchCream').style.backgroundImage = `url("${cream}")`;
      if (sky) document.getElementById('swatchSky').style.backgroundImage = `url("${sky}")`;
      if (dark) document.getElementById('swatchDark').style.backgroundImage = `url("${dark}")`;
    }

    function syncFormFields() {
      document.getElementById('showReview').checked = cur().showReview;
      syncLayoutChips();
      const st = cur();
      const spec = getModeSpec(st);
      const modeKey = getModeKey(st);
      document.getElementById('examModeSelect').value = modeKey;
      document.getElementById('comboField').style.display = modeKey === 'gaokao' ? 'flex' : 'none';
      document.getElementById('quickInput').placeholder = spec.quickPlaceholder;
      document.getElementById('inName').placeholder = spec.examPlaceholder;
      document.getElementById('targetScore').max = spec.totalMax;
      document.getElementById('studentName').value = license.mode === 'buyer' ? `${license.nick} · ${spec.titleDefault.replace(/^高三/, '')}` : st.studentName;
      document.getElementById('targetSchool').value = st.targetSchool;
      document.getElementById('targetScore').value = st.targetScore;
      document.getElementById('comboSelect').value = st.combo;
      document.getElementById('watermark').value = cardSignature(st);
      document.getElementById('adviceText').value = st.advice;

      applyPresetSwatches();

      document.querySelectorAll('#styleGrid .style-option').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.style === st.style);
      });
      document.querySelectorAll('#frameSizeChips .chip').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.frame) === st.framePadding);
      });
      renderManualSubjectFields();
      syncLicenseUI();
    }

    function renderSidebar() {
      const st = cur();
      const subjects = getSubjects(st);
      const maxScores = getMaxScores(st);
      if (document.getElementById('manualSubjectFields').children.length !== subjects.length) {
        renderManualSubjectFields();
      } else {
        subjects.forEach((s, i) => {
          const lbl = document.getElementById(`lbl${i}`);
          if (lbl) lbl.textContent = `${s}(${maxScores[i]})`;
        });
      }
      renderProfileSelect();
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
      historyHint.hidden = isPro() || !(st.archivedExams && st.archivedExams.length);
      if (!historyHint.hidden) historyHint.textContent = '另有 ' + st.archivedExams.length + ' 次历史记录已保留，解锁 Pro 后可查看。';
      const box = document.getElementById('examList');
      if (!st.exams.length) {
        box.innerHTML = '<div style="font-size:12.5px;color:var(--muted);padding:8px 0;">暂无模考记录</div>';
        return;
      }
      box.innerHTML = st.exams.map((e, i) => {
        const brief = subjects.map((s, k) => `${s[0]}${e.scores[k]}`).join(' ');
        const rankHtml = e.rank ? `<span class="exam-rank-tag">${e.rank}</span>` : '';
        return `
          <div class="exam-item ${editingExamIdx === i ? 'editing' : ''}">
            <div class="exam-meta" data-edit="${i}" title="点击修改这条成绩">
              <span class="exam-name">${e.name}${rankHtml}</span>
              <span class="exam-sub">${brief}</span>
            </div>
            <div class="exam-right">
              <span class="exam-total">${sum(e.scores)}</span>
              <button class="link-btn danger" data-del="${i}">删</button>
            </div>
          </div>
        `;
      }).join('');
    }

    function startEditExam(idx) {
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
      const n = getMaxScores(st).length;
      if (document.getElementById('manualSubjectFields').children.length !== n) renderManualSubjectFields();
      for (let i = 0; i < n; i++) {
        const inp = document.getElementById(`in${i}`);
        if (inp) inp.value = e.scores[i] != null ? e.scores[i] : '';
      }
      renderExamList(getSubjects(st));
    };

    function exitEditMode() {
      editingExamIdx = -1;
      document.getElementById('formModeTitle').textContent = '添加模考';
      document.getElementById('btnManualAdd').textContent = '确认添加';
      document.getElementById('btnCancelEdit').style.display = 'none';
      document.getElementById('inName').value = '';
      document.getElementById('inRank').value = '';
      const n = getMaxScores().length;
      for (let i = 0; i < n; i++) {
        const inp = document.getElementById(`in${i}`);
        if (inp) inp.value = '';
      }
    }

    function deleteExam(idx) {
      const st = cur();
      st.exams.splice(idx, 1);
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
      const maxScores = getMaxScores(st);

      for (let i = 0; i < maxScores.length; i++) {
        const room = Math.max(0, Math.floor(maxScores[i] - (latest.scores[i] || 0)));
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
        const curSc = latest.scores[i] || 0;
        const room = Math.max(0, Math.floor(maxScores[i] - curSc));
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
      const trimmed = (advice || '').trim();
      const mFirst = trimmed.match(/^[^\n。！？!?]*(?:[。！？!?]|$)/);
      const first = mFirst ? mFirst[0] : '';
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
      ctx.fillText(cd.text, x+w-inset, y+83);

      ctx.textAlign = 'center';
      if (st.exams.length) {
        const totals = st.exams.map(e => sum(e.scores));
        const total = totals[totals.length-1];
        const gap = Math.round((st.targetScore-total)*10)/10;
        ctx.letterSpacing = '-3px';
        ctx.font = `700 140px ${T.serif}`;
        ctx.fillStyle = T.ink;
        const bounds = ctx.measureText(String(total));
        const asc = typeof bounds.actualBoundingBoxAscent === 'number' ? bounds.actualBoundingBoxAscent : 100;
        const desc = typeof bounds.actualBoundingBoxDescent === 'number' ? bounds.actualBoundingBoxDescent : 0;
        ctx.fillText(String(total), cx, yAt(.35) + (asc - desc) / 2);
        ctx.letterSpacing = '1.3px';
        ctx.font = `500 23px ${T.sans}`;
        ctx.fillStyle = T.accent;
        ctx.fillText(gap > 0 ? `距目标还差 ${gap} 分` : gap < 0 ? `已超目标 ${-gap} 分` : '已达目标', cx, yAt(.475));

        const values = st.trendIdx === -1 ? totals : st.exams.map(e => e.scores[st.trendIdx]);
        const lo = Math.min(...values), hi = Math.max(...values);
        const range = Math.max(hi-lo, st.trendIdx === -1 ? Math.max(15, Math.round(getTotalMax(st) * 0.055)) : 12);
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
      if (st.customBg) return st.customBg;
      const presets = window.PRESET_BACKGROUNDS || {};
      if (theme.presetKey && presets[theme.presetKey]) return presets[theme.presetKey];
      if (theme.presetKey && location.protocol !== 'file:') {
        const map = { cream: './assets/bg-cream.jpg', sky: './assets/bg-sky.jpg', dark: './assets/bg-dark.jpg' };
        return map[theme.presetKey] || '';
      }
      return '';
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

    function paintSheet(canvas, mode, photo) {
      const st = cur();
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

      const displayTitle = license.mode === 'buyer'
        ? `${license.nick} · ${getModeSpec(st).titleDefault.replace(/^高三/, '')}`
        : (st.studentName || getModeSpec(st).titleDefault);
      const footerLeft = cardSignature(st);
      if (cover) drawFrontPage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh);
      else if (mode === 'compare') drawComparePage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh, subjects);
      else drawFullPage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh, subjects);
      finishPaper(ctx, sx, sy, sw, sh, radius, st.style === 'obsidian');
      ctx.restore();
      drawPreviewNotice(ctx, W, H, T);
    }

    function drawComparePage(ctx, T, st, cd, displayTitle, footerLeft, sx, sy, sw, sh, subjects) {
      const margin = sx, W = 1080, H = 1440;
      const padX = margin >= 70 ? 54 : (margin > 0 ? 62 : 76);
      const padY = margin >= 70 ? 48 : (margin > 0 ? 56 : 68);
      const L = sx + padX;
      const R = sx + sw - padX;
      const CW = R - L;
      let Y = sy + padY;
      const footY = sy + sh - (margin >= 70 ? 28 : (margin > 0 ? 34 : 42));

      function hRule(yPos, heavy = false) {
        ctx.strokeStyle = heavy ? T.ink : T.line;
        ctx.lineWidth = heavy ? 2 : 1.2;
        ctx.beginPath(); ctx.moveTo(L, yPos); ctx.lineTo(R, yPos); ctx.stroke();
      }

      // 1. Masthead
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillStyle = T.ink;
      ctx.font = `700 28px ${T.sans}`;
      ctx.fillText(displayTitle, L, Y + 24);

      ctx.textAlign = 'right';
      ctx.fillStyle = T.muted;
      ctx.font = `500 17px ${T.sans}`;
      ctx.fillText(cd.text, R, Y + 22);

      Y += 44;
      hRule(Y, true);
      Y += 36;

      if (st.exams.length < 2) {
        ctx.textAlign = 'center';
        ctx.fillStyle = T.muted;
        ctx.font = `500 23px ${T.sans}`;
        ctx.fillText('录入至少 2 次模考后自动生成进退步对比战报', W / 2, H / 2);
        hRule(footY - 32);
        ctx.textAlign = 'left';
        ctx.font = `500 15.5px ${T.sans}`;
        ctx.fillText(footerLeft, L, footY);
        ctx.textAlign = 'right';
        ctx.fillText(formatDateDot(), R, footY);
        return;
      }

      const first = st.exams[0];
      const latest = st.exams[st.exams.length - 1];
      const firstTot = sum(first.scores);
      const latestTot = sum(latest.scores);
      const diffTot = Math.round((latestTot - firstTot) * 10) / 10;
      const totalMax = getTotalMax(st);
      const maxScores = getMaxScores(st);
      const gap = Math.round((st.targetScore - latestTot) * 10) / 10;

      // 2. Hero Comparison Banner
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted;
      ctx.font = `500 18px ${T.sans}`;
      ctx.fillText(`阶段对比  ·  ${first.name}  →  ${latest.name}`, L, Y + 16);

      if (first.rank && latest.rank) {
        ctx.textAlign = 'right';
        ctx.fillStyle = T.accent;
        ctx.font = `600 18px ${T.sans}`;
        ctx.fillText(`${first.rank}  →  ${latest.rank}`, R, Y + 16);
      }

      // Big Before -> After total score
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted;
      ctx.font = `600 50px ${T.serif}`;
      ctx.fillText(String(firstTot), L, Y + 114);
      const wFirst = ctx.measureText(String(firstTot)).width;

      ctx.fillStyle = T.muted;
      ctx.font = `400 32px ${T.sans}`;
      ctx.fillText('→', L + wFirst + 18, Y + 106);

      ctx.fillStyle = T.ink;
      ctx.save();
      ctx.letterSpacing = '-2px';
      ctx.font = `700 ${margin >= 70 ? 96 : 106}px ${T.serif}`;
      const xLatest = L + wFirst + 62;
      ctx.fillText(String(latestTot), xLatest, Y + 122);
      const wLatest = ctx.measureText(String(latestTot)).width;
      ctx.restore();

      ctx.fillStyle = T.muted;
      ctx.font = `400 22px ${T.serif}`;
      ctx.fillText(`/ ${totalMax}`, xLatest + wLatest + 10, Y + 118);

      // Right Delta Summary
      ctx.textAlign = 'right';
      ctx.fillStyle = diffTot >= 0 ? T.up : T.down;
      ctx.font = `700 44px ${T.serif}`;
      ctx.fillText(`${diffTot >= 0 ? '+' : ''}${diffTot} 分`, R, Y + 86);

      ctx.fillStyle = T.ink2;
      ctx.font = `500 17px ${T.sans}`;
      ctx.fillText(
        gap > 0 ? `距 ${st.targetSchool} ${st.targetScore} 还差 ${gap} 分` : `已达 ${st.targetSchool} 目标线`,
        R, Y + 122
      );

      Y += 156;
      hRule(Y);
      Y += 32;

      // 3. Subject-by-Subject Progress Bars
      ctx.textAlign = 'left';
      ctx.fillStyle = T.ink;
      ctx.font = `600 18px ${T.sans}`;
      ctx.fillText('各科进退步拆解', L, Y + 14);

      ctx.textAlign = 'right';
      ctx.fillStyle = T.muted;
      ctx.font = `500 15px ${T.sans}`;
      ctx.fillText(`${first.name} → ${latest.name}  /  涨跌`, R, Y + 14);

      Y += 42;
      const nSub = subjects.length;
      const availH = (footY - 210) - Y;
      const rowH = Math.min(82, Math.max(48, Math.floor(availH / nSub)));
      const nameColW = 104;
      const rightColW = 215;
      const barX = L + nameColW;
      const barW = CW - nameColW - rightColW;

      const diffs = subjects.map((name, i) => {
        const s0 = first.scores[i] || 0;
        const s1 = latest.scores[i] || 0;
        const mx = maxScores[i];
        return { name, s0, s1, mx, d: Math.round((s1 - s0) * 10) / 10, rate1: s1 / mx };
      });

      diffs.forEach((item, idx) => {
        const cy = Y + idx * rowH + rowH * 0.52;
        if (idx > 0) {
          ctx.strokeStyle = T.line; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(L, Y + idx * rowH); ctx.lineTo(R, Y + idx * rowH); ctx.stroke();
        }

        // Subject label
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillStyle = T.ink;
        ctx.font = `600 ${nSub >= 9 ? 17 : 19}px ${T.sans}`;
        ctx.fillText(item.name, L, cy, nameColW - 10);

        // Minimal dual-state progress bar
        const bh = nSub >= 9 ? 8 : 10;
        const r0 = Math.min(1, Math.max(0, item.s0 / item.mx));
        const r1 = Math.min(1, Math.max(0, item.s1 / item.mx));
        const minR = Math.min(r0, r1), maxR = Math.max(r0, r1);

        rRect(ctx, barX, cy - bh / 2, barW, bh, bh / 2);
        ctx.fillStyle = T.line; ctx.fill();

        if (minR > 0) {
          rRect(ctx, barX, cy - bh / 2, Math.max(bh, barW * minR), bh, bh / 2);
          ctx.fillStyle = st.style === 'obsidian' ? 'rgba(242,242,240,0.28)' : 'rgba(24,24,27,0.20)';
          ctx.fill();
        }
        if (maxR > minR) {
          rRect(ctx, barX + barW * minR, cy - bh / 2, Math.max(6, barW * (maxR - minR)), bh, bh / 2);
          ctx.fillStyle = item.d >= 0 ? T.up : T.down;
          ctx.fill();
        }

        // Score shift text
        ctx.textAlign = 'right';
        ctx.fillStyle = T.ink2;
        ctx.font = `500 ${nSub >= 9 ? 16 : 18}px ${T.sans}`;
        ctx.fillText(`${item.s0} → ${item.s1}`, R - 78, cy);

        // Delta readout
        ctx.fillStyle = item.d > 0 ? T.up : (item.d < 0 ? T.down : T.muted);
        ctx.font = `700 ${nSub >= 9 ? 17 : 19}px ${T.sans}`;
        ctx.fillText(item.d > 0 ? `+${item.d}` : (item.d < 0 ? `${item.d}` : '持平'), R, cy);
      });

      Y += nSub * rowH + 18;
      hRule(Y);
      Y += 28;

      // 4. Bottom 2-Column Highlight (Biggest Gain vs Next Focus)
      const bestGain = diffs.slice().sort((a, b) => b.d - a.d)[0];
      const weakest = diffs.slice().sort((a, b) => a.rate1 - b.rate1)[0];
      const midX = L + CW * 0.5;

      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted; ctx.font = `500 16px ${T.sans}`;
      ctx.fillText('本阶段进步最大', L, Y + 14);
      ctx.fillStyle = bestGain.d >= 0 ? T.up : T.ink;
      ctx.font = `700 28px ${T.serif}`;
      ctx.fillText(`${bestGain.name}  ${bestGain.d >= 0 ? '+' : ''}${bestGain.d} 分`, L, Y + 54);

      ctx.strokeStyle = T.line; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(midX, Y + 4); ctx.lineTo(midX, Y + 64); ctx.stroke();

      ctx.fillStyle = T.muted; ctx.font = `500 16px ${T.sans}`;
      ctx.fillText('下阶段重点提分', midX + 28, Y + 14);
      ctx.fillStyle = T.accent;
      ctx.font = `700 28px ${T.serif}`;
      ctx.fillText(`${weakest.name}  ${Math.round(weakest.rate1 * 100)}%`, midX + 28, Y + 54);

      // Optional single concise sentence if space allows
      const note = (st.advice || '').trim();
      if (st.showReview && note && Y + 104 < footY - 40) {
        ctx.fillStyle = T.ink2;
        ctx.font = `400 17.5px ${T.sans}`;
        const line = wrapLines(ctx, note, CW, 1)[0] || '';
        ctx.fillText(line, L, Y + 98);
      }

      // 5. Footer
      hRule(footY - 32);
      ctx.textAlign = 'left';
      ctx.fillStyle = T.muted;
      ctx.font = `500 15.5px ${T.sans}`;
      ctx.fillText(footerLeft, L, footY);
      ctx.textAlign = 'right';
      ctx.fillText(formatDateDot(), R, footY);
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
      ctx.fillText(cd.text, R, Y + 22);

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

      const totalMax = getTotalMax(st);
      const maxScores = getMaxScores(st);
      ctx.fillStyle = T.muted;
      ctx.font = `400 25px ${T.serif}`;
      ctx.fillText(`/ ${totalMax}`, L + numW + 8, Y + 122);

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

      // 5. N-SUBJECT HORIZONTAL TRANSCRIPT STRIP (Adapts cleanly to 4 / 6 / 7 / 9 subjects!)
      const nSub = subjects.length;
      const weakestIdx = latest.scores
        .slice(0, nSub)
        .map((sc, i) => ({ i, rate: (sc || 0) / maxScores[i] }))
        .sort((a, b) => a.rate - b.rate)[0].i;

      const colW = CW / nSub;
      const nameSz = nSub >= 9 ? 14.5 : (nSub >= 7 ? 15.5 : 17);
      const scoreSz = nSub >= 9 ? 26 : (nSub >= 7 ? 30 : 34);
      const subSz = nSub >= 9 ? 12.5 : (nSub >= 7 ? 14 : 15.5);

      subjects.forEach((name, i) => {
        const cx = L + colW * i + colW / 2;
        const sc = latest.scores[i] || 0;
        const mx = maxScores[i];
        const boost = st.simBoosts[i] || 0;
        const delta = prev ? Math.round((sc - (prev.scores[i] || 0)) * 10) / 10 : null;
        const pct = Math.round((sc / mx) * 100);
        const isWeak = i === weakestIdx;

        if (i > 0) {
          ctx.strokeStyle = T.line; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(L + colW * i, Y + 4); ctx.lineTo(L + colW * i, Y + 106); ctx.stroke();
        }

        ctx.textAlign = 'center';
        ctx.fillStyle = T.muted;
        ctx.font = `500 ${nameSz}px ${T.sans}`;
        ctx.fillText(name, cx, Y + 20, colW - 8);
        if (isWeak) {
          ctx.fillStyle = T.accent;
          ctx.fillRect(cx - 8, Y + 30, 16, 2.5);
        }

        ctx.fillStyle = T.ink;
        ctx.font = `700 ${scoreSz}px ${T.serif}`;
        ctx.fillText(`${sc}`, cx, Y + 66);

        if (boost > 0) {
          ctx.fillStyle = T.sim;
          ctx.font = `600 ${subSz}px ${T.sans}`;
          ctx.fillText(nSub >= 9 ? `+${boost}` : `+${boost} → ${sc + boost}`, cx, Y + 96);
        } else if (delta !== null && delta !== 0) {
          ctx.fillStyle = delta > 0 ? T.up : T.down;
          ctx.font = `600 ${subSz}px ${T.sans}`;
          ctx.fillText(nSub >= 9 ? `${delta > 0 ? '+' : ''}${delta}` : `${delta > 0 ? '+' : ''}${delta}  ·  ${pct}%`, cx, Y + 96);
        } else {
          ctx.fillStyle = T.muted;
          ctx.font = `500 ${subSz}px ${T.sans}`;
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
      drawMinimalTrend(ctx, L, Y + 30, leftW - 8, vizH - 36, st.trendIdx, T);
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
        T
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

      // 8. FOOTER COLOPHON (Locked to Creator Promo on Free; Customizable on Pro!)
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
      if (!isPro()) {
        ctx.save();
        ctx.translate(W/2, H/2);
        ctx.rotate(-Math.PI/6);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 23px ' + T.sans;
        ctx.letterSpacing = '0.5px';
        ctx.fillStyle = T.ink;
        const isProPreview = needsProForCurrentCard();
        const wmText = isProPreview ? (FREE_MARK + ' · Pro 预览') : FREE_MARK;
        ctx.globalAlpha = isProPreview
          ? (cur().style === 'obsidian' ? 0.17 : 0.145)
          : (cur().style === 'obsidian' ? 0.10 : 0.082);
        for (let row = -8; row <= 8; row++) {
          for (let col = -4; col <= 4; col++) {
            ctx.fillText(wmText, col*365 + (row%2)*182, row*155);
          }
        }
        ctx.restore();
      }
      if (needsProForCurrentCard()) {
        ctx.save();
        rRect(ctx, W / 2 - 210, H - 96, 420, 44, 22);
        ctx.fillStyle = 'rgba(24, 24, 27, 0.82)';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `600 16px ${T.sans}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Pro 效果预览中 · 激活后无水印高清导出', W / 2, H - 74);
        ctx.restore();
      }
    }

    function drawMinimalTrend(ctx, x, y, w, h, trendIdx, T) {
      const st = cur();
      const maxScores = getMaxScores(st);
      const totalMax = getTotalMax(st);
      const values = st.exams.map(e => trendIdx === -1 ? sum(e.scores) : (e.scores[trendIdx] || 0));
      const labels = st.exams.map(e => e.name);
      const maxFull = trendIdx === -1 ? totalMax : maxScores[trendIdx];
      const targetVal = trendIdx === -1 ? st.targetScore : Math.round((st.targetScore / totalMax) * maxFull);

      const padL = 40, padR = 20, padT = 24, padB = 32;
      const pw = w - padL - padR, ph = h - padT - padB;
      const yPadLow = trendIdx === -1 ? Math.max(12, Math.round(totalMax * 0.045)) : 10;
      const yPadHigh = trendIdx === -1 ? Math.max(8, Math.round(totalMax * 0.03)) : 8;
      const yMin = Math.max(0, Math.floor((Math.min(...values, targetVal) - yPadLow) / 10) * 10);
      const yMax = Math.min(maxFull, Math.ceil((Math.max(...values, targetVal) + yPadHigh) / 10) * 10);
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

    function drawMinimalRadar(ctx, cx, cy, r, subjects, scores, T) {
      const st = cur();
      const n = subjects.length;
      const maxScores = getMaxScores(st);
      const totalMax = getTotalMax(st);
      const curRates = maxScores.map((mx, i) => Math.min(1, Math.max(0.08, (scores[i] || 0) / mx)));
      const simRates = maxScores.map((mx, i) => Math.min(1, Math.max(0.08, ((scores[i] || 0) + (st.simBoosts[i] || 0)) / mx)));
      const hasSim = sum(st.simBoosts) > 0;
      const targetRate = Math.min(1, st.targetScore / totalMax);
      const step = (2 * Math.PI) / n;

      ctx.save();
      ctx.setLineDash([2.5, 3.5]);
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 0.9;
      for (let lv = 1; lv <= 3; lv++) {
        const lr = (r * lv) / 3;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + i * step;
          const px = cx + lr * Math.cos(a), py = cy + lr * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = T.line; ctx.stroke();
      }
      ctx.restore();

      const lblFont = n >= 9 ? 12.5 : 14.5;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + i * step;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
        ctx.save();
        ctx.globalAlpha = 0.5; ctx.lineWidth = 0.9;
        ctx.setLineDash([2.5, 3.5]);
        ctx.strokeStyle = T.line; ctx.stroke();
        ctx.restore();

        const lx = cx + (r + 22) * Math.cos(a), ly = cy + (r + 20) * Math.sin(a);
        ctx.fillStyle = T.ink2; ctx.font = `600 ${lblFont}px ${T.sans}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(subjects[i], lx, ly);
      }

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + i * step;
        const px = cx + r * targetRate * Math.cos(a), py = cy + r * targetRate * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = T.accent; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();

      if (hasSim) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + i * step;
          const px = cx + r * simRates[i] * Math.cos(a), py = cy + r * simRates[i] * Math.sin(a);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const gain = new Path2D();
        for (const rates of [simRates, curRates]) {
          rates.forEach((rate, i) => {
            const a = -Math.PI / 2 + i * step;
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
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + i * step;
        const px = cx + r * curRates[i] * Math.cos(a), py = cy + r * curRates[i] * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = st.style === 'obsidian' ? 'rgba(242,242,240,0.08)' : 'rgba(24,24,27,0.08)';
      ctx.fill();
      ctx.strokeStyle = T.ink; ctx.lineWidth = 2.2; ctx.stroke();
    }

    // ================= EVENTS =================
    document.getElementById('btnOpenPro').addEventListener('click', () => openProModal());
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        document.getElementById('proModal').classList.remove('open');
        document.getElementById('saveImgModal').classList.remove('open');
      }
    });
    document.getElementById('btnClosePro').addEventListener('click', () => {
      document.getElementById('proModal').classList.remove('open');
    });
    document.getElementById('proModal').addEventListener('click', (e) => {
      if (e.target.id === 'proModal') document.getElementById('proModal').classList.remove('open');
    });

    document.getElementById('btnActivatePro').addEventListener('click', () => {
      const nick = document.getElementById('proNickInput').value.trim();
      const code = document.getElementById('proCodeInput').value.trim().toUpperCase();
      if (!code) { showToast('请输入激活码'); return; }

      if (code === _mk) {
        license = { mode: 'master', nick: '管理员', code };
        try { localStorage.setItem(LICENSE_KEY, JSON.stringify(license)); } catch (e) {}
        document.getElementById('proModal').classList.remove('open');
        syncFormFields(); renderSidebar(); renderCardCanvas();
        showToast('管理员无限模式已开启');
        return;
      }

      if (!nick) { showToast('请填写下单时绑定的昵称'); return; }
      if (code === _v(nick, _p1, 91)) {
        license = { mode: 'buyer', nick, code };
        try { localStorage.setItem(LICENSE_KEY, JSON.stringify(license)); } catch (e) {}
        document.getElementById('proModal').classList.remove('open');
        syncFormFields(); renderSidebar(); renderCardCanvas();
        showToast(`激活成功，欢迎 ${nick}`);
      } else {
        showToast('昵称与激活码不匹配，请核对后重试');
      }
    });

    document.getElementById('btnLogoutPro').addEventListener('click', () => {
      exitEditMode();
      license = { mode: 'free', nick: '', code: '' };
      try { localStorage.removeItem(LICENSE_KEY); } catch (e) {}
      document.getElementById('proModal').classList.remove('open');
      syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast('已切换回免费体验版');
    });

    document.getElementById('profileSelect').addEventListener('change', (e) => {
      if (!isPro()) { e.target.value = store.activeId; openProModal('解锁 Pro，使用多档案'); return; }
      store.activeId = e.target.value;
      exitEditMode(); saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('btnNewProfile').addEventListener('click', () => {
      if (!isPro()) { openProModal('新建多档案需要 Pro 版'); return; }
      const name = prompt('输入新档案名称（例如：物理答疑-小明）', `学生 ${store.profiles.length + 1}`);
      if (!name || !name.trim()) return;
      const p = makeDefaultProfile(name.trim(), getModeKey(cur()));
      p.studentName = `${name.trim()} · 模考复盘`;
      p.exams = []; p.advice = '';
      store.profiles.push(p); store.activeId = p.id;
      exitEditMode(); saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast(`已新建档案「${name.trim()}」`);
    });

    document.getElementById('btnDelProfile').addEventListener('click', () => {
      if (!isPro()) { openProModal('解锁 Pro，管理多档案'); return; }
      if (store.profiles.length <= 1) return;
      const st = cur();
      if (!confirm(`确定删除档案「${st.profileLabel}」吗？`)) return;
      store.profiles = store.profiles.filter(p => p.id !== st.id);
      store.activeId = store.profiles[0].id;
      exitEditMode(); saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast('已删除该档案');
    });

    document.querySelectorAll('#sideTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#sideTabs .tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`pane-${btn.dataset.tab}`).classList.add('active');
      });
    });

    document.getElementById('examModeSelect').addEventListener('change', (e) => {
      const nextMode = e.target.value;
      const st = cur();
      if (nextMode === getModeKey(st)) return;
      if (st.exams.length && !confirm('切换考试模式将按新科目载入示例成绩（建议先导出备份或新建独立档案），确定切换吗？')) {
        e.target.value = getModeKey(st);
        return;
      }
      const spec = EXAM_MODES[nextMode];
      st.examMode = nextMode;
      st.studentName = spec.titleDefault;
      st.targetSchool = spec.targetSchool;
      st.targetScore = spec.targetScore;
      st.advice = spec.advice;
      st.todos = JSON.parse(JSON.stringify(spec.todos));
      st.simBoosts = new Array(spec.maxScores.length).fill(0);
      st.exams = JSON.parse(JSON.stringify(spec.demoExams));
      delete st.archivedExams;
      st.trendIdx = -1;
      exitEditMode();
      saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast('已切换考试模式');
    });

    ['studentName', 'targetSchool', 'targetScore', 'comboSelect', 'watermark', 'adviceText'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        const st = cur();
        const totalMax = getTotalMax(st);
        if (license.mode !== 'buyer') st.studentName = document.getElementById('studentName').value;
        st.targetSchool = document.getElementById('targetSchool').value;
        st.targetScore = Math.min(totalMax, Math.max(Math.round(totalMax * 0.2), Number(document.getElementById('targetScore').value) || Math.round(totalMax * 0.8)));
        st.combo = document.getElementById('comboSelect').value;
        if (isPro() && id === 'watermark') {
          st.watermark = document.getElementById('watermark').value;
          st.signatureEdited = true;
        }
        st.advice = document.getElementById('adviceText').value;
        saveStore(); renderSidebar(); renderCardCanvas();
      });
    });

    function parseQuick() {
      if (!allowNewExam()) return;
      const raw = document.getElementById('quickInput').value.trim();
      if (!raw) return;
      const st = cur();
      const maxScores = getMaxScores(st);
      const n = maxScores.length;
      const nums = raw.match(/\d+(?:\.\d+)?/g);
      if (!nums || nums.length < n) { showToast(`需要 ${n} 科数字（${getModeSpec(st).quickPlaceholder}）`); return; }
      const scores = nums.slice(-n).map((v, i) => Math.min(maxScores[i], Math.max(0, Number(v))));
      const first = raw.split(/[\s,，:：]+/)[0];
      const name = (first && !/^\d/.test(first) && !/^[语数英物化生政地史道专]\d/.test(first))
        ? first.slice(0, 10) : `第${st.exams.length + 1}次模考`;
      st.exams.push({ name, rank: '', scores });
      st.simBoosts = new Array(n).fill(0);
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
      const maxScores = getMaxScores(st);
      const n = maxScores.length;
      const name = document.getElementById('inName').value.trim() || `第${st.exams.length + 1}次模考`;
      const rank = document.getElementById('inRank').value.trim();
      const scores = [];
      for (let i = 0; i < n; i++) {
        const raw = document.getElementById(`in${i}`).value;
        if (raw === '' || isNaN(Number(raw))) { showToast(`请填完 ${n} 科分数`); return; }
        scores.push(Math.min(maxScores[i], Math.max(0, Number(raw))));
      }
      if (editingExamIdx >= 0 && st.exams[editingExamIdx]) {
        st.exams[editingExamIdx] = { name, rank, scores };
        showToast(`已更新「${name}」`);
        exitEditMode();
      } else {
        st.exams.push({ name, rank, scores });
        st.simBoosts = new Array(n).fill(0);
        document.getElementById('inName').value = '';
        document.getElementById('inRank').value = '';
        for (let i = 0; i < n; i++) document.getElementById(`in${i}`).value = '';
        showToast(`已添加「${name}」`);
      }
      saveStore(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('btnSmartSim').addEventListener('click', () => {
      const st = cur();
      if (!st.exams.length) return;
      const maxScores = getMaxScores(st);
      const totalMax = getTotalMax(st);
      const n = maxScores.length;
      const latest = st.exams[st.exams.length - 1];
      const gap = Math.ceil(st.targetScore - sum(latest.scores));
      if (gap <= 0) { st.simBoosts = new Array(n).fill(0); saveStore(); renderSidebar(); renderCardCanvas(); showToast('已达到目标总分'); return; }
      const targetRate = Math.min(0.95, st.targetScore / totalMax);
      const weights = maxScores.map((mx, i) => {
        const sc = latest.scores[i] || 0;
        return Math.max(0.03, (targetRate + 0.06) - sc / mx) * (mx - sc);
      });
      const sumW = weights.reduce((a, b) => a + b, 0) || 1;
      const boosts = new Array(n).fill(0);
      let alloc = 0;
      for (let i = 0; i < n; i++) {
        boosts[i] = Math.min(Math.floor(maxScores[i] - (latest.scores[i] || 0)), Math.round((weights[i] / sumW) * gap));
        alloc += boosts[i];
      }
      let g = 0;
      while (alloc < gap && g++ < 300) {
        let best = -1, minR = 99;
        for (let i = 0; i < n; i++) {
          const sc = latest.scores[i] || 0;
          if (sc + boosts[i] + 1 <= maxScores[i]) {
            const r = (sc + boosts[i]) / maxScores[i];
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
      cur().simBoosts = new Array(getMaxScores().length).fill(0);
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
            if (!data.profiles.every(p => Array.isArray(p.exams) && (p.archivedExams == null || Array.isArray(p.archivedExams)))) {
              showToast('备份文件格式不正确'); return;
            }
            if (!isPro() && data.profiles.some(p => p.exams.length > FREE_LIMIT)) {
              openProModal(LIMIT_TITLE); return;
            }
            if (!isPro() && data.profiles.length > 1) {
              openProModal('解锁 Pro，导入多档案'); return;
            }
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
      const fresh = makeDefaultProfile(st.profileLabel, getModeKey(st));
      if (st.archivedExams && st.archivedExams.length) fresh.archivedExams = st.archivedExams;
      fresh.id = st.id; fresh.style = st.style; fresh.framePadding = st.framePadding;
      const idx = store.profiles.findIndex(p => p.id === st.id);
      store.profiles[idx] = fresh;
      exitEditMode(); saveStore(); syncFormFields(); renderSidebar(); renderCardCanvas();
      showToast('已重置为示例数据');
    });

    document.getElementById('btnClear').addEventListener('click', () => {
      if (!confirm('清空当前档案的全部成绩记录？')) return;
      const st = cur();
      st.exams = []; st.simBoosts = new Array(getMaxScores(st).length).fill(0);
      exitEditMode(); saveStore(); renderSidebar(); renderCardCanvas();
    });

    document.getElementById('btnCopyImg').addEventListener('click', async () => {
      if (!allowOutput()) return;
      if (!await renderCardCanvas() || needsProForCurrentCard()) return;
      const canvas = document.getElementById('previewCanvas');
      try {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showToast('已复制图片，可直接 Ctrl+V 发到 QQ / 微信');
      } catch (err) {
        showToast('本地离线打开暂不支持直接复制，请点右侧「导出 PNG」');
      }
    });

    let lastExportUrl = '', lastExportFilename = '模考复盘单.png';
    async function runExportPng(openMobileSheet = false) {
      if (!allowOutput()) return;
      if (!await renderCardCanvas() || needsProForCurrentCard()) return;
      const st = cur();
      lastExportUrl = document.getElementById('previewCanvas').toDataURL('image/png');
      const suffix = st.layoutMode === 'cover' ? '_封面' : (st.layoutMode === 'compare' ? '_对比战报' : '');
      lastExportFilename = `${(license.mode === 'buyer' ? license.nick : st.studentName) || '模考复盘单'}${suffix}.png`;

      const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
      const isMobileLike = openMobileSheet || window.innerWidth <= 1024 || isTouchDevice;
      if (isMobileLike) {
        document.getElementById('saveImgPreview').src = lastExportUrl;
        document.getElementById('saveImgModal').classList.add('open');
      }
      const a = document.createElement('a');
      a.href = lastExportUrl;
      a.download = lastExportFilename;
      a.click();
      showToast(isMobileLike ? '已生成高清原图，可长按保存到相册' : '已导出 1080×1440 高清 PNG');
    }

    document.getElementById('btnExport').addEventListener('click', () => runExportPng(false));
    document.getElementById('btnMobileExport').addEventListener('click', () => runExportPng(true));
    document.getElementById('btnTriggerDownload').addEventListener('click', () => {
      if (!lastExportUrl) return;
      const a = document.createElement('a');
      a.href = lastExportUrl;
      a.download = lastExportFilename;
      a.click();
    });
    document.getElementById('btnCloseSaveImg').addEventListener('click', () => {
      document.getElementById('saveImgModal').classList.remove('open');
    });
    document.getElementById('saveImgModal').addEventListener('click', (e) => {
      if (e.target.id === 'saveImgModal') document.getElementById('saveImgModal').classList.remove('open');
    });
    function fitPreviewCanvas() {
      const wrap = document.querySelector('.stage-canvas-wrap');
      const cvs = document.getElementById('previewCanvas');
      if (!wrap || !cvs || wrap.clientWidth <= 0 || wrap.clientHeight <= 0) return;
      const cs = window.getComputedStyle ? window.getComputedStyle(wrap) : null;
      const px = cs ? (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) : 32;
      const py = cs ? (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0) : 32;
      const aw = Math.max(120, wrap.clientWidth - px);
      const ah = Math.max(160, Math.min(wrap.clientHeight - py, 850));
      const h = Math.min(ah, aw * (4 / 3));
      const w = h * (3 / 4);
      cvs.style.width = Math.floor(w) + 'px';
      cvs.style.height = Math.floor(h) + 'px';
    }

    window.addEventListener('resize', fitPreviewCanvas);
    window.addEventListener('load', fitPreviewCanvas);
    window.addEventListener('orientationchange', () => setTimeout(fitPreviewCanvas, 120));

    document.querySelectorAll('#mobileDock .dock-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.mview;
        document.body.setAttribute('data-mobile-view', v);
        document.querySelectorAll('#mobileDock .dock-tab').forEach(b => b.classList.toggle('active', b === btn));
        if (v === 'preview') { fitPreviewCanvas(); renderCardCanvas(); }
      });
    });

    // ZIP (store). PNG is already compressed. This also works under file://.
    function makePrintArchive(files) {
      const local = [], directory = [];
      const crcTable = Uint32Array.from({length:256}, (_,i) => {
        let n = i;
        for (let j=0; j<8; j++) n = (n>>>1) ^ (n&1 ? 0xedb88320 : 0);
        return n;
      });
      const now = new Date();
      const date = ((now.getFullYear()-1980)<<9) | ((now.getMonth()+1)<<5) | now.getDate();
      const time = (now.getHours()<<11) | (now.getMinutes()<<5) | (now.getSeconds()>>1);
      let offset = 0, directorySize = 0;
      for (const {name,data} of files) {
        const label = new TextEncoder().encode(name);
        let crc = 0xffffffff;
        for (const byte of data) crc = (crc>>>8) ^ crcTable[(crc^byte)&255];
        const entry = new DataView(new ArrayBuffer(30));
        entry.setUint32(0,0x04034b50,true);
        entry.setUint16(4,20,true);
        entry.setUint16(6,0x0800,true);
        entry.setUint16(10,time,true);
        entry.setUint16(12,date,true);
        entry.setUint32(14,crc^0xffffffff,true);
        entry.setUint32(18,data.length,true);
        entry.setUint32(22,data.length,true);
        entry.setUint16(26,label.length,true);
        local.push(entry,label,data);
        const record = new DataView(new ArrayBuffer(46));
        record.setUint32(0,0x02014b50,true);
        record.setUint16(4,20,true);
        new Uint8Array(record.buffer,6,26).set(new Uint8Array(entry.buffer,4));
        record.setUint32(42,offset,true);
        directory.push(record,label);
        directorySize += 46+label.length;
        offset += 30+label.length+data.length;
      }
      const end = new DataView(new ArrayBuffer(22));
      end.setUint32(0,0x06054b50,true);
      end.setUint16(8,files.length,true);
      end.setUint16(10,files.length,true);
      end.setUint32(12,directorySize,true);
      end.setUint32(16,offset,true);
      return new Blob([...local,...directory,end], {type:'application/zip'});
    }

    document.querySelectorAll('#layoutChips .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        cur().layoutMode = btn.dataset.layout;
        syncLayoutChips();
        saveStore();
        renderCardCanvas();
      });
    });

    document.getElementById('btnExportPair').addEventListener('click', async e => {
      if (!allowOutput(true)) return;
      const st = cur(), button = e.currentTarget;
      if (!st.exams.length) { showToast('请先录入模考成绩'); return; }
      button.disabled = true;
      try {
        const src = cardPhoto(st);
        const photo = src ? await loadImage(src) : null;
        if (st !== cur() || src !== cardPhoto(st) || needsProForCurrentCard('cover')) {
          showToast('档案或版式已切换，请重新导出'); return;
        }
        const title = (license.mode === 'buyer' ? license.nick : st.studentName) || '模考复盘单';
        const page = document.createElement('canvas');
        page.width = 1080; page.height = 1440;
        const modesToExport = st.exams.length >= 2 ? ['cover', 'full', 'compare'] : ['cover', 'full'];
        const nameMap = { cover: '01-极简封面卡.png', full: '02-完整复盘单.png', compare: '03-进退步对比战报.png' };
        const files = await Promise.all(modesToExport.map(async mode => {
          paintSheet(page, mode, photo);
          const blob = await new Promise(resolve => page.toBlob(resolve, 'image/png'));
          const buf = blob.arrayBuffer
            ? await blob.arrayBuffer()
            : await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsArrayBuffer(blob); });
          return { name: nameMap[mode], data: new Uint8Array(buf) };
        }));
        const a = document.createElement('a');
        if (!allowOutput(true)) return;
        a.href = URL.createObjectURL(makePrintArchive(files));
        a.download = title + '_复盘套图.zip';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        showToast(`已成套导出 ${files.length} 张 PNG`);
      } catch (error) {
        showToast('成套导出失败，请分别导出 PNG');
      } finally {
        button.disabled = false;
      }
    });

    document.getElementById('examList').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) { deleteExam(Number(delBtn.dataset.del)); return; }
      const editMeta = e.target.closest('[data-edit]');
      if (editMeta) { startEditExam(Number(editMeta.dataset.edit)); }
    });

    // Boot
    window.__onBgReady = function () {
      applyPresetSwatches();
      renderCardCanvas();
    };
    syncFormFields();
    renderSidebar();
    fitPreviewCanvas();
    if (window.requestAnimationFrame) requestAnimationFrame(fitPreviewCanvas);
    renderCardCanvas();

})();
