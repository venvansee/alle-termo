// Alle Termos — Função "admin-usuarios": só administradores. Cria usuário, troca senha e exclui acesso.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const token = (req.headers.get('Authorization') || '').replace('Bearer ', '');
    const { data: { user } } = await sb.auth.getUser(token);
    if (!user) return json({ error: 'Sessão expirada. Entre de novo.' }, 401);

    const { data: me } = await sb.from('profiles').select('perfil,status').eq('id', user.id).single();
    if (!me || me.perfil !== 'admin' || me.status !== 'ativo') return json({ error: 'Apenas administradores.' }, 403);

    const b = await req.json();
    if (b.acao === 'criar') {
      const em = String(b.email || '').trim().toLowerCase();
      if (!b.nome || !/^\S+@\S+\.\S+$/.test(em) || String(b.senha || '').length < 6)
        return json({ error: 'Preencha nome, e-mail válido e senha com 6+ caracteres.' }, 400);
      const { error } = await sb.auth.admin.createUser({
        email: em, password: String(b.senha), email_confirm: true,
        user_metadata: { nome: String(b.nome).trim(), perfil: b.perfil === 'admin' ? 'admin' : 'func', criado_por_admin: 'true' },
      });
      if (error)
        return json({ error: /already|registered|exists/i.test(error.message) ? 'Já existe uma conta com esse e-mail.' : error.message }, 400);
      return json({ ok: true });
    }
    if (b.acao === 'senha') {
      if (String(b.senha || '').length < 6) return json({ error: 'Senha com 6+ caracteres.' }, 400);
      const { error } = await sb.auth.admin.updateUserById(b.id, { password: String(b.senha) });
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }
    if (b.acao === 'excluir') {
      if (b.id === user.id) return json({ error: 'Você não pode excluir a si mesmo.' }, 400);
      const { error } = await sb.auth.admin.deleteUser(b.id);
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }
    return json({ error: 'Ação inválida' }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
