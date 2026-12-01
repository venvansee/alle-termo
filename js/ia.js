/* Alle Termos — Leitura da CNH e da fatura pela IA (passa pela função "extrair" do servidor). */
/* ======================= IA (Claude) ======================= */
async function fileToBlock(f){
 if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){
  const b=bytesToB64(new Uint8Array(await f.arrayBuffer()));
  return {type:'document',source:{type:'base64',media_type:'application/pdf',data:b}};
 }
 const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Não consegui abrir a imagem '+f.name+' (formatos: JPG, PNG, WEBP ou PDF).'));i.src=URL.createObjectURL(f)});
 const max=2000,sc=Math.min(1,max/Math.max(img.width,img.height));
 const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
 c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 return {type:'image',source:{type:'base64',media_type:'image/jpeg',data:c.toDataURL('image/jpeg',.88).split(',')[1]}};
}
const PROMPT=`Você é um extrator de dados de documentos brasileiros para um termo de adesão de energia.
Você recebe a CNH (ou RG) do cliente e a fatura de energia elétrica (layout varia por distribuidora).
Regras:
- NUNCA invente. Se um dado não aparece ou está ilegível, use null.
- Para cada campo informe "confianca": "alta" (lido com clareza), "media" (provável, conferir) ou "baixa" (parcialmente ilegível).
- Em "obs" explique em poucas palavras quando confiança não for alta (ex.: "último dígito borrado").
- tipo_cliente: "PF" se o titular da fatura é pessoa física, "PJ" se é empresa/consórcio/condomínio/associação (tem CNPJ ou razão social).
- Se PF: nome_cliente e cpf_cnpj vêm da CNH (se não houver CNH legível, use o titular da fatura com confiança "media"); representante_legal = null.
- Se PJ: nome_cliente = razão social do titular da fatura; cpf_cnpj = CNPJ do titular; representante_legal = "NOME DA CNH, CPF 000.000.000-00" (a pessoa da CNH representa a empresa).
- Documento MASCARADO (com * ou X, ex.: 51.776.***/****-**) NÃO é válido: devolva valor null, e em obs escreva "Mascarado na fatura: <como aparece> — pedir o número completo ao cliente".
- numero_uc: número da instalação / unidade consumidora (UC) da fatura. conta_contrato: conta contrato, nº do cliente ou código do cliente, se existir separado.
- endereco_completo: endereço da unidade consumidora na fatura, no formato "Logradouro, número, complemento - Bairro, Cidade/UF, CEP 00000-000".
- cidade: "Cidade/UF" da unidade consumidora.
- distribuidora: nome comercial (ex.: Enel SP, CPFL Paulista, Neoenergia Cosern, Light, Cemig, Equatorial, Energisa...).
- consumo_kwh: consumo faturado do mês de referência em kWh (número). consumo_medio_kwh: média do histórico de consumo exibido na fatura (número), se houver.
- Formate CPF como 000.000.000-00 e CNPJ como 00.000.000/0000-00. Datas como DD/MM/AAAA.
- Em "avisos" liste problemas: documento ilegível, titular da fatura diferente do nome da CNH, CNH vencida, fatura de outro tipo, etc.
Responda SOMENTE com JSON válido, sem texto antes ou depois, neste formato:
{"tipo_cliente":"PF","campos":{"nome_cliente":{"valor":null,"confianca":"alta","obs":""},"cpf_cnpj":{...},"representante_legal":{...},"data_nascimento":{...},"endereco_completo":{...},"numero_uc":{...},"conta_contrato":{...},"distribuidora":{...},"cidade":{...},"titular_fatura":{...},"consumo_kwh":{...},"consumo_medio_kwh":{...},"mes_referencia":{...}},"avisos":[]}`;
async function extrair(cnh,fat){
 const content=[];
 if(cnh.length){content.push({type:'text',text:'DOCUMENTO 1 — CNH/identidade do cliente:'});for(const f of cnh)content.push(await fileToBlock(f))}
 if(fat.length){content.push({type:'text',text:'DOCUMENTO 2 — Fatura de energia:'});for(const f of fat)content.push(await fileToBlock(f))}
 content.push({type:'text',text:PROMPT});
 let j;try{j=await fn('extrair',{content})}catch(e){
  if(e.code==='SEM_CHAVE'){IA_OK=false;throw new Error('A leitura automática ainda não foi ativada (falta a chave da IA no servidor). Use “Preencher manualmente”.')}
  if(e.status===413||/payload|too large/i.test(e.message))throw new Error('Arquivos grandes demais. Envie fotos menores ou PDF de até 4 MB.');
  throw e}
 const txt=j.text||'';const a=txt.indexOf('{'),b=txt.lastIndexOf('}');
 try{return JSON.parse(txt.slice(a,b+1))}catch(e){throw new Error('A IA respondeu num formato inesperado. Tente de novo.')}
}
