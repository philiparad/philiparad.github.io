"""Regression test for Queue question-title page breaks on the native A4 PDF."""
import json,re,sys,unicodedata
from html.parser import HTMLParser
from pathlib import Path
import fitz
class Titles(HTMLParser):
    def __init__(self):
        super().__init__();self.q=None;self.h=False;self.titles={}
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);id=a.get('id','')
        if 'question-card' in a.get('class','').split() and re.fullmatch(r'Q-\d{4}',id):
            self.q=id
        if tag=='h3' and self.q and self.q not in self.titles:
            self.h=True;self.titles[self.q]=''
    def handle_data(self,d):
        if self.h:self.titles[self.q]+=d
    def handle_endtag(self,tag):
        if tag=='h3':self.h=False
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKC',s) if c.isalnum())
parser=Titles();parser.feed(Path(sys.argv[1]).read_text())
expected_count=json.loads(Path(__file__).with_name("banks.json").read_text())["queue"]["count"]
assert len(parser.titles)==expected_count,(len(parser.titles),expected_count)
focused={'Q-0018','Q-0023','Q-0091','Q-0085','Q-0101','Q-0102'}
with fitz.open(sys.argv[2]) as doc:
    raw=[p.get_text() for p in doc]
    text=[norm(p) for p in raw]
    seen=[]; split=[]; checked=[]; mixed=[]
    for i,page in enumerate(raw):
        for q in re.findall(r'Q-\d{4}',page):
            if q not in parser.titles:continue
            seen.append(q); title=norm(parser.titles[q])
            if title in text[i]:
                if q in focused: checked.append(q)
            elif i+1<len(text) and title in text[i+1]:
                split.append(q)
            else: mixed.append(q)
    result={'pages':len(doc),'ids_in_order':seen==list(parser.titles),'focused_ids_verified':sorted(checked),'detected_splits':split,'unresolved_mixed_bidi_extraction':mixed}
assert result['ids_in_order'] and not split and set(checked)==focused,result
Path(sys.argv[3]).write_text(json.dumps(result,indent=2)+'\n')
