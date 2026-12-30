/* 六壬天枢 —— 离线象解
 * 以传统课体、四课三传、天将、神煞、旺衰、年命为据，生成结构化象解。
 * 只作传统文化参考，不作医疗、法律、投资等现实决策依据。
 */
(function (root) {
  'use strict';
  const XS = root.XS;
  const ZHI = XS.ZHI;

  const CATS = [
    { id: '通用', icon: '玄', hint: '总论盘面' },
    { id: '终身', icon: '命', hint: '一生格局、命途' },
    { id: '财运', icon: '财', hint: '求财、经营、回款' },
    { id: '婚姻', icon: '缘', hint: '感情、婚配、复合' },
    { id: '疾病', icon: '医', hint: '病势、医药、调养' },
    { id: '功名', icon: '仕', hint: '升迁、职位、功名' },
    { id: '前程', icon: '程', hint: '前途、事业、方向' },
    { id: '考试', icon: '文', hint: '考试、文书、录取' },
    { id: '出行', icon: '行', hint: '出行、行人、消息' },
    { id: '失物', icon: '寻', hint: '失物、走失、寻人' },
    { id: '官讼', icon: '讼', hint: '诉讼、纠纷、是非' },
    { id: '家宅', icon: '宅', hint: '家宅、搬迁、安居' },
    { id: '胎产', icon: '胎', hint: '胎孕、生产' },
    { id: '天时', icon: '天', hint: '天气、时令' }
  ];

  const JIANG_MEAN = {
    贵人: '尊长、提携、贵气；临事多有人相助，也主倚靠。',
    螣蛇: '虚惊、缠绕、反复；主心神不宁、事有牵连。',
    朱雀: '文书、口舌、消息；主言语、信件、考试文牍。',
    六合: '和合、中介、成双；主合作、婚恋、撮合。',
    勾陈: '牵连、迟滞、官讼；主纠缠、旧事、田土。',
    青龙: '喜庆、财帛、正途；主升迁、进财、吉庆。',
    天空: '虚诈、落空、不实；主约而不定、言而无信。',
    白虎: '急迫、伤病、威权；主压力、竞争、刑伤。',
    太常: '衣食、礼仪、日常；主平稳、供给、宴乐。',
    玄武: '暗昧、盗失、隐情；主隐瞒、遗失、私情。',
    太阴: '阴私、内助、暗助；主幕后、女性、隐私。',
    天后: '恩泽、妇人、护佑；主柔和、照顾、婚孕。'
  };

  const KEY_SHA = ['贵人', '驿马', '天马', '丁马', '桃花', '日禄', '羊刃', '文昌', '天医', '生气', '死气', '死神', '墓神', '丧门', '吊客', '病符', '太岁', '岁破', '月破', '旬空', '胎神', '血支', '血忌', '华盖', '将星', '劫煞', '亡神', '孤辰', '寡宿', '天喜', '天赦', '闭口'];

  const CAT_LEI = {
    终身: { lq: ['官鬼', '妻财', '子孙'], jiang: ['贵人', '青龙'], sha: ['日禄', '文昌', '天喜'] },
    财运: { lq: ['妻财'], jiang: ['青龙', '太常'], sha: ['驿马', '日禄'] },
    婚姻: { lq: [], jiang: ['六合', '天后', '太阴'], sha: ['桃花', '天喜'] },
    疾病: { lq: ['官鬼'], jiang: ['白虎', '天空'], sha: ['天医', '生气', '死气', '死神', '墓神', '病符'] },
    功名: { lq: ['官鬼', '父母'], jiang: ['青龙', '贵人'], sha: ['驿马', '日禄', '文昌'] },
    前程: { lq: ['官鬼', '父母', '妻财'], jiang: ['青龙', '贵人'], sha: ['驿马', '天马', '日禄', '文昌'] },
    考试: { lq: ['父母', '官鬼'], jiang: ['朱雀', '贵人'], sha: ['文昌', '驿马', '日禄'] },
    出行: { lq: [], jiang: ['青龙', '白虎', '玄武'], sha: ['驿马', '天马', '丁马'] },
    失物: { lq: ['妻财', '父母'], jiang: ['玄武', '天空'], sha: ['旬空', '闭口'] },
    官讼: { lq: ['官鬼', '父母'], jiang: ['勾陈', '白虎', '朱雀'], sha: ['岁破', '月破', '羊刃'] },
    家宅: { lq: ['父母', '子孙'], jiang: ['青龙', '白虎', '螣蛇'], sha: ['月破', '丧门', '吊客', '病符', '天喜'] },
    胎产: { lq: ['子孙'], jiang: ['天后', '六合'], sha: ['胎神', '血支', '血忌', '生气'] },
    天时: { lq: [], jiang: ['玄武', '天后', '朱雀'], sha: [] }
  };

  const CAT_DISCLAIMER = {
    终身: '传统象义只作文化参考，人生走向仍取决于现实选择与长期行动，不宜以一盘定终身。',
    前程: '传统象义只作文化参考，职业与学业决策请结合现实条件、能力与机会。',
    疾病: '传统象义只作文化参考，不构成诊断或用药建议；如有不适，请及时就医并以临床诊断为准。',
    官讼: '传统象义只作文化参考，不构成法律意见；涉及诉讼请咨询专业律师。',
    财运: '传统象义只作文化参考，不构成投资建议；财务决策请独立判断。',
    胎产: '传统象义只作文化参考，不构成医疗建议；孕期与生产请遵从医嘱。',
    婚姻: '传统象义只作文化参考，现实关系仍需双方沟通与选择。',
    失物: '传统象义只作文化参考，不替代实际寻找与报警处理。'
  };

  const posRank = { '初传': 0, '中传': 1, '末传': 2 };

  /* ---------------- 课体课格细读 ---------------- */
  const TIER_LABEL = { strong: '强课体', weak: '弱课体', look: '景观课体', method: '取传课体', 'ge-chuan': '传格', 'ge-kong': '空墓鬼格', 'ge-lu': '禄马贵格', 'ge-jiang': '神将格', 'ge-gz': '干支格', 'bifa-struct': '毕法·结构', 'bifa-sha': '毕法·神煞', 'bifa-li': '毕法·理气' };
  const STRONG_STRUCT = ['伏吟', '间传', '独足', '返吟', '顾祖', '闭口', '涉害', '极阴'];
  const STRONG_MEN = ['铸印', '昴星', '别责', '斩关'];
  const WEAK_14 = ['天网', '天网自裹', '弹射', '玄胎', '比用', '盘珠', '周遍', '无禄', '遥克', '登三天', '三交', '三奇', '三阳', '赘婿'];
  function tierLabelOf(t) { return TIER_LABEL[t] || t || '课格'; }
  function canonReadName(name) {
    const n = String(name || '');
    if (n.indexOf('间传') === 0) return '间传';
    if (n === '比用') return '知一';
    if (n === '高盖') return '轩盖（高盖）';
    if (n === '前后引从') return '引从';
    return n;
  }
  function readTierOf(name, entry) {
    const n = canonReadName(entry && entry.n ? entry.n : name);
    if (STRONG_MEN.indexOf(n) >= 0) return '强课体·义随门（先定门义再压，不压吉凶）';
    if (STRONG_STRUCT.indexOf(n) >= 0) return '强课体·结构义不变（压结构不压吉凶）';
    if (WEAK_14.indexOf(n) >= 0) return '弱课体（只作提示，一句带过，不压用神）';
    const e = entry !== undefined ? entry : ((root.XSP && root.XSP.lookup) ? root.XSP.lookup(name) : null);
    const t = e ? e.t : '';
    if (t === 'strong') return '强课体·结构义不变（压结构不压吉凶）';
    if (t === 'weak') return '弱课体（只作提示，一句带过，不压用神）';
    if (t === 'method') return '取传路径（只定取传，不是强课体）';
    if (t === 'look') return '景观课体（只作结构参考，不单独定成败）';
    if (t === 'ge-chuan') return '传格（结构层，压结构不压吉凶）';
    if (t === 'ge-kong') return '空墓鬼格（象位层，按本盘空／墓／鬼改口）';
    if (t === 'ge-lu') return '禄马贵格（象位层，空则减力）';
    if (t === 'ge-jiang') return '神将格（天将层，按所临位读）';
    if (t === 'ge-gz') return '干支格（干支关系层）';
    if (t === 'bifa-struct') return '毕法·结构（与课体同表查，只压结构不压吉凶）';
    if (t === 'bifa-sha') return '毕法·神煞位（落到神煞位按门读）';
    if (t === 'bifa-li') return '毕法·理气（只在取不取层用，不进判词）';
    return '课格';
  }
  function keTiGeDetail(pan) {
    const out = [];
    const seen = Object.create(null);
    const XSPx = root.XSP;
    function addDetail(name, kind, extraNote, fallback) {
      if (!name) return;
      const e = (XSPx && XSPx.lookup) ? XSPx.lookup(name) : null;
      const keys = [name, e && e.n, e && e.x].filter(Boolean);
      if (keys.some((k) => seen[k])) return;
      keys.forEach((k) => { seen[k] = 1; });
      out.push({
        kind: kind,
        name: name,
        nameCanon: e ? e.n : name,
        tier: e ? e.t : '',
        tierLabel: e ? tierLabelOf(e.t) : '课格',
        readTier: readTierOf(name, e),
        cond: e ? e.c : '',
        read: e ? e.r : '',
        note: extraNote || '',
        src: e ? ((e.s || '判据库') + (e.i ? '·第' + e.i + '法' : '')) : (fallback || '')
      });
    }
    if (pan.keti) addDetail(pan.keti, 'keti', pan.ketiSub || '', '课经');
    const ketiCanon = pan.keti ? canonReadName((XSPx && XSPx.lookup && XSPx.lookup(pan.keti) ? XSPx.lookup(pan.keti).n : pan.keti)) : '';
    let det = [];
    try { if (XSPx && XSPx.detect) det = XSPx.detect(pan) || []; } catch (e) {}
    det.forEach((g) => {
      if (pan.keti && canonReadName(g.name) === ketiCanon) return;
      addDetail(g.name, 'ge', g.note || '', '判据库');
    });
    const prio = { strong: 0, method: 1, 'ge-chuan': 2, 'bifa-struct': 3, weak: 4, 'ge-kong': 5, 'ge-lu': 6, look: 7, 'ge-jiang': 8, 'ge-gz': 9, 'bifa-sha': 10, 'bifa-li': 11 };
    const head = out.filter((d) => d.kind === 'keti');
    const rest = out.filter((d) => d.kind !== 'keti').sort((a, b) => (prio[a.tier] == null ? 99 : prio[a.tier]) - (prio[b.tier] == null ? 99 : prio[b.tier]));
    return head.concat(rest);
  }
  /* ---------------- 流派取法标注 ---------------- */
  const GUI_REN_VERSE = '甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸蛇兔藏，六辛逢马虎';
  const SEASON_MONTH_WX = { 辰: '木', 未: '火', 戌: '金', 丑: '水' };
  const SCHOOL_SHORT = '涉害按孟仲季取用｜天乙贵人「' + GUI_REN_VERSE + '」｜五行长生水土同宫、不分阴阳顺行｜胎神从五行派（火土同宫，戊己胎子）｜四季月旺衰两派并记｜墓从五行墓（十干墓仅对照不作断）';
  function wxStateByMonth(dayWx, monthWx) {
    if (!dayWx || !monthWx) return '';
    if (dayWx === monthWx) return '旺';
    if (XS.SHENG[monthWx] === dayWx) return '相';
    if (XS.SHENG[dayWx] === monthWx) return '休';
    if (XS.KE[dayWx] === monthWx) return '囚';
    return '死';
  }
  function schoolShort(pan) {
    let s = SCHOOL_SHORT;
    if (pan && SEASON_MONTH_WX[pan.jian]) {
      const dw = XS.WX_G[pan.dayGan] || (pan.wangshuai && pan.wangshuai.dayWx) || '';
      const monthSchool = (pan.wangshuai && pan.wangshuai.state) || wxStateByMonth(dw, XS.WX_Z[pan.jian]);
      const seasonState = wxStateByMonth(dw, SEASON_MONTH_WX[pan.jian]);
      s += '｜本月' + pan.jian + '月（四季月）：季节派' + SEASON_MONTH_WX[pan.jian] + '旺、日干' + seasonState +
        '／月建派土旺、日干' + monthSchool + '（两派并记）';
    } else if (pan && pan.jian) {
      s += '｜本月' + pan.jian + '月非四季月，旺衰两派一致（日干' + ((pan.wangshuai && pan.wangshuai.state) || '') + '）';
    }
    return s;
  }
  function schoolNote(pan) {
    const lines = [];
    lines.push('流派取法：');
    lines.push('1. 涉害取用：按孟仲季取用——孟深、仲浅、季休；同深取见机／察微。');
    lines.push('2. 天乙贵人：口诀「' + GUI_REN_VERSE + '」。');
    lines.push('3. 五行长生：水土同宫（土起申），不分阴阳、一律顺行；胎神用五行派火土同宫（甲乙酉、丙丁戊己子、庚辛卯、壬癸午，戊己胎子），十干派（阴干逆行）只作括号对照，不作断；除日禄外，不以十干派断长生、墓、死、绝、胎神；墓只认五行墓（金丑、木未、火戌、水土辰，水土同宫，不取戌），十干墓（阴干逆行，如辛辰、乙戌）仅作括号对照，不作断。');
    if (pan && SEASON_MONTH_WX[pan.jian]) {
      const dw = XS.WX_G[pan.dayGan] || (pan.wangshuai && pan.wangshuai.dayWx) || '';
      const monthState = (pan.wangshuai && pan.wangshuai.state) || wxStateByMonth(dw, XS.WX_Z[pan.jian]);
      lines.push('4. 四季月旺衰两派并记：本月' + pan.jian + '月为四季月——季节派' + SEASON_MONTH_WX[pan.jian] +
        '旺、日干' + wxStateByMonth(dw, SEASON_MONTH_WX[pan.jian]) + '；月建派土旺、日干' + monthState +
        '。主表按季节派；断语须并写「季节派：＿｜月建派：＿」，两派相反而无原文可据时只调力度、不翻成败。');
    } else {
      lines.push('4. 四季月旺衰两派并记：辰戌丑未月（含土旺月）季节派（辰木旺／未火旺／戌金旺／丑水旺、土不单令）与月建派（辰戌丑未土当令）并写；本月' +
        (pan && pan.jian ? pan.jian + '月' : '') + '非四季月，两派一致' +
        (pan && pan.wangshuai && pan.wangshuai.state ? '（日干' + pan.wangshuai.state + '）' : '') + '。');
    }
    return lines.join('\n');
  }

  function uniq(arr) { return [...new Set(arr)]; }
  function txt(c) {
    return (c.gan || '') + c.zhi + (c.jiang ? '乘' + c.jiang : '') + (c.lq ? '·' + c.lq : '');
  }
  function relToDay(pan, zhi) {
    const dw = XS.WX_G[pan.dayGan], zw = XS.WX_Z[zhi];
    if (dw === zw) return { key: '比和', lq: '兄弟', text: '比和' };
    if (XS.SHENG[zw] === dw) return { key: '生我', lq: '父母', text: '生我' };
    if (XS.SHENG[dw] === zw) return { key: '我生', lq: '子孙', text: '我生（泄）' };
    if (XS.KE[zw] === dw) return { key: '克我', lq: '官鬼', text: '克我' };
    return { key: '我克', lq: '妻财', text: '我克（财）' };
  }
  function toneOfJiang(j) {
    if (XS.JIANG_GOOD[j]) return 'good';
    if (XS.JIANG_BAD[j]) return 'warn';
    return '';
  }
  function cellFlags(pan, c) {
    const flags = [];
    const rel = relToDay(pan, c.zhi);
    if (c.kong) flags.push('旬空');
    if (rel.key === '克我') flags.push('克干');
    if (rel.key === '生我') flags.push('生干');
    if (rel.key === '我生') flags.push('脱气');
    if (c.cs === '墓') flags.push('入墓');
    if (c.cs === '长生' || c.cs === '帝旺' || c.cs === '临官') flags.push(c.cs);
    return flags;
  }
  function cellLine(pan, c, pos) {
    const rel = relToDay(pan, c.zhi);
    const flags = cellFlags(pan, c);
    const seg = [];
    seg.push(`${pos}见 ${txt(c)}`);
    seg.push(`（${rel.text}${flags.length ? '，' + flags.join('、') : ''}）`);
    if (c.jiang && JIANG_MEAN[c.jiang]) seg.push(JIANG_MEAN[c.jiang]);
    return { text: seg.join(''), pos, c, tone: c.kong ? 'warn' : toneOfJiang(c.jiang) };
  }
  function findCells(pan, pred) {
    const out = [];
    pan.sikeCells.forEach((c, i) => { if (pred(c)) out.push({ c, pos: ['干上', '干阴', '支上', '支阴'][i] }); });
    pan.chuan.forEach((c) => { if (pred(c)) out.push({ c, pos: c.label }); });
    if (pan.benming && pan.benming.shang && pred(pan.benming.shang)) out.push({ c: pan.benming.shang, pos: '本命上' });
    if (pan.xingnian && pan.xingnian.shang && pred(pan.xingnian.shang)) out.push({ c: pan.xingnian.shang, pos: '行年上' });
    const seen = new Set();
    return out.filter((x) => {
      const k = x.pos + x.c.zhi;
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
  }
  function findJiang(pan, names) {
    return findCells(pan, (c) => names.includes(c.jiang));
  }
  function findShaCells(pan, names) {
    return findCells(pan, (c) => (c.sha || []).some((s) => names.includes(s.name)));
  }
  function shaNames(c) {
    const seen = new Set();
    return (c.sha || []).filter((s) => {
      if (!KEY_SHA.includes(s.name)) return false;
      if (seen.has(s.name)) return false;
      seen.add(s.name); return true;
    }).map((s) => s.name + '(' + s.src + ')');
  }
  function sanchuanPattern(pan) {
    const [a, b, c] = pan.chuan.map((x) => x.zhi);
    const wx = [a, b, c].map((z) => XS.WX_Z[z]);
    const idx = [a, b, c].map((z) => XS.zi(z));
    const step1 = (idx[1] - idx[0] + 12) % 12;
    const step2 = (idx[2] - idx[1] + 12) % 12;
    const res = [];
    if (xsheng(wx[0], wx[1]) && xsheng(wx[1], wx[2])) res.push({ name: '三传递生', text: '初生中、中生末，事有源流，层层相续，主得人助、渐入佳境。', tone: 'good' });
    if (xsheng(wx[2], wx[1]) && xsheng(wx[1], wx[0])) res.push({ name: '三传递生（逆）', text: '末生中、中生初，事从根起，后力回护，主晚成或后得。', tone: 'good' });
    if (xke(wx[0], wx[1]) && xke(wx[1], wx[2])) res.push({ name: '三传递克', text: '初克中、中克末，环节相制，事多阻滞，宜防内耗与反复。', tone: 'warn' });
    if (xke(wx[2], wx[1]) && xke(wx[1], wx[0])) res.push({ name: '三传递克（逆）', text: '末克中、中克初，压力从后返前，主后段反制前段。', tone: 'warn' });
    const labels = [];
    if (step1 === 1 && step2 === 1) labels.push({ name: '进茹', text: '三传顺连而进，事势向前，宜顺势推进。', tone: 'good' });
    if (step1 === 11 && step2 === 11) labels.push({ name: '退茹', text: '三传逆连而退，事势回撤，宜守成或另图。', tone: 'warn' });
    if (!(step1 === 1 && step2 === 1) && !(step1 === 11 && step2 === 11) && step1 !== 0 && step2 !== 0) {
      labels.push({ name: '间传', text: '三传之间有间隔，事有转折，不是一线直下。', tone: '' });
    }
    if (a === b && b === c) labels.push({ name: '三传伏吟', text: '三传同一字，事多原地打转，宜静守待时。', tone: 'warn' });
    if (b === c && a !== b) labels.push({ name: '中末同传', text: '中末同字，过程与结果同归一处，后段力量集中。', tone: '' });
    return res.concat(labels);
  }
  function chuanGe(pan) {
    const z = pan.chuan.map((x) => x.zhi);
    const earth = ['辰', '戌', '丑', '未'];
    const uniq3 = new Set(z).size === 3;
    const seq = z.join('');
    const has = (arr) => arr.every((x) => z.includes(x));
    const out = [];
    if (uniq3 || z.every((x) => earth.includes(x))) {
      if (seq === '午卯子') {
        const lu = XS.LU[pan.dayGan];
        const luJiang = (pan.jiangbu && pan.jiangbu.map[lu]) || '';
        const cells = pan.sikeCells || [];
        const kong = pan.kong || [];
        const bad = [];
        if (!cells[0] || cells[0].kong) bad.push('干上旬空');
        if (kong.includes(lu)) bad.push('禄空');
        const luCell = [cells[0], cells[2]].find((c) => c && c.zhi === lu);
        if (luCell && (luJiang === '玄武' || luJiang === '天空')) bad.push('禄乘' + luJiang);
        const c1 = pan.chuan[0];
        if (c1 && (c1.jiang === '玄武' || c1.jiang === '天空')) bad.push('发用乘' + c1.jiang);
        out.push({
          name: '轩盖（高盖）',
          tier: 'look',
          tone: bad.length ? 'warn' : 'good',
          note: bad.length ? '高盖反成三交：' + bad.join('、') : '禄不夺·干上不空·发用不乘玄空'
        });
      }
      if (seq === '巳戌卯') out.push({ name: '铸印', tier: 'strong', tone: '', note: '巳炉·戌印·卯模' });
      if (seq === '申午辰') out.push({ name: '断轮', tier: 'look', tone: '', note: '轮转改任' });
      const sanhe = [
        [['申', '子', '辰'], '润下', '水'],
        [['寅', '午', '戌'], '炎上', '火'],
        [['亥', '卯', '未'], '曲直', '木'],
        [['巳', '酉', '丑'], '从革', '金']
      ];
      sanhe.forEach(([arr, name, wx]) => {
        if (has(arr)) out.push({ name: name, tier: 'ge-chuan', tone: '', note: '三合' + wx + '局' });
      });
      if (z.every((x) => ['辰', '戌', '丑', '未'].includes(x))) out.push({ name: '稼穑', tier: 'ge-chuan', tone: '', note: '三传皆土' });
      if (!out.some((g) => g.name.indexOf('轩盖') === 0) && z.every((x) => ['子', '午', '卯', '酉'].includes(x))) {
        out.push({ name: '三交', tier: 'weak', tone: '', note: '三传皆四正，事多交缠' });
      }
    }
    const XSPx = root.XSP || (typeof XSP !== 'undefined' ? XSP : null);
    if (XSPx && XSPx.detect) {
      const PRI = { strong: 0, method: 1, 'ge-chuan': 2, 'bifa-struct': 3, weak: 4, 'ge-kong': 5, 'ge-lu': 6, look: 7, 'ge-jiang': 8, 'ge-gz': 9, 'bifa-sha': 10, 'bifa-li': 11 };
      try {
        XSPx.detect(pan)
          .filter((g) => !out.some((x) => x.name === g.name))
          .sort((x, y) => (PRI[x.tier] == null ? 99 : PRI[x.tier]) - (PRI[y.tier] == null ? 99 : PRI[y.tier]))
          .slice(0, 16)
          .forEach((g) => out.push(g));
      } catch (e) {}
    }
    return out;
  }
  function xsheng(a, b) { return XS.SHENG[a] === b; }
  function xke(a, b) { return XS.KE[a] === b; }

  /* ---------------- 盘面事实卡 ---------------- */
  const SHI_GAN_MU = XS.SHI_GAN_MU || { 甲: '未', 乙: '戌', 丙: '戌', 丁: '丑', 戊: '戌', 己: '丑', 庚: '丑', 辛: '辰', 壬: '辰', 癸: '未' };
  const WX_MU = XS.WX_MU || { 木: '未', 火: '戌', 土: '辰', 金: '丑', 水: '辰' };

  function wxStateOf(pan, zhi) {
    const mw = XS.WX_Z[pan.jian] || '土';
    const w = XS.WX_Z[zhi];
    if (!w) return '';
    if (w === mw) return '旺';
    if (XS.SHENG[mw] === w) return '相';
    if (XS.SHENG[w] === mw) return '休';
    if (XS.KE[w] === mw) return '囚';
    return '死';
  }
  function muKindOf(pan, zhi) {
    const st = wxStateOf(pan, zhi);
    return (st === '旺' || st === '相') ? '库' : '墓';
  }
  function dayTombsOf(pan) {
    const gan = SHI_GAN_MU[pan.dayGan] || '';
    const wx = WX_MU[XS.WX_G[pan.dayGan]] || '';
    return { gan, wx, ganKind: gan ? muKindOf(pan, gan) : '', wxKind: wx ? muKindOf(pan, wx) : '' };
  }
  function positionsOf(pan, pred) {
    const out = [];
    const names = ['干上', '干阴', '支上', '支阴'];
    (pan.sikeCells || []).forEach(function (c, i) {
      if (pred(c)) out.push(names[i] + c.zhi + (c.kong ? '(空)' : ''));
    });
    (pan.chuan || []).forEach(function (c) {
      if (pred(c)) out.push((c.label || '') + c.zhi + (c.kong ? '(空)' : ''));
    });
    if (pan.benming && pan.benming.shang && pred(pan.benming.shang)) out.push('本命上' + pan.benming.shang.zhi + (pan.benming.shang.kong ? '(空)' : ''));
    if (pan.xingnian && pan.xingnian.shang && pred(pan.xingnian.shang)) out.push('行年上' + pan.xingnian.shang.zhi + (pan.xingnian.shang.kong ? '(空)' : ''));
    return out;
  }
  function fillSourcesOf(pan, zhi) {
    const src = [];
    if (pan.jian === zhi) src.push('月建（当令填实）');
    if (pan.shi === zhi) src.push('占时');
    if (pan.ming === zhi) src.push('本命');
    if (pan.nian === zhi) src.push('行年');
    if ((pan.taishui || pan.yearZhi) === zhi) src.push('太岁');
    return src;
  }
  function cellDetail(pan, c, extra) {
    const parts = [];
    parts.push('将' + (c.jiang || '—'));
    parts.push('亲' + (c.lq || relToDay(pan, c.zhi).lq));
    parts.push('旺衰' + wxStateOf(pan, c.zhi));
    parts.push('长生' + (c.cs || '—'));
    parts.push('遁干' + (c.gan || '无'));
    if (c.kong) parts.push('旬空');
    const t = dayTombsOf(pan);
    if (t.wx && c.zhi === t.wx) parts.push('日干五行墓(' + t.wxKind + ')');
    if (t.gan && t.gan !== t.wx && c.zhi === t.gan) parts.push('十干墓对照(仅对照不作断)');
    if (extra) parts.push(extra);
    return parts.join('·');
  }
  function liuqinLine(pan) {
    return ['兄弟', '子孙', '妻财', '官鬼', '父母'].map(function (lq) {
      const arr = positionsOf(pan, function (c) { return c.lq === lq; });
      return lq + '：' + (arr.length ? arr.join('、') : '不现');
    }).join('；');
  }
  function shaPositionsLine(pan) {
    const byName = {};
    ZHI.forEach(function (z) {
      (pan.shensha[z] || []).forEach(function (s) {
        if (KEY_SHA.indexOf(s.name) < 0) return;
        if (!byName[s.name]) byName[s.name] = [];
        let item = null;
        for (const it of byName[s.name]) if (it.z === z) { item = it; break; }
        if (!item) { item = { z: z, src: [] }; byName[s.name].push(item); }
        if (s.src && item.src.indexOf(s.src) < 0) item.src.push(s.src);
      });
    });
    return KEY_SHA.filter(function (n) { return byName[n]; }).map(function (n) {
      return n + '：' + byName[n].map(function (it) {
        const pos = positionsOf(pan, function (c) { return c.zhi === it.z; });
        return it.z + (it.src.length ? '(' + it.src.join('/') + ')' : '') + '→' + (pos.length ? pos.join('/') : '不入课传');
      }).join('；');
    }).join('\n');
  }

  /* ---------------- 盘面文本 ---------------- */
  function panToText(pan) {
    const cal = pan.cal || {};
    const c = cal.correct ? `${cal.correct.y}-${String(cal.correct.m).padStart(2, '0')}-${String(cal.correct.d).padStart(2, '0')} ${String(cal.correct.h).padStart(2, '0')}:${String(cal.correct.min).padStart(2, '0')}` : '手排';
    const sz = cal.sizhu ? [cal.sizhu.year, cal.sizhu.month, cal.sizhu.day, cal.sizhu.hour].filter(Boolean).join(' ') : '';
    const tp = ZHI.map((d) => d + '→' + pan.tp[d]).join(' ');
    const sha = ZHI.map((z) => (pan.shensha[z] || []).length ? z + '[' + (pan.shensha[z] || []).map((s) => s.name + (s.src ? '(' + s.src + ')' : '')).join('·') + ']' : '').filter(Boolean).join(' ');
    const sike = pan.sikeCells.map((x, i) => ['干上', '干阴', '支上', '支阴'][i] + '：' + (x.gan || '') + x.zhi + '(' + x.jiang + '·' + x.lq + (x.kong ? '·空' : '') + ')').join(' ');
    const chuan = pan.chuan.map((x) => x.label + '：' + (x.gan || '') + x.zhi + '(' + x.jiang + '·' + x.lq + (x.kong ? '·空' : '') + ')').join(' ');
    const ge = chuanGe(pan);
    const geLine = ge.length ? '格：' + ge.map((g) => g.name + (g.tier ? '〔' + tierLabelOf(g.tier) + '〕' : '') + (g.note ? '（' + g.note + '）' : '')).join('；') : '';
    const ws = pan.wangshuai || {};
    const t = dayTombsOf(pan);
    const muLine = `墓库（正断只认五行墓；十干墓仅括号对照、不作断）：日干${pan.dayGan}五行${ws.dayWx || XS.WX_G[pan.dayGan]}墓=${t.wx || '—'}（${t.wxKind || '—'}）｜十干墓对照=${t.gan || '—'}（${t.gan === t.wx ? '与五行墓同支' : '五行长生为' + (XS.changsheng(pan.dayGan, t.gan) || '—')}，仅对照不作断）` +
      (pan.ming && ZHI.includes(pan.ming) ? `｜本命${pan.ming}（${XS.WX_Z[pan.ming]}）五行墓=${WX_MU[XS.WX_Z[pan.ming]]}（${muKindOf(pan, WX_MU[XS.WX_Z[pan.ming]])}）` : '') +
      (pan.nian && ZHI.includes(pan.nian) ? `｜行年${pan.nian}（${XS.WX_Z[pan.nian]}）五行墓=${WX_MU[XS.WX_Z[pan.nian]]}（${muKindOf(pan, WX_MU[XS.WX_Z[pan.nian]])}）` : '');
    const kongLine = `空亡：${pan.kong.map(function (z) {
      const fs = fillSourcesOf(pan, z);
      const pos = positionsOf(pan, function (x) { return x.zhi === z; });
      return z + '（填实源：' + (fs.length ? fs.join('/') : '无') + '；落位：' + (pos.length ? pos.join('/') : '不在课传年命') + '）';
    }).join('；')}`;
    const sikeDetail = pan.sikeCells.map(function (x, i) {
      const pos = ['干上', '干阴', '支上', '支阴'][i];
      return `${pos} ${(x.gan || '') + x.zhi}：${cellDetail(pan, x, '下神' + (x.lower || x.di || '—'))}`;
    }).join('\n');
    const chuanDetail = pan.chuan.map(function (x) {
      return `${x.label} ${(x.gan || '') + x.zhi}：${cellDetail(pan, x, '临地盘' + (x.di || '—'))}`;
    }).join('\n');
    let nian = '';
    if (pan.benming) {
      const m = pan.benming.shang;
      let ex = '';
      const mu = WX_MU[XS.WX_Z[pan.ming]];
      if (mu && m.zhi === mu) ex = '本命支五行墓(' + muKindOf(pan, m.zhi) + ')';
      nian += `本命${pan.ming}上见${(m.gan || '') + m.zhi}：${cellDetail(pan, m, ex)}；`;
      if (m.kong) nian += '命上落空（禄命无根）；';
    }
    if (pan.xingnian) {
      const m = pan.xingnian.shang;
      let ex = '';
      const mu = WX_MU[XS.WX_Z[pan.nian]];
      if (mu && m.zhi === mu) ex = '行年支五行墓(' + muKindOf(pan, m.zhi) + ')';
      nian += `行年${pan.nian}上见${(m.gan || '') + m.zhi}：${cellDetail(pan, m, ex)}；`;
      if (m.kong) nian += '年上落空（当年之事易虚）；';
    }
    const dayState = wxStateOf(pan, pan.dayZhi);
    return [
      `【大六壬盘】${c}${pan.cal && pan.cal.correct && pan.cal.correct.offsetMin ? '（真太阳时）' : ''}`,
      `四柱：${sz || pan.day + '日'}`,
      `课式：${pan.day}日 ${pan.jiang}将 ${pan.shi}时 · 月建${pan.jian} · ${pan.xun}旬 · 旬空${pan.kong.join('')} · 课体${pan.keti}${pan.ketiSub ? '（' + pan.ketiSub + '）' : ''}`,
      `旺衰：日干${pan.dayGan}属${ws.dayWx || XS.WX_G[pan.dayGan]}，月令${pan.jian}属${ws.monthWx || XS.WX_Z[pan.jian]}，日干${ws.state || ''}；日支${pan.dayZhi}属${XS.WX_Z[pan.dayZhi]}，${dayState}`,
      `流派取法：${schoolShort(pan)}`,
      muLine,
      kongLine,
      geLine,
      `四课：${sike}`,
      `四课详：\n${sikeDetail}`,
      `三传：${chuan}`,
      `三传详：\n${chuanDetail}`,
      `天盘（地盘→天盘）：${tp}`,
      `六亲现处（四课三传年命）：${liuqinLine(pan)}`,
      `神煞：${sha}`,
      `神煞落位（支(起例来源)→课传年命落位）：\n${shaPositionsLine(pan)}`,
      nian ? `年命：${nian}` : '',
      pan.question ? `占事：${pan.category || '通用'}｜${pan.question}` : `占事：${pan.category || '通用'}`
    ].filter(Boolean).join('\n');
  }

  function panSignature(pan) {
    return pan.sikeCells.map((c) => c.zhi).join('') + '|' + pan.chuan.map((c) => c.zhi).join('');
  }

  root.XSA = { CATS, CAT_LEI, panToText, panSignature, relToDay, JIANG_MEAN, CAT_DISCLAIMER, sanchuanPattern, chuanGe, keTiGeDetail, readTierOf, tierLabelOf, findCells, findJiang, findShaCells, shaNames, wxStateOf, muKindOf, dayTombsOf, positionsOf, cellDetail, fillSourcesOf, SCHOOL_SHORT, schoolShort, schoolNote };
})(typeof window !== 'undefined' ? window : globalThis);
