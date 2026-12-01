-- Alle Termos — WhatsApp e e-mail de atendimento da Alle (quadro-resumo de todos os termos).
alter table public.config
  add column alle_whatsapp text not null default '',
  add column alle_email text not null default '';
