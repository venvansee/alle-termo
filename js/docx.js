/* Alle Termos — Leitura e escrita de arquivos Word (.docx): abre o modelo, troca os {{campos}} e gera o arquivo. */
/* ======================= ZIP (docx) ======================= */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
async function inflateRaw(u){const ds=new DecompressionStream('deflate-raw');const s=new Blob([u]).stream().pipeThrough(ds);return new Uint8Array(await new Response(s).arrayBuffer())}
async function unzip(u){
 const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;
 while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('Arquivo .docx inválido');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];
 for(let i=0;i<n;i++){
  const method=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
  const name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
  const lnl=dv.getUint16(lo+26,true),lxl=dv.getUint16(lo+28,true);const st=lo+30+lnl+lxl;
  const raw=u.subarray(st,st+cs);
  out.push({name,data:method===8?await inflateRaw(raw):raw.slice()});
  p+=46+nl+xl+cl;
 }
 return out;
}
function zip(files){
 const enc=new TextEncoder();const parts=[],cent=[];let off=0;
 for(const f of files){
  const nm=enc.encode(f.name),d=f.data,c=crc32(d);
  const h=new Uint8Array(30+nm.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x0800,true);v.setUint16(8,0,true);v.setUint16(10,0,true);v.setUint16(12,0x21,true);
  v.setUint32(14,c,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,nm.length,true);h.set(nm,30);
  parts.push(h,d);
  const ch=new Uint8Array(46+nm.length),w=new DataView(ch.buffer);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x0800,true);w.setUint16(14,0x21,true);
  w.setUint32(16,c,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,nm.length,true);w.setUint32(42,off,true);ch.set(nm,46);
  cent.push(ch);off+=h.length+d.length;
 }
 const cs=cent.reduce((a,b)=>a+b.length,0);const e=new Uint8Array(22),ev=new DataView(e.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,cs,true);ev.setUint32(16,off,true);
 return new Blob([...parts,...cent,e],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
/* ======================= MODELOS ======================= */
const TPL_NAMES={termo:'Termo de Adesão',procuracao:'Procuração (Anexo I)'};
const tplB64=k=>((CONFIG.templates||{})[k]&&CONFIG.templates[k].b64)||DEFAULT_TPL[k];
const TPLCACHE={};
async function getTpl(k){
 const b=tplB64(k);if(TPLCACHE[k]&&TPLCACHE[k].b===b)return TPLCACHE[k];
 const files=await unzip(b64ToBytes(b));const docf=files.find(f=>f.name==='word/document.xml');
 if(!docf)throw new Error('Modelo sem word/document.xml');
 const xml=new TextDecoder().decode(docf.data).replace('[(11) 00000-0000]','{{alle_whatsapp}}').replace('[atendimento@alleenergia.com.br]','{{alle_email}}');
 const t={b,files,xml,html:docxToHtml(xml),keys:[...new Set((xml.match(/\{\{\s*[\w]+\s*\}\}/g)||[]).map(s=>s.replace(/[{}\s]/g,'')))]};
 TPLCACHE[k]=t;return t;
}
function docxToHtml(xml){
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 const body=[...doc.getElementsByTagName('*')].find(n=>n.localName==='body');
 const kids=n=>[...n.childNodes].filter(c=>c.nodeType===1);
 const para=p=>{
  let style='';const pPr=kids(p).find(c=>c.localName==='pPr');
  if(pPr){const ps=kids(pPr).find(c=>c.localName==='pStyle');if(ps)style=ps.getAttribute('w:val')||''}
  let h='';
  for(const r of p.getElementsByTagName('*')){
   if(r.parentNode&&(r.parentNode.localName==='tabs'||r.parentNode.localName==='pPr'))continue;
   if(r.localName==='t'){const rpr=[...r.parentNode.childNodes].find(c=>c.localName==='rPr');
    const b=rpr&&[...rpr.childNodes].some(c=>c.localName==='b'&&c.getAttribute('w:val')!=='false');
    const tx=esc(r.textContent);h+=b?`<b>${tx}</b>`:tx}
   else if(r.localName==='br')h+='<br>';else if(r.localName==='tab')h+=' &nbsp; ';
  }
  if(!h.trim())return '';
  if(/Heading|Titulo|Título/i.test(style))return `<h2>${h}</h2>`;
  if(/Title/i.test(style))return `<p class="title">${h}</p>`;
  return `<p>${h}</p>`;
 };
 const walk=n=>kids(n).map(c=>{
  if(c.localName==='p')return para(c);
  if(c.localName==='tbl'){
   const rows=kids(c).filter(x=>x.localName==='tr').map(tr=>'<tr>'+kids(tr).filter(x=>x.localName==='tc').map(tc=>'<td>'+walk(tc).replace(/<\/?p>/g,m=>m==='</p>'?'<br>':'').replace(/(<br>)+$/,'')+'</td>').join('')+'</tr>').join('');
   return `<table>${rows}</table>`;
  }
  if(c.localName==='sdt'){const ct=kids(c).find(x=>x.localName==='sdtContent');return ct?walk(ct):''}
  return '';
 }).join('');
 let html=walk(body);
 // primeira tabela costuma ser o cabeçalho com a logo
 html=html.replace(/\{\{\s*(\w+)\s*\}\}/g,'<span class="ph" data-f="$1"></span>');
 return html;
}
const RPR_AFTER=['u','effect','bdr','shd','fitText','vertAlign','rtl','cs','em','lang','eastAsianLayout','specVanish','oMath'];
function addHighlight(rpr){
 if(!rpr)return '<w:rPr><w:highlight w:val="yellow"/></w:rPr>';
 let pos=rpr.lastIndexOf('</w:rPr>');
 for(const t of RPR_AFTER){const i=rpr.search(new RegExp('<w:'+t+'[ />]'));if(i>=0&&i<pos)pos=i}
 return rpr.slice(0,pos)+'<w:highlight w:val="yellow"/>'+rpr.slice(pos);
}
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function fillXml(xml,vals,status){
 return xml.replace(/<w:r(?: [^>]*)?>(<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*<\/w:rPr>)?<w:t(?: [^>]*)?>([^<]*\{\{[^<]*)<\/w:t><\/w:r>/g,(m,rpr,text)=>{
  return text.split(/(\{\{\s*\w+\s*\}\})/).filter(s=>s!=='').map(seg=>{
   const mm=seg.match(/^\{\{\s*(\w+)\s*\}\}$/);let tx=seg,hl=false;
   if(mm){const k=mm[1];const v=(vals[k]||'').trim();const st=status[k];
    if(!v){tx='[PREENCHER: '+fieldLabel(k)+']';hl=true}else{tx=v;hl=(st==='revisar')}}
   return `<w:r>${hl?addHighlight((rpr||'').replace(/<w:highlight [^>]*\/>/g,'')||null):(rpr||'').replace(/<w:highlight [^>]*\/>/g,'')}<w:t xml:space="preserve">${xesc(tx)}</w:t></w:r>`;
  }).join('');
 });
}
async function buildDocx(k,vals,status){
 const t=await getTpl(k);const xml=fillXml(t.xml,fullVals(vals),fullSt(status));
 return zip(t.files.map(f=>f.name==='word/document.xml'?{name:f.name,data:new TextEncoder().encode(xml)}:f));
}
const XLABEL={alle_whatsapp:'WhatsApp de atendimento da Alle (Configurações)',alle_email:'E-mail de atendimento da Alle (Configurações)'};
const fieldLabel=k=>XLABEL[k]||(FIELDS.find(f=>f.k===k)||{label:k.replace(/_/g,' ')}).label;
const fullVals=v=>Object.assign({},v,{alle_whatsapp:CONFIG.alle_whatsapp||'',alle_email:CONFIG.alle_email||''});
const fullSt=st=>Object.assign({},st,{alle_whatsapp:'ok',alle_email:'ok'});
async function allFields(){
 const keys=new Set();for(const k of ['termo','procuracao']){try{(await getTpl(k)).keys.forEach(x=>keys.add(x))}catch(e){}}
 const list=FIELDS.filter(f=>keys.has(f.k)||!keys.size);
 keys.forEach(k=>{if(!FIELDS.find(f=>f.k===k)&&!k.startsWith('alle_'))list.push({k,label:k.replace(/_/g,' ').replace(/^\w/,c=>c.toUpperCase()),src:'Manual'})});
 return list;
}
