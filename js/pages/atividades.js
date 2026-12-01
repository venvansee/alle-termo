/* Alle Termos — Tela: atividades */
/* ---------- Atividades ---------- */
function pLog(){
 if(!isAdmin())return go('painel');
 const nm=l=>l.user_nome||((PROFILES.find(p=>p.id===l.user_id)||{}).nome)||'—';
 $('#main').innerHTML=`<div class="head"><div><h1>Atividades</h1><p>Quem fez o quê no aplicativo (últimas 300)</p></div><button class="btn" onclick="refreshPage()">Atualizar</button></div>
 <div class="card">${LOGS.length?`<div style="overflow:auto"><table class="t"><thead><tr><th>Quando</th><th>Usuário</th><th>Ação</th><th>Detalhe</th></tr></thead><tbody>${LOGS.map(l=>`<tr><td style="white-space:nowrap">${fmtHora(l.at)}</td><td><b>${esc(nm(l))}</b></td><td>${esc(l.acao)}</td><td style="color:var(--mut)">${esc(l.detalhe)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Nada registrado ainda</div>'}</div>`;
}
