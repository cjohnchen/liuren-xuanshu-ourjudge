#!/usr/bin/env python3
"""由判据库（liuren-skill-enhanced）生成 prompts.js。

用法：
  python3 tools/build_prompts.py [判据库路径，默认 ../liuren-skill-enhanced]

产物：
  app/src/main/assets/www/data/prompts.js（桌面副本 desktop/www/data/prompts.js 由 cp 同步）

结构：
  PROMPT_CORE = SKILL.md（v3.38，去掉 version 行，补 app 入手八行措辞；入手层已前移字象逐字落位）
                + 47 象典全文（v2.12，随 SKILL 之后；§一 速查／§三 各门坐标／§九 拟象补遗 546 条＋邵案／禄虎／古案补象）
                + 46 人随卦走·理气归象规则全文（v1.6；五步先行＋镜雪婚/失/官/讼人随卦走几步＋六类课体读法互引）
  PROMPT_FULL = PROMPT_CORE + 全量判据（02／14／03／01／30／27／41／45／42／31／35；46/47 已并入 CORE 不重复）
  分别以 JSON 字符串写入 window.PROMPT_ORACLE／CORE／FULL，格式与原文件一致。
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILL_REPO = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'liuren-skill-enhanced'))
APP_PROMPTS = os.path.join(ROOT, 'app', 'src', 'main', 'assets', 'www', 'data', 'prompts.js')

# 全量判据块（键名 → 文件），顺序即拼接顺序
FULL_DOCS = [
    ('门判据', '02_门判据.md'),
    ('起手扫描卡', '14_起手扫描卡.md'),
    ('错因清单', '03_错因清单.md'),
    ('盘面与查实', '01_盘面与查实.md'),
    ('课体强弱表', '30_课体强弱表.md'),
    ('断法总纲', '27_断法总纲.md'),
    ('成立三证与判定域', '41_成立三证与判定域.md'),
    # 46 人随卦走理气归象规则：v2.2.5 起并入 CORE，FULL 不再重复
    ('形事类象断操作法', '45_形事类象断操作法.md'),
    ('八条整改速查卡', '42_八条整改速查卡.md'),
    ('案例库', '31_案例库.md'),
    ('神煞六亲取象', '35_神煞六亲取象.md'),
]


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def app_skill_doc(skill):
    """SKILL.md → 天枢提示词用：去 version 行，补 app 入手八行措辞（与原版一致）。"""
    s = skill
    # 去 frontmatter 的 version 行
    lines = s.split('\n')
    lines = [l for l in lines if not l.startswith('version:')]
    s = '\n'.join(lines)
    # 入手层：补「app 断课输出第一段＝入手八行」
    old = '**入手层（2026-12-26 立，`45`／`46`／`47`；先于下表九步）：'
    new = '**入手层（2026-12-26 立，`45`／`46`／`47`；先于下表九步；**app 断课输出第一段＝「入手八行」，写在总体判断与一切断语之前**）：'
    if old in s:
        s = s.replace(old, new, 1)
    # ⑪ 行：补「app 输出首段，先于总体判断与六项硬检」
    old11 = '- ⑪形事象断（2026-12-26 立，`45`／`46`／`47`）：'
    new11 = '- ⑪形事象断（2026-12-26 立，`45`／`46`／`47`；app 输出首段，先于总体判断与六项硬检）：'
    if old11 in s:
        s = s.replace(old11, new11, 1)
    return s


def main():
    skill = read(os.path.join(SKILL_REPO, 'SKILL.md'))
    t47 = read(os.path.join(SKILL_REPO, 'references', '47_象典_门类坐标.md')).rstrip('\n')
    skill_doc = app_skill_doc(skill).rstrip('\n')

    t46 = read(os.path.join(SKILL_REPO, 'references', '46_人随卦走理气归象规则.md')).rstrip('\n')
    # 按 SKILL v3.38 顺序：SKILL 总纲（入手层已前移字象逐字落位）→ 47 象典 → 46 五步先行规则
    core = ('# 判据总纲：SKILL（v3.38）\n\n' + skill_doc + '\n'
            + '\n---\n# 附：47 象典·门类坐标＋案例归纳（v2.12；§一 速查／§三 各门坐标／§九 拟象补遗 546 条＋邵案／禄虎／古案补象）\n\n' + t47 + '\n'
            + '\n---\n# 附：46 人随卦走·理气归象规则（v1.6；五步先行＋镜雪婚/失/官/讼人随卦走几步＋六类课体读法互引：认形→落事→字象→成象→断→办法；未走完五步，不启用门内硬否与基率）\n\n' + t46 + '\n')
    full = core
    for name, fn in FULL_DOCS:
        body = read(os.path.join(SKILL_REPO, 'references', fn)).rstrip('\n')
        full += '\n---\n# 全量判据：%s\n' % name + body + '\n'

    # ORACLE 取自现有 prompts.js（不随判据库变动）
    old = read(APP_PROMPTS).split('\n')
    oracle_line = next(l for l in old if l.startswith('window.PROMPT_ORACLE='))
    oracle = json.loads(oracle_line[len('window.PROMPT_ORACLE='):].rstrip(';'))

    out = [
        '/* 断课判据库：由 skill 文档生成，勿手改 */',
        '/* 取象增强层：《袖里乾坤》取象速查，已并入断课主判据流（认象取类环节必用） */',
        'window.PROMPT_ORACLE=' + json.dumps(oracle, ensure_ascii=False) + ';',
        'window.PROMPT_CORE=' + json.dumps(core, ensure_ascii=False) + ';',
        'window.PROMPT_FULL=' + json.dumps(full, ensure_ascii=False) + ';',
        '',
    ]
    with open(APP_PROMPTS, 'w', encoding='utf-8') as f:
        f.write('\n'.join(out))
    print('ORACLE %d chars, CORE %d chars, FULL %d chars' % (len(oracle), len(core), len(full)))
    print('written', APP_PROMPTS)


if __name__ == '__main__':
    main()
