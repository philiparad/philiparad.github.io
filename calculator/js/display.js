/* Independent 96 x 31 single-bit LCD raster with deterministic rendering.
 * This logical dimension is a project design choice, not a hardware claim.
 */
(function(global){'use strict';
const W=96,H=31;
// Fit complete numeric tokens. Slicing the tail can hide the sign,
 // decimal point or exponent and turn a fraction into an integer.
function gridNumber(value,width){
 if(!Number.isFinite(value))return 'ERROR';
 for(let digits=Math.min(width,12);digits>=1;digits--){
  const rounded=Number(value.toPrecision(digits));
  const plain=String(rounded).replace('e+','e');
  if(plain.length<=width)return plain;
  const scientific=rounded.toExponential().replace('e+','e');
  if(scientific.length<=width)return scientific;
 }
 return 'ERROR';
}
// 2D scroll offsets are tracked independently by the controller.

const FONT={
 '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],'3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111'],
 A:['010','101','111','101','101'],B:['110','101','110','101','110'],C:['011','100','100','100','011'],D:['110','101','101','101','110'],E:['111','100','110','100','111'],F:['111','100','110','100','100'],G:['011','100','101','101','011'],H:['101','101','111','101','101'],I:['111','010','010','010','111'],J:['001','001','001','101','010'],K:['101','101','110','101','101'],L:['100','100','100','100','111'],M:['101','111','111','101','101'],N:['101','111','111','111','101'],O:['111','101','101','101','111'],P:['110','101','110','100','100'],Q:['111','101','101','111','001'],R:['110','101','110','101','101'],S:['011','100','010','001','110'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],V:['101','101','101','101','010'],W:['101','101','111','111','101'],X:['101','101','010','101','101'],Y:['101','101','010','010','010'],Z:['111','001','010','100','111'],
 '+':['000','010','111','010','000'],'-':['000','000','111','000','000'],'.':['000','000','000','000','010'],',':['000','000','000','010','100'],'/':['001','001','010','100','100'],':':['000','010','000','010','000'],'=':['000','111','000','111','000'],
 '(':['001','010','010','010','001'],')':['100','010','010','010','100'],'*':['000','101','010','101','000'],'^':['010','101','000','000','000'],'!':['010','010','010','000','010'],'?':['110','001','010','000','010'],
 '²':['010','101','010','000','000'],'³':['110','001','110','000','000'],
 ' ':['000','000','000','000','000'],'π':['000','111','101','101','101'],'√':['001','001','101','110','100'],'□':['111','101','101','101','111'],'°':['010','101','010','000','000'],'_':['000','000','000','000','111'],
 '↑':['010','111','010','010','010'],'↓':['010','010','010','111','010'],'<':['001','010','100','010','001'],'>':['100','010','001','010','100'],'×':['101','010','010','010','101'],'÷':['010','000','111','000','010']
};
// REA-072: independently designed lowercase 3x5 glyphs.
// Previous fallback converted all lowercase to uppercase, making case
// sensitive expressions and variable names visually indistinguishable.
Object.assign(FONT,{
 a:['000','011','101','101','011'],
 b:['100','100','110','101','110'],
 c:['000','011','100','100','011'],
 d:['001','001','011','101','011'],
 e:['000','011','111','100','011'],
 f:['011','010','111','010','010'],
 g:['000','011','101','011','001'],
 h:['100','100','110','101','101'],
 i:['010','000','010','010','010'],
 j:['001','000','001','101','010'],
 k:['100','101','110','101','101'],
 l:['010','010','010','010','001'],
 m:['000','110','111','101','101'],
 n:['000','110','101','101','101'],
 o:['000','010','101','101','010'],
 p:['000','110','101','110','100'],
 q:['000','011','101','011','001'],
 r:['000','110','101','100','100'],
 s:['000','011','100','001','110'],
 t:['010','111','010','010','011'],
 u:['000','101','101','101','011'],
 v:['000','101','101','101','010'],
 w:['000','101','101','111','101'],
 x:['000','101','010','010','101'],
 y:['000','101','101','011','001'],
 z:['000','111','010','100','111'],
 '|':['010','010','010','010','010'],
 '[':['110','100','100','100','110'],
 ']':['011','001','001','001','011'],
 '{':['001','010','110','010','001'],
 '}':['100','010','011','010','100'],
 ';':['000','010','000','010','100'],
 "'":['010','010','000','000','000'],
 '∂':['011','001','111','101','111']
});
// REA-010: independently drawn, compact glyphs for mathematical and
// display-navigation symbols. Native glyph bitmaps are still unmeasured.
Object.assign(FONT,{
 'θ':['010','101','111','101','010'],
 '∠':['001','001','111','000','000'],
 '►':['100','110','111','110','100'],
 'α':['000','011','101','101','011'],
 'β':['110','101','110','101','110'],
 'Σ':['111','100','010','100','111'],
 '∑':['111','100','010','100','111'],
 '∫':['011','010','010','010','110'],
 '∞':['000','101','111','101','000'],
 '≠':['001','111','010','111','100'],
 '≤':['001','010','100','111','000'],
 '≥':['100','010','001','111','000'],
 '≈':['000','110','011','110','011'],
 '÷':['010','000','111','000','010'],
 '′':['010','010','000','000','000'],
 '″':['101','101','000','000','000'],
 '▸':['100','110','111','110','100'],
 '◂':['001','011','111','011','001'],
 '▷':['100','110','101','110','100'],
 '◁':['001','011','101','011','001'],
 '↑':['010','111','010','010','010'],
 '↓':['010','010','010','111','010'],
 '√':['001','001','101','110','100'],
 '×':['101','101','010','101','101'],
 '·':['000','000','010','000','000']
});
const MATH_GLYPHS=Object.freeze(['θ','∠','►','α','β','Σ','∑','∫','∞','≠','≤','≥','≈','′','″','▸','◂','▷','◁','√','×','·']);
// Twofold logical LCD resolution with a *new* 7×11 glyph atlas.
// 7×11 pixel patterns derived from the freely licensed DejaVu Sans Mono.
// No font binaries are shipped; original 96×31 coordinates remain the layout grid.
const HI_W=192,HI_H=62,HI_PIXEL_SCALE=2;
const HI_CHARS=" !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~π√θ∠►αβΣ∑∫∞≠≤≥≈′″▸◂▷◁↑↓×÷·²³°□∂−";
const HI_DATA="AAAAAAAAAAAAAAAACAgICAgIAAgAAAAUFBQAAAAAAAAAABoWfxQUfigoAAAACB4oKBwOCjwICABwWHIMEC4LDgAAABwwMDBrRmY+AAAACAgIAAAAAAAAAAwICBgYGBgICAwAEBgICAgICAgYEAAACCocHCoIAAAAAAAAAAgIfggIAAAAAAAAAAAAAAgYEAAAAAAAABwAAAAAAAAAAAAAAAAYGAAAAAYEDAgYEBAgIAAAHDYmIiomNhwAAAA4CAgICAgIPgAAADwmBgQMGDA+AAAAPCYGHAYCJjwAAAAMDBQ0JH4EBAAAADwgIDwGBgY8AAAAHDAgPCYiJhwAAAA+BgQMCAgYEAAAADwmJhwmIiY8AAAAPCYmJj4GBDwAAAAAABgYAAAYGAAAAAAAGBgAAAgYEAAAAAAGHHAcBgAAAAAAAAB+AH4AAAAAAAAAYBwGHGAAAAAAPAYEDAgYABgAAAAcMmJOUlJOYDAeABgcFDQmPmJiAAAAPCYmPCYiJjwAAAAcMiAgICAyHAAAADwmJiIiJiY8AAAAPiAgPiAgID4AAAA+MDA+MDAwMAAAABwyIGBmIjIeAAAAIiIiPiIiIiIAAAA+CAgICAgIPgAAABwEBAQEBGQ4AAAAIiQoOCgsJiIAAAAgICAgICAgPgAAAGZ2dnpqYmJiAAAAIjIyOiouJiYAAAAcNiJiYiI2HAAAADwmIiY8ICAgAAAAHDYiYmIiNhwEAAA8JiYmPCQmIwAAABwmIDgOAiY8AAAAfwgICAgICAgAAAAiIiIiIiImHAAAAGIiJjQ0FBwYAAAAQ0N6ej42NiYAAAAiNhwYHBQmYgAAAGImNBwICAgIAAAAPgYEDBgQID4AABwYGBgYGBgYGBwAACAgEBAYCAwEBgAYCAgICAgICAgYAAAYNCIAAAAAAAAAAAAAAAAAAAAAAAAQCAAAAAAAAAAAAAAAADwGPiYmPgAAICAgPDYiIjY8AAAAAAAeMCAgMB4AAAYGBj4mJiYmPgAAAAAAHCI+IDAeAAAOCBg+GBgYGBgAAAAAAD4mJiYmPgY8ICAgPDYmJiYmAAAIAAA4CAgICD4AAAgAADgICAgICAg4ICAgJiw4PCYiAAA4GBgYGBgYGA4AAAAAAH5qampqagAAAAAAPDYmJiYmAAAAAAAcJiIiJhwAAAAAADw2IiI2PCAgAAAAHiYmJiYeAgIAAAAeGBAQEBAAAAAAABwwOAwGPAAAABAQPhAQEBgOAAAAAAAmJiYmJh4AAAAAACImNBQcGAAAAAAAQ0JqOjY2AAAAAAAmFBgYNCIAAAAAACImNBQcCBgwAAAAPgQIGDA+AAAOCAgYMBgICAgOAAgICAgICAgICAgIMBgICA4ICAgYMAAAAAAAADpOAAAAAAAAAH4mJiYmJgAAAgICBiQkHBgYGAAcNiYiPiImNhwAAAAAAgQIED4+AAAAAAAAAGB8fnAAAAAAAAA6ZmRkbDoAABg8JiQ8JiIiPCAgAH4gEBgYECB+AAAAPiAQCAgICBAgPggICAgICAgICAgwAAAAADZaWjYAAAAAAAIGfgh+MCAAAAAAAAY4OAYAfgAAAAAAcB4ecAB+AAAAAAAAOk46TgAAAAAIEAAAAAAAAAAAABwIAAAAAAAAAAAAAAAAIDg8MAAAAAAAAAAGHh4GAAAAAAAAYFhGRlhgAAAAAAADDTFhGQcAAAAAAAgcCAgICAAAAAAACAgICBwYAAAAAAAiPBg8JgAAAAAAABgAfgAYAAAAAAAAABgYAAAAAAAAHAQIHAAAAAAAAAAcHAQcAAAAAAAAABw0HAAAAAAAAAAAAAB/QUFBQUF+AAAAHAYOPiQkOAAAAAAAAAB+AAAAAAA=";
const HI_FONT=Object.create(null);
{
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 const keys=[...HI_CHARS],expected=keys.length*11;
 let value=0,bits=0,index=0;
 for(const char of HI_DATA){
  if(char==='=')break;
  const v=alphabet.indexOf(char);
  if(v<0)throw Error('Invalid high-resolution LCD atlas');
  value=(value<<6)|v;bits+=6;
  if(bits>=8){
   bits-=8;
   const k=Math.floor(index/11),row=index%11;
   if(!HI_FONT[keys[k]])HI_FONT[keys[k]]=new Uint8Array(11);
   HI_FONT[keys[k]][row]=(value>>>bits)&255;
   index++;value &= (1<<bits)-1;
  }
 }
 if(index!==expected)throw Error('LCD atlas length mismatch: '+index+' != '+expected);
}
function hiGlyph(c){
 if(c==='σ')return [0,0,0,63,68,66,66,66,36,24,0];
 if(c==='⁴')return [4,12,20,36,62,4,4,0,0,0,0];
 if(c==='→')return [0,0,0,4,2,127,2,4,0,0,0];
 if('₀₁₂'.includes(c))return [0,0,0,0,0,0,...FONT['₀₁₂'.indexOf(c)].map(row=>parseInt(row,2)<<2)];
 if(HI_FONT[c])return HI_FONT[c];
 const old=FONT[c]||FONT[c.toUpperCase()]||FONT['?'];
 const rows=new Uint8Array(11);
 for(let y=0;y<11;y++){
  const line=old[Math.min(4,Math.floor(y*5/11))];
  for(let x=0;x<7;x++)if(line[Math.min(2,Math.floor(x*3/7))]==='1')
   rows[y]|=1<<(6-x);
 }
 return rows;
}
function rasterize(state,collect=null,workspace=null){
 // Preserve the existing 96×31 layout coordinates while painting a finer
 // 192×62 pixel output. Geometry retains precise edges; text uses a fresh
 // 7×11 bitmap glyph rather than enlarging its former 3×5 dots.
 // PERF-004: the draw path reuses per-canvas logical buffers; direct
 // rasterize() calls still own independent return arrays.
 const pixels=workspace?workspace.coarse:new Uint8Array(W*H);
 if(workspace)pixels.fill(0);
 const textRuns=[],fineStrokes=[];
  // Keep 96x31 expression layout, but draw geometric signs at 192x62.
  const fineStroke=(x1,y1,x2,y2)=>fineStrokes.push([x1,y1,x2,y2]);
  // A consistent 7x11 pixel slot for Natural Display. It is a glyph,
  // not an enlarged outline rectangle: same ink weight as numbers and letters.
  const SLOT_GLYPH=new Uint8Array([
   0b0000000,
   0b0111110,
   0b0100010,
   0b0100010,
   0b0100010,
   0b0100010,
   0b0100010,
   0b0100010,
   0b0111110,
   0b0000000,
   0b0000000
  ]);
  const placeholder=(x,y)=>{
   textRuns.push({rows:SLOT_GLYPH,x:x+1,y:y+1,inverse:false});
  };
  // Scale the mathematical strokes at the source, not after rasterization.
  const mathLine=(x1,y1,x2,y2)=>fineStroke(x1,y1,x2,y2);
 const pixel=(x,y)=>{if(x>=0&&y>=0&&x<W&&y<H)pixels[y*W+x]=1};
 const glyph=(c,x,y,inverse=false)=>{textRuns.push({c,x,y,inverse})};
 const write=(text,x,y,limit=W)=>{for(const c of String(text)){
  if(x+3>limit)break;glyph(c,x,y);x+=4;
 }};
 // Raised powers share a seven-pixel grid row with the mantissa. Compact
 // exponent glyphs keep adjacent matrix rows and the selection bar clear.
 function writePowers(text,x,y,rise=0){
  let start=0;
  for(const m of text.matchAll(/×10\^([+-]?\d+)/g)){
   const body=text.slice(start,m.index)+'×10';
   write(body,x,y);
   x+=body.length*4;
   for(const c of m[1]){
    const rows=[0,1,1,2,3,3,4].map(i=>parseInt(FONT[c][i].replace(/./g,bit=>bit+bit),2));
    textRuns.push({c,x,y:y-rise,rows,raised:true});
    x+=4;
   }
   start=m.index+m[0].length;
  }
  write(text.slice(start),x,y);
 }
 function powerWidth(text){return text.replaceAll('×10^','×10').length}
 function matrixNumber(text,x,y,width){
  const expanded=text.replace('e','×10^');
  if(expanded!==text&&powerWidth(expanded)<=width){
   writePowers(expanded,x,y);
   return powerWidth(expanded);
  }
  write(text,x,y,x+width*4);
  return text.length;
 }
 // Draw accents as strokes so both LCD fonts use the same cell width.
 function writeStat(text,x,y,limit=W){
  let previous='';
  for(const c of text.match(/.[\u0302\u0304]?/gu)||[]){
   if(x+3>limit)break;
   if(c[1]==='\u0304')mathLine(x,y,x+3,y);
   if(c[1]==='\u0302'){
    mathLine(x,y+1,x+1.5,y-0.5);mathLine(x+1.5,y-0.5,x+3,y+1);
   }
   const lowered=(previous==='σ'||previous==='s')&&(c==='x'||c==='y');
   glyph(c[0],x,y+(lowered?0.5:0));previous=c;x+=4;
  }
 }
 const line=(y)=>{for(let x=0;x<W;x++)pixel(x,y)};
 const finish=()=>{
  const hi=workspace?workspace.hi:new Uint8Array(HI_W*HI_H);
  if(workspace)hi.fill(0);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(pixels[y*W+x]){
   const i=(y*2)*HI_W+x*2;
   hi[i]=hi[i+1]=hi[i+HI_W]=hi[i+HI_W+1]=1;
  }
  // Render diagonal mathematical strokes without doubled coarse pixels.
  for(const [x1,y1,x2,y2] of fineStrokes){
   const ax=Math.round(x1*2),ay=Math.round(y1*2);
   const bx=Math.round(x2*2),by=Math.round(y2*2);
   const steps=Math.max(Math.abs(bx-ax),Math.abs(by-ay),1);
   for(let i=0;i<=steps;i++){
    const xx=Math.round(ax+(bx-ax)*i/steps);
    const yy=Math.round(ay+(by-ay)*i/steps);
    if(xx>=0&&xx<HI_W&&yy>=0&&yy<HI_H)hi[yy*HI_W+xx]=1;
   }
  }
  // CAL-007: paint geometry and placeholders in the legacy pass, but
  // leave characters for the enhanced vector text layer. Avoid covering
  // cursor marks, selection underlines, or mathematical strokes with an
  // opaque background rectangle after the legacy pass.
  const vectorText=collect?.vectorText===true;
  for(const item of textRuns){
   if(vectorText&&item.c!==undefined)continue;
   const glyphRows=item.rows||hiGlyph(item.c),px=Math.round(item.x*2),py=Math.round(item.y*2);
   for(let gy=0;gy<11;gy++){
    const yy=py+gy;if(yy<0||yy>=HI_H)continue;
    for(let gx=0;gx<7;gx++){
     const xx=px+gx;if(xx<0||xx>=HI_W)continue;
     if(glyphRows[gy]&(1<<(6-gx)))hi[yy*HI_W+xx]=item.inverse?0:1;
    }
   }
  }
  if(collect)collect.textRuns=textRuns.filter(item=>item.c!==undefined)
   .map(item=>({c:item.c,x:item.x,y:item.y,inverse:!!item.inverse,...(item.raised?{raised:true}:{})}));
  return hi;
 };
 // Status annunciators are a separate accurately sized HTML overlay.

 if(!state.power){return finish()}
 if(state.mode==='BASE-N'&&['edit','result'].includes(state.screen)){
  // REA-049: Casio-like radix annunciator and padded 16/32-bit result.
  const base=state.baseRadix||'DEC';
  const title=base==='HEX'?'Hex':base==='BIN'?'Bin':base==='OCT'?'Oct':'Dec';
  // The native BASE-N empty screen aligns "Dec" directly above
  // the right-aligned zero instead of printing it at the upper left.
  if(!state.input&&state.screen==='edit')write(title,W-title.length*4,18);
  else write(title,0,0);
  const input=String(state.input||'');
  if(state.screen==='edit'){
   const start=Math.max(0,input.length-23);
   write(input.slice(start),0,10);
   if(start>0)glyph('<',0,17);
   const blank=base==='DEC'?'0':base==='BIN'?'0000000000000000':base==='HEX'?'00000000':'00000000000';
   if(!input)write(blank,Math.max(0,W-blank.length*4),25);
  }else{
   write(input.slice(-23),0,10);
   const result=String(state.result||'0');
   write(result.slice(-23),Math.max(0,W-Math.min(result.length,23)*4),25);
  }
  return finish();
 }
 // Native TABLE entry starts with a blank f(X)= field, not a
 // multiline engineering form with a sample formula prefilled.
 if(state.screen==='prompt'&&state.flow&&state.flow.title.startsWith('TABLE')){
  const current=state.flow.fields[state.flow.index];
  if(current&&(current.id==='expression'||current.id==='expression2')){
   const text=current.id==='expression'?'f(X)=':'g(X)=';
   write(text,2,9);
   const value=String(state.flow.buffer||'');
   write(value.slice(0,Math.max(0,23-text.length)),2+text.length*4,9);
   const cursor=Math.min(W-1,2+Math.min(23,text.length+value.length)*4);
   for(let yy=9;yy<=14;yy++)pixel(cursor,yy);
   return finish();
  }
 }
 if(state.screen==='contrast'){
  write('CONTRAST',28,1);
  write('LIGHT <',0,13);
  write('> DARK',67,13);
  write('LEVEL '+String(state.contrast??5),24,22);
  return finish();
 }
 // CASIO MODE/SETUP/STAT menus: local 1–8 keys, 2 columns,
 // four rows, UP/DOWN page flags. Side-by-side LCD keys are underlined.
 if(state.pendingMemory){
  write(state.pendingMemory==='STO'?'STO':'RCL',0,0);
  const names=['A','B','C','D','E','F','X','Y','M'];
  for(let i=0;i<names.length;i++){
   const col=i%3,row=Math.floor(i/3);
   write(names[i],col*32+10,9+row*7,col*32+32);
  }
  return finish();
 }
 if(state.screen==='menu'){
  const menu=global.FreshMenuModel;
  const kind=state.menuKind||'normal';
  const title=menu?menu.displayTitle(kind,state.menuTitle):
    String(state.menuTitle||'MENU').replace(/[^A-Za-z0-9 /-]/g,'').slice(0,18);
  const entries=state.menu||[],size=state.menuPageSize||6;
  // LCD observation note (screen details require PLUS hardware confirmation):
  // first MODE page uses inverse boxed digits without a "MODE" heading.
  if(kind==='mode'&&state.menuPage===0){
   const colWidth=48;
   for(let i=0;i<Math.min(8,entries.length);i++){
    const x=(i%2)*colWidth+1,y=4+Math.floor(i/2)*7;
    for(let py=0;py<7;py++)for(let px=0;px<6;px++)pixel(x+px,y+py);
    glyph(String(entries[i].number),x+1,y+1,true);
    const name=menu?menu.label(entries[i]):String(entries[i].label);
    write(name,x+8,y+1,x+colWidth-1);
   }
   if(state.menuEntries.length>size)for(let y=0;y<3;y++)
    for(let x=0;x<5-2*y;x++)pixel(89+y+x,1+y);
   return finish();
  }
  // The native EQN selection screen shows mathematical equations rather
  // than the simulator's descriptive "unknowns/Quadratic" labels.
  if(kind==='eqn-type'){
   const lines=['1:aX+bY=c','2:aX+bY+cZ=d','3:aX²+bX+c=0','4:aX³+bX²+cX+d=0'];
   for(let i=0;i<Math.min(entries.length,4);i++)write(lines[i],1,2+i*7);
   return finish();
  }
  // Native MatA dimension selection orders 3x3, 3x2, 3x1, 2x3, 2x2,
  // 2x1 on its first page (then 1-row dimensions after DOWN).
  if(kind==='matrix-dims'){
   write(String(state.menuTitle||'MatA(m×n) m×n?'),0,0);
   for(let i=0;i<Math.min(6,entries.length);i++){
    const x=(i%2)*48+1,y=9+Math.floor(i/2)*7;
    const name=menu?menu.label(entries[i]):String(entries[i].label);
    write(String(entries[i].number)+':'+name,x,y,x+47);
   }
   if((state.menuPage+1)*size<state.menuEntries.length)
    for(let y=0;y<3;y++)for(let x=0;x<5-2*y;x++)pixel(89+y+x,1+y);
   if(state.menuPage>0)
    for(let y=0;y<3;y++)for(let x=0;x<1+2*y;x++)pixel(85+2-y+x,1+y);
   return finish();
  }
  // Emulator selector headings are "Matrix?" and "Vector?" rather than
  // the internal engineering MODE names "MATRIX" and "VECTOR".
  if(kind==='matrix'||kind==='vector'){
   write(kind==='matrix'?'Matrix?':'Vector?',2,entries.length>6?0:2);
   const full=entries.length>6;
   for(let i=0;i<Math.min(entries.length,8);i++){
    const x=(i%2)*48+2,y=full?7+Math.floor(i/2)*6:11+Math.floor(i/2)*7;
    const name=menu?menu.label(entries[i]):String(entries[i].label);
    write(String(entries[i].number)+':'+name,x,y,x+46);
   }
   return finish();
  }
  write(title,0,0);
  const special=menu?menu.rule(kind):{columns:2,size:6};
  const columns=special.columns===3?3:2;
  const colWidth=Math.floor(W/columns);
  const rows=Math.ceil(Math.min(size,entries.length)/columns);
  // The 10-digit Fix/Sci popup needs five rows, unlike MODE's four.
  const lineHeight=rows>4?5:rows>3?6:rows===3?7:8;
  // Reserve the last scanline for the descender on the fourth STAT row.
  const firstY=rows>4||state.mode==='STAT'&&rows===4?6:7;
  for(let i=0;i<Math.min(size,entries.length);i++){
   const x=i%columns*colWidth,y=firstY+Math.floor(i/columns)*lineHeight;
   const name=menu?menu.label(entries[i]):
      String(entries[i].label).replace(/^\\d+\\.\\s*/,'').slice(0,9);
   const prefix=String(entries[i].number)+':';
   if(state.mode==='STAT'&&global.FreshStatRegression)
    writeStat(prefix+global.FreshStatRegression.lcdLine(name),x,y,x+colWidth);
   else write(prefix+name,x,y,Math.min(W,x+colWidth));
  }
  // CASIO upper-right page arrows, rendered as filled LCD triangles.
  if((state.menuPage+1)*size<state.menuEntries.length)
   for(let y=0;y<3;y++)for(let x=0;x<5-2*y;x++)pixel(89+y+x,1+y);
  if(state.menuPage>0)
   for(let y=0;y<3;y++)for(let x=0;x<1+2*y;x++)pixel(85+2-y+x,1+y);
  return finish();
 }
 if(state.screen==='stat-table'&&state.statTable){
  const t=state.statTable,cols=t.paired?(t.frequency?['X','Y','FREQ']:['X','Y']):(t.frequency?['X','FREQ']:['X']);
  const starts=cols.length===3?[12,40,68]:cols.length===2?[12,54]:[14];
  const widths=cols.length===3?[6,6,6]:cols.length===2?[9,9]:[18];
  const headings={ '1VAR':'STAT 1VAR',LIN:'STAT A+BX',QUAD:'STAT CX2',LOG:'STAT lnX',EXP:'STAT e^X',ABEXP:'STAT AB^X',POWER:'STAT AX^B',INV:'STAT 1/X'};
  const heading=headings[t.regressionType]||(t.paired?'STAT 2VAR':'STAT 1VAR');
  write(t.error||heading,0,0);
  if(!t.error&&global.FreshStatEditor?.rowCapacity(t)===t.rows.length)
   write((t.row+1)+'/'+t.rows.length,60,0);
  for(let c=0;c<cols.length;c++)write(cols[c]==='FREQ'?'F':cols[c],starts[c],6);
  const first=Math.max(0,Math.min(Math.max(0,t.rows.length-3),t.row-1));
  for(let n=0;n<3;n++){
   const index=first+n,row=t.rows[index];if(!row)continue;
   const y=12+n*6;
   write(index===t.row?'>':String(index+1).slice(-2),0,y);
   for(let c=0;c<cols.length;c++){
    const raw=index===t.row&&c===t.col?t.buffer:row[cols[c]];
    const str=raw===null?'':String(raw);
    const width=widths[c],part=str.length>width?str.slice(-width):str;
    write(part,starts[c],y,starts[c]+width*4);
    if(index===t.row&&c===t.col){
     const end=Math.min(W-1,starts[c]+Math.min(width,part.length)*4);
     for(let x=starts[c];x<=end;x++)pixel(x,y+6);
    }
   }
  }
  if(first>0)glyph('↑',88,0);
  if(first+3<t.rows.length)glyph('↓',92,0);
  return finish();
 }
 if(state.mode==='VECTOR'&&state.screen==='vector-parameter'&&state.vectorParameter){
  const p=state.vectorParameter;
  write('VECTOR Scalar',0,0);
  write('k x '+p.name,0,10);
  const value=String(p.buffer);
  write(value.slice(-22),Math.max(0,W-Math.min(22,value.length)*4),25);
  if(p.error)write(p.error.slice(-20),0,17);
  return finish();
 }
 if(state.mode==='VECTOR'&&['vector-table','vector-result','vector-scalar'].includes(state.screen)){
  if(state.screen==='vector-scalar'){
   write((state.vectorScalarInfo||'VECTOR Result').slice(0,23),0,0);
   const n=String(state.result||'0');
   write(n.slice(-23),Math.max(0,W-Math.min(23,n.length)*4),25);
   return finish();
  }
  const editing=state.screen==='vector-table';
  const e=editing?state.vectorEditor:state.vectorView;
  if(!e)return finish();
  const v=e.vector;
  write((editing?'EDIT ':'ANS ')+e.name+' '+v.dimension+'D',0,0);
  for(let i=0;i<v.dimension;i++){
   const y=8+i*8,selected=e.index===i;
   const raw=editing&&selected&&e.editing?e.buffer.slice(-17):gridNumber(v.data[i],17);
   write((selected?'>':' ')+['X','Y','Z'][i]+' =',0,y);
   write(raw,25,y);
   if(selected)for(let x=25;x<Math.min(W,25+Math.max(1,Math.min(18,raw.length))*4);x++)pixel(x,Math.min(H-1,y+6));
  }
  if(editing&&e.error)write(e.error.slice(-18),0,29);
  return finish();
 }
 if(state.mode==='MATRIX'&&state.screen==='matrix-parameter'&&state.matrixParameter){
  const p=state.matrixParameter;
  write('MATRIX '+p.operator,0,0);
  write(p.name+' '+(p.operator==='power'?'exponent':'scalar'),0,10);
  const value=String(p.buffer);
  write(value.slice(-22),Math.max(0,W-Math.min(22,value.length)*4),25);
  if(p.error)write(p.error.slice(-20),0,17);
  return finish();
 }
 if(state.mode==='MATRIX'&&['matrix-table','matrix-result','matrix-scalar'].includes(state.screen)){
  if(state.screen==='matrix-scalar'){
   write('MATRIX det',0,0);
   const value=String(state.result||'0');
   write(value.slice(-23),Math.max(0,W-Math.min(23,value.length)*4),25);
   return finish();
  }
  const editing=state.screen==='matrix-table';
  const e=editing?state.matrixEditor:state.matrixView;
  if(!e)return finish();
  const m=editing?e.matrix:e.matrix;
  const cwidth=m.cols===3?6:m.cols===2?9:19;
  const x0=m.cols===3?12:m.cols===2?18:12;
  const gap=m.cols===3?27:m.cols===2?42:0;
  write((editing?'EDIT ':'ANS ')+(editing?e.name:e.name)+' '+m.rows+'x'+m.cols,0,0);
  for(let row=0;row<m.rows;row++){
   const y=9+row*7;
   write(String(row+1),0,y);
   for(let col=0;col<m.cols;col++){
    const selected=row===e.row&&col===e.col;
    const number=editing&&selected&&e.editing?e.buffer.slice(-cwidth):gridNumber(m.data[row][col],cwidth);
    const cells=matrixNumber(number,x0+col*gap,y,cwidth);
    if(selected){
     const end=Math.min(W-1,x0+col*gap+Math.max(1,Math.min(cwidth,cells))*4-1);
     for(let x=x0+col*gap;x<=end;x++)pixel(x,Math.min(H-1,y+6));
    }
   }
  }
  const selectedValue=editing&&e.editing?e.buffer:gridNumber(m.data[e.row][e.col],23);
  if(m.rows<3||e.error)matrixNumber((e.error||selectedValue).slice(-23),0,25,23);
  return finish();
 }
 if(state.screen==='eqn-coeff'&&state.eqnEditor){
  const e=state.eqnEditor,cols=e.rows[0].length;
  const gap=cols===4?21:27,offset=cols===4?11:12;
  const names=e.rows[0].map(name=>name.charAt(0).toUpperCase());
  const key=e.rows[e.row][e.col];
  const value=e.editing?e.buffer:String(e.values[key]);
  const heading=e.error?'ERR '+e.error:'EQN '+key+'='+value;
  write(heading.slice(-23),0,0);
  for(let c=0;c<cols;c++)write(names[c],offset+c*gap,6);
  for(let r=0;r<e.rows.length;r++){
   const y=12+r*7,activeRow=e.rows[r];
   write(String(r+1),0,y);
   for(let c=0;c<activeRow.length;c++){
    const current=r===e.row&&c===e.col;
    const text=current?value:String(e.values[activeRow[c]]);
    const width=cols===4?4:5;
    write(text.slice(-width),offset+c*gap,y,Math.min(W,offset+c*gap+width*4));
    if(current){
     const limit=Math.min(W-1,offset+c*gap+Math.max(1,Math.min(width,text.length))*4-1);
     for(let xx=offset+c*gap;xx<=limit;xx++)pixel(xx,Math.min(H-1,y+6));
    }
   }
  }
  return finish();
 }
 if(state.screen==='eqn-result'&&state.eqnSession){
  const e=state.eqnSession,parts=e.solutions,count=parts.length;
  write('EQN '+e.type,0,0);
  if(count){
   const current=parts[e.index]||parts[0];
   const fmt=value=>global.FreshEquationExact?.numeric(value,state)??global.FreshEquation.format(value);
   if(state.math&&current.exact&&state.format!=='Fix'&&state.format!=='Sci'){
    // Natural MathIO: exact fractions and simple polynomial surds.
    write(current.label+' =',0,10);
    const exact=String(current.exact);
    write(exact.slice(-23),Math.max(0,W-Math.min(23,exact.length)*4),25);
    if(exact.length>23)glyph('<',0,19);
   }else if(current.complex){
    write(current.label+' = '+fmt(current.complex.re),0,10);
    const imag=current.complex.im;
    const imaginary=(imag<0?'-':'+')+fmt(Math.abs(imag))+'i';
    write(imaginary.slice(-23),Math.max(0,W-Math.min(23,imaginary.length)*4),25);
   }else{
    write(current.label+' =',0,10);
    const v=String(fmt(current.value));
    const start=Math.max(0,v.length-22);
    write(v.slice(start),Math.max(0,W-Math.min(v.length,22)*4),25);
   }
   if(count>1)write((e.index+1)+'/'+count,76,3);
  }else{
   write(e.status||'Math ERROR',0,12);
  }
  return finish();
 }
 if(state.screen==='prompt'&&state.flow){
  const f=state.flow,field=f.fields[f.index],menu=global.FreshMenuModel;
  const title=menu?menu.promptTitle(f.title):String(f.title).replace(/[^A-Za-z0-9 /-]/g,'').slice(0,22);
  const key=menu?menu.promptField(field):String(field.label).slice(0,20);
  write(title,0,0);
  write((f.index+1)+'/'+f.fields.length+' '+key.slice(0,18),0,9);
  const content=String(f.buffer||'');
  const cursor=Math.max(0,Math.min(content.length,f.cursor??content.length));
  const start=Math.max(0,Math.min(cursor-22,content.length-23));
  write(content.slice(start,start+23),0,18);
  if(f.editing&&!(field.choices||['op','operator','kind','variable'].includes(field.id))){
   const x=Math.max(0,Math.min(92,(cursor-start)*4));
   for(let yy=17;yy<=23;yy++)pixel(x,yy);
  }
  write((state.info||((field.choices||['op','operator','kind','variable'].includes(field.id))?'ARROWS CHOOSE  = OK':'= NEXT  AC BACK')).slice(0,23),0,25);
  return finish();
 }
 if(state.screen==='table-grid'&&state.tableData){
  const t=state.tableData,cols=t.columns,dual=t.dual;
  const positions=dual?[0,32,64]:[0,49],width=dual?7:11;
  function cell(value,limit){
   const text=global.FreshTable.format(value,state);
   if(text.length<=limit)return text;
   const compact=text.replace('×10^','e');
   if(compact.length<=limit)return compact;
   const fitted=gridNumber(value,limit);
   return state.decimalSeparator==='comma'?fitted.replace('.',','):fitted;
  }
  for(let c=0;c<cols.length;c++){
   write(cols[c],positions[c],0);
  }
  // Two consecutive rows plus a synchronized full-value inspection line.
  const top=Math.max(0,Math.min(t.rows.length-2,t.row-1));
  for(let ri=top;ri<Math.min(t.rows.length,top+2);ri++){
   const y=8+(ri-top)*8,row=t.rows[ri];
   const values=[row.x,row.f,...(dual?[row.g]:[])];
   for(let c=0;c<cols.length;c++){
    const value=cell(values[c],width);
    write(value,positions[c],y,positions[c]+width*4);
    if(ri===t.row&&c===t.col){
     const maxX=Math.min(W-1,positions[c]+Math.min(width,Math.max(1,value.length))*4-1);
     for(let x=positions[c];x<=maxX;x++)pixel(x,y+6);
    }
   }
  }
  const prefix=(t.row+1)+'/'+t.rows.length+' '+['X','F','G'][t.col]+'=';
  write(prefix+cell(global.FreshTable.active(t),23-prefix.length),0,25);
  return finish();
 }
 if(state.screen==='constant-code'&&state.constantCode){
  write('CONSTANT',0,0);
  write('Number 01-40?',0,10);
  const editor=state.constantCode;
  write((editor.buffer||'_')+(editor.buffer.length===1?'_':''),80,25);
  if(editor.error)write(editor.error.slice(0,22),0,18);
  return finish();
 }
 if(state.screen==='flow-result'){
  const stat=state.mode==='STAT'&&global.FreshStatRegression;
  const output=state.outputLines||[],page=state.outputPage||0;
  const lines=stat?output.map(stat.lcdLine):output;
  const pan=global.FreshViewport.scrollLine(lines,page,state.viewport?.flowX||0);
  for(let i=0;i<3;i++)(stat?writeStat:write)(pan.lines[i]||'',0,7+i*8);
  // Horizontal scrolling never changes which three output rows are shown.
  if(pan.left)glyph('<',0,25);
  if(pan.right)glyph('>',91,25);
  if((page+1)*3<lines.length)write('>',91,0);
  if(page>0)write('<',87,0);
  return finish();
 }
 // REA-009: render editable mathematical templates in two dimensions.
 const expression=state.editor;
 // Labels decorate intact source spans. Editing inside a span exposes the
 // underlying expression and preserves the original cursor coordinates.
 function linearInput(){
  const raw=state.input||'',cursor=state.cursor??raw.length;
  let text='',caret=cursor;
  for(let i=0;i<raw.length;){
   const tag=expression?.root?.[i]?.lcdToken;
   const token=tag&&raw.startsWith(tag.source,i)?tag:
    raw.startsWith('pi',i)?{source:'pi',label:'π'}:null;
   if(token&&(state.screen==='result'||cursor<=i||cursor>=i+token.source.length)){
    // Bitmap-only models use the catalog code for unsupported glyphs.
    const label=token.code&&!collect?.vectorText&&
     [...token.label].some(c=>!HI_FONT[c]&&!'₀₁₂'.includes(c))?'CONST'+token.code:token.label;
    const shown=label+(token.approximate?' ≈':'');
    if(cursor>i)caret+=shown.length-token.source.length;
    text+=shown;i+=token.source.length;
   }else{const c=raw[i++];text+=c==='*'?'×':c}
  }
  return {text,caret,changed:text.length!==raw.length};
 }
 const linearModes=['STAT','BASE-N','MATRIX','VECTOR'];
 const hasCalculus=expression&&expression.root.some(node=>['derivative','integral','summation'].includes(node.type));
 const structured=expression&&!linearModes.includes(state.mode)&&
  (state.math||hasCalculus)&&expression.root.some(node=>node.type!=='char');
 const fieldNames={fraction:['numerator','denominator'],mixed:['integer','numerator','denominator'],
  power:['exponent'],squareRoot:['radicand'],cubeRoot:['radicand'],nthRoot:['index','radicand'],logBase:['base','argument'],
  derivative:['expression','at'],integral:['expression','lower','upper'],
  summation:['expression','lower','upper']};
 function measureSeq(nodes){return nodes.reduce((width,node)=>width+measureNode(node),0)}
 function measureNode(node){
  if(node.type==='char')return 4;
  const p=node.parts;
  const measureField=name=>Math.max(6,measureSeq(p[name]||[]));
  if(node.type==='fraction')return Math.max(measureField('numerator'),measureField('denominator'))+4;
  if(node.type==='mixed')return measureField('integer')+Math.max(measureField('numerator'),measureField('denominator'))+8;
  if(node.type==='power')return measureField('exponent')+2;
  if(node.type==='exp10')return measureField('exponent')+13;
  if(node.type==='recurring')return measureField('period')+2;
  if(node.type==='squareRoot'||node.type==='cubeRoot')return measureField('radicand')+8;
  if(node.type==='nthRoot')return measureField('index')+measureField('radicand')+9;
  if(node.type==='logBase')return 14+measureField('base')+measureField('argument');
  if(!state.math&&node.type==='derivative')return 28+measureField('expression')+measureField('at');
  if(!state.math&&(node.type==='integral'||node.type==='summation'))
   return 20+measureField('expression')+measureField('lower')+measureField('upper');
  if(node.type==='derivative')return 20+measureField('expression')+measureField('at');
  if(node.type==='integral'||node.type==='summation')return 21+
   Math.max(measureField('upper'),measureField('lower'))+measureField('expression');
  return 4;
 }
 // On result screens, flat fractions and sums can share the upper
 // 14 pixels. Keep the normal editable layout for nested expressions.
 const compact=structured&&state.math&&state.screen==='result'&&
  expression.root.every(n=>n.type==='char'||(
   ['fraction','summation','integral','derivative'].includes(n.type)&&
   Object.entries(n.parts).every(([key,field])=>field.every(child=>child.type==='char'||
    (key==='expression'&&child.type==='power'&&child.parts.exponent.every(v=>v.type==='char'))))));
 const tight=compact&&measureSeq(expression.root)>W-1;
 function drawSeq(nodes,x,baseline,path,cursorOn){
  const active=cursorOn&&expression.path.length===path.length&&expression.path.every((p,i)=>p.index===path[i].index&&p.field===path[i].field);
  for(let i=0;i<=nodes.length;i++){
   if(active&&expression.offset===i){
    for(let yy=baseline-3;yy<=baseline+5;yy++)pixel(x,yy);
   }
   if(i===nodes.length)break;
   const node=nodes[i],w=measureNode(node);
   if(node.type==='char'){
    if(state.screen==='result'&&node.value==='p'&&nodes[i+1]?.value==='i'){
     glyph('π',x,baseline);i++;x+=4;
    }else if(compact&&path.at(-1)?.field==='expression'&&node.value==='^'&&['2','3'].includes(nodes[i+1]?.value)&&
       !/[0-9.]/.test(nodes[i+2]?.value||'')){
     glyph(nodes[++i].value,x+1,1);if(!tight)x+=4;
    }else glyph(node.value==='*'?'×':node.value,x,baseline);
   }else{
    const p=node.parts,drawField=(field,xx,yy)=>{
     const sub=p[field]||[];
     if(!sub.length)placeholder(xx,yy);
     return drawSeq(sub,xx,yy,[...path,{index:i,field}],cursorOn);
    };
    if(!state.math&&['derivative','integral','summation'].includes(node.type)){
     const prefix=node.type==='derivative'?'d/dx(':
      node.type==='integral'?'∫(':'Σ(';
     for(let k=0;k<prefix.length;k++)glyph(prefix[k],x+k*4,baseline);
     let at=x+prefix.length*4;
     const order=node.type==='derivative'?['expression','at']:['expression','lower','upper'];
     for(let k=0;k<order.length;k++){
      const name=order[k];drawField(name,at,baseline);
      at+=Math.max(6,measureSeq(p[name]||[]));
      glyph(k===order.length-1?')':',',at,baseline);at+=4;
     }
    }else if(node.type==='fraction'){
     const widest=w-4,a=measureSeq(p.numerator),b=measureSeq(p.denominator);
     drawField('numerator',x+2+Math.floor((widest-a)/2),compact?1:baseline-10);
     const bar=compact?7:baseline-3;
     mathLine(x,bar,x+w-1,bar);
     drawField('denominator',x+2+Math.floor((widest-b)/2),compact?8:baseline+1);
    }else if(node.type==='mixed'){
     drawField('integer',x,baseline);
     const shift=Math.max(6,measureSeq(p.integer))+4;
     const span=w-shift,a=measureSeq(p.numerator),b=measureSeq(p.denominator);
     drawField('numerator',x+shift+Math.floor((span-a)/2),baseline-10);
     mathLine(x+shift-1,baseline-3,x+w-1,baseline-3);
     drawField('denominator',x+shift+Math.floor((span-b)/2),baseline+1);
    }else if(compact&&node.type==='derivative'){
     glyph('d',x+2,1);mathLine(x,7,x+8,7);
     write('dx',x,8);drawField('expression',x+11,6);
     const at=x+11+Math.max(6,measureSeq(p.expression));
     mathLine(at,1,at,13);write('x=',at+1,8);drawField('at',at+9,8);
    }else if(node.type==='derivative'){
     glyph('d',x,baseline-5);glyph('/',x+4,baseline-5);
     glyph('d',x+8,baseline-5);glyph('x',x+12,baseline-5);
     drawField('expression',x+16,baseline);
     const at=x+16+Math.max(6,measureSeq(p.expression));
     glyph('|',at-3,baseline+7);drawField('at',at,baseline+7);
    }else if(node.type==='integral'||node.type==='summation'){
     // Full-height calculus signs align visually with their bounds.
      if(node.type==='integral'){
       if(compact){
        mathLine(x+5,2,x+4,1);mathLine(x+4,1,x+3,2);
        mathLine(x+3,2,x+2,12);mathLine(x+2,12,x+1,13);mathLine(x+1,13,x,12);
       }else{
       mathLine(x+4,baseline-10,x+3,baseline-11);
       mathLine(x+3,baseline-11,x+2,baseline-10);
       mathLine(x+2,baseline-10,x+2,baseline+8);
       mathLine(x+2,baseline+8,x+1,baseline+9);
       mathLine(x+1,baseline+9,x,baseline+8);
       }
      }else{
       const top=compact?2:baseline-10,bottom=compact?13:baseline+8,mid=compact?7:baseline-1;
       mathLine(x+5,top,x,top);
       mathLine(x,top,x+4,mid);
       mathLine(x+4,mid,x,bottom);
       mathLine(x,bottom,x+5,bottom);
      }
     const span=Math.max(Math.max(6,measureSeq(p.lower)),Math.max(6,measureSeq(p.upper)));
     drawField('upper',x+6,compact?1:baseline-12);
     drawField('lower',x+6,compact?8:baseline+7);
     const expressionX=x+(tight?7:13)+span;
     const end=drawField('expression',expressionX,compact&&node.type==='integral'?6:baseline);
     if(node.type==='integral'){
      const dx=Math.max(expressionX+6,end);
      write('dx',dx,compact?6:baseline);
      if(tight)x=dx+8-w;
     }
    }else if(node.type==='power'){
     drawField('exponent',x+2,compact?1:baseline-8);
     if(tight)x+=measureSeq(p.exponent)+1-w;
    }else if(node.type==='exp10'){
     glyph('×',x,baseline);glyph('1',x+4,baseline);glyph('0',x+8,baseline);
     drawField('exponent',x+13,baseline-8);
    }else if(node.type==='recurring'){
     drawField('period',x+1,baseline);
     mathLine(x,baseline-3,x+w-1,baseline-3);
    }else if(node.type==='logBase'){
     glyph('l',x,baseline);glyph('o',x+4,baseline);glyph('g',x+8,baseline);
     drawField('base',x+11,baseline+6);
     drawField('argument',x+14+Math.max(6,measureSeq(node.parts.base)),baseline);
    }else if(node.type==='squareRoot'||node.type==='cubeRoot'||node.type==='nthRoot'){
     const nth=node.type==='nthRoot',prefix=nth?9:7;
     if(node.type==='cubeRoot')glyph('3',x,baseline-9);
     if(nth)drawField('index',x,baseline-10);
     const x0=x+prefix-5;
     // Smooth high-resolution square-root hook, stem and overbar.
     fineStroke(x0,baseline+2,x0+1,baseline+3);
     fineStroke(x0+1,baseline+3,x0+2,baseline+2);
     fineStroke(x0+2,baseline+2,x+prefix-1,baseline-7);
     fineStroke(x+prefix-1,baseline-7,x+w-1,baseline-7);
     drawField('radicand',x+prefix,baseline);
    }
   }
   x+=w;
  }
  return x;
 }
 function drawStructured(visibleCursor,baseline){
  const nodes=expression.root,view=state.viewport||{},offset=view.inputX||0,vertical=view.inputY||0;
  const layout=global.FreshViewport.layout(expression,baseline,!state.math);
  if(compact){
   if(collect)collect.compactInput=true;
   const left=tight&&!view.manualPan?0:offset;
   const end=drawSeq(nodes,-left,5,[],false);
   if(left>0)glyph('<',0,14);
   if(end>W-1)glyph('>',91,14);
   return;
  }
  drawSeq(nodes,-offset,baseline-vertical,[],visibleCursor);
  if(offset>0)glyph('<',0,25);
  if(layout.width-offset>W-1)glyph('>',91,25);
  if(layout.minY-vertical<0)glyph('↑',87,0);
  if(layout.maxY-vertical>26)glyph('↓',91,0);
 }

 if(state.screen==='error'){
  if(state.sumLimit)write('Sum limit: '+state.sumLimit+' terms',0,0);
  write(state.error||'Math ERROR',0,9);write('AC:CANCEL',0,20);write('< >:GOTO',51,20);return finish()}
 function drawTypedResult(presentation){
  const item=presentation&&presentation.chosen;
  if(state.math){
   // The bitmap LCD also serves complex results in the enhanced build.
   const source=String(state.result||'');
   const sci=/^([+-]?\d+(?:[.,]\d+)?)(?:×10\^|[eE])([+-]?\d+)(i?)$/.exec(source);
   if(sci){
    const body=sci[1]+'×10',x=W-4*(body.length+sci[2].length+sci[3].length);
    if(x>=0){
     write(body,x,25);write(sci[2],x+body.length*4,18);
     if(sci[3])glyph('i',W-4,25);
     return true;
    }
   }
   const ratio=/^([+-]?\d*)(√\d+|π)\/(\d+)$/.exec(source);
   if(ratio){
    const radical=ratio[2][0]==='√',digits=radical?ratio[2].slice(1):ratio[2];
    const width=4*(ratio[1].length+digits.length)+(radical?6:0);
    const span=Math.max(width,4*ratio[3].length)+2;
    if(span<W){
     const start=W-span-1,x=start+Math.floor((span-width)/2);
     write(ratio[1],x,16);
     const left=x+ratio[1].length*4;
     if(radical){
      mathLine(left,19,left+2,21);mathLine(left+2,21,left+5,15);
      mathLine(left+5,15,x+width-1,15);
     }
     write(digits,left+(radical?6:0),16);
     mathLine(start,22,start+span-1,22);
     write(ratio[3],start+Math.floor((span-4*ratio[3].length)/2),24);
     return true;
    }
   }
  }
  if(!item||!['fraction','mixed','pi','surd','engineering','recurring'].includes(item.kind))return false;
  if(item.kind==='recurring'){
   const prefix=String(item.initial||''),period=String(item.period||'');
   const all=prefix+period;if(all.length>23)return false;
   const x=Math.max(0,W-all.length*4);
   write(all,x,25);
   mathLine(x+prefix.length*4,23,x+all.length*4-2,23);
   return true;
  }
  if(item.kind==='fraction'||item.kind==='mixed'){
   const n=String(item.numerator),d=String(item.denominator);
   // Long fractions remain recoverable as a horizontally pannable linear form.
   if((item.text||'').length>22)return false;
   const integer=item.kind==='mixed'?String(item.integer):'';
   const numberWidth=integer?integer.length*4+4:0;
   const width=Math.max(n.length,d.length)*4+2;
   const start=Math.max(0,W-numberWidth-width-1);
   if(integer)write(integer,start,23);
   const x=start+numberWidth;
   write(n,x+Math.max(0,Math.floor((width-n.length*4)/2)),15);
   mathLine(x,21,x+width-1,21);
   write(d,x+Math.max(0,Math.floor((width-d.length*4)/2)),24);
   return true;
  }
  const text=String(item.text);
  if(text.length>23)return false;
  write(text.slice(-24),Math.max(0,W-Math.min(text.length,24)*4),25);
  return true;
 }
 if(state.screen==='result'){
  const {text:input}=linearInput(),view=state.viewport||{};
  if(state.multiStatements&&state.multiStatements.index<state.multiStatements.parts.length-1)
   write('D',91,0);
  if(structured){
   const scientificInput=!collect?.vectorText&&state.mode==='CMPLX'&&state.math&&expression.root.some(n=>n.type==='exp10');
   drawStructured(false,scientificInput?13:8);
  }
  else {
   const start=Math.max(0,Math.min(Math.floor((view.inputX||0)/4),Math.max(0,input.length-23)));
   write(input.slice(start,start+23),0,8);
   if(start>0)glyph('<',0,15);
   if(start+23<input.length)glyph('>',91,15);
  }
  const result=String(state.result||'0');
  if(state.mode==='CMPLX'&&result.includes('×10^')){
   const at=1+result.slice(1).search(/(?<![eE^])[+\-∠]/);
   const parts=state.math?(at>0&&powerWidth(result)>23?
    [result.slice(0,at),result.slice(at)]:[result]):state.complexResultLines;
   if(parts?.length&&parts.every(part=>powerWidth(part)<=24)){
    parts.forEach((part,i)=>writePowers(part,state.math?W-4*powerWidth(part):0,
     25-8*(parts.length-1-i),parts.length===1?4:1));
    return finish();
   }
  }
  // Break at component boundaries, never at the sign of an exponent.
  if(result.length>23){
   const kind=state.resultPresentation?.chosen?.kind;
   let pair;
   if(kind==='coordinate')pair=result.split('  ');
   if(kind==='complex'&&state.math){
    const at=1+result.slice(1).search(/(?<![eE^])[+\-∠]/);
    if(at>0)pair=[result.slice(0,at),result.slice(at)];
   }
   if(pair?.length===2&&pair.every(s=>s.length<=23)){
    pair.forEach((s,i)=>write(s,W-4*s.length,17+i*8));
    return finish();
   }
  }
  if(state.mode==='CMPLX'&&!state.math&&
      Array.isArray(state.complexResultLines)&&state.complexResultLines.length===2){
    // LineIO displays rectangular real/imaginary or polar radius/angle as two lines.
    const parts=state.complexResultLines;
    write(parts[0].slice(0,23),0,17);
    write(parts[1].slice(0,23),0,25);
    if(parts[0].length>23||parts[1].length>23)glyph('>',91,24);
    return finish();
   }
   if(!drawTypedResult(state.resultPresentation)){
   if(result.length>23){
    const start=Math.max(0,Math.min(view.resultX||0,result.length-23));
    write(result.slice(start,start+23),0,25);
    if(start>0)glyph('<',0,19);
    if(start+23<result.length)glyph('>',91,19);
   }else write(result.slice(-24),Math.max(0,W-Math.min(result.length,24)*4),25);
  }
  return finish();
 }
 if(structured){drawStructured(true,12);if(state.info)write(state.info.slice(-23),0,25);return finish()}
 const {text:input,caret:cursor,changed}=linearInput();
 const visible=23,start=changed?Math.max(0,cursor-visible):Math.max(0,Math.min(Math.floor((state.viewport?.inputX||0)/4),Math.max(0,input.length-visible)));
 const piece=input.slice(start,start+visible);
 write(piece,0,8);const caret=(cursor-start)*4;
 if(caret>=0&&caret<W)for(let yy=8;yy<15;yy++)pixel(caret,yy);
 if(start>0)glyph('<',0,20);
 if(input.length>start+visible)glyph('>',91,20);
 if(state.info)write(state.info.slice(-23),0,25);
 return finish();
}
// Reuse the legacy renderer's *complete* glyph layout for crisp typography
// across MODE, EQN, STAT, TABLE, MATRIX, VECTOR, prompts and ordinary input.
function getTextRuns(state){
 const output={textRuns:[]};
 rasterize(state,output);
 return output.textRuns;
}
// CAL-016: the enhanced renderer suppresses bitmap letters, so typing
// often leaves the underlying 192x62 geometry unchanged. Cache the expanded
// RGBA image per canvas and restore it before EVERY vector text repaint.
const rgbaCache=new WeakMap();
// PERF-004: reuse the small logical and high-resolution mono framebuffers.
// Canvas-scoped storage avoids cross-canvas mutation and stale image references.
const rasterCache=new WeakMap();
function draw(canvas,state,collect=null){
 if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
 const scale=5,w=HI_W*scale,h=HI_H*scale;
 if(canvas.width!==w||canvas.height!==h){
  canvas.width=w;canvas.height=h;rgbaCache.delete(canvas);rasterCache.delete(canvas);
 }
 let workspace=rasterCache.get(canvas);
 if(!workspace){
  workspace={coarse:new Uint8Array(W*H),hi:new Uint8Array(HI_W*HI_H)};
  rasterCache.set(canvas,workspace);
 }
 const pixels=rasterize(state,collect,workspace);
 // REA-020: Contrast adjusts the LCD ink shade, never the logical pixel raster.
 // Level 5 preserves the approved web-only golden-frame colors exactly.
 const level=Math.max(0,Math.min(9,Number.isFinite(Number(state.contrast))?Number(state.contrast):5));
 const defaultInk=[29,40,34], paleInk=[135,151,134], darkInk=[7,17,12];
 const anchor=level<=5?paleInk:defaultInk, target=level<=5?defaultInk:darkInk;
 const t=level<=5?level/5:(level-5)/4;
 const ink=defaultInk.map((_,i)=>Math.round(anchor[i]+(target[i]-anchor[i])*t));
 const paper=[215,230,215];
 const cached=rgbaCache.get(canvas);
 const inkCode=ink.join(',');
 const reuse=!!cached&&cached.ctx===ctx&&cached.width===w&&
  cached.height===h&&cached.pixels.length===pixels.length;
 if(reuse&&cached.inkCode===inkCode){
  // PERF-006: update the persistent RGBA image and track the bounding box
  // of changed logical LCD pixels for a partial Canvas upload.
  const data=cached.image.data;
  let minX=HI_W,minY=HI_H,maxX=-1,maxY=-1;
  for(let i=0;i<pixels.length;i++){
   if(cached.pixels[i]===pixels[i])continue;
   cached.pixels[i]=pixels[i];
   const y=Math.floor(i/HI_W),x=i-y*HI_W,color=pixels[i]?ink:paper;
   if(x<minX)minX=x;if(x>maxX)maxX=x;
   if(y<minY)minY=y;if(y>maxY)maxY=y;
   for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){
    const offset=(((y*scale+dy)*w)+(x*scale+dx))*4;
    data[offset]=color[0];data[offset+1]=color[1];
    data[offset+2]=color[2];data[offset+3]=255;
   }
  }
  // The enhanced renderer overlays vector text and MathIO geometry, so its
  // next frame MUST restore the entire clean background even when no pixels
  // changed. An authentic bitmap frame needs only its changed rectangles.
  if(collect?.vectorText===true){
   ctx.putImageData(cached.image,0,0);
   cached.overlayPending=true;
  }else if(cached.overlayPending){
   // A prior enhanced pass may have drawn vector glyphs on top of the
   // bitmap; one full restore is required on return to authentic mode.
   ctx.putImageData(cached.image,0,0);
   cached.overlayPending=false;
  }else if(maxX>=minX){
   ctx.putImageData(cached.image,0,0,minX*scale,minY*scale,
    (maxX-minX+1)*scale,(maxY-minY+1)*scale);
  }
  return;
 }
 const img=reuse?cached.image:ctx.createImageData(w,h);
 for(let y=0;y<HI_H;y++)for(let x=0;x<HI_W;x++){
  const color=pixels[y*HI_W+x]?ink:paper;
  for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){
   const i=((y*scale+dy)*w+(x*scale+dx))*4;
   img.data[i]=color[0];img.data[i+1]=color[1];
   img.data[i+2]=color[2];img.data[i+3]=255;
  }
 }
 rgbaCache.set(canvas,{ctx,width:w,height:h,inkCode,image:img,
  pixels:reuse?(cached.pixels.set(pixels),cached.pixels):pixels.slice(),
  overlayPending:collect?.vectorText===true});
 ctx.putImageData(img,0,0)
}
const API=Object.freeze({width:HI_W,height:HI_H,layoutWidth:W,layoutHeight:H,fontWidth:7,fontHeight:11,rasterize,getTextRuns,draw,FONT,highFont:HI_FONT,mathGlyphs:MATH_GLYPHS});global.FreshLCD=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
