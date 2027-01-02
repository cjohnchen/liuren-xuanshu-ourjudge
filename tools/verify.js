/* 内核与象解冒烟测试：node tools/verify.js */
global.window = {};
const path = require('path');
const root = path.join(__dirname, '..', 'app/src/main/assets/www');
require(path.join(root, 'data/jieqi.js'));
require(path.join(root, 'js/engine.js'));
require(path.join(root, 'js/patterns.js'));
require(path.join(root, 'js/analyze.js'));
require(path.join(root, 'js/triggers.js'));
const XS = window.XS, XSA = window.XSA, XST = window.XST;
const fs = require('fs');
const wwwDir = root;

let failed = 0;
function check(name, cond, extra) {
  if (cond) console.log('  ok  ' + name);
  else { failed++; console.log(' FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

console.log('== 样盘 ==');
const pan = XS.qiPan({ date: { y: 2026, m: 12, d: 12, h: 22, min: 23 }, category: '通用', question: '测试' });
const sz = pan.cal.sizhu;
console.log('四柱', sz.year, sz.month, sz.day, sz.hour);
console.log('盘', pan.day + '日', pan.jiang + '将', pan.shi + '时', '旬空', pan.kong.join(''), '课体', pan.keti, pan.ketiSub);
console.log('四课', pan.sikeCells.map(c => c.gan + c.zhi).join(' '));
console.log('三传', pan.chuanRaw.join('→'));
check('四柱', sz.year === '丙午' && sz.month === '庚子' && sz.day === '庚申' && sz.hour === '丁亥', JSON.stringify(sz));
check('月建/月将/时', pan.jian === '子' && pan.jiang === '寅' && pan.shi === '亥', [pan.jian, pan.jiang, pan.shi].join(','));
check('旬空', pan.kong.join('') === '子丑', pan.kong.join(''));
check('四课', pan.sikeCells.map(c => c.gan + c.zhi).join(' ') === '癸亥 甲寅 癸亥 甲寅', pan.sikeCells.map(c => c.gan + c.zhi).join(' '));
// 庚申为八专日：有遥克时仍先取八专；此取法经 601 例古案三传回验
check('三传', pan.chuanRaw.join('→') === '丑→亥→亥', pan.chuanRaw.join('→'));
check('课体八专', pan.keti === '八专' && pan.ketiSub === '刚日顺三', pan.keti + '/' + pan.ketiSub);
check('离线象解已彻底移除（仅留盘面工具）', XSA.analyze === undefined && XSA.buildYingqi === undefined && typeof XSA.panToText === 'function' && typeof XSA.panSignature === 'function');

console.log('== 盘面事实卡 ==');
const panNM = XS.qiPan({ date: { y: 2026, m: 12, d: 12, h: 22, min: 23 }, category: '财运', question: '测试', ming: '卯', nian: '午' });
const txtNM = XSA.panToText(panNM);
check('十干墓表', JSON.stringify(XS.SHI_GAN_MU) === JSON.stringify({ 甲: '未', 乙: '戌', 丙: '戌', 丁: '丑', 戊: '戌', 己: '丑', 庚: '丑', 辛: '辰', 壬: '辰', 癸: '未' }), JSON.stringify(XS.SHI_GAN_MU));
const dtGui = XSA.dayTombsOf(XS.qiPan({ manual: true, day: '癸亥', jiang: '子', shi: '卯', jian: '子' }));
check('日干墓两套（癸：十干墓未/五行墓辰）', dtGui.gan === '未' && dtGui.wx === '辰', JSON.stringify(dtGui));
check('墓库喜忌（旺相为库、休囚为墓）', XSA.muKindOf(pan, '子') === '库' && XSA.muKindOf(pan, '寅') === '库' && XSA.muKindOf(pan, '午') === '墓', [XSA.muKindOf(pan, '子'), XSA.muKindOf(pan, '寅'), XSA.muKindOf(pan, '午')].join('/'));
check('填空五源', XSA.fillSourcesOf(pan, '子').some((x) => /月建/.test(x)) && XSA.fillSourcesOf(panNM, '午').some((x) => x === '行年') && XSA.fillSourcesOf(panNM, '午').some((x) => x === '太岁'), JSON.stringify([XSA.fillSourcesOf(pan, '子'), XSA.fillSourcesOf(panNM, '午')]));
check('事实卡墓库正断+年命五行墓', /墓库（正断只认五行墓；十干墓仅括号对照、不作断）：日干庚五行金墓=丑（墓）｜十干墓对照=丑（与五行墓同支，仅对照不作断）｜本命卯（木）五行墓=未（墓）｜行年午（火）五行墓=戌（墓）/.test(txtNM), txtNM.split('\n').slice(0, 6).join(' | '));
const sinPan = XS.qiPan({ manual: true, day: '辛未', jiang: '子', shi: '午', jian: '子', ming: '卯', nian: '午' });
const dtXin = XSA.dayTombsOf(sinPan);
check('辛日墓派别（五行墓丑/十干墓辰；辰为养）', XS.changsheng('辛', '丑') === '墓' && XS.changsheng('辛', '辰') === '养' && dtXin.wx === '丑' && dtXin.gan === '辰', JSON.stringify(dtXin));
const txtXin = XSA.panToText(sinPan);
const muXin = (txtXin.split('\n').find((x) => /^墓库/.test(x)) || '');
check('辛日事实卡墓派别明示', /墓库（正断只认五行墓；十干墓仅括号对照、不作断）：日干辛五行金墓=丑（[^）]*）｜十干墓对照=辰（五行长生为养，仅对照不作断）/.test(muXin), muXin);
check('四课三传详十干墓只标对照', txtXin.includes('十干墓对照(仅对照不作断)') && !txtXin.includes('日干十干墓'), txtXin.split('\n').filter((x) => /干上|三传详|初传/.test(x)).slice(0, 3).join(' | '));
check('胎神五行派（火土同宫；辛胎卯不取十干寅）', JSON.stringify(XS.TAI_SHEN) === JSON.stringify({ 甲: '酉', 乙: '酉', 丙: '子', 丁: '子', 戊: '子', 己: '子', 庚: '卯', 辛: '卯', 壬: '午', 癸: '午' }) && sinPan.shensha['卯'].some((x) => x.name === '胎神') && !sinPan.shensha['寅'].some((x) => x.name === '胎神'), JSON.stringify(XS.TAI_SHEN));
check('事实卡空亡填实源与落位', /空亡：子（填实源：月建（当令填实）；落位：/.test(txtNM) && /丑（填实源：无；落位：初传丑\(空\)）/.test(txtNM));
check('事实卡四课/三传明细', /四课详：\n干上 癸亥：将勾陈/.test(txtNM) && /三传详：\n初传 丑：.*临地盘戌/.test(txtNM));
check('事实卡六亲现处', /六亲现处（四课三传年命）：兄弟：行年上酉/.test(txtNM));
check('事实卡神煞落位带起例来源', /神煞落位（支\(起例来源\)→课传年命落位）：\n贵人：丑\(昼贵\)→初传丑\(空\)/.test(txtNM));
check('事实卡年命上神完整', /年命：本命卯上见戊午：.*；行年午上见辛酉：/.test(txtNM));

console.log('== 本课触发判据与本门必答 ==');
check('XST 导出', !!(XST && XST.build && XST.format && XST.checkOutput && XST.repairPrompt && XST.normCat));
check('门类别名归一', XST.normCat('官') === '功名' && XST.normCat('财') === '财运' && XST.normCat('其他') === '通用');
const bCai = XST.build(panNM, '财运');
check('触发判据与必答数量', bCai.triggers.length > 0 && bCai.must.length >= 8, bCai.triggers.length + '/' + bCai.must.length);
check('触发/必答编号唯一', new Set(bCai.triggers.map((x) => x.id)).size === bCai.triggers.length && new Set(bCai.must.map((x) => x.id)).size === bCai.must.length);
const fmtCai = XST.format(panNM, '财运');
check('触发判据/必答输出格式', /【本课触发判据】/.test(fmtCai) && /【本门必答】/.test(fmtCai) && fmtCai.includes(bCai.triggers[0].id + '｜') && fmtCai.includes(bCai.must[0].id + '｜'));
check('课体课格细读块', /【课体课格细读】/.test(fmtCai) && /课体：.*档位:/.test(fmtCai) && /已识课格：/.test(fmtCai) && /本课读作/.test(fmtCai) && /本门处置/.test(fmtCai));
check('课体课格细读必答项', bCai.must.some((x) => /课体课格细读/.test(x.label) && /本课读作/.test(x.text) && /强课体压结构不压吉凶/.test(x.text) && /接不上本门第一读/.test(x.text)));
const kdPan = XSA.keTiGeDetail(panNM);
check('课体课格细读明细（课体在前＋已识格档位）', Array.isArray(kdPan) && kdPan.length > 1 && kdPan[0].kind === 'keti' && kdPan[0].name === panNM.keti && !!kdPan[0].readTier && kdPan.slice(1).every((x) => x.cond && x.read && x.readTier));
const ketiOut = '### 课体课格细读\n课体＝' + panNM.keti + '｜档位＝取传路径｜字面＝测试｜本课落点＝测试｜本课读作＝测试｜本门处置＝用\n' +
  bCai.ge.map((x) => x.id + '｜' + x.name + '｜' + x.readTier + '｜字面｜落点｜本课读作｜本门处置＝用').join('\n');
const hardOut = '命题卡：主问＝测试问题是否成立｜对象＝本人｜阶段＝当前｜子问＝无｜分项＝不适用\n' +
  '三态：第一否决＝不适用｜核心位＝本门核心成败位：盘面测试事实｜核心判＝未定\n' +
  '候选表：应期＝不适用｜位置＝不适用｜数量＝不适用｜类型＝不适用｜时／事分读＝不适用\n' +
  '校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝无证据，不调整｜p＝0.5｜低p依据＝不适用\n' +
  '类神旁线：本问类神＝测试类神｜旁线＝无｜未取类神＝无\n' +
  '另一读：反向读＝测试反向读｜取舍因＝测试取舍因\n' +
  '七填①门与命题：本门＝财运｜主问＝测试问题是否成立｜明问要件＝测试要件｜命题原话＝测试原话｜命题类型＝二值｜基率＝无，按 0.5\n' +
  '七填②定位三行：甲＝测试（干支）｜乙＝无｜关窍＝测试关窍｜取舍＝取甲舍乙\n' +
  '七填③归象定向：yhat＝押成｜基率＝无（只作刻度）\n' +
  '七填④课体本课读作：课体＝测试课体｜本课读作＝测试读作｜只压结构还是压吉凶＝只压结构不压吉凶\n' +
  '七填⑤两路合参：主判据＝测试判据｜独立合参＝测试合参｜硬否三态＝不适用\n' +
  '七填⑥反证：反面证据＝测试反证｜与正面两相比较＝正强反弱\n' +
  '七填⑦末传结局：末传＝测试末传｜空／冲／实／墓＝不空不冲不墓｜本门收束与应期＝测试收束｜应期候选＝不适用\n' +
  '### 总体判断\n总体判断测试 p=0.5\n';
const fullOut = hardOut + ketiOut;
const chkFull = XST.checkOutput(panNM, '财运', fullOut);
check('输出漏项检查（全通过）', chkFull.ok && chkFull.missing.length === 0 && chkFull.hasPropCard && chkFull.hasSantai && chkFull.hasCand && chkFull.hasCalib && chkFull.hasPang && chkFull.hasAlt && chkFull.hasSevenFill && chkFull.hasKetiGe && chkFull.total === 14, JSON.stringify(chkFull));
const noKetiGeOut = hardOut;
const chkNoKetiGe = XST.checkOutput(panNM, '财运', noKetiGeOut);
const repairTxt = XST.repairPrompt(chkNoKetiGe.missing, chkNoKetiGe.total);
check('缺课体课格细读段识别与补断', !chkNoKetiGe.ok && !chkNoKetiGe.hasKetiGe && chkNoKetiGe.missing.some((x) => x.id === '【课体课格细读】') && /课体课格细读（补）/.test(repairTxt) && !/判据核对/.test(repairTxt) && !/本门必答/.test(repairTxt));
const noHardOut = '### 总体判断\n总体判断测试 p=0.5\n' + ketiOut;
const chkNoHard = XST.checkOutput(panNM, '财运', noHardOut);
const repairTxt2 = XST.repairPrompt(chkNoHard.missing, chkNoHard.total);
check('六项硬检缺项识别与补断', !chkNoHard.ok && !chkNoHard.hasPropCard && !chkNoHard.hasSantai && !chkNoHard.hasCand && !chkNoHard.hasCalib && !chkNoHard.hasPang && !chkNoHard.hasAlt && ['【命题卡】', '【三态】', '【候选表】', '【校准】', '【类神旁线】', '【另一读】'].every((id) => chkNoHard.missing.some((x) => x.id === id)) && /命题卡：主问＝/.test(repairTxt2) && /三态：第一否决＝/.test(repairTxt2) && /候选表：应期＝/.test(repairTxt2) && /校准：方向＝/.test(repairTxt2) && /类神旁线：本问类神＝/.test(repairTxt2) && /另一读：反向读＝/.test(repairTxt2));
const noFillOut = hardOut.split('\n').filter((l) => !/^七填/.test(l)).join('\n') + ketiOut;
const chkNoFill = XST.checkOutput(panNM, '财运', noFillOut);
const repairTxt3 = XST.repairPrompt(chkNoFill.missing, chkNoFill.total);
check('判前七填补断模板', !chkNoFill.ok && !chkNoFill.hasSevenFill && ['【七填①】', '【七填②】', '【七填③】', '【七填④】', '【七填⑤】', '【七填⑥】', '【七填⑦】'].every((id) => chkNoFill.missing.some((x) => x.id === id)) && /七填①门与命题：本门＝…/.test(repairTxt3) && /七填②定位三行：甲＝…/.test(repairTxt3) && /七填③归象定向：yhat＝…/.test(repairTxt3) && /七填④课体本课读作：课体＝…/.test(repairTxt3) && /七填⑤两路合参：主判据＝…/.test(repairTxt3) && /七填⑥反证：反面证据＝…/.test(repairTxt3) && /七填⑦末传结局：末传＝…/.test(repairTxt3));
const badFillOut = fullOut.replace(/^七填③.*$/m, '七填③归象定向：yhat＝…');
const chkBadFill = XST.checkOutput(panNM, '财运', badFillOut);
check('七填③占位符不合规', !chkBadFill.ok && !chkBadFill.hasSevenFill && chkBadFill.missing.some((x) => x.id === '【七填③】'));
const nonBinFillOut = fullOut.replace(/^七填③.*$/m, '七填③归象定向：分型结论与不确定点＝分型测试');
check('七填③非二值题落栏通过', XST.checkOutput(panNM, '财运', nonBinFillOut).ok);
const timePan = Object.assign({}, panNM, { question: '什么时候能成' });
const timeBad = XST.checkOutput(timePan, '财运', fullOut);
check('时间题单项应期不合规', !timeBad.ok && !timeBad.hasCand && timeBad.missing.some((x) => x.id === '【候选表】'));
const timeGood = XST.checkOutput(timePan, '财运', hardOut.replace('候选表：应期＝不适用', '候选表：应期＝卯日／辰日') + ketiOut);
check('时间题双应期候选通过', timeGood.ok, JSON.stringify(timeGood));
const pBad = XST.checkOutput(panNM, '财运', hardOut.replace('总体判断测试 p=0.5', '总体判断测试 p=0.7') + ketiOut);
check('校准 p 与总体判断一致检查', !pBad.ok && !pBad.hasCalib && pBad.missing.some((x) => x.id === '【校准】'));
const noFenOut = XST.checkOutput(panNM, '财运', hardOut.replace('｜分项＝不适用', '') + ketiOut);
check('命题卡缺分项不合规', !noFenOut.ok && !noFenOut.hasPropCard && noFenOut.missing.some((x) => x.id === '【命题卡】'));
const noShiOut = XST.checkOutput(panNM, '财运', hardOut.replace('｜时／事分读＝不适用', '') + ketiOut);
check('候选表缺时／事分读不合规', !noShiOut.ok && !noShiOut.hasCand && noShiOut.missing.some((x) => x.id === '【候选表】'));
const noLowOut = XST.checkOutput(panNM, '财运', hardOut.replace('｜低p依据＝不适用', '') + ketiOut);
check('校准缺低p依据不合规', !noLowOut.ok && !noLowOut.hasCalib && noLowOut.missing.some((x) => x.id === '【校准】'));
const denyBad = XST.checkOutput(panNM, '财运', hardOut.replace('三态：第一否决＝不适用', '三态：第一否决＝成立') + ketiOut);
check('第一否决成立须带门内明文', !denyBad.ok && !denyBad.hasSantai && denyBad.missing.some((x) => x.id === '【三态】'));
const denyGood = XST.checkOutput(panNM, '财运', hardOut.replace('三态：第一否决＝不适用', '三态：第一否决＝成立（门内明文）') + ketiOut);
check('第一否决成立带门内明文通过', denyGood.ok, JSON.stringify(denyGood));
const coreBad = XST.checkOutput(panNM, '财运', hardOut.replace('三态：第一否决＝不适用｜核心位＝本门核心成败位：盘面测试事实｜核心判＝未定', '三态：第一否决＝不成立，仍未定｜核心位＝本门核心成败位：盘面测试事实｜核心判＝不成') + ketiOut);
check('核心判不成须带失位证据', !coreBad.ok && !coreBad.hasSantai && coreBad.missing.some((x) => x.id === '【三态】'));
const coreGood = XST.checkOutput(panNM, '财运', hardOut.replace('三态：第一否决＝不适用｜核心位＝本门核心成败位：盘面测试事实｜核心判＝未定', '三态：第一否决＝不成立，仍未定｜核心位＝本门核心成败位：官星失位受克｜核心判＝不成') + ketiOut);
check('核心判不成带失位证据通过', coreGood.ok, JSON.stringify(coreGood));
const lowBadOut = hardOut.replace('校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝无证据，不调整｜p＝0.5｜低p依据＝不适用', '校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝下调｜p＝0.3｜低p依据＝不适用').replace('总体判断测试 p=0.5', '总体判断测试 p=0.3') + ketiOut;
const lowBad = XST.checkOutput(panNM, '财运', lowBadOut);
check('p<0.4 低p依据须门内明文或核心位', !lowBad.ok && !lowBad.hasCalib && lowBad.missing.some((x) => x.id === '【校准】'));
const lowGoodOut = hardOut.replace('校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝无证据，不调整｜p＝0.5｜低p依据＝不适用', '校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝下调｜p＝0.3｜低p依据＝门内第一否决明文：官星失位').replace('总体判断测试 p=0.5', '总体判断测试 p=0.3') + ketiOut;
check('p<0.4 低p依据带门内明文通过', XST.checkOutput(panNM, '财运', lowGoodOut).ok);
const lowBaseOut = hardOut.replace('校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝无证据，不调整｜p＝0.5｜低p依据＝不适用', '校准：方向＝押成（测试归象）｜基率＝无，按 0.5｜调整＝无证据，不调整｜p＝0.35｜低p依据＝基率刻度 0.35（同门基率）').replace('总体判断测试 p=0.5', '总体判断测试 p=0.35') + ketiOut;
check('p<0.4 低p依据仅以基率刻度不合规', !XST.checkOutput(panNM, '财运', lowBaseOut).ok);
const multiPan = Object.assign({}, panNM, { question: '两人分别报哪个岗位' });
const multiBad = XST.checkOutput(multiPan, '财运', hardOut + ketiOut);
check('多对象题分项写不适用不合规', !multiBad.ok && !multiBad.hasPropCard && multiBad.missing.some((x) => x.id === '【命题卡】'));
const multiGood = XST.checkOutput(multiPan, '财运', hardOut.replace('｜分项＝不适用', '｜分项＝对象：甲（p=0.5）／乙（p=0.5）') + ketiOut);
check('多对象题分项分列通过', multiGood.ok, JSON.stringify(multiGood));
const noNewOut = XST.checkOutput(panNM, '财运', hardOut.split('\n').filter((l) => !/^(类神旁线|另一读)[:：]/.test(l)).join('\n') + ketiOut);
const repairTxt4 = XST.repairPrompt(noNewOut.missing, noNewOut.total);
check('类神旁线/另一读缺失识别与补断', !noNewOut.ok && !noNewOut.hasPang && !noNewOut.hasAlt && noNewOut.missing.some((x) => x.id === '【类神旁线】') && noNewOut.missing.some((x) => x.id === '【另一读】') && /类神旁线：本问类神＝…｜旁线＝…｜未取类神＝…/.test(repairTxt4) && /另一读：反向读＝…｜取舍因＝…/.test(repairTxt4));
const catBad = [];
for (const c of XSA.CATS) {
  try {
    const b = XST.build(panNM, c.id);
    const t = XST.format(panNM, c.id);
    const r = XST.checkOutput(panNM, c.id, t);
    if (b.must.length < 8 || !/【本课触发判据】/.test(t) || !/【本门必答】/.test(t) || !r.hasKetiGe ||
        !t.includes('事理链与要素定位') || !t.includes('本门事理链模板') || !t.includes('流派取法与输出四层')) catBad.push(c.id);
  } catch (e) { catBad.push(c.id + ':' + e.message); }
}
check('十四门触发/必答生成', catBad.length === 0, catBad.join(';'));
check('必答含事理链/本门模板/流派四层', /事理链与要素定位｜/.test(fmtCai) && /本门事理链模板｜.*谁求财／谁欠谁/.test(fmtCai) && /流派取法与输出四层｜.*甲戊庚牛羊.*四季月（含土旺月）旺衰两派并记.*盘面事实／判据推断／语境假设／待现实核实/.test(fmtCai));
const fmtXin = XST.format(sinPan, '通用');
const bXin = XST.build(sinPan, '通用');
check('触发必答墓派别统一（五行墓正断/十干墓只对照）', /墓库（正断只认五行墓；十干墓仅对照不作断）｜.*五行金墓丑.*十干墓对照辰（五行长生为养）.*仅对照不作断/.test(fmtXin) && !/十干墓\/五行墓/.test(fmtXin) && !/两套都要查/.test(fmtXin) && !bXin.triggers.some((x) => /十干墓\/五行墓|两套都要查|十干墓对照辰（墓/.test(x.name + x.cond + x.read)) && /日干墓库（正断只认五行墓）/.test(fmtXin), fmtXin.split('\n').filter((x) => /墓库/.test(x)).join(' | '));
const sinMuPan = XS.qiPan({ manual: true, day: '辛卯', jiang: '子', shi: '亥', jian: '子' });
const bSinMu = XST.build(sinMuPan, '通用');
check('辛日辰发用不误作日干墓', sinMuPan.chuan[0].zhi === '辰' && !bSinMu.triggers.some((x) => x.name === '墓发用') && !/日干墓（十干墓/.test(XST.format(sinMuPan, '通用')), bSinMu.triggers.map((x) => x.name).filter((n) => /墓/.test(n)).join(','));
const sinMingPan = XS.qiPan({ manual: true, day: '辛卯', jiang: '子', shi: '亥', jian: '子', ming: '卯', nian: '卯' });
const bSinMing = XST.build(sinMingPan, '通用');
check('辛日辰临年命上神不误作死墓绝', sinMingPan.benming.shang.zhi === '辰' && sinMingPan.benming.shang.cs === '养' && !bSinMing.triggers.some((x) => /年命上神见死墓绝/.test(x.name)), bSinMing.triggers.map((x) => x.name).join(','));
const fmtBing = XST.format(panNM, '疾病');
check('病门必答含框架声明与事理链模板', /病门先声明中医辨证或现代医学框架/.test(fmtBing) && /本门事理链模板｜.*中医辨证／现代医学/.test(fmtBing));
const txtPan = XSA.panToText(panNM);
check('盘面文本标注流派取法', /流派取法：涉害按孟仲季取用｜天乙贵人「甲戊庚牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸蛇兔藏，六辛逢马虎」｜五行长生水土同宫、不分阴阳顺行｜胎神从五行派（火土同宫，戊己胎子）｜四季月旺衰两派并记/.test(txtPan));
const panSeason = XS.qiPan({ manual: true, day: '甲子', jiang: '巳', shi: '卯', jian: '辰' });
const txtSeason = XSA.panToText(panSeason);
check('四季月旺衰两派并记', /本月辰月（四季月）：季节派木旺、日干.*／月建派土旺、日干.*（两派并记）/.test(txtSeason), txtSeason.split('\n').filter((x) => /流派取法/.test(x)).join('|'));
const fmtGuan = XST.format(panNM, '功名');
const fmtTai = XST.format(panNM, '胎产');
check('胎产必答含怀没怀四路', /没怀四路/.test(fmtTai) && /空而见合仍作已结胎/.test(fmtTai) && /课体名「元胎／炎上」不是有孕证据/.test(fmtTai) && /男女硬句保持 p=0\.5/.test(fmtTai));
check('官门必答含官门三断事实', /官门三断事实｜.*帘幕临干（干上乘贵人）：.*魁度天门.*二贵相冲/.test(fmtGuan));
check('官门必答含旺衰填源改口闸', /官门否定项先查旺衰填源｜.*禄不临只是线索.*月建旺相官鬼居中传＋六仪旬首＋末传贵人日德.*鬼即官.*白虎只定多挤／压力／急.*三样同向须合并.*占时即填只改应期不改性质.*驿马、天马并见.*重审课/.test(fmtGuan));
const promptsSrc = fs.readFileSync(path.join(wwwDir, 'data/prompts.js'), 'utf8');
check('官门判据2026-12-15已入核心与全量', promptsSrc.includes('官门三断') && promptsSrc.includes('官门禄不临不单否') && promptsSrc.includes('官门白虎只定') && promptsSrc.includes('官门否定项先查旺衰填源') && promptsSrc.includes('月建旺相官鬼居中传＋六仪旬首＋末传贵人日德') && promptsSrc.includes('鬼即官') && promptsSrc.includes('三样同向须合并') && promptsSrc.includes('占时即填') && promptsSrc.includes('只改期不改性质') && promptsSrc.includes('重审课') && promptsSrc.includes('驿马、天马并见'));

console.log('== 提示词与同步检查 ==');
const appSrc = fs.readFileSync(path.join(wwwDir, 'js/app.js'), 'utf8');
const aiPromptFn = (appSrc.split('function buildAiUserPrompt')[1] || '').split('/* ---------------- 断前')[0];
check('离线象解已彻底移除（界面/AI/导出）', !/XSA\.analyze/.test(appSrc) && !/state\.report/.test(appSrc) && !/离线象解/.test(appSrc) && !/【离线象解】/.test(appSrc) && !/verdict-card|duan-sections/.test(fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8')) && !/离线象解/.test(fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8')));
check('AI 断课仅基于盘面＋判据＋可选知识资料', !!aiPromptFn && /XSA\.panToText\(p\)/.test(aiPromptFn) && /XST\.format/.test(aiPromptFn) && /kbContextFor\(p, state\.cat\)/.test(aiPromptFn) && !/detail/.test(aiPromptFn));
check('AI 提示词接入触发判据/必答', /XST\.format/.test(appSrc) && /XST\.checkOutput/.test(appSrc) && /XST\.repairPrompt/.test(appSrc) && /本门必答/.test(appSrc));
check('AI 输出不再要求判据核对/本门必答', !/判据核对/.test(appSrc) && !/文末必须写「### 本门必答」/.test(appSrc) && /正文约800–1200字，用 Markdown 小标题/.test(appSrc));
check('AI 断课 temperature=0.1', (appSrc.match(/temperature: 0\.1, think: true/g) || []).length === 4);
check('AI 输出强制课体课格细读', /必须写「### 课体课格细读」/.test(appSrc) && /本课读作＝＿（写明被空／墓／破／冲／乘将／临位／生克哪一样改写）/.test(appSrc) && /课体课格细读：先认门，再读课体课格/.test(appSrc) && /义随门（铸印／昴星／别责／斩关）先定门义再压/.test(appSrc) && /接不上本门第一读写「未用」/.test(appSrc));
const trigSrc = fs.readFileSync(path.join(wwwDir, 'js/triggers.js'), 'utf8');
check('本地硬检提示同步六项', /正文在六项硬检后/.test(trigSrc) && !/四项硬检/.test(trigSrc) && /明文\|第一否决/.test(trigSrc) && !/起算/.test(trigSrc));
check('AI 输出强制六项硬检', /入手八行之后，再逐行写出「六项硬检」六行/.test(appSrc) && /命题卡：主问＝…｜对象＝…｜阶段＝…｜子问＝…｜分项＝…/.test(appSrc) && /三态：第一否决＝成立／不成立／不适用｜核心位＝…｜核心判＝成／不成／未定/.test(appSrc) && /候选表：应期＝…｜位置＝…｜数量＝…｜类型＝…｜时／事分读＝…/.test(appSrc) && /校准：方向＝…｜基率＝…｜调整＝…｜p＝…｜低p依据＝…/.test(appSrc) && /类神旁线：本问类神＝…｜旁线＝…｜未取类神＝…/.test(appSrc) && /另一读：反向读＝…｜取舍因＝…/.test(appSrc) && /与校准行一致/.test(appSrc) && /时间词时，应期不得写不适用或「无」/.test(appSrc));
check('AI 输出强制判前七填', /逐行写出「判前强制七填」七行/.test(appSrc) && /七填①门与命题：本门＝…｜主问＝…｜明问要件＝…｜命题原话＝…｜命题类型＝…｜基率＝…/.test(appSrc) && /七填②定位三行：甲＝…｜乙＝…｜关窍＝…｜取舍＝…/.test(appSrc) && /七填③归象定向：yhat＝…/.test(appSrc) && /七填④课体本课读作：课体＝…｜本课读作＝…｜只压结构还是压吉凶＝…/.test(appSrc) && /七填⑤两路合参：主判据＝…｜独立合参＝…｜硬否三态＝成立／不成立／不适用/.test(appSrc) && /七填⑥反证：反面证据＝…｜与正面两相比较＝…/.test(appSrc) && /七填⑦末传结局：末传＝…｜空／冲／实／墓＝…｜本门收束与应期＝…｜应期候选＝…/.test(appSrc) && /开篇入手八行、六项硬检行与判前七填行不计入字数/.test(appSrc));
check('1.2.5 断前背景确认', /aiContextQuestions/.test(appSrc) && /openAiContextDialog/.test(appSrc) && /用户补充背景/.test(appSrc) && /断前背景确认/.test(appSrc));
check('1.2.5 案例应验反馈与判据版本', /openFeedbackSaved/.test(appSrc) && /promptVersionLabel/.test(appSrc) && /methodNoteForPan/.test(appSrc) && /应验反馈/.test(appSrc));
check('邵案断语提示词', /var AI_SHAO_SYSTEM =/.test(appSrc) && /邵案断语拟写助手/.test(appSrc) && /先断后课，起笔直截/.test(appSrc) && /课理成链/.test(appSrc) && /类神直指/.test(appSrc) && /分程与救应/.test(appSrc) && /应期有法/.test(appSrc) && /不改原有结论与把握/.test(appSrc) && /不新增原有断课没有的象义、神煞或应期/.test(appSrc) && /首句为总断/.test(appSrc));
check('AI/邵案提示词明示墓派别（水土同宫土墓辰，不取戌）', /墓只认五行墓（金墓丑、木墓未、火墓戌、水墓辰、土墓辰，水土同宫，不取戌）/.test(appSrc) && /不得写成「辰为辛墓」/.test(appSrc) && /墓一律按五行墓（金丑、木未、火戌、水土辰，水土同宫，不取戌）/.test(appSrc));
const wuPan = XS.qiPan({ manual: true, day: '戊子', jiang: '子', shi: '午', jian: '子', ming: '卯', nian: '午' });
const jiPan = XS.qiPan({ manual: true, day: '己丑', jiang: '子', shi: '午', jian: '子', ming: '卯', nian: '午' });
check('土墓水土同宫：排盘/事实卡/课格全链路落辰，火土墓戌零残留',
  XS.WX_MU['土'] === '辰' && XSA.dayTombsOf(wuPan).wx === '辰' && XSA.dayTombsOf(jiPan).wx === '辰' &&
  wuPan.shensha['辰'].some((x) => x.name === '墓神') && !wuPan.shensha['戌'].some((x) => x.name === '墓神') &&
  jiPan.shensha['辰'].some((x) => x.name === '墓神') && !jiPan.shensha['戌'].some((x) => x.name === '墓神') &&
  !promptsSrc.includes('；另说戌，遇原文并存') && !promptsSrc.includes('戊己土墓从水取辰；与「火土同宫戌」旧说两派') && !promptsSrc.includes('火土墓戌）') &&
  promptsSrc.includes('土墓辰，水土同宫，不取戌') &&
  !appSrc.includes('火土墓戌') && !trigSrc.includes('火土墓戌') &&
  !fs.readFileSync(path.join(wwwDir, 'js/analyze.js'), 'utf8').includes('火土戌') &&
  !fs.readFileSync(path.join(wwwDir, 'js/patterns.js'), 'utf8').includes("土: '戌'") &&
  !fs.readFileSync(path.join(wwwDir, 'js/triggers.js'), 'utf8').includes("土: '戌'"));
check('邵案断语接入与保存', /function buildShaoPrompt/.test(appSrc) && /function runAiShao/.test(appSrc) && /requestAI\(AI_SHAO_SYSTEM/.test(appSrc) && /state\.ai\.shao\b/.test(appSrc) && /data-shao-copy/.test(appSrc) && /## 邵案断语/.test(appSrc) && /\【邵案断语\】/.test(appSrc) && /shao: typeof ai\.shao === 'string'/.test(appSrc) && /shao: typeof s\.ai\.shao === 'string'/.test(appSrc) && /state\.ai\.shao = ''/.test(appSrc) && /on\('#btn-ai-shao', 'click', runAiShao\)/.test(appSrc));
check('1.2.5 判据库事理链与流派取法', promptsSrc.includes('事理链与要素定位') && promptsSrc.includes('十四门事理链模板') && promptsSrc.includes('甲戊庚牛羊') && promptsSrc.includes('水土同宫'));
check('第二批判据已入核心与全量', promptsSrc.includes('冯案混合门盲测批（18 案）') && promptsSrc.includes('官鬼两现') && promptsSrc.includes('新平台生不生我') && promptsSrc.includes('贷款／批款') && promptsSrc.includes('绝处逢生') && promptsSrc.includes('婚门问法分层') && promptsSrc.includes('朱雀与父母并取') && promptsSrc.includes('p(男)=0.5'));
check('第三批判据已入核心与全量', promptsSrc.includes('冯案混合门盲测批（53 案）') && promptsSrc.includes('本命上神做官星') && promptsSrc.includes('已婚／已在一起问') && promptsSrc.includes('讨债／要账与应期题') && promptsSrc.includes('平台）是否乘螣蛇') && promptsSrc.includes('失物类神现不等于必回') && promptsSrc.includes('三奇贵人＋近病逢空') && promptsSrc.includes('择日／选婚期课') && promptsSrc.includes('行人出走／走失先查年命') && promptsSrc.includes('寻祖坟／旧坟题') && promptsSrc.includes('通用原因题与解梦题'));
check('现壬第一批判据已入核心与全量', promptsSrc.includes('现壬辑录盲测第一批（24 案）') && promptsSrc.includes('谋望贷款／审批类不走') && promptsSrc.includes('官鬼不现只否名次正位') && promptsSrc.includes('鬼休＋救神有气时') && promptsSrc.includes('失物三硬证是否决清单') && promptsSrc.includes('末传六合＝和合收尾') && promptsSrc.includes('胎神不现／作鬼判未孕') && promptsSrc.includes('无官鬼＋鬼囚不判必有罚') && promptsSrc.includes('取冲马日') && promptsSrc.includes('原因先断官事'));
const promptLines = promptsSrc.split('\n');
let promptCoreTxt = '', promptFullTxt = '';
try {
  const coreLine = promptLines.find((l) => l.startsWith('window.PROMPT_CORE=')) || '';
  const fullLine = promptLines.find((l) => l.startsWith('window.PROMPT_FULL=')) || '';
  promptCoreTxt = JSON.parse(coreLine.slice(coreLine.indexOf('=') + 1).replace(/;$/, ''));
  promptFullTxt = JSON.parse(fullLine.slice(fullLine.indexOf('=') + 1).replace(/;$/, ''));
} catch (e) { promptCoreTxt = ''; promptFullTxt = ''; }
check('袖里乾坤补格三则已入核心与全量', !!promptCoreTxt && !!promptFullTxt &&
  ['取用五法（起手先定「这事该看哪」）', '袖里乾坤补格三则', '贵神幕日格', '贵覆干支格', '鬼德格', '三合为鬼格'].every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
check('袖里乾坤占类补格三则已入核心与全量', !!promptCoreTxt && !!promptFullTxt &&
  ['吊孝盖妻头格', '蛇虎乘丁格', '人宅俱祸格', '病符生支'].every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
check('墓派别口径统一（五行墓正断/十干墓只对照）', !!promptCoreTxt && !!promptFullTxt &&
  ['十干派只作括号对照，不作断', '辛日：**巳长生'].every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)) &&
  promptFullTxt.includes('墓只认五行墓（木墓未）') && promptFullTxt.includes('十干墓（乙墓戌）只作括号对照，不作断') &&
  !promptCoreTxt.includes('两套都要查') && !promptFullTxt.includes('墓有两套'));
check('十干派除日禄外禁作正断（长生/墓/死绝/胎神）', !!promptCoreTxt && !!promptFullTxt &&
  promptCoreTxt.includes('除日禄外，不以十干派断长生／墓／死／绝／胎神') &&
  promptFullTxt.includes('除日禄外，不以十干派断长生／墓／死／绝／胎神') &&
  ['十干派另有一套（乙申·丁亥·己亥·辛寅·癸巳），仅作括号对照，不作断', '**正断只认五行派**（水土同宫、顺行）', '金巳·水申', '日干五行墓（五行长生＋8）：乙未、丙戌、辛丑', '日干胎位（五行派火土同宫）', '日干禄前一位（随日禄，非长生派）'].every((w) => promptFullTxt.includes(w)) &&
  ['冲突时**入课传者主判，不入传者作应期**', '十干派另有一套（己胎卯）', '日干墓位（长生＋8）：乙戌', '日干帝旺（五行派）'].every((w) => !promptFullTxt.includes(w)));
check('AI/触发词与源注十干派口径统一', /胎神用五行派火土同宫/.test(appSrc) && /除日禄外，不以十干派断长生／墓／死／绝／胎神/.test(appSrc) && /十干派（阴干逆行）只作括号对照，不作断，不得并列取用/.test(appSrc) && /胎神从五行派（火土同宫，戊己胎子）/.test(fs.readFileSync(path.join(wwwDir, 'js/analyze.js'), 'utf8')) && /除日禄外不以十干派断长生／墓／死／绝／胎神/.test(trigSrc));
const xiangV320 = ['47 象典·门类坐标＋案例归纳（v2.12', 'v2.12／v3.38 校订：闭口归断语、非神煞', '9.0 门内索引', '拟象补遗', '546 条', '回 §三.1 坐标', '§九 按门拟象补遗'];
check('v3.20 各门拟象补遗已入核心与全量（断案查得到 §九）', !!promptCoreTxt && !!promptFullTxt && xiangV320.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const fourBatchReview = ['四批总审（96 案）原则级收束', '证据层级固定，不得越层翻转', '三答分列，主问先定', '泛象不越级定具体', '概率以原 p 为准，不再机械压缩', '修订纪律：单案不立总则，同类边界合并'];
check('四批总审五条已入核心与全量', !!promptCoreTxt && !!promptFullTxt && fourBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const fiveBatchReview = ['2026-12-16 现壬辑录盲测第五批（24 案）修订', '三硬不齐只禁「押不回」，不能反推能找到', '唯一否决不成立≠有胎', '无解离交害不等于不离', '本命上神合／交车合不压干上空', '引从夹命＋六仪＋末青龙只保能成', '未医药秽煞月厌＋辰加未不得越级定毒品', '试门两可维持与卡片污染过滤'];
check('第五批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && fiveBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const sixBatchReview = ['2026-12-16 现壬辑录盲测第六批（45 案）修订', '三硬不齐只禁「押不回」，不保「大部分」', '病门愈期／复发月', '产期须并列三传支＋冲填出空', '试门两可 p=0.50 维持', '官门岗位／去留先查实空与官父', '官鬼／父母双空或入墓＋交车合可全否违章', '财空库闭／兄弟夺只压大财，不否极小中奖', '复合后再分仍算复合发生', '应期支神在日／时／月任一粒度相应即中'];
check('第六批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && sixBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const sevenBatchReview = ['2026-12-16 现壬辑录盲测第七批（44 案）修订：八条带门边界', '财门禄德入传与多笔合计', '试门第一关与名次／部门', '病门住院／手术／病位与死象', '行门平安与所遇何事', '讼门可谈减免／无需手术／灵异暗藏', '胎产产期补邻支', '婚门两闸先于合象，官门分家看实际动作', '规则库与卡片生成过滤同案号同事件引例'];
check('第七批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && sevenBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const eightBatchReview = ['2026-12-16 现壬辑录盲测第八批（有效 34 案）修订：八条带门边界', '财门胜负／盈亏分读与库闭不等于不赚', '试门官父双空不等于失败、解离与空待填', '病门有无生命危险的权重', '失门三硬之外的降档与应期细处', '婚门既有婚姻与求偶分问、空不出否事实', '官门应期月与日多层', '行门马空路无阻与产事风险独立判', '可评池硬筛 MODEL'];
check('第八批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && eightBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const nineBatchReview = ['2026-12-16 现壬辑录盲测第九批（有效 21 案）修订：六条带门边界＋参考库泄漏纪律', '试门官鬼克干／空亡不等于答辩或面试不过、晋级直通分读', '病门「可治」不压伤残／凶', '官门招聘方 vs 求职者', '行门转圈不压鬼局丧吊，会议／应期列全时辰', '讼／梦占「无实凶」三样门槛', '财门项目类型按题面行业落五行、应期列冲墓闭口月日', '参考库泄漏纪律'];
check('第九批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && nineBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const tenBatchReview = ['2026-12-16 现壬辑录盲测第十批（有效 29 案）修订：九条带门边界＋概率校准纪律', '家族／继承类财不凭空鬼断贫', '多选职业先按选项配类神', '讼门他人血光与六亲病灾', '多人同考分场分宫', '空亡只读延迟不否当日办成', '抢票／票务把波折与结果分开', '检查／抽查「有检查≠抽到我」', '主动投资／合作来合象', '来意、面试、应期与名分补救', '概率校准纪律'];
check('第十批带门边界已入核心与全量', !!promptCoreTxt && !!promptFullTxt && tenBatchReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const officeSplit = ['2026-12-16 官门分型：官场仕途 vs 普通职场升迁', '科甲功名／考试取录', '官场仕途', '普通职场', '天吏／城吏／皇诏', '升与满任／善后分读', '不直译普通职场', '多代占／多人同占', '岗位实存', '竞争看兄弟／比劫（不取禄：禄不作兄弟、不主竞争）', '领导真实动作', '升迁仍分三层', '禄空／禄被夺只主待遇虚／名分未落／被顶替', '官星空≠岗位虚', '父母空墓只主流程／公示延迟', '竞岗会不会失败／被优化属去留', '升迁成败与升后坐稳分读', '共用吉格须天官兜底', '干上空', '禄被夺', '玄空', '冲宅', '年命与应期贴题面流程', '月建填实／冲空'];
check('官场仕途与普通职场升迁分型已入核心与全量', !!promptCoreTxt && !!promptFullTxt && officeSplit.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const qinglongDeep = ['七、陈公献官案深化（官员占：青龙可一锤定音，但只定「升」不定「善后」；口径以本条为准）', '月将乘青龙，片言入相', '青龙是官象本身，不是普通吉神', '初害中脱而末传月将青龙→将来大拜', '太岁作鬼冲克青龙', '龙神克岁君／克太岁', '太岁龙神落陷', '蛇化为龙', '龙化为蛇', '初龙末蛇止于兵宪', '龙神克下／龙马克下', '龙禄克绝／传墓', '青龙空绝无填再逢日禄空、伏吟等→直主罢位', '初传青龙内战（将克神）反主奇遇超迁', '月将青龙加临干支＋官鬼空陷→公讼辩雪', '普通职场升迁仍以岗位实存、竞争、领导真实动作为主', '青龙不现或休囚先查填源与禄印马，不单凭不现判无官', '官员占青龙权重最高'];
check('官门青龙陈公献案例深化已入核心与全量', !!promptCoreTxt && !!promptFullTxt && qinglongDeep.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const trialSplit = ['竞争性选拔', '达标性认证', '志愿位', '初传＝一志愿', '支上旬空＝缺额能进', '干支交互相合＝定成败项', '多阶段', '校空只保初选有名额，不保终录', '分科分场', '考过≠拿证', '告知承诺抽查', '凶象只压过程/分数/补考', '自己状态', '支上/支阴＝单位与面试官态度', '三层分读', '公示/录用', '禄空/官星空只压待遇/名分未落', '去留/匹配', '招聘方 vs 求职者', '求职/面试 40%', '去留 25%', '判前四问', '倒车入库'];
check('试门分型（升学考/证件考/面试）已入核心与全量', !!promptCoreTxt && !!promptFullTxt && trialSplit.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const muGuiUse = ['幕贵（帘幕贵人）在升学考与面试的用法', '2026-12-17', '案例库固化', '帘幕贵人', '甲戊庚丑未、乙己子申、丙丁亥酉、壬癸卯巳、辛寅午', '丑未只在甲戊庚日算', '不是固定地支', '太阴作幕贵', '干上／年命／行年', '支上／支阴', '正向不单独判成', '负向不单独判死', '帘幕临干只作过程线索', '无力、被克、无填源', '文德格', '不由科甲、可主恩荫', '幕贵多现', '幕贵不保每一关', '林下贵人', '考录链面试', '求职／竞聘／晋升面试', '考官缘', '关系不到位', '考官不认可', '现代求职', 'sy:A:575', '长生、父母、官鬼、德禄、驿马'];
check('幕贵在升学考与面试的用法已入核心与全量', !!promptCoreTxt && !!promptFullTxt && muGuiUse.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const tenHardChecks = ['2026-12-16 十批共性执行硬化：四项交卷前硬检（1.4.16', '命题卡：主问＝…｜对象＝…｜阶段＝…｜子问＝…', '三态：第一否决＝成立／不成立／不适用｜核心位＝…｜核心判＝成／不成／未定', '候选表：应期＝…｜位置＝…｜数量＝…｜类型＝…', '校准：方向＝…｜基率＝…｜调整＝…｜p＝…', 'check_propcard', 'check_santai', 'check_cand', 'check_calib', '原 p 均值 vs 实际基率', '假阴性率', '下一批须换新题源'];
check('十批共性四项硬检已入核心与全量', !!promptCoreTxt && !!promptFullTxt && tenHardChecks.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const sixHardChecks = ['2026-12-17 防错硬检升级：六项交卷前硬检', '命题卡：主问＝…｜对象＝…｜阶段＝…｜子问＝…｜分项＝…', '候选表：应期＝…｜位置＝…｜数量＝…｜类型＝…｜时／事分读＝…', '校准：方向＝…｜基率＝…｜调整＝…｜p＝…｜低p依据＝…', '类神旁线：本问类神＝…｜旁线＝…｜未取类神＝…', '另一读：反向读＝…｜取舍因＝…', '逻辑硬检（App XST.checkOutput，不只是格式）', 'p＜0.4 时低p依据必填门内明文第一否决、核心位失位证据或硬线依据', '题面含分别／两人／二人／两个／多人／几位／哪个／哪位／哪家／还是／初选／终局／上午／下午／面试／公示等多对象、多阶段、多选项词时，分项不得写「不适用／无」', '批次流程与回归约束', '（1.4.20 起已升为六项硬检；以下四行仍为必填子集', '问时题列 ≥2 个候选'];
check('六项交卷前硬检升级已入核心与全量', !!promptCoreTxt && !!promptFullTxt && sixHardChecks.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)) && !promptCoreTxt.includes('应期候选（≥3 类') && !promptFullTxt.includes('应期候选（≥3 类'));
const sevenCommonReview = ['2026-12-16 七批共性收束（有效 n＝195）', '三态判定，禁止反推', '证据层级固定，单吉单凶不得越级', '命题卡与明问要件，先定后判', '细项候选表，禁止单点硬押', '旧批边界降为例证，去重维护', '污染前置过滤（生成与审计纪律）', '九门核心顺序表'];
check('七批共性收束六条已入核心与全量', !!promptCoreTxt && !!promptFullTxt && sevenCommonReview.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const oldBatchDedup = ['旧批带门边界例证层（第一至七批，已去重降级；执行以六条与九门表为裁）', '原 70 条带门边界按机制合并于此', '不写结果数值'];
check('旧七批正文已去重降级', !!promptCoreTxt && !!promptFullTxt && oldBatchDedup.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)) && !promptCoreTxt.includes('2026-12-16 现壬辑录盲测第五批（24 案）修订：八条带门边界**') && !promptCoreTxt.includes('失门三硬不齐≠能找到（再重申）') && !promptCoreTxt.includes('175 德禄发用赢 1900') && !promptFullTxt.includes('175 德禄发用赢 1900'));
const sevenFill = ['## 〇、总原则（每课必守，先于一切）', '判前强制七填', '①门与命题', '②定位三行', '③归象定向', '④课体本课读作', '⑤两路合参', '⑥反证', '⑦末传结局', '非二值题按题型落栏'];
check('判前强制七填已入核心与全量', !!promptCoreTxt && !!promptFullTxt && sevenFill.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
const seventh2 = ['无硬否≠三证齐', '无强反证 0.65–0.85', '幅度校准', '43_条款级标签表', '条级覆盖＞节默认＞无则 C', 'RG02 财·成事型', 'RG23 婚·未在一起', 'RG28 病＝能苏醒', '全量复盘校准与两门门槛复核', '押不成门槛复核'];
check('三证不齐落档与43标签表已入核心与全量', !!promptCoreTxt && !!promptFullTxt && seventh2.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)) && promptFullTxt.includes('yhat 按第二节双向举证比较定') && promptFullTxt.includes('边界裁定（RG02'));
const xingshi = ['入手层（2026-12-26 立', '形 → 落事（问什么＋现实情况，定门定类）→ 字象（逐字落位）→ 类核验 → 象 → 断成败 → 办法', '有门有类才有象', '字象（逐字落位）', '现况只作填位、定段、验门，不当结论', '⑪形事象断', '形写不出＝停', '类神不得写在形前', '谁对谁做了什么', '怎么办＝', '47_象典_门类坐标', '47` 象典：§三 坐标＋案例归纳／§九 按门拟象补遗', 'v2.12 合编', '合象', '1322', '起手补漏', '入手八行', '十二长生（按日干）', '谋望／来意／比赛', '神煞起例', '旬尾'];
check('形事类象断入手层已入核心与全量', !!promptCoreTxt && !!promptFullTxt && xingshi.every((w) => promptCoreTxt.includes(w) && promptFullTxt.includes(w)));
check('AI断课输出首段＝入手八行（在六项硬检之前）', /0\. 正文第一段必须先写「入手八行」/.test(appSrc) && /形写不出＝停/.test(appSrc) && appSrc.indexOf('0. 正文第一段必须先写「入手八行」') > 0 && appSrc.indexOf('0. 正文第一段必须先写「入手八行」') < appSrc.indexOf('1. 入手八行之后，再逐行写出「六项硬检」'));

check('入手八行接入我方断课主路（ourSystem/ourPrompt/硬检/自动补写）', /var RUSHOU = '【入手八行·正文第一段/.test(appSrc) && /return RUSHOU \+ OUR_PRINCIPLES/.test(appSrc) && /第一段先写「入手八行」/.test(appSrc) && /0\. 正文第一段必须先写「入手八行」/.test(appSrc) && /function rushouCheck/.test(appSrc) && /function hasRushou/.test(appSrc) && /正在自动补写/.test(appSrc) && /rsRepair = function/.test(appSrc));const taiWords = ['胎产门·怀没怀', '胎神干胎／支胎两路并列', '没怀四路', '至少两路独立同指', '空而见合仍作已结胎', '不是有孕的证据', '单见子孙现'];
check('胎产门·怀没怀已入核心与全量', !!promptCoreTxt && !!promptFullTxt && taiWords.every((w) => promptFullTxt.includes(w)) && ['胎产门·怀没怀', '没怀四路', '空而见合仍作已结胎', '不是有孕的证据'].every((w) => promptCoreTxt.includes(w)));
check('B0 门内第一否决表与越级边界', promptFullTxt.includes('### B0 门内第一否决（先于一切') && promptFullTxt.includes('官星落空、末传空而制鬼无力') && promptCoreTxt.includes('门内第一否决（仅明文）') && promptFullTxt.includes('门内第一否决（仅明文）'));
check('prompts.js 桌面副本同步', fs.readFileSync(path.join(wwwDir, 'data/prompts.js')).equals(fs.readFileSync(path.join(__dirname, '..', 'desktop/www/data/prompts.js'))));
const htmlSrc = fs.readFileSync(path.join(wwwDir, 'index.html'), 'utf8');
check('页面脚本顺序', htmlSrc.indexOf('js/analyze.js') > 0 && htmlSrc.indexOf('js/triggers.js') > htmlSrc.indexOf('js/analyze.js') && htmlSrc.indexOf('js/app.js') > htmlSrc.indexOf('js/triggers.js'));
check('指定时间年月日时下拉', /id="in-year"/.test(htmlSrc) && /id="in-month"/.test(htmlSrc) && /id="in-day"/.test(htmlSrc) && /id="in-hour"/.test(htmlSrc) && !/id="in-date"/.test(htmlSrc) && /fillTimeSelects/.test(appSrc) && /readManualTime/.test(appSrc));
check('2.2.15 关于版本', /v2\.2\.15/.test(htmlSrc) && !/v2\.2\.14/.test(htmlSrc));
check('APP_VERSION 与关于页一致', /var APP_VERSION = '2\.2\.15';/.test(appSrc) && /内置判据库 2\.2\.15/.test(htmlSrc) && /versionCode 66/.test(fs.readFileSync(path.join(__dirname, '..', 'app/build.gradle'), 'utf8')) && /versionName '2\.2\.15'/.test(fs.readFileSync(path.join(__dirname, '..', 'app/build.gradle'), 'utf8')) && /"version": "2\.2\.15"/.test(fs.readFileSync(path.join(__dirname, '..', 'desktop/package.json'), 'utf8')));
check('v2.2.15 Gradle 构建配置（targetSdk 35／release 签名入 gradle／wrapper 镜像）', (() => {
  const g = fs.readFileSync(path.join(__dirname, '..', 'app/build.gradle'), 'utf8');
  const w = fs.readFileSync(path.join(__dirname, '..', 'gradle/wrapper/gradle-wrapper.properties'), 'utf8');
  return /targetSdk 35/.test(g) && /signingConfig signingConfigs\.release/.test(g) && /enableV3Signing true/.test(g)
    && /mirrors\.cloud\.tencent\.com\/gradle/.test(w) && /networkTimeout=60000/.test(w);
})());
check('v2.2.4 默认模型 deepseek-flash（deepseek-chat 已停用）', /aiModel: 'deepseek-flash'/.test(appSrc) && /placeholder="deepseek-flash" list="ai-model-list"/.test(htmlSrc) && /deepseek-v4-pro/.test(htmlSrc) && !/placeholder="deepseek-chat"/.test(htmlSrc));
check('v2.2.15 关于页判据与知识库描述（v3.38＋土墓水土同宫＋闭口归断语＋镜雪六类课体＋袖里乾坤全编 158 节＋断课按盘命中注入）', !/v3\.12：47 象典 v2\.5/.test(htmlSrc) && /判据库 v3\.38：SKILL 入手层已前移字象逐字落位、禄乘白虎与白虎催官分门读法/.test(htmlSrc) && /土墓水土同宫（土墓辰，火土墓戌为误说不取）/.test(htmlSrc) && /SKILL v3\.38/.test(htmlSrc) && /47 象典 v2\.12/.test(htmlSrc) && /46 理气归象 v1\.6 全文/.test(htmlSrc) && /闭口按日旬取旬尾（非固定戌亥，且闭口为断语、非神煞）/.test(htmlSrc) && /贵人临辰戌分临身／入宅／入狱/.test(htmlSrc) && /镜雪六类课体实测读法/.test(htmlSrc) && /袖里乾坤》原书全编 T1–T10／A1–A2/.test(htmlSrc) && /158 节/.test(htmlSrc) && /断课资料库注入新增「袖里乾坤（按盘命中）」/.test(htmlSrc));
check('邵案断语独立一栏', /id="ai-shao-box"/.test(htmlSrc) && /id="btn-ai-shao"/.test(htmlSrc) && /id="ai-shao-output"/.test(htmlSrc) && /<h4>邵案断语/.test(htmlSrc) && /只改文风，不改结论/.test(htmlSrc) && /\.ai-shao-output\{/.test(fs.readFileSync(path.join(wwwDir, 'css/app.css'), 'utf8')));
check('邵案断语可选择生成', /id="ai-shao-auto"/.test(htmlSrc) && /id="ai-ctx-shao"/.test(appSrc) && /同时生成邵案断语/.test(appSrc) && /wantShaoFromDialog/.test(appSrc) && /doRunAiDuan\('', wantShao\)/.test(appSrc) && /doRunAiDuan\(lines\.length \? lines\.join\('\\n'\) : '', wantShao\)/.test(appSrc) && /function doRunAiDuan\(contextText, wantShao\)/.test(appSrc) && /if \(autoShao\) setTimeout/.test(appSrc) && /settings\.aiShao = settings\.aiShao !== false/.test(appSrc) && /aiShao: true/.test(appSrc));
const desktopJs = path.join(__dirname, '..', 'desktop/www/js');
const syncBad = [];
for (const f of ['engine.js', 'analyze.js', 'triggers.js', 'app.js',
  'kb.js', 'kb-jiyin.js', 'kb-liqi.js', 'kb-zhizhi.js', 'kb-keti.js', 'kb-kejing.js', 'kb-kelibifa.js',
  'kb-xiangyi.js', 'kb-liuqin.js', 'kb-shierzhangsheng.js', 'kb-tianjiangchenglin.js', 'kb-flz.js', 'kb-shensha.js', 'kb-guji.js', 'kb-xiuliqiankun.js']) {
  try {
    if (!fs.readFileSync(path.join(wwwDir, 'js', f)).equals(fs.readFileSync(path.join(desktopJs, f)))) syncBad.push(f);
  } catch (e) { syncBad.push(f + ':missing'); }
}
try {
  if (!fs.readFileSync(path.join(wwwDir, 'index.html')).equals(fs.readFileSync(path.join(__dirname, '..', 'desktop/www/index.html')))) syncBad.push('index.html');
} catch (e) { syncBad.push('index.html:missing'); }
try {
  if (!fs.readFileSync(path.join(wwwDir, 'data/cases.js')).equals(fs.readFileSync(path.join(__dirname, '..', 'desktop/www/data/cases.js')))) syncBad.push('cases.js');
} catch (e) { syncBad.push('cases.js:missing'); }
try {
  if (!fs.readFileSync(path.join(wwwDir, 'css/app.css')).equals(fs.readFileSync(path.join(__dirname, '..', 'desktop/www/css/app.css')))) syncBad.push('app.css');
} catch (e) { syncBad.push('app.css:missing'); }
check('桌面副本同步', syncBad.length === 0, syncBad.join(','));

console.log('== 五行长生（水土同宫） ==');
check('甲亥长生', XS.changsheng('甲', '亥') === '长生', XS.changsheng('甲', '亥'));
check('乙亥长生（不分阴阳）', XS.changsheng('乙', '亥') === '长生', XS.changsheng('乙', '亥'));
check('乙午死（旧十干长生为长生）', XS.changsheng('乙', '午') === '死', XS.changsheng('乙', '午'));
check('戊寅病（土随水）', XS.changsheng('戊', '寅') === '病', XS.changsheng('戊', '寅'));
check('己寅病（土随水）', XS.changsheng('己', '寅') === '病', XS.changsheng('己', '寅'));
check('庚巳长生', XS.changsheng('庚', '巳') === '长生', XS.changsheng('庚', '巳'));
check('辛子死', XS.changsheng('辛', '子') === '死', XS.changsheng('辛', '子'));
check('壬申长生', XS.changsheng('壬', '申') === '长生', XS.changsheng('壬', '申'));
check('癸申长生', XS.changsheng('癸', '申') === '长生', XS.changsheng('癸', '申'));
let csBad = 0;
for (const z of XS.ZHI) {
  if (XS.changsheng('戊', z) !== XS.changsheng('壬', z)) csBad++;
  if (XS.changsheng('己', z) !== XS.changsheng('癸', z)) csBad++;
}
check('土十二长生同水', csBad === 0, 'bad=' + csBad);

console.log('== 太岁神煞 ==');
const taiZhi = pan.taishui || pan.yearZhi;
const taiSha = (pan.shensha[taiZhi] || []).filter((s) => s.name === '太岁');
check('太岁本支入神煞', taiSha.length === 1 && taiSha[0].src === '年', taiZhi + ' ' + JSON.stringify(taiSha));
check('岁破对宫', (pan.shensha[XS.chong(taiZhi)] || []).some((s) => s.name === '岁破'));

console.log('== 天乙贵人（甲戊庚牛羊） ==');
const guiDay = { 甲: '丑', 戊: '丑', 庚: '丑', 乙: '子', 己: '子', 丙: '亥', 丁: '亥', 壬: '巳', 癸: '巳', 辛: '午' };
const guiNight = { 甲: '未', 戊: '未', 庚: '未', 乙: '申', 己: '申', 丙: '酉', 丁: '酉', 壬: '卯', 癸: '卯', 辛: '寅' };
for (const g of Object.keys(guiDay)) {
  const pd = XS.qiPan({ manual: true, day: g + '子', jiang: '子', shi: '卯', jian: '子' });
  const pn = XS.qiPan({ manual: true, day: g + '子', jiang: '子', shi: '酉', jian: '子' });
  check('贵人 ' + g + ' 昼' + guiDay[g] + '/夜' + guiNight[g], pd.jiangbu.gui === guiDay[g] && pn.jiangbu.gui === guiNight[g], pd.jiangbu.gui + '/' + pn.jiangbu.gui);
}

console.log('== 涉害孟仲季 ==');
const shCases = [
  ['丙子', '午', '亥', '子未寅', '见机'],
  ['庚午', '申', '辰', '辰申子', '察微'],
  ['戊辰', '子', '巳', '子未寅', '缀瑕'],
  ['庚子', '申', '戌', '午辰寅', '见机']
];
for (const [d, j, s, want, sub] of shCases) {
  const p = XS.qiPan({ manual: true, day: d, jiang: j, shi: s, jian: j });
  check('涉害 ' + d + ' ' + j + '将' + s + '时 ' + sub, p.keti === '涉害' && p.ketiSub === sub && p.chuanRaw.join('') === want, p.keti + '/' + p.ketiSub + ' ' + p.chuanRaw.join(''));
}

console.log('== 三传格局 ==');
require(path.join(root, 'data/cases.js'));
const casePan = (id) => {
  const c = window.CASES.find((x) => x.id === id);
  return XS.qiPan({ manual: true, day: c.day, jiang: c.jiang, shi: c.shi, jian: c.jian || c.jiang });
};
const geOf = (id) => XSA.chuanGe(casePan(id));
const b644 = XST.build(casePan('sy:A:644'), '功名');
check('644 触发判据含轩盖与规则项', b644.ge.some((x) => /轩盖/.test(x.name)) && b644.custom.length > 0, b644.triggers.length + ' triggers');
const g644 = geOf('sy:A:644');
check('644 轩盖', g644.some((g) => g.name === '轩盖（高盖）'), JSON.stringify(g644));
check('644 高盖反成三交', g644.some((g) => g.tone === 'warn' && /高盖反成三交/.test(g.note)), JSON.stringify(g644));
check('644 禄乘玄武入判', g644.some((g) => /禄乘玄武/.test(g.note)), JSON.stringify(g644));
const g203 = geOf('sy:A:203');
check('203 轩盖格成', g203.some((g) => g.name === '轩盖（高盖）' && g.tone === 'good'), JSON.stringify(g203));
check('203 禄不夺', g203.some((g) => /禄不夺/.test(g.note)), JSON.stringify(g203));
check('644 盘面文本带格', /(^|\n)格：轩盖（高盖）/.test(XSA.panToText(casePan('sy:A:644'))));
check('203 盘面文本带格', /(^|\n)格：轩盖（高盖）/.test(XSA.panToText(casePan('sy:A:203'))));
check('609 铸印', geOf('sy:A:609').some((g) => g.name === '铸印'), JSON.stringify(geOf('sy:A:609')));
check('480 卯戌巳非铸印（序不同）', !geOf('sy:A:480').some((g) => g.name === '铸印'), JSON.stringify(geOf('sy:A:480')));
const duanPan = { chuan: [{ zhi: '申', jiang: '' }, { zhi: '午', jiang: '' }, { zhi: '辰', jiang: '' }], dayGan: '甲', sikeCells: [], kong: [], jiangbu: { map: {} } };
check('断轮（申午辰）', XSA.chuanGe(duanPan).some((g) => g.name === '断轮'), JSON.stringify(XSA.chuanGe(duanPan)));
check('587 辰午申非断轮（登三天）', !geOf('sy:A:587').some((g) => g.name === '断轮'), JSON.stringify(geOf('sy:A:587')));
check('654 子卯午非轩盖（序不同）', !geOf('sy:A:654').some((g) => g.name === '轩盖（高盖）'), JSON.stringify(geOf('sy:A:654')));
check('399 润下', geOf('sy:A:399').some((g) => g.name === '润下'), JSON.stringify(geOf('sy:A:399')));
check('584 炎上', geOf('sy:A:584').some((g) => g.name === '炎上'), JSON.stringify(geOf('sy:A:584')));
check('700 曲直', geOf('sy:A:700').some((g) => g.name === '曲直'), JSON.stringify(geOf('sy:A:700')));
const congPan = XS.qiPan({ manual: true, day: '乙丑', jiang: '子', shi: '辰', jian: '子' });
check('从革（乙丑日子将辰时）', XSA.chuanGe(congPan).some((g) => g.name === '从革'), congPan.chuanRaw.join('') + ' ' + JSON.stringify(XSA.chuanGe(congPan)));
check('608 稼穑（土可重）', geOf('sy:A:608').some((g) => g.name === '稼穑'), JSON.stringify(geOf('sy:A:608')));
const sjPan = { chuan: [{ zhi: '子', jiang: '' }, { zhi: '午', jiang: '' }, { zhi: '酉', jiang: '' }], dayGan: '甲', sikeCells: [], kong: [], jiangbu: { map: {} } };
check('三交（子午酉）', XSA.chuanGe(sjPan).some((g) => g.name === '三交'), JSON.stringify(XSA.chuanGe(sjPan)));
const zsmPan = { chuan: [{ zhi: '亥', jiang: '' }, { zhi: '卯', jiang: '' }, { zhi: '未', jiang: '' }], dayGan: '乙', sikeCells: [], kong: [], jiangbu: { map: {} } };
const zmcPan = { chuan: [{ zhi: '戌', jiang: '' }, { zhi: '午', jiang: '' }, { zhi: '寅', jiang: '' }], dayGan: '丙', sikeCells: [], kong: [], jiangbu: { map: {} } };
check('自生传墓（乙日亥初未末）', XSA.chuanGe(zsmPan).some((g) => g.name === '自生传墓'), JSON.stringify(XSA.chuanGe(zsmPan)));
check('自墓传生（丙日戌初寅末）', XSA.chuanGe(zmcPan).some((g) => g.name === '自墓传生'), JSON.stringify(XSA.chuanGe(zmcPan)));
check('自生传墓/自墓传生非误识', !XSA.chuanGe(sjPan).some((g) => g.name === '自生传墓' || g.name === '自墓传生'));
const xtPan = { chuan: [{ zhi: '寅', jiang: '' }, { zhi: '巳', jiang: '' }, { zhi: '申', jiang: '' }], dayGan: '甲', sikeCells: [], kong: [], jiangbu: { map: {} } };
check('玄胎（三传皆孟）', XSA.chuanGe(xtPan).some((g) => g.name === '玄胎'), JSON.stringify(XSA.chuanGe(xtPan)));
const fuyinMaPan = { off: 0, keti: '伏吟', chuan: [{ zhi: '寅', jiang: '' }, { zhi: '巳', jiang: '' }, { zhi: '申', jiang: '' }], dayGan: '甲', dayZhi: '子', xun: '甲子', sikeCells: [], kong: [], tp: {}, inv: {}, jiangbu: { map: {} } };
const fuyinNoMaPan = { off: 0, keti: '伏吟', chuan: [{ zhi: '辰', jiang: '' }, { zhi: '午', jiang: '' }, { zhi: '酉', jiang: '' }], dayGan: '甲', dayZhi: '子', xun: '甲子', sikeCells: [], kong: [], tp: {}, inv: {}, jiangbu: { map: {} } };
check('伏吟带马（甲子日伏吟见日马寅）', XSA.chuanGe(fuyinMaPan).some((g) => g.name === '伏吟带马'), JSON.stringify(XSA.chuanGe(fuyinMaPan)));
check('伏吟无马不误识', !XSA.chuanGe(fuyinNoMaPan).some((g) => g.name === '伏吟带马'), JSON.stringify(XSA.chuanGe(fuyinNoMaPan)));
const tyPan = { chuan: [{ zhi: '寅', jiang: '' }, { zhi: '午', jiang: '' }, { zhi: '戌', jiang: '' }], dayGan: '甲', dayZhi: '子', xun: '甲子', jian: '午', shi: '子', kong: [], tp: { 亥: '辰' }, inv: {}, sikeCells: [], jiangbu: { map: {} } };
const tyWangPan = Object.assign({}, tyPan, { jian: '寅' });
const tyNoYaPan = Object.assign({}, tyPan, { tp: { 亥: '巳' } });
check('天狱（甲日休囚·辰压长生亥）', XSA.chuanGe(tyPan).some((g) => g.name === '天狱'), JSON.stringify(XSA.chuanGe(tyPan)));
check('天狱日干旺不误识', !XSA.chuanGe(tyWangPan).some((g) => g.name === '天狱'), JSON.stringify(XSA.chuanGe(tyWangPan)));
check('天狱辰未压长生不误识', !XSA.chuanGe(tyNoYaPan).some((g) => g.name === '天狱'), JSON.stringify(XSA.chuanGe(tyNoYaPan)));
const twPan = { chuan: [{ zhi: '申', jiang: '' }, { zhi: '子', jiang: '' }, { zhi: '辰', jiang: '' }], dayGan: '甲', dayZhi: '子', xun: '甲子', jian: '午', shi: '酉', kong: [], tp: {}, inv: {}, sikeCells: [], jiangbu: { map: {} } };
const twNoPan = Object.assign({}, twPan, { shi: '子' });
check('天网（时酉、发用申俱克甲）', XSA.chuanGe(twPan).some((g) => g.name === '天网'), JSON.stringify(XSA.chuanGe(twPan)));
check('天网时支不克干不误识', !XSA.chuanGe(twNoPan).some((g) => g.name === '天网'), JSON.stringify(XSA.chuanGe(twNoPan)));
const zgPan = { chuan: [{ zhi: '申', jiang: '' }, { zhi: '子', jiang: '' }, { zhi: '辰', jiang: '' }], dayGan: '甲', dayZhi: '子', xun: '甲子', jian: '午', shi: '子', kong: [], tp: {}, inv: {}, shensha: {}, sikeCells: [{ zhi: '辰', jiang: '', lower: '甲', lowerWx: '木' }, { zhi: '申', jiang: '', lower: '甲', lowerWx: '木' }, { zhi: '酉', jiang: '', lower: '子', lowerWx: '水' }, { zhi: '卯', jiang: '', lower: '子', lowerWx: '水' }], jiangbu: { map: {} } };
check('斩关（天罡临干）', XSA.chuanGe(zgPan).some((g) => g.name === '斩关'), JSON.stringify(XSA.chuanGe(zgPan)));

console.log('== 古案三传回验 ==');
require(path.join(root, 'data/cases.js'));
const verifyGroup = (label, filter, expect) => {
  let ok = 0, bad = 0, shOk = 0, shDiff = 0;
  const fails = [];
  const special = [];
  for (const c of window.CASES.filter(filter)) {
    if (!c.ch || !c.day || !c.jiang || !c.shi) continue;
    const p = XS.qiPan({ manual: true, day: c.day, jiang: c.jiang, shi: c.shi, jian: c.jian || c.jiang });
    const want = c.ch.replace(/[、，,\s]/g, '');
    const got = p.chuanRaw.join('');
    if (want === got) { ok++; if (p.keti === '涉害') shOk++; }
    else {
      special.push({ id: c.id, keti: p.keti, want: want, got: got });
      if (p.keti === '涉害') shDiff++;
      else { bad++; if (fails.length < 5) fails.push({ id: c.id, day: c.day, j: c.jiang, s: c.shi, want: want, got: got }); }
    }
  }
  console.log(label + '回验', ok + '/' + expect.total, '涉害', shOk + '/' + (shOk + shDiff), '非涉害失败样例', JSON.stringify(fails), '特例', JSON.stringify(special));
  return { ok, bad, shOk, shDiff, fails, special };
};
const sy = verifyGroup('神言易', (c) => c.src === '神言易', { total: 601 });
check('神言易非涉害古案三传一致', sy.bad === 0 && sy.ok + sy.shDiff === 601, 'bad=' + sy.bad + ' shDiff=' + sy.shDiff);
check('神言易涉害孟仲季回验（8 例原案从归家深度法）', sy.shOk === 41 && sy.shDiff === 8, sy.shOk + '/' + (sy.shOk + sy.shDiff));
const feng = verifyGroup('冯案', (c) => c.src === '冯案', { total: 147 });
check('冯案回验 145/147', feng.ok === 145 && feng.bad === 1 && feng.shOk === 16 && feng.shDiff === 1, 'ok=' + feng.ok + ' bad=' + feng.bad + ' sh=' + feng.shOk + '/' + (feng.shOk + feng.shDiff));
check('冯案已知原案取法差异', feng.special.length === 2 && feng.special.some((x) => x.id === 'feng:31' && x.keti === '伏吟') && feng.special.some((x) => x.id === 'feng:33' && x.keti === '涉害'), JSON.stringify(feng.special));
const xrAll = window.CASES.filter((c) => c.src === '现壬');
check('现壬案例 485 全收', xrAll.length === 485 && xrAll.every((c) => c.id && c.q && c.text && c.day && c.jiang && c.shi && c.jian && c.ch) && new Set(window.CASES.map((c) => c.id)).size === window.CASES.length, 'count=' + xrAll.length);
const xr = verifyGroup('现壬', (c) => c.src === '现壬', { total: 485 });
check('现壬回验 477/485', xr.ok === 477 && xr.bad === 3 && xr.shOk === 52 && xr.shDiff === 5, 'ok=' + xr.ok + ' bad=' + xr.bad + ' sh=' + xr.shOk + '/' + (xr.shOk + xr.shDiff));
check('现壬来源筛选与徽章', appSrc.includes("'现壬': 'src-xr'") && appSrc.includes("'冯案', '现壬'") && htmlSrc.includes('现壬 485') && htmlSrc.includes('共 2557 案') && htmlSrc.includes('case-count">2557'));
const jxAll = window.CASES.filter((c) => c.src === '镜雪');
check('镜雪案例 422 全收', jxAll.length === 422 && jxAll.every((c) => c.id && c.q && c.text && c.day && c.jiang && c.shi && c.jian && c.ch) && new Set(window.CASES.map((c) => c.id)).size === window.CASES.length, 'count=' + jxAll.length);
check('镜雪来源筛选与徽章', appSrc.includes("'镜雪': 'src-jx'") && appSrc.includes("'现壬', '镜雪'") && htmlSrc.includes('镜雪 422') && htmlSrc.includes('共 2557 案') && fs.readFileSync(path.join(wwwDir, 'css/app.css'), 'utf8').includes('.badge.src-jx'));

const cat14 = (typeof XSA !== 'undefined' && XSA.CATS ? XSA.CATS.map((c) => c.id) : []);
check('案例分门＝十四门＋观变细类（动态筛选全含）', cat14.length === 14 && appSrc.includes('var extra = [];') && appSrc.includes('CASE_CAT_KEYS.indexOf(c.cat) < 0') && appSrc.includes('renderCaseFilters();\n      renderCaseList();'), JSON.stringify([...new Set(window.CASES.map((c) => c.cat))]));
check('案例分门筛选与十四门一致', appSrc.includes("'通用': '通用', '终身': '终身'") && appSrc.includes("'胎产', '天时'];") && /CASE_CAT_KEYS = \['通用', '终身'/.test(appSrc) && appSrc.includes("state.caseCat !== '全部' && c.cat !== state.caseCat"));
console.log('== 46 入标准档与八行硬检（v2.2.5）==');
require(path.join(root, 'data/prompts.js'));
check('标准档 CORE 含 46 全文（五步先行＋R2.9 等 R 条）', /# 46｜人随卦走/.test(window.PROMPT_CORE) && /R2\.9 年命＝变体门/.test(window.PROMPT_CORE) && /46 人随卦走·理气归象规则/.test(window.PROMPT_CORE));
check('全量档 FULL 含 46 且不重复', (window.PROMPT_FULL.match(/R2\.9 年命＝变体门/g) || []).length === 1 && (window.PROMPT_CORE.match(/R2\.9 年命＝变体门/g) || []).length === 1);
check('RUSHOU 含 46 优先级、SKILL 判词顺序与机检说明', /【优先级】按 46·R0\.1 五步认形/.test(appSrc) && /输出判词按 SKILL 判词顺序与 45 ⑪ 排布/.test(appSrc) && /【机检】本段逐项实值校验/.test(appSrc) && /未走完五步，不得调用门内第一否决/.test(appSrc));
{
  const vm = require('vm');
  const rsStart = appSrc.indexOf('function parseRushou(');
  const rsEnd = appSrc.indexOf('function aiSystemFor(');
  const box = {};
  vm.runInNewContext(appSrc.slice(rsStart, rsEnd) + '\nthis.rushouCheck = rushouCheck; this.hasRushou = hasRushou;', box);
  const good = [
    '形＝干上神克支，三传逆传带墓',
    '落事：问事＝今年考公能否上岸｜现况＝已备考半年',
    '人位＝干为我、支为考试',
    '类核验＝父母爻为试卷，临干旺相',
    '字象＝官→功名×考试→入传见旺（§3）｜取舍：取',
    '象＝他持卷来试我',
    '动势→断＝能成',
    '办法＝催初传动，避中传墓'
  ].join('\n');
  const g = box.rushouCheck(good);
  check('硬检∘合格八行通过', g.ok === true && g.missing.length === 0, JSON.stringify(g));
  const goodWei = good.replace('字象＝官→功名×考试→入传见旺（§3）｜取舍：取', '字象＝未识');
  check('硬检∘字象写未识允许', box.rushouCheck(goodWei).ok === true, JSON.stringify(box.rushouCheck(goodWei)));
  const stop = box.rushouCheck('形未出，缺：干上无神克，支上无气。');
  check('硬检∘形未出＝停为合法短答', stop.ok === true && stop.stop === true);
  const hollow = ['形＝略', '落事＝考试', '人位＝我', '类核验＝是', '字象＝未识', '象＝有变', '动势→断＝不成', '办法＝等'].join('\n');
  const h = box.rushouCheck(hollow);
  check('硬检∘空壳八行被拦（形/落事）', h.ok === false && h.missing.some(x => /形/.test(x)) && h.missing.some(x => /落事/.test(x)), JSON.stringify(h.missing));
  const miss = good.split('\n').filter(l => !l.startsWith('办法')).join('\n');
  check('硬检∘缺办法被拦', box.rushouCheck(miss).missing.includes('缺办法'), JSON.stringify(box.rushouCheck(miss).missing));
  const clause = good.replace('象＝他持卷来试我', '象＝三证不齐故判不成');
  check('硬检∘象写成条款/三证被拦', box.rushouCheck(clause).missing.some(x => /象/.test(x)), JSON.stringify(box.rushouCheck(clause).missing));
  const noStruct = good.replace('字象＝官→功名×考试→入传见旺（§3）｜取舍：取', '字象＝日干上见官');
  check('硬检∘字象无「字→门×类→象」被拦', box.rushouCheck(noStruct).missing.some(x => /字象/.test(x)), JSON.stringify(box.rushouCheck(noStruct).missing));
  const noRel = good.replace('形＝干上神克支，三传逆传带墓', '形＝我觉得这事很难办');
  check('硬检∘形无盘面关系词被拦', box.rushouCheck(noRel).missing.some(x => /形/.test(x)), JSON.stringify(box.rushouCheck(noRel).missing));
  check('硬检∘hasRushou 与 rushouCheck 同步', box.hasRushou(good) === true && box.hasRushou(hollow) === false);
  check('补写为两轮并按缺项提示、仍不过不采用', /round < 1/.test(appSrc) && /未过硬检：' \+ miss\.join/.test(appSrc) && /本次结果不采用/.test(appSrc) && /ai\.error = '入手八行硬检未过/.test(appSrc));
}


console.log('== 闭口＝旬尾（v2.2.6）==');
{
  const namesOf = (p, z) => ((p.shensha || {})[z] || []).map(x => x.name);
  const bkPan = XS.qiPan({ manual: true, day: '甲子', jiang: '子', shi: '子', jian: '子', category: '通用', question: '闭口' });
  check('甲子旬闭口＝酉（不是戌亥）', bkPan.xun === '甲子' && namesOf(bkPan, '酉').includes('闭口') && !namesOf(bkPan, '戌').includes('闭口') && !namesOf(bkPan, '亥').includes('闭口'), JSON.stringify(['酉', '戌', '亥'].map(z => [z, namesOf(bkPan, z)])));
  check('庚申日（甲寅旬）闭口＝亥、戌不标', pan.xun === '甲寅' && namesOf(pan, '亥').includes('闭口') && !namesOf(pan, '戌').includes('闭口'), JSON.stringify(['戌', '亥'].map(z => [z, namesOf(pan, z)])));
  const trgSrc = fs.readFileSync(path.join(wwwDir, 'js/triggers.js'), 'utf8');
  const patSrc = fs.readFileSync(path.join(wwwDir, 'js/patterns.js'), 'utf8');
  check('触发器/课体不再写死戌亥为闭口', !/zhi === '戌' \|\| [a-z.]*zhi === '亥'/.test(trgSrc) && /xunWeiOf\(pan\)/.test(trgSrc) && !/a === '戌' \|\| a === '亥'/.test(patSrc));
  check('判据正文：闭口＝旬尾已入全量、旧错句已清', /闭口＝旬尾（旬中癸所乘之支：甲子酉/.test(promptFullTxt) && !/亥、戌两支在旬中可为闭口/.test(promptFullTxt) && !/旬尾（戌亥）/.test(promptFullTxt));
}


console.log('== 贵人临辰戌三分（v2.2.7）==');
{
  const names = (p) => window.XSP.detect(p).map(x => x.name);
  const mk = (day, jiang, shi) => XS.qiPan({ manual: true, day, jiang, shi, jian: '子', category: '通用', question: '测试' });
  const by = (day, j, s) => { const n = names(mk(day, j, s)); return { y: n.indexOf('贵虽在狱宜临干') >= 0, yu: n.indexOf('贵临狱') >= 0 }; };
  const a1 = by('乙丑', '子', '辰');
  check('乙日昼贵临辰（干上）＝贵虽在狱宜临干、不标贵临狱', a1.y && !a1.yu, JSON.stringify(a1));
  const a2 = by('乙丑', '申', '辰');
  check('乙日夜贵临辰（干上）也作贵人临身（不再只看昼贵）', a2.y && !a2.yu, JSON.stringify(a2));
  const a3 = by('辛丑', '午', '戌');
  check('辛日昼贵临戌＝贵人临身，不标贵临狱', a3.y && !a3.yu, JSON.stringify(a3));
  const a4 = by('戊辰', '子', '卯');
  check('辰日贵人临辰＝入宅，不标贵临狱', !a4.yu, JSON.stringify(a4));
  const a5 = by('癸酉', '子', '巳');
  check('余八干贵人临戌＝贵临狱，不标宜临干', a5.yu && !a5.y, JSON.stringify(a5));
  const patSrc2 = fs.readFileSync(path.join(wwwDir, 'js/patterns.js'), 'utf8');
  check('目录两格文案已分家（限余八干／乙辛日临身）', /仅余八干且非辰戌日/.test(patSrc2) && /乙辛日占名贵人临身/.test(patSrc2));
  check('判据正文：贵人临辰戌三分已入全量', /贵人临辰戌三分（毕法 47/.test(promptFullTxt) && /余八干.*始名入狱/.test(promptFullTxt));
}


console.log('== v3.38 全量接入与按 SKILL 顺序拼装（v2.2.15）==');
{
  check('CORE 顺序按 SKILL：总纲→47 象典→46 规则（字象前移由 SKILL 入手层完成）', window.PROMPT_CORE.startsWith('# 判据总纲：SKILL（v3.38）') && window.PROMPT_CORE.indexOf('# 判据总纲：SKILL') < window.PROMPT_CORE.indexOf('# 附：47 象典') && window.PROMPT_CORE.indexOf('# 附：47 象典') < window.PROMPT_CORE.indexOf('# 附：46 人随卦走') && /# 附：47 象典·门类坐标＋案例归纳（v2\.12/.test(window.PROMPT_CORE) && !/v2\.7 合编/.test(window.PROMPT_CORE));
  check('SKILL v3.38 与 46 v1.6 入标准档', /# 判据总纲：SKILL（v3\.38）/.test(window.PROMPT_CORE) && /46 人随卦走·理气归象规则（v1\.6/.test(window.PROMPT_CORE));
  check('SKILL v3.38 土墓水土同宫附条入 CORE/FULL', window.PROMPT_CORE.includes('## 附：土墓水土同宫') && window.PROMPT_CORE.includes('「火土墓戌」为误说，不取') && window.PROMPT_FULL.includes('## 附：土墓水土同宫') && window.PROMPT_FULL.includes('土墓辰，水土同宫，不取戌'));
  const jingxue = ['人随卦走·人物定位', 'R2.4a', 'R2.6a', 'R2.6b', 'R2.6c', '镜雪婚门 71 案', '镜雪失物 56 案', '镜雪官门 60 案', '镜雪讼门 37 案'];
  check('镜雪人随卦走断课几步全入标准档', jingxue.every((w) => window.PROMPT_CORE.includes(w)), JSON.stringify(jingxue.filter((w) => !window.PROMPT_CORE.includes(w))));
  const v338core = ['## 附：镜雪六类课体实测读法（v3.37', '闭口（断语，非神煞；列此备查）', '断语·闭口', 'v2.12／v3.38 校订：闭口归断语、非神煞'];
  check('v3.37 镜雪六类课体＋v3.38 闭口归断语非神煞入 CORE/FULL', v338core.every((w) => window.PROMPT_CORE.includes(w) && window.PROMPT_FULL.includes(w)), JSON.stringify(v338core.filter((w) => !window.PROMPT_CORE.includes(w) || !window.PROMPT_FULL.includes(w))));
  const v334full = ['邵案补象', '古案补象', '禄不作兄弟、非劫财、不主竞争', '惊恐不宁、禄位或名分恐失、饭碗不稳', '观变失物古案 48', '陈公献官案深化', '镜雪讼门 37 案·人随卦走看盘法', '镜雪官门 60 案·人随卦走看盘法', '镜雪失物 56 案·人随卦走看盘法', '镜雪婚门 71 案·人随卦走看盘法', '六、镜雪六类课体实测读法'];
  check('v3.38 全量判据（补遗＋镜雪四门＋六类课体＋土墓水土同宫）入全量档', v334full.every((w) => window.PROMPT_FULL.includes(w)), JSON.stringify(v334full.filter((w) => !window.PROMPT_FULL.includes(w))));
  check('全量档含 31 案例库与 35 神煞六亲取象', /# 全量判据：案例库/.test(window.PROMPT_FULL) && /# 全量判据：神煞六亲取象/.test(window.PROMPT_FULL));
  const gb = window.CASES.filter((c) => /^观变/.test(c.src || ''));
  check('案例库 2557 案（去邵案＋汇选，入观变 902）', window.CASES.length === 2557 && !window.CASES.some((c) => c.src === '邵案' || c.src === '汇选') && gb.length === 902 && gb.every((c) => c.text && c.q), 'gb=' + gb.length + ' total=' + window.CASES.length);
  check('观变来源筛选与徽章已接入', appSrc.includes("'观变': 'src-gb'") && appSrc.includes("'镜雪', '观变'") && /state\.caseSrc === '观变'/.test(appSrc) && htmlSrc.includes('观变 902') && htmlSrc.includes('共 2557 案') && fs.readFileSync(path.join(wwwDir, 'css/app.css'), 'utf8').includes('.badge.src-gb'));
  check('总原则 8-11 按 v3.34（青龙三验·非双开关·禄不作兄弟·年命例外）',
    /8\. ★硬约束·末传与盘外不得压已成判断/.test(appSrc) && !/末传与四课三传外神将（年命\/行年\/太岁\/月建等）/.test(appSrc) &&
    /9\. ★硬约束·官门青龙主象与格线并列参看、非双开关/.test(appSrc) && /成立三验①有气/.test(appSrc) && /年命官星／行年填源/.test(appSrc) && !/青龙与格双主象并列/.test(appSrc) &&
    /10\. ★硬约束·禄不作兄弟、非劫财、不主竞争；盘外禄马分层/.test(appSrc) && !/禄马只认四课三传内现者、盘外不得压青龙/.test(appSrc) &&
    /11\. ★硬约束·看盘必检位次/.test(appSrc) && /年命（本命／行年）不受/.test(appSrc));
  check('入手八行与输出要求顺序一致（按 SKILL 判词顺序与 45 ⑪）',
    /形→落事（问什么·现况·人位）→类核验→字象（逐字落位）→象→断→办法/.test(appSrc) &&
    /按 SKILL 判词顺序与 45 ⑪：形→落事→人位→类核验→字象→象→断→办法/.test(appSrc) &&
    htmlSrc.includes('形→落事→人位→类核验→字象→象→断→办法') &&
    !appSrc.includes('认形→落事→字象→类核验→象→断→办法'));
}

console.log('== 禄乘白虎与白虎催官分门读法（2026-12-29 勘误）==');
{
  const luHu = ['附：禄乘白虎与白虎催官分门读法', '日禄乘白虎≠催官使者', '虎鬼不皆催官', '干禄传出＋白虎催官→工作变化'];
  check('SKILL 分门读法附条入标准档与全量档', luHu.every((w) => window.PROMPT_CORE.includes(w) && window.PROMPT_FULL.includes(w)),
    JSON.stringify(luHu.filter((w) => !window.PROMPT_CORE.includes(w) || !window.PROMPT_FULL.includes(w))));
  const doc35 = window.PROMPT_FULL.split('# 全量判据：神煞六亲取象')[1] || '';
  check('35 论禄元不含「兄弟位／他人强代」旧措辞',
    !doc35.includes('他人强代') && !doc35.includes('五行同我虽可标兄弟位') &&
    doc35.includes('只作排盘标签，断事一律以禄读，绝不读兄弟／比肩／劫财／竞争'));
  check('总原则第 10 条同步禄虎分门读法',
    appSrc.includes('日禄乘白虎须分门读、不得一律作「惊危之禄」或与「催官」画等号') &&
    appSrc.includes('催官使者＝日鬼乘白虎加临日干或年命') &&
    appSrc.includes('虎鬼不皆催官') &&
    appSrc.includes('禁写「禄乘白虎＝兄弟白虎／他人夺禄／劫财」'));
  check('触发判据按盘识别催官使者与日禄乘白虎分门读',
    trigSrc.includes('日鬼乘白虎临干/年命＝催官使者') && trigSrc.includes('日禄乘白虎（分门读）') &&
    trigSrc.includes('官门／工作变化：干禄传出＋白虎催官→工作变化') && trigSrc.includes('讼门日禄乘白虎＝惊危之禄'));
}

console.log('== 知识资料库与断课注入（本地版）==');
{
  for (const f of ['kb-jiyin.js', 'kb-liqi.js', 'kb-zhizhi.js', 'kb-keti.js', 'kb-kejing.js', 'kb-kelibifa.js',
    'kb-xiangyi.js', 'kb-liuqin.js', 'kb-shierzhangsheng.js', 'kb-tianjiangchenglin.js', 'kb-flz.js', 'kb-shensha.js', 'kb-guji.js', 'kb-xiuliqiankun.js', 'kb.js']) {
    require(path.join(root, 'js', f));
  }
  const KB = window.KB;
  check('知识库运行时与全量数据已加载', !!KB && /集应钤 720 课/.test(KB.stats()) && /库存案例 2557 案/.test(KB.stats()), KB ? KB.stats() : 'NO KB');
  check('知识库全文检索与学问检索可用', KB.search('全部', '伏吟').length > 0 && KB.retrieve('伏吟课怎么断', 5).length > 0);
  check('知识库页与 AI 学问入口已接入', htmlSrc.includes('screen-kb') && htmlSrc.includes('kb-learn-card') && htmlSrc.includes('data-tab="kb"') && /<script src="js\/kb\.js">/.test(htmlSrc));
  check('断课资料库注入与可选来源已接入', appSrc.includes('function kbContextFor(') && appSrc.includes('var KB_SOURCES') && appSrc.includes("'#kb-opts'") && appSrc.includes('kbContextFor(p, state.cat)'));

  /* 《袖里乾坤》原书全编＋派生辞典进知识库 */
  const XL = window.KB_XIULI || { sections: [], derived: [] };
  const xlIds = (XL.sections || []).map(e => e.id);
  const needCh = ['T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'A1', 'A2'];
  check('袖里乾坤原书 T5–T10／A1–A2 逐节齐全',
    needCh.every(k => xlIds.some(id => id === k || id.startsWith(k + '.'))),
    'T5=' + xlIds.filter(i => i === 'T5' || i.startsWith('T5.')).length +
    ' T6=' + xlIds.filter(i => i === 'T6' || i.startsWith('T6.')).length +
    ' T7=' + xlIds.filter(i => i === 'T7' || i.startsWith('T7.')).length +
    ' T8=' + xlIds.filter(i => i === 'T8' || i.startsWith('T8.')).length +
    ' T9=' + xlIds.filter(i => i === 'T9' || i.startsWith('T9.')).length +
    ' T10=' + xlIds.filter(i => i === 'T10' || i.startsWith('T10.')).length +
    ' A1=' + xlIds.filter(i => i === 'A1' || i.startsWith('A1.')).length +
    ' A2=' + xlIds.filter(i => i === 'A2' || i.startsWith('A2.')).length);
  check('袖里乾坤派生辞典 33／34／36／37 全文齐全',
    ['33', '34', '36', '37'].every(c => (XL.derived || []).some(e => e.id === c + ':' + c)) &&
    (XL.derived || []).length >= 40);
  check('袖里乾坤分类浏览、全文检索与 AI 学问检索可用',
    KB.indexList().some(t => t.cat === '袖里乾坤' && t.n === (XL.sections || []).length + (XL.derived || []).length) &&
    KB.search('袖里乾坤', '').length === (XL.sections || []).length + (XL.derived || []).length &&
    KB.search('袖里乾坤', '天将设置原理').length > 0 &&
    KB.search('全部', '论禄元').some(e => e.cat === '袖里乾坤') &&
    KB.retrieve('天将设置原理是什么', 5).some(e => e.cat === '袖里乾坤'));
  check('知识库页已挂袖里乾坤分类与数据脚本',
    htmlSrc.includes('<option value="袖里乾坤">') && /<script src="js\/kb-xiuliqiankun\.js">/.test(htmlSrc) &&
    /袖里乾坤 \d+ 节/.test(KB.stats()));

  const kbSrc = fs.readFileSync(path.join(root, 'js/kb.js'), 'utf8');
  check('断课资料库注入含袖里乾坤开关与按盘命中函数',
    appSrc.includes("{ key: 'xiuli', label: '袖里乾坤（按盘命中）' }") &&
    kbSrc.includes('function matchXiuli(') && kbSrc.includes("key:'xiuli'") &&
    typeof KB.matchXiuli === 'function');
  const xlPan = XS.qiPan({ date: { y: 2026, m: 12, d: 30, h: 3, min: 30 }, ming: '申', category: '官讼' });
  const xlKbPan = Object.assign({}, xlPan, { sike: xlPan.sikeCells || xlPan.sike || [] });
  const xlInj = KB.matchXiuli(xlKbPan, '官讼');
  check('按盘命中注入覆盖 A2／A1／T5–T10 且受 8000 字预算约束',
    !!xlInj && xlInj.chars <= 8200 && xlInj.count >= 7 &&
    ['A2.官讼占', 'A1.2', 'T5', 'T7.', 'T8.', 'T9.', 'T10.'].every(k => xlInj.text.includes(k)) &&
    KB.makeSources(xlKbPan, { gate: '官讼', hits: [] }).some(s => s.key === 'xiuli'));
}

console.log('== 十四门类（盘面工具与触发判据）==');
check('十四门类定义完备', XSA.CATS.length === 14 && XSA.CATS.every((c) => c.id && c.icon && c.hint) && Object.keys(XSA.CAT_LEI).length === 13 && Object.keys(XSA.CAT_DISCLAIMER).length === 8);

console.log('== 古案手排 ==');
const c = window.CASES.find(x => x.ch && x.day && x.jiang && x.shi);
const mp = XS.qiPan({ manual: true, day: c.day, jiang: c.jiang, shi: c.shi, jian: c.jian || c.jiang, category: c.cat, question: c.q });
console.log(c.id, c.day + '日', c.jiang + '将', c.shi + '时', '复盘', mp.chuanRaw.join('→'), '原案', c.ch);
console.log('签名', XSA.panSignature(mp), '文本长度', XSA.panToText(mp).length);
check('古案有盘', !!mp.tp && mp.chuan.length === 3);

console.log(failed ? '\nFAILED: ' + failed : '\nALL PASS');
process.exit(failed ? 1 : 0);
