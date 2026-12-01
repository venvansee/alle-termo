/* Alle Termos — Campos do termo e dados fixos. Para incluir um campo novo, acrescente aqui e use {{chave}} no Word. */
/* ======================= CAMPOS ======================= */
const FIELDS=[
 {k:'nome_cliente',label:'Nome completo / Razão social',src:'CNH'},
 {k:'cpf_cnpj',label:'CPF / CNPJ',src:'CNH'},
 {k:'representante_legal',label:'Representante legal (se empresa)',src:'Manual',opt:true},
 {k:'endereco_completo',label:'Endereço completo',src:'Fatura'},
 {k:'numero_uc',label:'Nº da instalação / UC',src:'Fatura'},
 {k:'distribuidora',label:'Distribuidora',src:'Fatura'},
 {k:'percentual_beneficio',label:'Percentual de benefício',src:'Manual'},
 {k:'whatsapp',label:'WhatsApp',src:'Manual'},
 {k:'email',label:'E-mail',src:'Manual'},
 {k:'contato_cobranca',label:'Contato para cobrança (se diferente)',src:'Manual',opt:true},
 {k:'cidade',label:'Cidade (local da assinatura)',src:'Fatura'},
 {k:'data_assinatura',label:'Data da assinatura',src:'Auto'},
];
const EXTRAS=[
 ['titular_fatura','Titular na fatura'],['conta_contrato','Conta contrato / nº cliente'],
 ['consumo_kwh','Consumo do mês (kWh)'],['consumo_medio_kwh','Consumo médio (kWh)'],
 ['mes_referencia','Mês de referência'],['data_nascimento','Nascimento (CNH)'],
];
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const hojeExtenso=()=>{const d=new Date();return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`};
