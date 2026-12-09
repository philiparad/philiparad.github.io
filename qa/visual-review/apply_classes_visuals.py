#!/usr/bin/env python3
"""Apply source-grounded question-side illustrations to the frozen Classes & Objects candidate.
Only the prompt rendering hook changes. All bankData records remain byte-identical.
This is a staging-only revision, not a release approval.
"""
import hashlib
import html
import json
import re
from pathlib import Path
import subprocess
from xml.etree import ElementTree as ET

P=Path("computers/Classes_and_Objects/Classes_And_Objects_Questions_Bank.html")
BASE="402bd7d2fd449bc440142439eee1aabc072aeea3"
assert subprocess.check_output(["git","hash-object",str(P)],text=True).strip()==BASE,"Unexpected baseline blob"
s=P.read_bytes().decode("utf-8")
m=re.search(r'<script[^>]*id="bankData"[^>]*>([\s\S]*?)</script>',s)
assert m
d=json.loads(m[1])
assert len(d["questions"])==314
ids={q["id"] for q in d["questions"]}
V={}
def esc(x):
    return html.escape(str(x),quote=True)
def text(x,y,v,fs=14):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="{fs}" fill="#243752">{esc(v)}</text>'
def box(x,y,w,h,fill="#DAE9FE"):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{fill}" stroke="#8099B6"/>'
def line(x,y,a,b):
    return f'<line x1="{x}" y1="{y}" x2="{a}" y2="{b}" stroke="#526174" stroke-width="2"/>'
def add(id,w,h,caption,desc,b):
    assert id in ids and id not in V
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" data-edd-style="gallery" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(desc)}" direction="ltr" style="width:100%;max-width:{w}px;height:auto;display:block;margin:auto"><title>{esc(caption)}</title><desc>{esc(desc)}</desc><rect x="1" y="1" width="{w-2}" height="{h-2}" rx="10" fill="#F1F6FF" stroke="#B9D0ED"/>{b}</svg>'
    ET.fromstring(svg)
    V[id]={"caption":caption,"svg":svg}
def table(id,headers,rows,caption,desc):
    w=440; h=50+len(rows)*40; cw=(w-20)/len(headers); b=""
    for i,v in enumerate(headers):
        b+=box(10+i*cw,8,cw-3,31)+text(10+i*cw+(cw-3)/2,28,v,13)
    for j,r in enumerate(rows):
        for i,v in enumerate(r):
            b+=box(10+i*cw,42+j*40,cw-3,34,"#FFFFFF")+text(10+i*cw+(cw-3)/2,64+j*40,v,14)
    add(id,w,h,caption,desc,b)
table("co-003-1b",["index","color","length","sharpened"],[["0","?","?","?"],["1","?","?","?"],["2","?","?","?"],["3","?","?","?"]],"טבלת מצב ארבעת העצמים להשלמה","שדות ארבעת העפרונות לפי השאלה; הערכים בסיום אינם מוצגים.")
table("co-bag-899381-2020B-2-4-1",["variable","length","sharpened"],[["pencil1","12","true"],["pencil2","13","false"]],"מצב התחלתי אחרי יצירת העפרונות","pencil1 length 12 sharpened true; pencil2 length 13 sharpened false, כפי שניתן בקוד.")
table("co-q4-bank-trace",["variable","owner","balance"],[["a","Dana","1000"],["b","Noam","600"]],"החשבונות לפני פעולות העדכון","a: Dana, 1000; b: Noam, 600. אין תוצאות לאחר העדכונים.")
add("co-fleet-trace",360,178,"רכב משותף — מצב התחלתי","Alice ו-Bob מפנים לרכב c אחד, ABC; נעול ללא משתמש, 22, 100, 50. אין מזהי עובדים או תוצאות.",box(16,12,136,35)+text(84,35,"Alice")+box(208,12,136,35)+text(276,35,"Bob")+line(84,47,155,74)+line(276,47,205,74)+box(66,74,228,90)+text(180,95,"c : ABC")+text(180,119,"locked / no user")+text(180,143,"22  |  100  |  50",15))
b=""
for i,(l,r) in enumerate([(6,0),(0,1),(1,3),(3,5),(5,6)]):
    x=12+i*67;b+=text(x+30,20,i,12)+box(x,28,60,46)+line(x+30,28,x+30,74)+text(x+15,57,l)+text(x+45,57,r)
add("co-q4-domino-practice",360,99,"חמש האבנים הנתונות בתאים 0–4","[6|0], [0|1], [1|3], [3|5], [5|6]. תאים 5–9 אינם מוצגים; אין תוצאת חישוב.",b+text(180,90,"… 5–9",11))
add("co-q4-domino-class",240,100,"מבנה אבן דומינו","שני צדדים, left ו-right, ללא ערכים מחושבים.",box(32,23,176,55)+line(120,23,120,78)+text(76,55,"left")+text(164,55,"right"))
table("co-080-flight-similarity",["flight","origin","destination"],[["LY567","Israel","Spain"],["ZZ562","Israel","France"]],"מסלולי הטיסות הנתונות","הטיסות LY567 Israel–Spain, ZZ562 Israel–France. המחיר המחושב והפלט אינם מוצגים.")
add("co-080-startend-range-trace",360,130,"טווחי המספרים הנתונים — איור סכמטי","se1 בין 3 ל-8; se2 בין 20 ל-22. הסכומים והפלט אינם מוצגים.",text(50,29,"se1")+line(90,24,315,24)+line(90,17,90,31)+line(315,17,315,31)+text(90,46,"3")+text(315,46,"8")+text(50,81,"se2")+line(90,76,315,76)+line(90,69,90,83)+line(315,69,315,83)+text(90,99,"20")+text(315,99,"22"))
add("co-138-yard-fence-cost",360,166,"מידות המגרשים הנתונים — איור סכמטי","first: 50×80; second: 20×30. חומר ועלות אינם מוצגים.",box(20,35,156,90)+text(98,75,"first")+text(98,95,"50 × 80")+box(228,59,94,61)+text(275,82,"second",12)+text(275,103,"20 × 30",12))
b=""
for i in range(3):
    b+=text(13,50+i*42,i,12)+text(49+i*42,20,i,12)
    for j in range(3): b+=box(29+j*42,28+i*42,40,40)
add("co-220-tic-tac-toe-complete-game",170,160,"לוח ריק עם אינדקסים","לוח 3 על 3, שורות ועמודות 0 עד 2, ללא מהלך.",b)
table("co-220-ball-game-player-state-trace",["פעולה","height","currentPlayer","gives"],[["Jump()","?","?","?"],["Give(2)","?","?","?"],["Jump()","?","?","?"],["…","?","?","?"]],"מסגרת למעקב אחר מצב המשחק","הפעולות הראשונות כפי שהן בקוד; כל מצבי העצם נותרו להשלמה.")
i=s.index("function prompt(q){"); end=s.index("\nfunction P(t,c)",i); old=s[i:end]
assert old.count("return c;")==1
helper="const VQR_QUESTION_VISUALS="+json.dumps(V,ensure_ascii=False,separators=(",",":"))+";\n"+'''function addVqrVisual(c,q){const v=VQR_QUESTION_VISUALS[q.id];if(!v)return;const fig=document.createElement('figure');fig.className='vqr-question-visual';fig.dataset.visualReview=q.id;fig.style.cssText='margin:12px 0;max-width:100%;break-inside:avoid;';const cap=document.createElement('figcaption');cap.textContent=v.caption;fig.append(cap);const doc=new DOMParser().parseFromString(v.svg,'image/svg+xml');if(doc.documentElement.localName==='svg')fig.append(document.importNode(doc.documentElement,true));c.append(fig);}
'''
new=helper+old.replace("return c;","addVqrVisual(c,q);return c;")
out=s[:i]+new+s[end:]
assert out.replace(new,old,1)==s
assert re.search(r'<script[^>]*id="bankData"[^>]*>([\s\S]*?)</script>',out)[1]==m[1]
P.write_bytes(out.encode("utf-8"))
print("Preserved 314 bankData records; added",len(V),"source-grounded question-side visuals.")
print(json.dumps(list(V),ensure_ascii=False))
print("Candidate SHA256:",hashlib.sha256(P.read_bytes()).hexdigest())
