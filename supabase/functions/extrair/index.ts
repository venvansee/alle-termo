// Alle Termos — Função "extrair": manda a CNH e a fatura para a IA (Claude) e devolve os dados lidos.
// A chave fica no segredo ANTHROPIC_API_KEY do Supabase; o app e os funcionários nunca a veem.
// Modelo opcional no segredo ANTHROPIC_MODEL (padrão: claude-sonnet-5-5).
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

    const { data: me } = await sb.from('profiles').select('status').eq('id', user.id).single();
    if (!me || me.status !== 'ativo') return json({ error: 'Usuário sem acesso liberado.' }, 403);

    const key = Deno.env.get('ANTHROPIC_API_KEY');
    if (!key) return json({ error: 'SEM_CHAVE' }, 503); // o app mostra "leitura automática desligada"

    const { content } = await req.json();
    if (!Array.isArray(content) || !content.length) return json({ error: 'Nenhum documento recebido.' }, 400);

    const model = Deno.env.get('ANTHROPIC_MODEL') || 'claude-sonnet-5-5';
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model, max_tokens: 2000, messages: [{ role: 'user', content }] }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = j?.error?.message || r.statusText;
      if (r.status === 401) return json({ error: 'Chave da IA inválida no servidor.' }, 502);
      if (r.status === 404) return json({ error: 'Modelo de IA não encontrado (' + model + ').' }, 502);
      return json({ error: 'Erro da IA (' + r.status + '): ' + m }, 502);
    }
    const text = (j.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
    await sb.from('atividades').insert({
      user_id: user.id, acao: 'Leitura por IA',
      detalhe: model + ' · ' + (j.usage ? `${j.usage.input_tokens}+${j.usage.output_tokens} tokens` : ''),
    });
    return json({ text });
  } catch (e) {
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
