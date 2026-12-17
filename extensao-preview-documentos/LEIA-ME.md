# Não é a extensão — não altere nem apague

A extensão está na pasta [`../extensao-projudi`](../extensao-projudi).

Esta pasta existe só para **calar o aviso de versão nova** das cópias antigas
da extensão (versões 2.49.0 a 35, instaladas a partir de uma pasta). Essas
cópias leem, de tempos em tempos, o arquivo
`extensao-preview-documentos/manifest.json` da branch `principal`. Como aqui
a versão é **"0"**, elas concluem que não há versão nova e apagam o aviso.

- **Não** use esta pasta para gerar o pacote da Chrome Web Store (a loja
  recusaria a versão "0"). Use `node empacotar-chrome.mjs` na raiz.
- **Não** mude a versão "0", não acrescente outros campos e não apague o
  arquivo: com um número maior, as cópias antigas voltariam a mostrar o
  aviso; sem o arquivo, o aviso já gravado nelas não seria apagado.
