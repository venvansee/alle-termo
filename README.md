# Alle Termos — Gerador de Termos de Adesão

O funcionário sobe a CNH e a fatura do cliente. A IA lê os documentos e preenche o Termo de Adesão e a Procuração. A pessoa revisa o que ficou marcado e baixa os dois arquivos prontos para enviar pela ClickSign.

## Como abrir

- **Mais simples:** dois cliques em `index.html`. Abre no Chrome, Edge ou Safari, no Mac ou no Windows.
- **No VS Code:** instale a extensão recomendada **Live Server**, clique com o botão direito em `index.html` e escolha **Open with Live Server**. A página recarrega sozinha a cada alteração salva.

Os logins, termos e configurações ficam no Supabase (projeto `alle-termos`), então é tudo igual em qualquer computador.

## Estrutura

```
alle-termos/
├── index.html                  Página principal (só a estrutura e a ordem dos scripts)
├── css/
│   └── styles.css              Visual do app (roxo #7B00AD, laranja #FF7A00)
├── js/                         JavaScript (scripts comuns, carregados em ordem pelo index.html)
│   ├── modelos-padrao.js       GERADO: Termo e Procuração embutidos (não editar à mão)
│   ├── assets.js               Caminhos das imagens
│   ├── config.js               Campos do termo ({{nome_cliente}}, {{cpf_cnpj}}...) e dados extras
│   ├── utils.js                Apoio: formatação, avisos, download, ícones
│   ├── api.js                  Conexão com o Supabase (login, banco, funções). Sem bibliotecas
│   ├── docx.js                 Abre o Word, troca os {{campos}} e gera o .docx final
│   ├── ia.js                   Instruções da IA e envio da CNH e da fatura
│   ├── app.js                  Estado, menu lateral e navegação
│   ├── pages/                  Uma tela por arquivo
│   │   ├── login.js            Entrar / Criar conta / Aguardando liberação
│   │   ├── painel.js           Painel com números e gráficos
│   │   ├── termos.js           Termos salvos, busca e planilha CSV
│   │   ├── novo-termo.js       Upload, revisão, prévia, PDF e "Pronto p/ ClickSign"
│   │   ├── usuarios.js         Liberar, criar, bloquear e excluir usuários (admin)
│   │   ├── configuracoes.js    Percentual padrão, atendimento da Alle, modelos (admin)
│   │   └── atividades.js       Registro de quem fez o quê (admin)
│   └── main.js                 Liga o app (carregado por último)
├── assets/
│   ├── img/                    Logos da Alle (colorida, branca e o raio)
│   └── modelos/                Word originais: termo.docx e procuracao.docx
├── tools/
│   └── gerar_modelos.py        Python: atualiza js/modelos-padrao.js a partir dos Word
└── supabase/                   Servidor
    ├── config.toml             Projeto e funções
    ├── migrations/             SQL: tabelas, regras de acesso e gatilhos (já aplicados)
    └── functions/              TypeScript (Deno): funções que rodam no servidor
        ├── cadastro/           Tela "Criar conta" (conta nasce pendente)
        ├── admin-usuarios/     Criar usuário, trocar senha, excluir (só admin)
        └── extrair/            Envia os documentos para a IA (usa a chave guardada no servidor)
```

## Tarefas comuns

**Mudar o texto do termo**
1. Edite `assets/modelos/termo.docx` no Word. Os campos ficam entre `{{ }}`. Digite cada campo de uma vez só, para o Word não dividir o texto.
2. No terminal do VS Code, rode `python3 tools/gerar_modelos.py`.

O admin também pode trocar o modelo sem mexer no código, em **Configurações → Trocar modelo**. Nesse caso o modelo novo vale para toda a equipe.

**Incluir um campo novo:** coloque `{{nome_do_campo}}` no Word. Ele aparece sozinho no formulário como preenchimento manual. Para dar a ele um nome bonito ou fazer a IA preenchê-lo, acrescente o campo em `js/config.js` (lista `FIELDS`) e explique-o no texto de instruções em `js/ia.js`.

**Alterar uma função do servidor:** edite o arquivo em `supabase/functions/<nome>/index.ts` e publique com o Supabase CLI:
```
supabase login
supabase functions deploy extrair --project-ref qxxmugkuenukbhgisnig
```
(Ou peça ao Claude para publicar.)

**Chave da IA:** fica só no servidor, em Supabase → Edge Functions → Secrets, com o nome `ANTHROPIC_API_KEY`. Ela nunca vai no código. Opcionalmente, `ANTHROPIC_MODEL` troca o modelo usado.

## Observações

- `js/modelos-padrao.js` é grande (os dois Word em base64) e já está fora das buscas do VS Code.
- Os scripts não usam `import`/módulos de propósito: módulos não funcionam quando o app é aberto com dois cliques.
- A chave `sb_publishable_...` em `js/api.js` é pública por natureza. Quem protege os dados são as regras de acesso do banco, que estão em `supabase/migrations`.
