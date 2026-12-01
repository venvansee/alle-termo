"""Alle Termos — Gera js/modelos-padrao.js a partir dos Word em assets/modelos/.

Por que existe: aberto com dois cliques (file://), o navegador não deixa o JavaScript
ler arquivos .docx da pasta. Por isso os modelos padrão vão embutidos num .js.

Quando rodar: sempre que editar assets/modelos/termo.docx ou procuracao.docx.
Como rodar (no terminal do VS Code, na pasta do projeto):
    python3 tools/gerar_modelos.py
"""
import base64
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
MODELOS = {"termo": "termo.docx", "procuracao": "procuracao.docx"}

def main():
    linhas = ["/* Alle Termos — ARQUIVO GERADO por tools/gerar_modelos.py. Não edite à mão. */",
              "const DEFAULT_TPL = {"]
    for chave, nome in MODELOS.items():
        dados = (RAIZ / "assets" / "modelos" / nome).read_bytes()
        linhas.append(f'  {chave}: "{base64.b64encode(dados).decode()}",')
    linhas.append("};")
    destino = RAIZ / "js" / "modelos-padrao.js"
    destino.write_text("\n".join(linhas) + "\n", encoding="utf-8")
    print(f"OK: {destino.relative_to(RAIZ)} atualizado")

if __name__ == "__main__":
    main()
