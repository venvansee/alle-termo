// Alle Termos — Função "cadastro": cria a conta quando o funcionário clica em "Criar conta".
// Pública (sem login). A conta nasce "pendente"; o primeiro usuário do sistema vira admin (regra no banco).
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
    const { nome, email, senha } = await req.json();
    const em = String(email || '').trim().toLowerCase();
    const nm = String(nome || '').trim().slice(0, 120);
    if (!nm || !/^\S+@\S+\.\S+$/.test(em) || String(senha || '').length < 6)
      return json({ error: 'Preencha nome, e-mail válido e senha com 6+ caracteres.' }, 400);

    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { count } = await sb.from('profiles').select('id', { count: 'exact', head: true });
    const { error } = await sb.auth.admin.createUser({
      email: em, password: String(senha), email_confirm: true, user_metadata: { nome: nm },
    });
    if (error)
      return json({ error: /already|registered|exists/i.test(error.message) ? 'Já existe uma conta com esse e-mail.' : error.message }, 400);
    return json({ ok: true, primeiro: !count });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
