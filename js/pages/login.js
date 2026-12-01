/* Alle Termos — Tela: login */
/* ---------- Login / cadastro ---------- */
let AUTHTAB='entrar';
function authShell(inner){$('#app').innerHTML=`<div class="auth"><div class="auth-card"><img src="${LOGO_COLOR}" alt="Alle Energia">${inner}<div class="auth-foot">Autonomia e liberdade energética ⚡</div></div></div>`}
function renderAuth(msg){
 if(SES&&ME&&ME.status!=='ativo'){
  authShell(`<h1>${ME.status==='bloqueado'?'Acesso bloqueado':'Aguardando liberação'}</h1><p class="sub">${ME.status==='bloqueado'?'Seu acesso foi bloqueado. Fale com o administrador.':'Sua conta foi criada. Assim que o administrador liberar, você entra direto.'}</p>
   <div class="row" style="justify-content:center"><button class="btn pri" onclick="boot()">Verificar de novo</button><button class="btn" onclick="logout()">Sair</button></div>`);return}
 const ent=AUTHTAB==='entrar';
 authShell(`<div class="chips" style="justify-content:center;margin-bottom:18px"><button class="chip ${ent?'on':''}" onclick="AUTHTAB='entrar';renderAuth()">Entrar</button><button class="chip ${ent?'':'on'}" onclick="AUTHTAB='criar';renderAuth()">Criar conta</button></div>
  <p class="sub">${ent?'Gerador de Termos de Adesão':'Crie seu acesso. O administrador libera em seguida.'}</p>
  <div id="aerr">${msg?`<div class="err" style="background:var(--okl);color:#0D7A3C">${esc(msg)}</div>`:''}</div>
  ${ent?'':`<div class="mb"><label class="f">Seu nome</label><input class="inp" id="a_nome" placeholder="Nome e sobrenome" autocomplete="name"></div>`}
  <div class="mb"><label class="f">E-mail</label><input class="inp" id="a_email" type="email" placeholder="voce@alleenergia.com.br" autocomplete="username"></div>
  <div class="mb"><label class="f">Senha</label><input class="inp" id="a_pw" type="password" placeholder="${ent?'Sua senha':'Mínimo 6 caracteres'}" autocomplete="${ent?'current-password':'new-password'}"></div>
  <button class="btn pri big" style="width:100%" id="a_go">${ent?'Entrar':'Criar minha conta'}</button>
  ${ent?'<div class="auth-foot" style="margin-top:12px">Esqueceu a senha? Peça ao administrador uma nova.</div>':''}`);
 const er=m=>$('#aerr').innerHTML=`<div class="err">${esc(m)}</div>`;
 const go_=async()=>{const em=$('#a_email').value.trim().toLowerCase(),pw=$('#a_pw').value;const b=$('#a_go');b.disabled=true;
  try{
   if(!ent){const nm=$('#a_nome').value.trim();if(!nm||!em||pw.length<6){b.disabled=false;return er('Preencha nome, e-mail e uma senha de pelo menos 6 caracteres.')}
    const r=await fn('cadastro',{nome:nm,email:em,senha:pw},true);
    setSes(await authApi('token?grant_type=password',{email:em,password:pw}));await boot();
    if(r.primeiro)toast('Você é o administrador. Bem-vindo!');return}
   if(!em||!pw){b.disabled=false;return er('Preencha e-mail e senha.')}
   setSes(await authApi('token?grant_type=password',{email:em,password:pw}));await boot();if(ME&&ME.status==='ativo')log('Entrou no sistema');
  }catch(e){b.disabled=false;er(e.message)}};
 $('#a_go').onclick=go_;document.querySelectorAll('.auth input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')go_()});
 ($('#a_nome')||$('#a_email')).focus();
}
async function boot(){
 if(!SES){ME=null;return render()}
 try{await loadMe();if(ME&&ME.status==='ativo')await sync(['terms','config'].concat(isAdmin()?['profiles']:[]))}
 catch(e){if(!SES){ME=null}else toast(e.message)}
 BOOTING=false;render();
}
async function logout(){log('Saiu do sistema');try{await fetch(SB_URL+'/auth/v1/logout',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SES.access_token}})}catch(e){}
 setSes(null);ME=null;TERMS=[];PROFILES=[];DRAFT=null;AUTHTAB='entrar';render()}
