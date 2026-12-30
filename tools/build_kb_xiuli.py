#!/usr/bin/env python3
"""由判据库生成天枢「知识库」的《袖里乾坤》原书全编＋派生辞典数据文件。

用法：python3 tools/build_kb_xiuli.py [判据库路径，默认 ../liuren-skill-enhanced]
产物：app/src/main/assets/www/js/kb-xiuliqiankun.js
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILL_REPO = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, '..', 'liuren-skill-enhanced'))
OUT = os.path.join(ROOT, 'app', 'src', 'main', 'assets', 'www', 'js', 'kb-xiuliqiankun.js')

HEAD = re.compile(r'^(#{2,3})\s+(.+?)\s*$')
TOP_H1 = re.compile(r'^#\s+(.+?)\s*$')
ID_RE = re.compile(r'^(T\d+(?:\.\d+)?|A\d+(?:\.[^：:\s（(]+)?|后记|知识库编纂说明)')


def split_sections(text, fallback_prefix):
    """按 ## / ### 切分为 {id,title,text}；每段含原标题行，保证全文无遗漏。"""
    lines = text.split('\n')
    # 找到第一个 ## / ### 的位置，其前的内容（含 # 总标题与引言）作为首条总述
    first = next((i for i, l in enumerate(lines) if HEAD.match(l)), len(lines))
    out = []
    preamble = [l for l in lines[:first] if l.strip()]
    if preamble:
        title = fallback_prefix + ' · 总述'
        out.append({'id': fallback_prefix, 'title': title, 'text': '\n'.join(preamble)})
    cur_title, cur_lines = None, []
    for l in lines[first:]:
        m = HEAD.match(l)
        if m:
            if cur_title is not None:
                body = '\n'.join(cur_lines).rstrip('\n')
                out.append(make_entry(cur_title, body, fallback_prefix))
            cur_title = m.group(2).strip()
            cur_lines = [l]
        else:
            if cur_title is not None:
                cur_lines.append(l)
            elif l.strip():
                out.append({'id': fallback_prefix, 'title': fallback_prefix + ' · 总述', 'text': l.strip()})
    if cur_title is not None:
        body = '\n'.join(cur_lines).rstrip('\n')
        out.append(make_entry(cur_title, body, fallback_prefix))
    # 过长条目（>25000 字）按 #### 再细分，避免详情弹窗 30000 字截断
    final = []
    for e in out:
        if len(e['text']) <= 25000:
            final.append(e)
            continue
        sub = re.split(r'(?=^####\s+)', e['text'], flags=re.M)
        for i, part in enumerate(sub):
            part = part.strip('\n')
            if not part.strip():
                continue
            t = part.split('\n')[0].lstrip('#').strip()
            final.append({
                'id': e['id'] + ('' if i == 0 else '.%d' % i),
                'title': e['title'] if i == 0 else (e['title'] + ' · ' + t),
                'text': part,
            })
    return final


def make_entry(title, body, fallback_prefix):
    m = ID_RE.match(title)
    return {'id': m.group(1) if m else fallback_prefix, 'title': title, 'text': body}


def main():
    body = open(os.path.join(SKILL_REPO, 'data', 'kb_body.md'), encoding='utf-8').read()
    sections = split_sections(body, '袖里乾坤')

    derived_files = [
        ('33', '33_月将取象.md'),
        ('34', '34_天将取象.md'),
        ('36', '36_占事断法要略.md'),
        ('37', '37_判据优先级与冲突消解.md'),
    ]
    derived = []
    for code, fn in derived_files:
        raw = open(os.path.join(SKILL_REPO, 'references', fn), encoding='utf-8').read()
        parts = split_sections(raw, code)
        for p in parts:
            p['title'] = ('【' + code + '】' + fn.replace('.md', '') + ' · ' + p['title']) if p['id'] == code else p['title']
            p['id'] = code + ':' + p['id']
            derived.append(p)

    # 全文无缺校验：原书与派生文件每个非空行都能在某条 text 中找到
    all_text = '\n'.join(e['text'] for e in sections + derived)
    missing = []
    for label, raw in [('kb_body.md', body)] + [(fn, open(os.path.join(SKILL_REPO, 'references', fn), encoding='utf-8').read()) for _, fn in derived_files]:
        for line in raw.split('\n'):
            s = line.strip()
            if s and s not in all_text:
                missing.append((label, s[:60]))
    if missing:
        raise SystemExit('段落缺失：%d 处，首例 %r' % (len(missing), missing[:3]))

    data = {
        'book': '袖里乾坤——大六壬新探（徐伟刚）',
        'sections': sections,
        'derived': derived,
    }
    js = '/* 袖里乾坤原书全编＋取象辞典：由 tools/build_kb_xiuli.py 自动生成，勿手改 */\n'
    js += 'window.KB_XIULI=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(js)

    ids = [e['id'] for e in sections]
    print('sections', len(sections), 'derived', len(derived), 'bytes', len(js.encode('utf-8')))
    print('max section chars', max(len(e['text']) for e in sections + derived))
    for key in ['T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'A1', 'A2']:
        print(' ', key, sum(1 for i in ids if i == key or i.startswith(key + '.')))
    print('written', OUT)


if __name__ == '__main__':
    main()
