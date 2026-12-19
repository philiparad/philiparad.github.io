"""Apply EDD's numeric-circle rule to typed, native binary-tree SVG placements.

This deliberately leaves all authored SVGs and text-only trees unmodified.
The approved bank viewBox and text/ARIA are retained rather than rerunning layout.
"""
import argparse
from collections import Counter
from html import unescape
import json
from math import hypot, isfinite
from pathlib import Path
import re
from xml.etree import ElementTree

SVG = re.compile(r'<svg\b[^>]*data-semantic-kind=\\"binary-tree\\"[^>]*>.*?</svg>', re.S)
GROUP = re.compile(r'<g data-tree-id="(\d+)" data-node-value="([^"]+)">(<rect\b[^>]*/>)(<text\b[^>]*>.*?</text>)</g>', re.S)
EDGE = re.compile(r'<path data-tree-from="(\d+)" data-tree-to="(\d+)" data-tree-side="([LR])" d="[^"]+"')
ATTR = re.compile(r'([\w-]+)="([^"]*)"')
OLD_VERSION = 'data-edd-version="2.0.0-alpha.14"'
NEW_VERSION = 'data-edd-version="2.0.0-alpha.15"'


def number(v):
    return type(v) in (int, float) and isfinite(v)


def fmt(v):
    return f'{v:.6f}'.rstrip('0').rstrip('.') or '0'


def port(a, b):
    x, y, w, h, radius = a
    dx, dy = b[0]-x, b[1]-y
    k = radius/hypot(dx, dy) if radius else min(w/(2*abs(dx)) if dx else float('inf'), h/(2*abs(dy)))
    return x + dx*k, y + dy*k


def geometry(svg, totals):
    tag = svg[:svg.index('>')]
    root = ElementTree.fromstring(svg)
    count = int(root.attrib['data-tree-size'])
    if root.attrib.get('data-edd-renderer') != 'v2-native-static':
        raise ValueError('unexpected renderer: no change made')
    if NEW_VERSION in tag:
        return svg
    if OLD_VERSION not in tag:
        raise ValueError('unexpected renderer version')
    rects = {}
    numeric = 0

    def group(m):
        nonlocal numeric
        key, raw, box, label = m.groups()
        value = json.loads(unescape(raw))
        attrs = dict(ATTR.findall(box))
        x,y,w,h = map(float,(attrs[n] for n in ('x','y','width','height')))
        cx,cy=x+w/2,y+h/2
        radius=min(w,h)/2 if number(value) else 0
        if key in rects:
            raise ValueError('duplicate node id')
        rects[key]=(cx,cy,w,h,radius)
        if not radius:
            return m[0]
        if h < 36 or w < 38 or set(attrs)-{'x','y','width','height','rx','fill','stroke','stroke-width'}:
            raise ValueError('unreviewed node geometry')
        colors = ''.join(f' {k}="{v}"' for k,v in attrs.items() if k in ('fill','stroke','stroke-width'))
        shape=f'<circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(radius)}"{colors} />'
        numeric += 1
        return m[0].replace(box,shape,1)

    changed=GROUP.sub(group,svg)
    if len(rects) != count:
        raise ValueError(f'{len(rects)} of {count} tree nodes recognized')
    totals['native'] += 1
    if not numeric:
        return svg
    edges = 0

    def edge(m):
        nonlocal edges
        a,b,side=m.groups()
        parent,child=rects[a],rects[b]
        if (child[0] < parent[0]) != (side == 'L') or child[1] <= parent[1]:
            raise ValueError('invalid edge direction')
        edges+=1
        if not parent[4] and not child[4]:
            return m[0]
        x,y=map(fmt,port(parent,child)); X,Y=map(fmt,port(child,parent))
        return m[0].split(' d="',1)[0]+f' d="M{x} {y} L{X} {Y}"'

    changed=EDGE.sub(edge,changed)
    if edges != count-1:
        raise ValueError(f'{edges} of {count-1} tree edges recognized')
    changed=tag.replace(OLD_VERSION,NEW_VERSION)+changed[len(tag):]
    ElementTree.fromstring(changed)
    totals.update(changed=1,numeric=numeric)
    return changed


def update(text):
    totals=Counter()

    def svg(m):
        raw=json.loads('"'+m[0]+'"')
        result=geometry(raw,totals)
        return json.dumps(result,ensure_ascii=False)[1:-1] if result!=raw else m[0]

    return SVG.sub(svg,text),dict(totals)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path)
    parser.add_argument('--write',action='store_true')
    args=parser.parse_args()
    banks=sorted((args.root/'computers').glob('*/*Bank.html'))
    if len(banks)!=9:
        parser.error(f'Expected 9 canonical CS banks, found {len(banks)}')
    for path in banks:
        original=path.read_bytes().decode()
        new,stats=update(original)
        print(path.relative_to(args.root),stats or 'no typed binary-tree placements')
        if args.write and new!=original:
            path.write_bytes(new.encode())


if __name__=='__main__':
    main()
