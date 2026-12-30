/* 六壬知识资料库运行时：数据来自观变六壬资料（集应钤/理气/直指/课经/课例毕法/课体象义/取象/六亲/长生十二宫/天将乘临/分类占验/神煞词典/古籍）＋《袖里乾坤》原书全编与取象辞典
 * 只做本地检索与匹配，不联网、不下断语。
 */
(function(root){
'use strict';
const JIYIN=root.KB_JIYIN||{};
const LIQI=root.KB_LIQI||{};
const ZHIZHI=root.KB_ZHIZHI||{};
const KETI=root.KB_KETI||{};
const FLZ=root.KB_FLZ||{categories:[],entries:[],cases:[]};
const SHENSHA=root.KB_SHENSHA||[];
const GUJI=root.KB_GUJI||[];
const KEJING=root.KB_KEJING||{index:{},content:{}};
const KELIBIFA=root.KB_KELIBIFA||{index:{},content:{}};
const XIANGYI=root.KB_XIANGYI||{};
const LIUQIN=root.KB_LIUQIN||{};
const CHANGSHENG=root.KB_CHANGSHENG||{};
const TJCL=root.KB_TJCL||{};
const XIULI=root.KB_XIULI||{sections:[],derived:[]};
const XIULI_ALL=(XIULI.sections||[]).concat(XIULI.derived||[]);
const GOD_SHORT={'贵人':'贵','螣蛇':'蛇','朱雀':'雀','六合':'合','勾陈':'勾','青龙':'青','天空':'空','白虎':'虎','太常':'常','玄武':'玄','太阴':'阴','天后':'后'};
const GOD_FULL={贵:'贵人',蛇:'螣蛇',雀:'朱雀',合:'六合',勾:'勾陈',青:'青龙',空:'天空',虎:'白虎',常:'太常',玄:'玄武',阴:'太阴',后:'天后'};

/* 门类 → 分类占验 */
const GATE_FLZ={
  官:['占官灾讼狱','占领导才能','占拜谒访谒','占大运流年'],
  病:['占疾病求医'],
  财:['占求财贸易','占谋求谋望'],
  婚:['占男女婚事'],
  宅:['占家宅屋舍'],
  失:['占失脱遗失','占盗贼行动','占逃走逃亡'],
  行:['占出行外出','占人来叩门'],
  试:['占考试科试'],
  讼:['占官灾讼狱','占两军交战'],
  天时:['占天时天气'],
  胎产:['占胎产子息'],
  胎:['占胎产子息'],
  终身:['占吉凶休咎','占大运流年','占人情善恶'],
  前程:['占官灾讼狱','占领导才能','占拜谒访谒','占大运流年','占谋求谋望'],
  谋望:['占谋求谋望','占求财贸易','占拜谒访谒'],
  来意:['占来意意图','占吉凶休咎'],
  比赛:['占博戏胜负','占两军交战','占考试科试'],
  年运:['占大运流年','占吉凶休咎'],
  其他:['占吉凶休咎','占来意意图','占人情善恶','占谋求谋望']
};
const DEFAULT_FLZ=['占吉凶休咎','占来意意图'];

/* 门类 → 古籍关键词（用于按门摘句） */
const GATE_GUJI={
  官:/升迁|官职|官鬼|仕宦|功名|贵人/,
  病:/疾病|病者|病人|医药|天医/,
  财:/求财|财物|财帛|买卖|贸易|利息/,
  婚:/婚姻|嫁娶|夫妇|妻财|媒/,
  宅:/家宅|宅舍|屋宅|移徙|修造/,
  失:/失物|遗失|逃亡|盗贼|捕盗/,
  行:/出行|行人|远行|舟船|道路/,
  试:/考试|科举|文章|文书|及第/,
  讼:/官讼|词讼|讼狱|罪/,
  天时:/天时|雨|晴|风|雪/,
  胎产:/胎产|孕育|生产|胎/,
  终身:/终身|一生|寿|富贵|贫贱|造化/,
  前程:/前程|仕途|功名|升迁|去留|官职/,
  谋望:/谋望|谋求|求人|谋划|托人/,
  来意:/来意|占事|所欲|何问/,
  比赛:/比赛|胜负|竞技|博戏|争/,
  年运:/流年|大运|年运|岁运|太岁/,
  其他:/吉凶|占事|凡占/
};

/* 神煞别名：本App神煞名 → 词典名 */
const SH_ALIAS={羊刃:'阳刃',墓神:'墓',旬空:'空亡',桃花:'桃花煞',日破:'日破碎'};

/* 课体别名：本App识格名 → 象义名 */
const KETI_ALIAS={玄胎:'元胎',返吟:'反吟'};

function normKey(s){ return String(s||'').replace(/[课格法]$/,''); }

let shMap=null;
function shenshaMap(){
  if(shMap) return shMap;
  shMap={};
  SHENSHA.forEach(e=>{ if(e&&e.name) shMap[e.name]=e; });
  return shMap;
}
function findShensha(name){
  if(!name) return null;
  const map=shenshaMap();
  if(map[name]) return map[name];
  if(SH_ALIAS[name]&&map[SH_ALIAS[name]]) return map[SH_ALIAS[name]];
  let hit=null;
  for(const k in map){
    if(k.length>=2 && (k.indexOf(name)>=0||name.indexOf(k)>=0)){ hit=map[k]; break; }
  }
  return hit;
}

function liqiText(raw){
  if(!raw) return '';
  const order=['盘局','用神气势','干支气势','四课三传','关注问题'];
  const out=[]; const done={};
  order.forEach(k=>{ if(raw[k]!=null&&raw[k]!==''){ out.push(k+'：'+raw[k]); done[k]=1; } });
  Object.keys(raw).forEach(k=>{ if(!done[k]&&raw[k]!=null&&raw[k]!=='') out.push(k+'：'+raw[k]); });
  return out.join('\n');
}
function zhizhiText(raw){
  if(!raw) return '';
  const order=['课体','课名','《金匮经》云','《玉历钤》云','《毕法》云','《通神集》曰','《正疑钤》','《义》曰','《象》曰','又','占出兵行师','真一山人云','《无惑钤》云','《钤解》曰'];
  const out=[]; const done={};
  order.forEach(k=>{ if(raw[k]!=null&&raw[k]!==''){ out.push('【'+k+'】'+raw[k]); done[k]=1; } });
  Object.keys(raw).forEach(k=>{ if(!done[k]&&raw[k]!=null&&raw[k]!=='') out.push('【'+k+'】'+raw[k]); });
  return out.join('\n');
}
function ketiDetailText(d){
  if(!d) return '';
  const order=['特征','含义','注意','科举','疾病','诉讼','灾祸','行事','gua'];
  const label={gua:'卦象'};
  const out=[]; const done={};
  order.forEach(k=>{ if(d[k]!=null&&d[k]!==''){ out.push((label[k]||k)+'：'+d[k]); done[k]=1; } });
  Object.keys(d).forEach(k=>{ if(!done[k]&&d[k]!=null&&d[k]!=='') out.push((label[k]||k)+'：'+d[k]); });
  return out.join('\n');
}
/* ===== 观变第二批资料：课经 / 课例毕法 / 取象 / 六亲 / 长生十二宫 / 天将乘临 ===== */
function buildFields(d,order,label){
  if(!d) return '';
  const out=[]; const done={};
  const one=k=>{
    let v=d[k]; if(v==null||v==='') return;
    if(Array.isArray(v)) v=v.filter(x=>x!=null&&x!=='').join('、');
    if(v==null||v==='') return;
    out.push((label&&label[k]?label[k]:k)+'：'+v);
  };
  (order||[]).forEach(k=>{ one(k); done[k]=1; });
  Object.keys(d).forEach(k=>{ if(!done[k]) one(k); });
  return out.join('\n');
}
function kejingText(name){
  const d=KEJING.content&&KEJING.content[name];
  if(!d) return '';
  return buildFields(d,['正文','含义','gua','订讹','观月经','心镜','袖中金','金匮经','指要','曾门','其他'],{gua:'卦象'});
}
function kelibifaText(ju){
  const d=KELIBIFA.content&&KELIBIFA.content[ju];
  if(!d) return '';
  return buildFields(d,['题注','正格']);
}
function xiangyiText(name){
  const d=XIANGYI[name];
  if(!d) return '';
  const order=['阴阳','五行','概念','形态','性情','人体','动物','植物','方位','天时','颜色','本家','描述','地理','静物','人物','神后子','天神子','其他'];
  return buildFields(d,order);
}
function liuqinText(name){
  const d=LIUQIN[name];
  if(!d) return '';
  return buildFields(d,['别名','关系','概述','人事','物品','身体','特征','断法']);
}
function changshengText(name){
  const d=CHANGSHENG[name];
  if(!d) return '';
  return buildFields(d,['别名','象征','象意','六壬取象']);
}
function tjclText(god,zhi){
  return (TJCL[god]&&TJCL[god][zhi])||'';
}
function matchKejing(day,god){
  const names=((KEJING.index||{})[day]||{})[god]||[];
  return {names:names.slice(),entries:names.map(n=>({name:n,text:kejingText(n)}))};
}
function matchKelibifa(day,god){
  const o=((KELIBIFA.index||{})[day]||{})[god]||{};
  return Object.keys(o).map(ju=>({ju,tags:o[ju]||[],text:kelibifaText(ju)}));
}
function panTerms(pan){
  const day=pan&&pan.day||'';
  const uniqPush=(a,x)=>{ if(x&&a.indexOf(x)<0) a.push(x); };
  const stems=[], branches=[], gens=[];
  if(day){ uniqPush(stems,day[0]); uniqPush(branches,day[1]); }
  (pan&&pan.sike||[]).forEach(c=>{ if(!c) return; uniqPush(branches,c.zhi); uniqPush(gens,c.jiang); });
  (pan&&pan.chuan||[]).forEach(c=>{ if(!c) return; uniqPush(branches,c.zhi); uniqPush(gens,c.jiang); });
  return {stems,branches,gens};
}
function matchXiangyi(pan){
  const t=panTerms(pan), out=[];
  const add=(name,kind)=>{
    if(!name||!XIANGYI[name]) return;
    out.push({name,label:GOD_FULL[name]||name,kind,text:xiangyiText(name)});
  };
  t.stems.forEach(n=>add(n,'天干'));
  t.branches.forEach(n=>add(n,'地支'));
  t.gens.forEach(g=>add(GOD_SHORT[g]||g,'天将'));
  return out;
}
function matchLiuqin(pan){
  const map={}; const labels=['干上','干阴','支上','支阴'];
  (pan&&pan.sike||[]).forEach((c,i)=>{ if(c&&c.lq) (map[c.lq]=map[c.lq]||[]).push(labels[i]); });
  (pan&&pan.chuan||[]).forEach((c,i)=>{ if(c&&c.lq) (map[c.lq]=map[c.lq]||[]).push(['初传','中传','末传'][i]); });
  return Object.keys(map).map(name=>({name,pos:map[name],text:liuqinText(name)}));
}
function matchChangsheng(pan){
  const map={}; const labels=['干上','干阴','支上','支阴'];
  (pan&&pan.sike||[]).forEach((c,i)=>{ if(c&&c.cs) (map[c.cs]=map[c.cs]||[]).push(labels[i]); });
  (pan&&pan.chuan||[]).forEach((c,i)=>{ if(c&&c.cs) (map[c.cs]=map[c.cs]||[]).push(['初传','中传','末传'][i]); });
  return Object.keys(map).filter(name=>CHANGSHENG[name]).map(name=>({name,pos:map[name],text:changshengText(name)}));
}
function matchTjcl(pan){
  const out=[], seen={};
  const add=c=>{
    if(!c||!c.jiang||!c.zhi) return;
    const short=GOD_SHORT[c.jiang]||c.jiang;
    const key=short+'|'+c.zhi; if(seen[key]) return; seen[key]=1;
    const text=tjclText(short,c.zhi);
    if(text) out.push({god:short,godName:c.jiang,zhi:c.zhi,text});
  };
  (pan&&pan.sike||[]).forEach(add);
  (pan&&pan.chuan||[]).forEach(add);
  return out;
}

/* 本盘命中的课体象义：直接取 [日柱][干上神] 全部条目，命中格名排前 */
function matchKeti(day,god,hitNames){
  const bucket=KETI[day]&&KETI[day][god];
  if(!bucket) return {entries:[],matched:[]};
  const names=Object.keys(bucket);
  const hits=(hitNames||[]).map(normKey).filter(Boolean);
  const matched=[];
  names.forEach(n=>{
    const nn=normKey(n), alias=KETI_ALIAS[n]||KETI_ALIAS[nn];
    const hit=hits.some(h=>h===nn||h===alias||h.indexOf(nn)>=0||nn.indexOf(h)>=0||(alias&&(h===alias||h.indexOf(alias)>=0)));
    if(hit) matched.push(n);
  });
  const ordered=matched.concat(names.filter(n=>matched.indexOf(n)<0));
  return {entries:ordered.map(n=>({name:n,detail:bucket[n],text:ketiDetailText(bucket[n])})),matched};
}

function matchShensha(pan){
  const posMap={};
  const sh=pan&&pan.shensha||{};
  Object.keys(sh).forEach(z=>{
    (sh[z]||[]).forEach(x=>{
      const nm=Array.isArray(x)?x[0]:(x&&x.name)||'';
      if(!nm) return;
      (posMap[nm]=posMap[nm]||[]).push(z);
    });
  });
  const out=[]; const used={};
  Object.keys(posMap).forEach(nm=>{
    const e=findShensha(nm);
    if(e&&!used[e.name]){ used[e.name]=1; out.push({name:e.name,orig:nm,pos:posMap[nm],text:e.text}); }
  });
  return out;
}

function flzCategoriesForGate(gate){
  const g=String(gate||'').replace(/门$/,'');
  return GATE_FLZ[g]||DEFAULT_FLZ;
}
function matchFlz(gate){
  const cats=flzCategoriesForGate(gate);
  const entries=FLZ.entries.filter(e=>cats.indexOf(e.category)>=0);
  return {categories:cats,entries};
}
function matchFlzCases(day,god){
  return (FLZ.cases||[]).filter(c=>c.dayGZ===day&&c.dayGod===god);
}

let gujiSec=null;
function gujiSections(){
  if(gujiSec) return gujiSec;
  const out=[];
  GUJI.forEach(book=>{
    const lines=String(book.markdown||'').split('\n');
    let head=book.title, buf=[];
    const flush=()=>{ const t=buf.join('\n').trim(); if(t) out.push({book:book.title,head:head,text:t}); buf=[]; };
    lines.forEach(line=>{
      if(/^#{1,3}\s+/.test(line)){ flush(); head=line.replace(/^#{1,3}\s+/,'').trim(); }
      else buf.push(line);
    });
    flush();
  });
  gujiSec=out;
  return out;
}
function gujiHitsForGate(gate){
  const g=String(gate||'').replace(/门$/,'');
  const re=GATE_GUJI[g]||GATE_GUJI['其他'];
  const out=[];
  for(const s of gujiSections()){
    if(re.test(s.head)||re.test(s.text)){
      let t=s.text;
      if(t.length>900) t=t.slice(0,900)+'…';
      out.push({book:s.book,head:s.head,text:t});
      if(out.length>=2) break;
    }
  }
  return out;
}

/* ===== 《袖里乾坤》原书按盘命中注入（A 方案）=====
 * 分层轮转取节：A2 本门／T7 命中天将／T9 命中六亲／T10 课传／T8 命中神煞／T5 月将／A1 应期趋避／T6 基础／A2 总说。
 * 总预算 8000 字，每类均有代表，不挤占判据流；冲突时以判据库与铁律为准。 */
const XIULI_A2={
  通用:'A2.总说',天时:'A2.天气占',天气:'A2.天气占',家宅:'A2.家宅占',婚姻:'A2.婚姻占',
  胎产:'A2.胎孕生产占',胎:'A2.胎孕生产占',考试:'A2.考试占',功名:'A2.工作占',工作:'A2.工作占',
  前程:'A2.工作占',官:'A2.工作占',财运:'A2.经济占',财:'A2.经济占',经济:'A2.经济占',
  官讼:'A2.官讼占',讼:'A2.官讼占',失物:'A2.盗失占',失:'A2.盗失占',出行:'A2.出行占',行:'A2.出行占',
  疾病:'A2.疾病占',病:'A2.疾病占',终身:'A2.终身占',行人:'A2.行人占',体育:'A2.体育占',
  战争:'A2.战争占',射覆:'A2.射覆占',时事:'A2.时事占',阴宅:'A2.阴宅占'
};
const XIULI_T7={贵:'T7.3',蛇:'T7.4',雀:'T7.5',合:'T7.6',勾:'T7.7',青:'T7.8',空:'T7.9',虎:'T7.10',常:'T7.11',玄:'T7.12',阴:'T7.13',后:'T7.14'};
const XIULI_T9={父母:'T9.4',官鬼:'T9.3',妻财:'T9.2',财:'T9.2',子孙:'T9.5',兄弟:'T9.1',禄:'T9.1'};
function matchXiuli(pan,gate){
  const secs=(XIULI.sections||[]), byId={};
  secs.forEach(s=>{ byId[s.id]=s; });
  const take=(id,cap)=>{
    const s=byId[id]; if(!s||!s.text) return null;
    let text=s.text.trim();
    if(cap&&text.length>cap) text=text.slice(0,cap)+'\n…（节选，全文见知识库页「袖里乾坤」）';
    return {title:s.title,text};
  };
  const groups=[];
  const pushGroup=(name,items,cap)=>{ const f=items.filter(Boolean); if(f.length) groups.push({name,items:f,cap:cap||1000}); };
  const g=String(gate||'').trim();
  const a2=XIULI_A2[g]||XIULI_A2[String(g).replace(/门$/,'')]||'A2.总说';

  /* 1. A2 本门断法与原书实例（2000 字） */
  pushGroup('本门断法',[take(a2,2000)],2000);

  /* 2. A1 应期与趋避（1000 字，必入） */
  pushGroup('应期趋避',[take('A1.2',1000),take('A1.3',1000)],1000);

  /* 3. T7 盘上实际天将逐将释论（1100 字） */
  const t=panTerms(pan), t7=[];
  t.gens.forEach(gn=>{
    const id=XIULI_T7[GOD_SHORT[gn]||gn]||XIULI_T7[gn];
    if(id) t7.push(take(id,1100));
  });
  if(!t7.length) t7.push(take('T7.2',1100));
  pushGroup('天将释论',t7,1100);

  /* 4. T9 盘上命中六亲性质（1000 字） */
  const lq=matchLiuqin(pan).map(e=>e.name), t9=[];
  lq.forEach(n=>{ const id=XIULI_T9[n]; if(id) t9.push(take(id,1000)); });
  if(t9.length) t9.push(take('T9.0',900));
  pushGroup('六亲性质',t9,1000);

  /* 5. T10 四课三传概论（1000 字） */
  const t10=[take('T10.1',1000),take('T10.2',1000),take('T10.3',1000)];
  if(pan&&pan.ming) t10.push(take('T10.5',1000));
  if(pan&&pan.keti) t10.push(take('T10.6',1000));
  if(pan&&pan.shi) t10.push(take('T10.4',1000));
  t10.push(take('T10.0',1000));
  pushGroup('课传概论',t10,1000);

  /* 6. T8 盘上命中神煞对应起例系统（700 字） */
  const shNames=Object.keys((pan&&pan.shensha)||{}).reduce((a,z)=>{
    ((pan&&pan.shensha)||{})[z].forEach(x=>{
      const nm=Array.isArray(x)?x[0]:(x&&x.name)||'';
      if(nm&&a.indexOf(nm)<0) a.push(nm);
    });
    return a;
  },[]);
  const t8=[];
  ['T8.2','T8.3','T8.4','T8.5','T8.6','T8.7'].forEach(id=>{
    const s=byId[id];
    if(s&&shNames.some(nm=>s.text.indexOf(nm)>=0)) t8.push(take(id,700));
  });
  if(t8.length) t8.push(take('T8.1',700));
  pushGroup('神煞起例',t8.slice(0,3),700);

  /* 7. T5 月将释论：总说＋本盘月将逐将行（500 字） */
  const t5=byId['T5'], t5s=[];
  if(t5){
    const lines=t5.text.split('\n'), head=lines.filter(l=>l.startsWith('> ')||l.startsWith('**逐将类象**')).join('\n');
    const j=pan&&pan.jiang||'';
    const row=lines.find(l=>l.startsWith('|')&&l.split('|').some(c=>c.trim()===j)&&!l.includes('---'));
    t5s.push({title:'T5 月将释论（'+j+'将）',text:(head+'\n'+row).trim().slice(0,500)});
  }
  pushGroup('月将类象',t5s,500);

  /* 8. T6 月将理论基础（分野·阴阳分法·长生诀，500 字） */
  pushGroup('月将基础',[take('T6.1',500),take('T6.2',500),take('T6.3',500)],500);

  /* 9. A2 总说（实例研究方法与态度，200 字） */
  if(a2!=='A2.总说') pushGroup('实例方法',[take('A2.总说',200)],200);

  /* 按组轮转取节，每组有独立上限，保证 T5–T10／A1／A2 均入且总长 ≤8000 */
  const out=[], used={}, usedChars={}, BUDGET=8000;
  let total=0;
  while(total<BUDGET){
    let added=false;
    for(let gi=0;gi<groups.length&&total<BUDGET;gi++){
      const grp=groups[gi], idx=used[gi]||0;
      if(idx>=grp.items.length) continue;
      const left=Math.min(grp.cap-(usedChars[gi]||0), BUDGET-total);
      if(left<200) continue;
      const it=grp.items[idx]; used[gi]=idx+1;
      let body=it.text;
      if(body.length>left) body=body.slice(0,left)+'\n…（节选）';
      out.push('【袖里乾坤·'+grp.name+'｜'+it.title+'】\n'+body);
      usedChars[gi]=(usedChars[gi]||0)+body.length;
      total+=body.length; added=true;
    }
    if(!added) break;
  }
  return out.length?{count:out.length,chars:total,text:out.join('\n\n')}:null;
}

function makeSources(pan,opts){
  opts=opts||{};
  const day=pan&&pan.day||'';
  const god=pan&&pan.sike&&pan.sike[0]?pan.sike[0].zhi:'';
  const key=day+god;
  const gate=opts.gate||'';
  const out=[];
  if(JIYIN[key]){
    out.push({key:'jiyin',title:'集应钤 · '+day+'日干上'+god,text:JIYIN[key]});
  }
  if(ZHIZHI[day]&&ZHIZHI[day][god]){
    out.push({key:'zhizhi',title:'直指 · '+day+'日干上'+god,text:zhizhiText(ZHIZHI[day][god])});
  }
  if(LIQI[day]&&LIQI[day][god]){
    out.push({key:'liqi',title:'理气 · '+day+'日干上'+god,text:liqiText(LIQI[day][god])});
  }
  const keti=matchKeti(day,god,opts.hits);
  if(keti.entries.length){
    out.push({key:'keti',title:'课体象义 · '+day+'日干上'+god+'（'+keti.entries.map(e=>e.name).join('、')+'）',
      text:keti.entries.map(e=>'【'+e.name+'】\n'+e.text).join('\n\n')});
  }
  const kejing=matchKejing(day,god);
  if(kejing.entries.length){
    out.push({key:'kejing',title:'课经 · '+day+'日干上'+god+'（'+kejing.names.join('、')+'）',
      text:kejing.entries.map(e=>'【'+e.name+'】\n'+e.text).join('\n\n')});
  }
  const kelibifa=matchKelibifa(day,god);
  if(kelibifa.length){
    out.push({key:'kelibifa',title:'课例毕法 · '+day+'日干上'+god+'（'+kelibifa.length+' 句）',
      text:kelibifa.map(e=>'【'+e.ju+'】（'+(e.tags||[]).join('·')+'）\n'+e.text).join('\n\n')});
  }
  const xiangyi=matchXiangyi(pan);
  if(xiangyi.length){
    out.push({key:'xiangyi',title:'取象 · 本盘干支天将（'+xiangyi.length+' 项）',
      text:xiangyi.map(e=>'【'+e.kind+'·'+e.label+'】\n'+e.text).join('\n\n')});
  }
  const liuqin=matchLiuqin(pan);
  if(liuqin.length){
    out.push({key:'liuqin',title:'六亲取象 · 本盘命中（'+liuqin.length+' 类）',
      text:liuqin.map(e=>'【'+e.name+'】'+(e.pos.length?'（'+e.pos.join('、')+'）':'')+'\n'+e.text).join('\n\n')});
  }
  const changsheng=matchChangsheng(pan);
  if(changsheng.length){
    out.push({key:'changsheng',title:'长生十二宫 · 本盘命中（'+changsheng.length+' 宫）',
      text:changsheng.map(e=>'【'+e.name+'】'+(e.pos.length?'（'+e.pos.join('、')+'）':'')+'\n'+e.text).join('\n\n')});
  }
  const tjcl=matchTjcl(pan);
  if(tjcl.length){
    out.push({key:'tjcl',title:'天将乘临 · 本盘命中（'+tjcl.length+' 组）',
      text:tjcl.map(e=>'【'+e.godName+'乘'+e.zhi+'】\n'+e.text).join('\n\n')});
  }
  const shas=matchShensha(pan);
  if(shas.length){
    out.push({key:'shensha',title:'神煞释义（本盘命中 '+shas.length+' 个）',
      text:shas.map(x=>'【'+x.name+'】'+(x.pos&&x.pos.length?'（落'+x.pos.join('、')+'宫）':'')+'\n'+x.text).join('\n\n')});
  }
  const flz=matchFlz(gate);
  if(flz.entries.length){
    out.push({key:'flz',title:'分类占验 · '+(gate?gate.replace(/门$/,'')+'门':(flz.categories.join('/'))),
      text:flz.entries.map(e=>'【'+e.category+'·'+e.name+'】\n'+e.text).join('\n\n')});
  }
  const cases=matchFlzCases(day,god);
  if(cases.length){
    out.push({key:'flzcase',title:'同课古例（日柱+干上神相同 · '+cases.length+' 条）',
      text:cases.map(c=>'· '+(c.category?c.category+'｜':'')+c.title+(c.source?'（'+c.source+'）':'')).join('\n')});
  }
  if(gate){
    const guji=gujiHitsForGate(gate);
    if(guji.length){
      out.push({key:'guji',title:'古籍摘句 · '+gate.replace(/门$/,'')+'门',
        text:guji.map(x=>'《'+x.book+'》· '+x.head+'\n'+x.text).join('\n\n')});
    }
  }
  const xiuli=matchXiuli(pan,gate);
  if(xiuli){
    out.push({key:'xiuli',title:'袖里乾坤 · 按盘命中（'+xiuli.count+' 节）',text:xiuli.text});
  }
  return out;
}

function match(pan,opts){
  opts=opts||{};
  const day=pan&&pan.day||'';
  const god=pan&&pan.sike&&pan.sike[0]?pan.sike[0].zhi:'';
  const key=day+god;
  const gate=opts.gate||'';
  const jiyin=JIYIN[key]?{title:day+'日干上'+god,text:JIYIN[key]}:null;
  const lqRaw=LIQI[day]&&LIQI[day][god]||null;
  const liqi=lqRaw?{title:day+'日干上'+god,raw:lqRaw,text:liqiText(lqRaw)}:null;
  const zzRaw=ZHIZHI[day]&&ZHIZHI[day][god]||null;
  const zhizhi=zzRaw?{title:day+'日干上'+god,raw:zzRaw,keys:Object.keys(zzRaw),text:zhizhiText(zzRaw)}:null;
  const keti=matchKeti(day,god,opts.hits);
  const kejing=matchKejing(day,god);
  const kelibifa=matchKelibifa(day,god);
  const xiangyi=matchXiangyi(pan);
  const liuqin=matchLiuqin(pan);
  const changsheng=matchChangsheng(pan);
  const tjcl=matchTjcl(pan);
  const shensha=matchShensha(pan);
  const flz=matchFlz(gate);
  const flzCases=matchFlzCases(day,god);
  return {day,god,jiyin,liqi,zhizhi,keti,kejing,kelibifa,xiangyi,liuqin,changsheng,tjcl,shensha,flz,flzCases};
}

/* ===== 全文检索 ===== */
function lc(s){ return String(s||'').toLowerCase(); }
function previewOf(text,kws){
  const t=String(text||'');
  if(!kws||!kws.length) return t.replace(/\s+/g,' ').slice(0,70)+(t.length>70?'…':'');
  const lt=lc(t); let at=-1;
  for(const k of kws){ const i=lt.indexOf(lc(k)); if(i>=0&&(at<0||i<at)) at=i; }
  if(at<0) return t.replace(/\s+/g,' ').slice(0,70);
  const a=Math.max(0,at-28), b=Math.min(t.length,at+52);
  return (a>0?'…':'')+t.slice(a,b).replace(/\s+/g,' ')+(b<t.length?'…':'');
}
function hitAll(text,kws){
  if(!kws.length) return true;
  const t=lc(text);
  for(const k of kws){ if(t.indexOf(lc(k))<0) return false; }
  return true;
}

function search(cat,kw){
  const kws=String(kw||'').trim().split(/\s+/).filter(Boolean);
  if(cat==='全部'&&!kws.length){
    return [{cat:'提示',title:'输入关键词搜索全部资料，或点下方索引分类浏览',text:'',preview:'判据库 '+promptSections().length+' 节 · 袖里乾坤 '+XIULI_ALL.length+' 节 · 课格 '+(((root.XSP&&root.XSP.CATALOG)||[]).length)+' 条 · 全部资料 + 库存案例 '+((root.CASES||[]).length)+' 案；点索引方块或选择分类即可查看'}];
  }
  const res=[]; const CAP=(cat==='全部'?500:5000); const counts={};
  function push(r){ if(cat==='全部'&&kws.length){ const c=r.cat||''; if((counts[c]||0)>=40) return; counts[c]=(counts[c]||0)+1; } if(res.length<CAP) res.push(r); }
  const want=c=>cat==='全部'||cat===c;

  if(want('集应钤')){
    Object.keys(JIYIN).forEach(k=>{
      const text=JIYIN[k];
      if(hitAll(k+text,kws)) push({cat:'集应钤',title:k.slice(0,2)+'日干上'+k.slice(2),text,preview:previewOf(text,kws)});
    });
  }
  if(want('理气')){
    Object.keys(LIQI).forEach(day=>{
      Object.keys(LIQI[day]).forEach(god=>{
        const raw=LIQI[day][god], text=liqiText(raw);
        if(hitAll(day+god+(raw['盘局']||'')+text,kws)) push({cat:'理气',title:day+'日干上'+god+' · '+(raw['盘局']||''),text,preview:previewOf(text,kws)});
      });
    });
  }
  if(want('直指')){
    Object.keys(ZHIZHI).forEach(day=>{
      Object.keys(ZHIZHI[day]).forEach(god=>{
        const raw=ZHIZHI[day][god], text=zhizhiText(raw);
        if(hitAll(day+god+(raw['课体']||'')+text,kws)) push({cat:'直指',title:day+'日干上'+god+' · '+(raw['课体']||''),text,preview:previewOf(text,kws)});
      });
    });
  }
  if(want('课经')){
    Object.keys(KEJING.content||{}).forEach(name=>{
      const text=kejingText(name);
      if(hitAll(name+text,kws)) push({cat:'课经',title:name,text,preview:previewOf(text,kws)});
    });
  }
  if(want('课例毕法')){
    Object.keys(KELIBIFA.content||{}).forEach(ju=>{
      const text=kelibifaText(ju);
      if(hitAll(ju+text,kws)) push({cat:'课例毕法',title:ju,text,preview:previewOf(text,kws)});
    });
  }
  if(want('课体象义')){
    Object.keys(KETI).forEach(day=>{
      Object.keys(KETI[day]).forEach(god=>{
        const bucket=KETI[day][god];
        Object.keys(bucket).forEach(name=>{
          const text=ketiDetailText(bucket[name]);
          if(hitAll(name+text,kws)) push({cat:'课体象义',title:day+'日干上'+god+' · '+name,text,preview:previewOf(text,kws)});
        });
      });
    });
  }
  if(want('取象')){
    Object.keys(XIANGYI).forEach(name=>{
      const text=xiangyiText(name), label=GOD_FULL[name]||name;
      if(hitAll(name+label+text,kws)) push({cat:'取象',title:GOD_FULL[name]?label+'（'+name+'）':label,text,preview:previewOf(text,kws)});
    });
  }
  if(want('六亲')){
    Object.keys(LIUQIN).forEach(name=>{
      const text=liuqinText(name);
      if(hitAll(name+text,kws)) push({cat:'六亲',title:name,text,preview:previewOf(text,kws)});
    });
  }
  if(want('长生十二宫')){
    Object.keys(CHANGSHENG).forEach(name=>{
      const text=changshengText(name);
      if(hitAll(name+text,kws)) push({cat:'长生十二宫',title:name,text,preview:previewOf(text,kws)});
    });
  }
  if(want('天将乘临')){
    Object.keys(TJCL).forEach(g=>{
      Object.keys(TJCL[g]||{}).forEach(z=>{
        const text=tjclText(g,z), full=GOD_FULL[g]||g;
        if(hitAll(full+g+z+text,kws)) push({cat:'天将乘临',title:full+'乘'+z,text,preview:previewOf(text,kws)});
      });
    });
  }
  if(want('分类占验')){
    (FLZ.entries||[]).forEach(e=>{
      if(hitAll(e.category+e.name+e.text,kws)) push({cat:'分类占验',title:e.category+' · '+e.name,text:e.text,preview:previewOf(e.text,kws)});
    });
  }
  if(want('占验古例')){
    (FLZ.cases||[]).forEach(c=>{
      const text=(c.category||'')+'｜'+c.title+'｜来源：'+(c.source||'')+'｜'+c.dayGZ+'日干上'+c.dayGod;
      if(hitAll(text,kws)) push({cat:'占验古例',title:(c.category?c.category+' · ':'')+c.title,text,preview:previewOf(c.title,kws)});
    });
  }
  if(want('神煞词典')){
    SHENSHA.forEach(e=>{
      if(hitAll(e.name+e.text,kws)) push({cat:'神煞词典',title:e.name,text:e.text,preview:previewOf(e.text,kws)});
    });
  }
  if(want('古籍')){
    if(!kws.length){
      GUJI.forEach(b=>push({cat:'古籍',title:b.title,text:b.markdown,preview:String(b.markdown||'').replace(/\s+/g,' ').slice(0,70)+'…'}));
    }else{
      gujiSections().forEach(s=>{
        if(hitAll(s.head+s.text,kws)) push({cat:'古籍',title:'《'+s.book+'》 · '+s.head,text:s.text,preview:previewOf(s.text,kws)});
      });
    }
  }
  if(want('判据库')){
    promptSections().forEach(s=>{
      if(hitAll(s.title+'\n'+s.text,kws)) push({cat:'判据库',title:s.title,text:s.text,preview:previewOf(s.text,kws)});
    });
  }
  if(want('袖里乾坤')){
    XIULI_ALL.forEach(s=>{
      if(hitAll(s.id+' '+s.title+'\n'+s.text,kws)) push({cat:'袖里乾坤',title:s.title,text:s.text,preview:previewOf(s.text,kws)});
    });
  }
  if(want('课格')){
    const cat=(root.XSP&&root.XSP.CATALOG)||[];
    cat.forEach(c=>{
      const text='【判据】'+(c.c||'')+'\n【读法】'+(c.r||'')+'\n【出处】'+(c.s||'')+'\n【层级】'+(c.t||'');
      if(hitAll((c.n||'')+' '+(c.s||'')+' '+text,kws)) push({cat:'课格',title:c.n||'',text,preview:previewOf((c.c||'')+' '+(c.r||''),kws),_pat:c});
    });
  }
  if(want('库存案例')){
    (root.CASES||[]).forEach(c=>{
      if(hitAll(caseMatchText(c),kws)) push(caseEntry(c));
    });
  }

  /* 全部 + 空关键词：在上方已提前返回索引提示 */
  return res;
}

/* ===== v4.3.7 完整索引 / 检索 / 知识条目↔库存案例关联 ===== */
let promptSecCache=null;
function promptSections(){
  if(promptSecCache) return promptSecCache;
  const out=[];
  const full=String(root.PROMPT_FULL||root.PROMPT_CORE||'');
  if(full){
    const parts=full.split(/\n(?=#{1,3} )/);
    parts.forEach((p,ix)=>{
      const t=String(p||'').trim(); if(!t) return;
      const head=(t.split('\n')[0]||'').replace(/^#{1,3}\s*/,'').trim()||('第'+(ix+1)+'节');
      out.push({cat:'判据库',title:head,text:t});
    });
  }
  const oracle=String(root.PROMPT_ORACLE||'').trim();
  if(oracle){
    out.push({cat:'判据库',title:'取象增强层 · 袖里乾坤取象速查',text:oracle});
  }
  promptSecCache=out;
  return out;
}
function patternEntries(){
  const cat=(root.XSP&&root.XSP.CATALOG)||[];
  return cat.map(c=>{
    const text='【判据】'+(c.c||'')+'\n【读法】'+(c.r||'')+'\n【出处】'+(c.s||'')+'\n【层级】'+(c.t||'');
    return {cat:'课格',title:c.n||'',text,preview:previewOf((c.c||'')+' '+(c.r||''),[]),_pat:c};
  });
}
function caseText(c){
  if(!c) return '';
  let t='【'+(c.src||'')+' '+(c.id||'')+'】'+(c.q||'')+'\n'+(c.day||'')+'日 '+(c.jiang||'')+'将 '+(c.shi||'')+'时'+(c.keti?' · '+c.keti:'')+(c.gate?' · '+c.gate+'门':'')+(c.ch?'\n三传：'+c.ch:'');
  if(c.text) t+='\n\n'+c.text;
  return t;
}
function caseMatchText(c){
  return (c.id||'')+' '+(c.src||'')+' '+(c.gate||'')+' '+(c.day||'')+' '+(c.jiang||'')+' '+(c.shi||'')+' '+(c.keti||'')+' '+(c.q||'')+' '+(c.ch||'')+' '+(c.text||'');
}
function caseEntry(c){
  return {cat:'库存案例',title:'['+(c.src||'')+' '+(c.id||'')+'] '+(c.q||c.day||''),text:caseText(c),preview:previewOf((c.text||c.q||''),[]),_case:c};
}
function indexList(){
  let liqiCount=0,zhizhiCount=0,ketiCount=0,tjclCount=0;
  Object.keys(LIQI).forEach(d=>liqiCount+=Object.keys(LIQI[d]||{}).length);
  Object.keys(ZHIZHI).forEach(d=>zhizhiCount+=Object.keys(ZHIZHI[d]||{}).length);
  Object.keys(KETI).forEach(d=>Object.keys(KETI[d]||{}).forEach(g=>{ ketiCount+=Object.keys(KETI[d][g]||{}).length; }));
  Object.keys(TJCL).forEach(g=>{ tjclCount+=Object.keys(TJCL[g]||{}).length; });
  const cats=((root.XSP&&root.XSP.CATALOG)||[]).length;
  const cases=(root.CASES||[]).length;
  const arr=[
    {cat:'判据库',name:'判据库 · 全量分节',n:promptSections().length,desc:'判据总则／六十一条铁律／门判据／象典／取象增强'},
    {cat:'袖里乾坤',name:'袖里乾坤 · 原书全编',n:XIULI_ALL.length,desc:'徐伟刚原书 T1–T10／A1–A2 逐节＋33／34／36／37 取象辞典'},
    {cat:'课格',name:'课格 · 300 格',n:cats,desc:'课经64 · 毕法100 · 杂格等：判据＋读法＋出处'},
    {cat:'课经',name:'课经',n:Object.keys(KEJING.content||{}).length,desc:'古法课体原文与释义'},
    {cat:'课例毕法',name:'课例毕法',n:Object.keys(KELIBIFA.content||{}).length,desc:'毕法百句：题注与正格'},
    {cat:'课体象义',name:'课体象义',n:ketiCount,desc:'按日柱·干上神归类的课体象义'},
    {cat:'分类占验',name:'分类占验',n:(FLZ.entries||[]).length,desc:FLZ.categories.length+' 类占验条目，按门取用'},
    {cat:'占验古例',name:'占验古例目录',n:(FLZ.cases||[]).length,desc:'日柱＋干上神同课古例'},
    {cat:'集应钤',name:'集应钤',n:Object.keys(JIYIN).length,desc:'日柱·干上神对应课断'},
    {cat:'理气',name:'理气',n:liqiCount,desc:'盘局／用神气势／干支气势／四课三传'},
    {cat:'直指',name:'直指',n:zhizhiCount,desc:'课体＋各家引文'},
    {cat:'取象',name:'取象',n:Object.keys(XIANGYI).length,desc:'干支天将取象'},
    {cat:'六亲',name:'六亲',n:Object.keys(LIUQIN).length,desc:'父母／官鬼／妻财／子孙／兄弟'},
    {cat:'长生十二宫',name:'长生十二宫',n:Object.keys(CHANGSHENG).length,desc:'十二宫象意与六壬取象'},
    {cat:'天将乘临',name:'天将乘临',n:tjclCount,desc:'天将乘十二支详解'},
    {cat:'神煞词典',name:'神煞词典',n:SHENSHA.length,desc:'神煞起例与释义'},
    {cat:'古籍',name:'古籍',n:GUJI.length,desc:'6 部古籍原典摘编'},
    {cat:'库存案例',name:'库存案例',n:cases,desc:'神言易／冯案／现壬／镜雪／观变 全部案例'}
  ];
  return arr;
}
const STOP_TERMS=new Set(['怎么','么断','如何','什么','哪些','为什么','可以','能否','是否','一下','请问','讲解','解释','介绍','说说','相关','知识','案例','资料','意思','区别','作用','方法','怎样','以及','关于','这个','那个','我们','你们','他们','还有','或者','就是','不是','一个','两个','多少','时候','哪里','哪个','么看','么取','么用','么学','怎么断','怎么取','怎么用','怎么学','怎么样','什么意','么意思','请说明','说明','一下吗','判断','分析','学习','问一','一问']);
function queryTerms(q){
  const raw=String(q||'').trim();
  if(!raw) return [];
  const parts=raw.split(/[\s,，。、；;：:？?！!（）()\[\]【】《》"“”'‘’]+/).filter(Boolean);
  const out=[];
  const add=t=>{
    let x=String(t||'').replace(/[的了吗呢啊呀吧哦]+$/,'').trim();
    if(!x||x.length<2||STOP_TERMS.has(x)) return;
    if(out.indexOf(x)<0) out.push(x);
  };
  parts.forEach(p=>{
    add(p);
    const cn=p.replace(/[^\u4e00-\u9fa5]/g,'');
    if(cn.length>2){
      for(let i=0;i<cn.length-1;i++){
        const bg=cn.slice(i,i+2);
        if(bg.length===2) add(bg);
      }
    }
  });
  if(!out.length && raw.length>=1) out.push(raw.slice(0,6));
  return out.slice(0,10);
}
let knEntriesCache=null;
function knowledgeEntries(){
  if(knEntriesCache) return knEntriesCache;
  const out=[];
  const push=(cat,title,text,extra)=>{
    if(text==null||text==='') return;
    const obj={cat,title:String(title||''),text:String(text)};
    if(extra) Object.assign(obj,extra);
    out.push(obj);
  };
  Object.keys(JIYIN).forEach(k=>push('集应钤',k.slice(0,2)+'日干上'+k.slice(2),JIYIN[k]));
  Object.keys(LIQI).forEach(day=>Object.keys(LIQI[day]||{}).forEach(god=>{
    const raw=LIQI[day][god];
    push('理气',day+'日干上'+god+' · '+(raw['盘局']||''),liqiText(raw));
  }));
  Object.keys(ZHIZHI).forEach(day=>Object.keys(ZHIZHI[day]||{}).forEach(god=>{
    const raw=ZHIZHI[day][god];
    push('直指',day+'日干上'+god+' · '+(raw['课体']||''),zhizhiText(raw));
  }));
  Object.keys(KEJING.content||{}).forEach(name=>push('课经',name,kejingText(name)));
  Object.keys(KELIBIFA.content||{}).forEach(ju=>push('课例毕法',ju,kelibifaText(ju)));
  Object.keys(KETI).forEach(day=>Object.keys(KETI[day]||{}).forEach(god=>{
    const bucket=KETI[day][god]||{};
    Object.keys(bucket).forEach(name=>push('课体象义',day+'日干上'+god+' · '+name,ketiDetailText(bucket[name])));
  }));
  Object.keys(XIANGYI).forEach(name=>push('取象',GOD_FULL[name]?GOD_FULL[name]+'（'+name+'）':name,xiangyiText(name)));
  Object.keys(LIUQIN).forEach(name=>push('六亲',name,liuqinText(name)));
  Object.keys(CHANGSHENG).forEach(name=>push('长生十二宫',name,changshengText(name)));
  Object.keys(TJCL).forEach(g=>Object.keys(TJCL[g]||{}).forEach(z=>push('天将乘临',(GOD_FULL[g]||g)+'乘'+z,tjclText(g,z))));
  (FLZ.entries||[]).forEach(e=>push('分类占验',e.category+' · '+e.name,e.text));
  (FLZ.cases||[]).forEach(c=>push('占验古例',(c.category?c.category+' · ':'')+c.title,(c.category||'')+'｜'+c.title+'｜来源：'+(c.source||'')+'｜'+c.dayGZ+'日干上'+c.dayGod));
  SHENSHA.forEach(e=>push('神煞词典',e.name,e.text));
  gujiSections().forEach(s=>push('古籍','《'+s.book+'》 · '+s.head,s.text));
  promptSections().forEach(s=>push('判据库',s.title,s.text));
  XIULI_ALL.forEach(s=>push('袖里乾坤',s.title,s.text));
  patternEntries().forEach(e=>push('课格',e.title,e.text,{_pat:e._pat}));
  knEntriesCache=out;
  return out;
}
function retrieve(query,limit){
  limit=limit||8;
  const terms=queryTerms(query);
  if(!terms.length) return [];
  const scored=[];
  const entries=knowledgeEntries();
  for(let i=0;i<entries.length;i++){
    const e=entries[i]; const title=e.title||'', text=e.text||'';
    let s=0, hit=0;
    for(const t of terms){
      let h=false;
      if(title.indexOf(t)>=0){ s+=8; h=true; }
      if(text.indexOf(t)>=0){ s+=1; h=true; }
      if(h) hit++;
    }
    if(hit>0){
      const bonus={判据库:2,袖里乾坤:2,课格:3,课经:3,课体象义:2,课例毕法:2,分类占验:1,神煞词典:1,古籍:1}[e.cat]||0;
      scored.push({e:e,s:s+bonus+hit});
    }
  }
  const cases=root.CASES||[];
  const ctCache=[];
  for(let i=0;i<cases.length;i++){
    const c=cases[i]; if(!c) continue;
    const q=c.q||'', keti=c.keti||'', gate=c.gate||'', text=c.text||'';
    let s=0, hit=0;
    for(const t of terms){
      let h=false;
      if(q.indexOf(t)>=0){ s+=5; h=true; }
      if(keti.indexOf(t)>=0){ s+=4; h=true; }
      if(gate.indexOf(t)>=0){ s+=3; h=true; }
      if(c.day.indexOf(t)>=0){ s+=5; h=true; }
      if(text.indexOf(t)>=0){ s+=1; h=true; }
      if(h) hit++;
    }
    if(hit>0) ctCache.push({c:c,s:s+hit});
  }
  ctCache.sort((a,b)=>b.s-a.s);
  ctCache.slice(0,Math.max(3,limit)).forEach(x=>scored.push({e:caseEntry(x.c),s:x.s+2}));
  scored.sort((a,b)=>b.s-a.s);
  return scored.slice(0,limit).map(x=>{
    const r=Object.assign({},x.e,{score:x.s});
    r.preview=previewOf(r.text,terms.slice(0,3));
    return r;
  });
}
function relatedTerms(entry){
  let title=String(entry&&entry.title||'');
  const text=String(entry&&entry.text||'');
  const terms=[];
  const add=t=>{ t=String(t||'').trim(); if(t.length>=2&&terms.indexOf(t)<0) terms.push(t); };
  const dm=/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/.exec(title)||/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/.exec(text.slice(0,300));
  if(dm) add(dm[1]);
  title.replace(/^(集应钤|理气|直指|课经|课例毕法|课体象义|取象|六亲|长生十二宫|天将乘临|分类占验|占验古例|神煞词典|古籍|判据库|袖里乾坤|课格)\s*·\s*/,'')
    .split(/[\s·／\/、，,：:（）()\[\]【】]+/).forEach(p=>{
      p=p.replace(/^(日干上|日干|干上)/,'').replace(/(日干上|日干|干上|课体|课经|课格|法|篇|条)$/,'');
      if(p.length>=2&&!/^\d+$/.test(p)) add(p);
    });
  const cat=(root.XSP&&root.XSP.CATALOG)||[];
  const head=String(title+'\n'+text).slice(0,800);
  cat.forEach(c=>{ if(c&&c.n&&c.n.length>=2&&head.indexOf(c.n)>=0) add(c.n); });
  ['官','财','婚','病','宅','试','讼','失','行','胎产','天时','终身','前程','谋望','来意','比赛','年运'].forEach(g=>{
    if(title.indexOf(g)>=0||head.indexOf(g+'门')>=0) add(g);
  });
  return terms.slice(0,6);
}
function relatedCases(entry,limit){
  limit=limit||8;
  if(!entry) return [];
  const terms=relatedTerms(entry);
  if(!terms.length) return [];
  const C=root.CASES||[];
  const out=[];
  for(let i=0;i<C.length;i++){
    const c=C[i]; if(!c) continue;
    const q=c.q||'', keti=c.keti||'', text=c.text||'', gate=c.gate||'', day=c.day||'';
    let s=0;
    for(const t of terms){
      if(t===day) s+=7;
      else if(day.indexOf(t)>=0||t.indexOf(day)>=0) s+=3;
      if(keti.indexOf(t)>=0) s+=6;
      if(q.indexOf(t)>=0) s+=4;
      if(gate.indexOf(t)>=0) s+=2;
      if(text.indexOf(t)>=0) s+=1;
    }
    if(s>0) out.push({c:c,s:s});
  }
  out.sort((a,b)=>b.s-a.s);
  return out.slice(0,limit).map(x=>x.c);
}
function relatedForCase(c,limit){
  limit=limit||8;
  if(!c) return [];
  const terms=[];
  const add=t=>{ t=String(t||'').trim(); if(t.length>=2&&t.length<=8&&terms.indexOf(t)<0) terms.push(t); };
  const day=String(c.day||'').replace(/日/g,''); if(day) add(day);
  String(c.keti||'').split(/[\s、，,·／\/]+/).forEach(t=>{ if(t.length>=2&&t!=='其他'&&t!=='通用') add(t); });
  if(c.gate&&c.gate!=='其他') add(c.gate);
  const q=String(c.q||'');
  try{ queryTerms(q).slice(0,4).forEach(add); }catch(e){}
  if(c.ch) add(String(c.ch).replace(/[、\s,，]+/g,'').slice(0,3));
  const list=terms.slice(0,8);
  if(!list.length) return [];
  const entries=knowledgeEntries();
  const scored=[];
  for(let i=0;i<entries.length;i++){
    const e=entries[i]; const title=e.title||'', text=e.text||'';
    let s=0;
    for(const t of list){
      if(title.indexOf(t)>=0) s+=7;
      if(text.indexOf(t)>=0) s+=1;
    }
    if(s>0) scored.push({e:e,s:s});
  }
  scored.sort((a,b)=>b.s-a.s);
  return scored.slice(0,limit).map(x=>{
    const r=Object.assign({},x.e,{score:x.s});
    r.preview=previewOf(r.text,list.slice(0,3));
    return r;
  });
}

function stats(){
  let ketiCount=0;
  Object.keys(KETI).forEach(d=>Object.keys(KETI[d]).forEach(g=>{ ketiCount+=Object.keys(KETI[d][g]).length; }));
  let gujiChars=0; GUJI.forEach(b=>gujiChars+=String(b.markdown||'').length);
  let tjclCount=0; Object.keys(TJCL).forEach(g=>{ tjclCount+=Object.keys(TJCL[g]||{}).length; });
  return '袖里乾坤 '+XIULI_ALL.length+' 节（T1–T10／A1–A2＋辞典） · 集应钤 '+Object.keys(JIYIN).length+' 课 · 理气 720 局 · 直指 720 篇 · 课经 '+Object.keys(KEJING.content||{}).length+' 篇 · 课例毕法 '+Object.keys(KELIBIFA.content||{}).length+' 句 · 课体象义 '+ketiCount+' 条 · 取象 '+Object.keys(XIANGYI).length+' 条 · 六亲 '+Object.keys(LIUQIN).length+' 类 · 长生十二宫 '+Object.keys(CHANGSHENG).length+' 宫 · 天将乘临 '+tjclCount+' 条 · 分类占验 '+(FLZ.entries||[]).length+' 条 · 占验古例 '+(FLZ.cases||[]).length+' 条 · 神煞词典 '+SHENSHA.length+' 条 · 古籍 '+GUJI.length+' 部（'+Math.round(gujiChars/10000)+'万字） · 判据库 '+promptSections().length+' 节 · 课格 '+(((root.XSP&&root.XSP.CATALOG)||[]).length)+' 条 · 库存案例 '+((root.CASES||[]).length)+' 案';
}

root.KB={match,makeSources,matchXiuli,search,stats,liqiText,zhizhiText,ketiDetailText,kejingText,kelibifaText,xiangyiText,liuqinText,changshengText,tjclText,matchKeti,matchKejing,matchKelibifa,matchXiangyi,matchLiuqin,matchChangsheng,matchTjcl,matchShensha,gujiSections,flzCategoriesForGate,indexList,retrieve,relatedCases,relatedForCase,relatedTerms,caseText,caseMatchText,caseEntry,queryTerms,promptSections,patternEntries};
})(typeof window!=='undefined'?window:this);
