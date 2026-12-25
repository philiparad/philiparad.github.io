"""Technical QA only: this script cannot approve correctness or publication."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from functools import partial
from hashlib import sha256
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
from threading import Thread
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urljoin, urlsplit
from urllib.request import Request, build_opener, HTTPRedirectHandler

import fitz
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SITE = 'philiparad.github.io'
BANKS = json.loads((HERE / 'banks.json').read_text())
CDN = 'https://cdn.jsdelivr.net/npm/'
ASSET_PREFIXES = (CDN + 'mathjax@3.2.2/es5/', CDN + 'computer-modern@0.1.3/')
EXTERNAL_HOSTS = {'cdn.jsdelivr.net', 'meyda.education.gov.il', 'cathrynlavery.github.io'}


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def server(root):
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=root)) as http:
        thread = Thread(target=http.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{http.server_port}'
        finally:
            http.shutdown()
            thread.join()


class Anchors(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.names = set()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.names.add(attrs['id'])
        if tag == 'a' and 'name' in attrs:
            self.names.add(attrs['name'])


class AllowlistedRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        u = urlsplit(newurl)
        if u.scheme != 'https' or u.netloc not in EXTERNAL_HOSTS:
            raise URLError('redirected outside the allowed public HTTPS hosts')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def probe(url):
    opener = build_opener(AllowlistedRedirect())
    for _ in range(2):
        try:
            with opener.open(Request(url, headers={'User-Agent': 'QuestionBankQA/1.0'}), timeout=7) as r:
                return url, r.status
        except HTTPError as exc:
            status = exc.code
            if status in (401, 403, 404, 410):
                break
        except (OSError, URLError) as exc:
            status = str(exc)
    return url, status


def check_links(root, bank, refs, anchors, issues, warnings):
    external = set()
    for tag, value in sorted(set(map(tuple, refs))):
        uri = urlsplit(urljoin(f'https://{SITE}/{bank}', value))
        if uri.scheme in ('mailto', 'tel', 'data', 'blob'):
            continue
        if uri.scheme != 'https' or uri.username or uri.port:
            issues.append(f'Unsupported URL: {value}')
            continue
        fragment = unquote(uri.fragment)
        if uri.netloc == SITE:
            local = (root / unquote(uri.path).lstrip('/')).resolve()
            if not local.is_relative_to(root):
                issues.append(f'Link outside site: {value}')
                continue
            if local.is_dir():
                local /= 'index.html'
            if not local.is_file():
                issues.append(f'Missing local {tag} target: {value}')
            elif tag == 'A' and fragment and local.suffix.lower() == '.html':
                names = anchors if local == root / bank else Anchors(local.read_text(encoding='utf-8')).names
                if fragment not in names:
                    issues.append(f'Missing fragment: {value}')
        elif uri.netloc in EXTERNAL_HOSTS:
            external.add(uri._replace(fragment='').geturl())
        else:
            issues.append(f'External HTTPS host not in checker allowlist: {value}')
    with ThreadPoolExecutor(max_workers=4) as pool:
        statuses = dict(pool.map(probe, sorted(external)))
    for url, status in statuses.items():
        if status in (404, 410):
            issues.append(f'Broken external URL (HTTP {status}): {url}')
        elif not isinstance(status, int) or status >= 400:
            warnings.append(f'External URL could not be verified ({status}): {url}')
    return statuses


# Gather each card as rendered, including closed hint/solution links and diagrams.
INVENTORY = """cfg => {
  const refs=[], anchors=new Set(), rows=[];
  function links(root){
    for(const n of root.querySelectorAll('[id],a[name]')) anchors.add(n.id || n.name);
    for(const n of root.querySelectorAll('a[href],link[href],img[src],script[src],iframe[src],source[src],image'))
      refs.push([n.tagName.toUpperCase(), n.getAttribute('href') || n.getAttribute('src') || n.getAttribute('xlink:href') || '']);
  }
  links(document);
  function collect(id, node) {
    links(node);
    const diagrams=[...node.querySelectorAll(cfg.diagram)];
    const validNative=d=>{
      const t=d.querySelector('table');
      if(t) return t.tBodies.length>0 && [...t.tBodies].some(b=>b.rows.length>0) &&
        [...t.tBodies].every(b=>[...b.rows].every(r=>[...r.cells].some(c=>c.tagName==='TD'&&c.textContent.trim())));
      if(cfg.print_select && d.matches('.v-chart')) return d.querySelectorAll('.v-bar').length>=2 &&
        [...d.querySelectorAll('.v-bar')].every(b=>b.textContent.trim() && Number.parseFloat(b.querySelector('div')?.style.width)>0);
      return false;
    };
    rows.push({id, diagrams:diagrams.length, unstyled:diagrams.filter(d=>!d.matches('.diagram[data-edd-style="gallery"]')&&!(cfg.print_select && d.matches('[data-edd-style="gallery"]') && validNative(d))&&!d.querySelector('svg[data-edd-style="gallery"]')).length, invalid:diagrams.filter(d=>{
      if(cfg.print_select && validNative(d)) return false;
      if(d.matches('.diagram')) return !d.childElementCount || !d.textContent.trim();
      const svg=d.querySelector('svg');
      return !svg || !svg.viewBox.baseVal.width || !svg.viewBox.baseVal.height ||
        !svg.querySelector('path,line,rect,circle,polyline,polygon,text,use,ellipse');
    }).length});
  }
  if(cfg.static) for(const n of document.querySelectorAll(cfg.static)) collect(n.dataset.questionId||n.dataset.id||(cfg.print_select?n.id:undefined),n);
  else for(const q of Q) collect(q.id,card(q));
  return {refs,anchors:[...anchors],rows,overview:document.querySelectorAll('.bank-gallery-overview svg[data-edd-style="gallery"]').length};
}"""


def inspect_pdf(path, name, mode, count, issues, id_pattern=None):
    with fitz.open(path) as pdf:
        bad = {k: [] for k in ('not_a4', 'blank', 'no_footer', 'outside')}
        printed = set()
        for i, p in enumerate(pdf, 1):
            if name != 'complexity':
                pattern = id_pattern or (r'Q-(\d{4})' if name in ('queue', 'linked-list') else r'(?<![0-9])\.(\d{1,3})(?![0-9])')
                printed.update(map(int, re.findall(pattern, p.get_text())))
            width, height = p.rect.width, p.rect.height
            if abs(width - 595.28) > 2 or abs(height - 841.89) > 2:
                bad['not_a4'].append(i)
            footer = content = clipped = False
            expected = (f'{i} / {len(pdf)}' if name == 'inheritance-polymorphism'
                        else f'{i} / {count}' if name == 'complexity' else str(i))
            for block in p.get_text('dict', flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
                for line in block.get('lines', []):
                    value = ''.join(span['text'] for span in line['spans']).strip()
                    if not value:
                        continue
                    if value == expected and (name == 'complexity' or line['bbox'][1] > height - 50):
                        footer = True
                        continue
                    content = True
                    x, y, X, Y = line['bbox']
                    clipped |= x < -1 or y < -1 or X > width + 1 or Y > height + 1
            if not footer:
                bad['no_footer'].append(i)
            if not content:
                bad['blank'].append(i)
            if clipped:
                bad['outside'].append(i)
        for key, pages in bad.items():
            if pages:
                issues.append(f'{mode}: {key} on {len(pages)} sheets, first: {pages[:8]}')
        if not len(pdf) or (name == 'complexity' and len(pdf) != count):
            issues.append(f'{mode}: unexpected page count {len(pdf)}')
        if name != 'complexity':
            missing = sorted(set(range(1, count + 1)) - printed)
            if missing:
                issues.append(f'{mode}: missing printed exercise numbers: {missing[:12]} ({len(missing)} total)')
        else:
            # Each exercise has its own uniquely numbered sheet in this bank.
            missing = bad['no_footer']
        return {'pages': len(pdf), 'missing_printed_numbers': missing, **bad}


PRINT = """([name, cfg, mode]) => {
  const queue=name==='queue';
  if(cfg.print_select){
    const visible=n=>n.checkVisibility({visibilityProperty:true})&&n.getClientRects().length>0;
    const rows=[...document.querySelectorAll(cfg.static)].filter(n=>!n.hidden&&!n.classList.contains('print-exclude')&&visible(n));
    return {rows:rows.length, solutions:rows.filter(n=>[...n.querySelectorAll(cfg.solution)].some(visible)).length,
            prompts:rows.filter(n=>[...n.querySelectorAll('.prompt')].some(visible)).length};
  }
  if(cfg.print_host){
    const host=document.querySelector(cfg.print_host);
    const rows=[...host.querySelectorAll(cfg.print_rows)].filter(n=>!n.hidden);
    const visible=n=>n.checkVisibility({visibilityProperty:true})&&n.getClientRects().length>0;
    return {rows:rows.length,solutions:rows.filter(n=>[...n.querySelectorAll(cfg.solution)].some(visible)).length};
  }
  const host=queue?document:document.querySelector('#printHost');
  const selector=queue?cfg.static:name==='complexity'?'.printPage':'article';
  const rows=[...host.querySelectorAll(selector)].filter(n=>!n.hidden);
  const solution=queue?'.solution-detail article.solution':
    name==='complexity'?'.solution':name==='linked-list'?'.solutionPrint':'.worked-steps, figure[data-placement=solution]';
  const visible=n=>n.checkVisibility({visibilityProperty:true}) && n.getClientRects().length>0;
  return {rows:rows.length, solutions:rows.filter(n=>[...n.querySelectorAll(solution)].some(visible)).length,
          queueOpen:queue?rows.filter(n=>n.querySelector('.solution-detail')?.open).length:null};
}"""


def test_bank(root, name, out, executable, bless, keep_pdfs, report):
    cfg = BANKS[name]
    out.mkdir(parents=True, exist_ok=True)
    issues, warnings, errors = report['issues'], report['warnings'], []
    report['source_sha256'] = sha256((root / cfg['file']).read_bytes()).hexdigest()
    reference = HERE / 'diagrams' / (name + '.json')
    if name == 'complexity':
        classes_path = root / 'computers/Classes_and_Objects/Classes_And_Objects_Questions_Bank.html'
        classes_text = classes_path.read_text(encoding='utf-8')
        bank_data = re.search(r'<script type="application/json" id="bankData">(.*?)</script>', classes_text, flags=re.S)
        if not bank_data:
            issues.append('Classes and Objects bank data is missing')
        else:
            exercises = json.loads(bank_data[1])['questions']
            assets = [(q['id'], a) for q in exercises for a in q['assets'] if a.get('mime_type') == 'image/svg+xml']
            not_gallery = [qid for qid, asset in assets if not re.search(r'^<svg\b[^>]*\bdata-edd-style="gallery"', asset.get('svg',''))]
            if not assets or not_gallery or 'id="bank-gallery-style"' not in classes_text:
                issues.append(f'Classes and Objects Gallery Style coverage incomplete: {not_gallery[:12]}')
            for q in exercises:
                if not any(a.get('mime_type') == 'image/svg+xml' for a in q['assets']):
                    continue
                entry = {k: v for k, v in q.items() if k != 'item_content_hash'}
                canonical = json.dumps(entry, ensure_ascii=False, sort_keys=True, separators=(',', ':')).encode()
                if sha256(canonical).hexdigest() != q.get('item_content_hash'):
                    issues.append(f"Classes and Objects diagram content hash is stale: {q['id']}")
            report['classes_gallery'] = {'exercises':len(exercises), 'svg_assets':len(assets), 'unstyled':len(not_gallery)}
    with server(root) as origin, sync_playwright() as w:
        browser = w.chromium.launch(executable_path=executable)
        page = browser.new_page(viewport={'width': 1366, 'height': 900}, service_workers='block')
        cdn_responses = {}

        def route(r):
            url = r.request.url
            if url.startswith(origin + '/'):
                r.continue_()
            elif url.startswith(f'https://{SITE}/'):
                target = (root / unquote(urlsplit(url).path).lstrip('/')).resolve()
                if target.is_relative_to(root) and target.is_file():
                    r.fulfill(path=target)
                else:
                    issues.append(f'Missing requested site asset: {url}')
                    r.abort()
            elif any(url.startswith(p) for p in ASSET_PREFIXES):
                try:
                    if url not in cdn_responses:
                        opener = build_opener(AllowlistedRedirect())
                        with opener.open(url, timeout=15) as response:
                            cdn_responses[url] = (response.read(), response.headers.get_content_type())
                    body, content_type = cdn_responses[url]
                    r.fulfill(body=body, content_type=content_type)
                except Exception as exc:
                    issues.append(f'Unable to load required asset {url}: {exc}')
                    r.abort()
            else:
                issues.append(f'Unexpected browser request: {url}')
                r.abort()

        def on_response(response):
            if response.status >= 400:
                issues.append(f'Browser HTTP {response.status}: {response.url}')

        page.route('**/*', route)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('response', on_response)
        page.add_init_script('window.__requestedPrints=0; window.print=()=>window.__requestedPrints++')
        page.add_init_script("document.addEventListener('readystatechange',()=>{if(document.readyState==='interactive')window.__bankShellAtInteractive=!!document.querySelector('.upb-toolbar')&&!!document.querySelector('.upb-hero .upb-heading-icon')&&!document.documentElement.classList.contains('upb-pending');});")
        page.goto(f"{origin}/{cfg['file']}", wait_until='load', timeout=60000)
        if page.locator('link[data-practice-bank][href*="banks.css?v=3"]').count() and not page.evaluate('window.__bankShellAtInteractive === true'):
            issues.append('The bank toolbar was not ready when the document finished parsing')
        data = page.evaluate(INVENTORY, cfg)
        rows = data['rows']
        ids = {row['id'] for row in rows}
        if len(rows) != cfg['count'] or len(ids) != len(rows) or None in ids:
            issues.append(f"Expected {cfg['count']} unique exercise IDs, got {len(rows)} rows and {len(ids)} IDs")
        diagrams = {row['id']: row['diagrams'] for row in rows if row['diagrams']}
        report.update(exercises=len(rows), diagrams=sum(diagrams.values()), diagram_exercises=len(diagrams))
        invalid = [row['id'] for row in rows if row['invalid']]
        if invalid:
            issues.append(f'Empty or malformed diagrams: {invalid}')
        unstyled = [row['id'] for row in rows if row['unstyled']]
        if unstyled:
            issues.append(f'Question diagrams not marked Gallery Style: {unstyled[:12]}')
        if name == 'complexity' and data['overview'] != 1:
            issues.append('Missing Gallery Style complexity overview')
        report['gallery_style'] = {'exercise_diagrams':sum(row['diagrams']-row['unstyled'] for row in rows),
                                   'overview':data['overview']}
        if bless:
            reference.parent.mkdir(exist_ok=True)
            reference.write_text(json.dumps(dict(sorted(diagrams.items())), indent=2) + '\n', encoding='utf-8')
        expected = json.loads(reference.read_text(encoding='utf-8'))
        for q, n in expected.items():
            if diagrams.get(q, 0) < n:
                issues.append(f'{q}: expected at least {n} diagram(s), found {diagrams.get(q, 0)}')
        if cfg.get('print_host') and diagrams != expected:
            issues.append(f'{name}: exact per-question illustration inventory differs')
        if cfg.get('print_select'):
            if diagrams != expected:
                issues.append(f"{name}: exact per-question illustration inventory differs")
            if ids != set(expected):
                issues.append(f"{name}: exact question inventory differs")
        report['links'] = len(set(map(tuple, data['refs'])))
        report['external'] = check_links(root, cfg['file'], data['refs'], set(data['anchors']), issues, warnings)
        if cfg.get('math'):
            page.wait_for_function("document.querySelector('mjx-container[jax=SVG]')", timeout=30000)
            if page.locator('[data-mml-node=merror]').count():
                issues.append('MathJax reported a formula rendering error')

        for i, (mode, button) in enumerate(cfg['buttons'].items(), 1):
            shared = page.locator('button[aria-controls="upb-print"]')
            if shared.count() and shared.get_attribute('aria-expanded') == 'false':
                shared.click()
            if cfg.get('print_select'):
                page.locator('#' + cfg['print_select']).select_option(button)
            page.locator('#' + cfg.get('print_button', button)).click(timeout=60000)
            page.wait_for_function('n => window.__requestedPrints===n', arg=i, timeout=45000)
            page.emulate_media(media='print')
            facts = page.evaluate(PRINT, [name, cfg, mode])
            if facts['rows'] != cfg['count']:
                issues.append(f"{mode}: print rendered {facts['rows']} / {cfg['count']} exercise rows")
            if cfg.get('print_select') and facts['prompts'] != (0 if mode == 's' else cfg['count']):
                issues.append(f"{mode}: unexpected number of visible prompts: {facts['prompts']}")
            if mode == 'q' and (facts['solutions'] or facts.get('queueOpen')):
                issues.append('Questions-only print exposes solutions')
            if mode != 'q' and facts['solutions'] != cfg['count']:
                issues.append(f'{mode}: print did not expose solutions for every exercise')
            if page.locator('[data-mml-node=merror]:visible').count():
                issues.append(f'{mode}: MathJax rendering error in print')
            pdf = out / (mode + '.pdf')
            page.pdf(path=pdf, prefer_css_page_size=True, print_background=True)
            report['print'][mode] = {**facts, **inspect_pdf(pdf, name, mode, cfg['count'], issues, cfg.get('id_pattern'))}
            if not keep_pdfs:
                pdf.unlink()
            page.emulate_media(media='screen')
            page.evaluate("dispatchEvent(new Event('afterprint'))")
        browser.close()
    issues.extend(f'Browser JavaScript error: {e}' for e in errors)
    return report


def main(args):
    root = Path(args.root).resolve()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    name = args.bank
    report = {'bank': name, 'issues': [], 'warnings': [], 'print': {}}
    try:
        test_bank(root, name, out, args.chromium, args.record_diagrams, args.keep_pdfs, report)
    except Exception as exc:
        report['issues'].append(str(exc))
    (out / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    counts = ', '.join(f'{mode}: {facts["pages"]}' for mode, facts in report.get('print', {}).items())
    summary = (f'### {name}: ' + ('FAIL' if report['issues'] else 'PASS') + '\n\n' +
               f'Exercises: {report.get("exercises", "unverified")}. Diagram count: {report.get("diagrams", "unverified")}. '
               f'Links/asset references: {report.get("links", "unverified")}. A4 sheets: {counts or "unverified"}.\n\n' +
               'Technical checks only. Solution correctness and permission to publish require separate human review.\n')
    print(summary, flush=True)
    for item in report['issues'] + report['warnings']:
        # Keep URLs and error text out of GitHub Actions control commands.
        for line in item.splitlines():
            print('Finding:', line)
    if path := os.getenv('GITHUB_STEP_SUMMARY'):
        with open(path, 'a', encoding='utf-8') as f:
            f.write(summary)
    return 1 if report['issues'] else 0


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('bank', choices=BANKS)
    cli.add_argument('--root', default=HERE.parents[1])
    cli.add_argument('--out', default='bank-qa-results')
    cli.add_argument('--chromium', help='Optional Chromium executable override for local diagnostics')
    cli.add_argument('--record-diagrams', action='store_true', help='Rebaseline only after human review')
    cli.add_argument('--keep-pdfs', action='store_true')
    args = cli.parse_args()
    raise SystemExit(main(args))

