# Publicação na Chrome Web Store

Esta branch (`claude/elegant-hopper-tvyp0w`) é a edição da extensão para a
Chrome Web Store. Desde a versão 20 ela é **a branch `principal` mais os
ajustes abaixo** (desde a 37, na pasta `extensao-projudi`): para gerar um pacote novo, traga a `principal` para cá
(sem alterar a `principal`), reaplique estes ajustes e gere o .zip.

## O que difere da `principal`

Desde a versão 36 a própria `principal` é atualizada só pela loja (sem o
aviso de versão nova e sem a permissão de `raw.githubusercontent.com`), e
desde a 37 a extensão fica na pasta `extensao-projudi`. Nesta branch sobram
estas diferenças:

- `manifest.json`: saem as permissões de `seeu.pje.jus.br` (card SEEU) e
  `*.amazonaws.com` (armazenamento usado pelo SEEU).
- Nada do SEEU: sai o card **SEEU** ao lado da balança
  (`src/sistemasCnjLista.js`), a regra que o abria em popup
  (`rules/sistemasCnj.json`) e o SEEU dos textos do Menu
  (`src/funcionalidades.js`), dos Termos de Uso e do manual (1.3, 2.4, 8.3
  e 8.7).
- Manual: capa (linha **Edição**) e linha "(edição Chrome Web Store)" no
  Anexo A.
- Pasta `extensao-projudi/store/`: ficha, política de privacidade, imagens da
  loja e o gerador do pacote do Firefox (`store/firefox/`).

## Histórico de envios

| Versão | Data | Resultado |
|---|---|---|
| 17 | 09/11/2026 | Recusada por "spam de palavra-chave" (lista de nomes de sistemas na descrição) |
| 20 | 10/11/2026 | Pacote gerado a partir da `principal` 20, com a descrição sem listas de nomes |
| 37 | 17/12/2026 | Pacote gerado com `empacotar-chrome.mjs` a partir da `principal` 37 (pasta `extensao-projudi`) |
| 21 | 10/11/2026 | Atualizada a partir da `principal` 21 (Paralisados +90 dias recontados a cada abertura da tela Início) |

## Ficha da loja (sugestão)

- **Nome (no manifest):** Assistente Projudi – Ações Rápidas e Pré-visualização
- **Nome curto:** Assistente Projudi
- **Resumo (manifest, 132 caracteres):** Assistente do Projudi (TJPR):
  pré-visualiza documentos ao passar o mouse, ações rápidas, preferências e
  envio por WhatsApp e e-mail.
- **Categoria:** Produtividade (Ferramentas / Fluxo de trabalho).
- **Idioma:** Português (Brasil).

**Descrição detalhada** (versão reenviada depois da recusa por "spam de
palavra-chave", ID Yellow Argon: a loja não aceita listas de nomes de
sistemas ou de telas na descrição; descreva o que a função faz, sem
enumerar nomes):

```
Assistente Projudi é uma extensão para servidores(as), assessores(as) e magistrados(as) que trabalham no Projudi do Tribunal de Justiça do Paraná (TJPR). Ela acrescenta botões, atalhos e informações às telas do próprio Projudi para agilizar as rotinas de secretaria e de gabinete.

PRÉ-VISUALIZAÇÃO
• Veja a íntegra do documento ao passar o mouse sobre ele, sem abrir outra aba.
• Nas listas de trabalho, veja o processo ao passar o mouse sobre o número.
• Expanda os anexos, esconda movimentações sem arquivo e destaque as movimentações por tipo de usuário.

AÇÕES RÁPIDAS E PREFERÊNCIAS
• Botões para os atos mais comuns direto na tela do processo.
• Grave os atos que você mais repete como preferências e execute-os com um clique, também em vários processos de uma vez.
• Encadeie várias preferências numa sequência só.

PENDÊNCIAS E LISTAS
• Resolva pendências direto da tela do processo.
• Veja as listas de trabalho numa única página, sem trocar de página.
• Organize os processos com marcações coloridas e tarefas.

INFORMAÇÕES DO PROCESSO
• Dados das partes e avisos importantes no cabeçalho do processo.
• Bloco de anotações por processo.

ENVIO DE DOCUMENTOS
• Selecione arquivos do processo e envie-os pelo WhatsApp Web ou por e-mail (Outlook).

ATALHOS
• Abra, sem sair do processo, os sistemas judiciais que você já usa no dia a dia.

VOCÊ NO CONTROLE
• Nenhum ato processual é praticado sem o seu clique: a extensão preenche e para, para você conferir e confirmar.
• Cada funcionalidade pode ser ligada ou desligada no Menu da extensão.
• Exporte e importe as suas preferências.
• Manual do Usuário completo dentro da própria extensão.

PRIVACIDADE
• Suas preferências ficam guardadas no seu navegador.
• A extensão não envia dados para servidores próprios. Documentos só saem do computador quando você clica em enviar.

AVISO
Extensão independente, sem vínculo oficial com o Tribunal de Justiça do Paraná (TJPR). Antes de usar, a extensão pede o aceite dos Termos de Uso.
```

**Por que o nome ajuda a achar a extensão:** a busca da Chrome Web Store dá
mais peso ao **nome**; com "Projudi" logo no início (e repetido no resumo),
quem pesquisa "Projudi" encontra a extensão de imediato. "Assistente" deixa
claro que é uma ajuda para usar o Projudi, e não o sistema oficial (a loja
recusa nomes que pareçam oficiais), e "Ações Rápidas e Pré-visualização"
cobre as buscas mais comuns de quem procura essas funções.

## Imagens da loja

- **Ícone da extensão (128×128):** `icons/icon128.png` (vai no pacote).
- **Ícone da loja (128×128):** `store/icone-loja-128.png` — a mesma lupa,
  redesenhada (`store/icone-loja.svg`) em 96×96 no centro, com margem
  transparente de 16 px, como pede a Chrome Web Store.
- **Bloco promocional pequeno (440×280):** `store/promo-pequeno-440x280.png`
  — ícone em alta definição, "ASSISTENTE / Projudi." e "Ações rápidas e
  pré-visualização", no mesmo estilo das capturas (pouco texto, legível
  mesmo reduzido). Enviado à parte, na ficha da loja (não vai no pacote).
- **Bloco promocional de letreiro (1400×560):** `store/promo-letreiro-1400x560.png`
  — marca à esquerda e, à direita, os cards dos sistemas, o cabeçalho do
  processo (dados fictícios) e a barra de botões da extensão. Enviado à
  parte, na ficha da loja.
- **Capturas de tela (1280×800 ou 640×400, pelo menos uma):**
  `store/captura-1-tela-do-processo-1280x800.png` — tela do processo com as
  Ações rápidas, Minhas Preferências, Combos e os cards dos sistemas do CNJ.
  Número do processo, nome, RG e demais números trocados por dados
  fictícios, e o card **SEEU** retirado (não existe nesta edição). Novas
  capturas devem seguir o mesmo cuidado.
  Mais três, no mesmo estilo (texto à esquerda ou em cima, tela emoldurada):
  `store/captura-2-acoes-em-segundo-plano-1280x800.png` (Ordenar
  Cumprimentos/RPV/Expedição BNMP com "Ir e abrir"),
  `store/captura-3-destacar-movimentacoes-1280x800.png` (cores por tipo de
  usuário) e `store/captura-4-salvar-como-preferencia-1280x800.png` (Realizar
  Remessa com "Salvar como preferência"; o nome da Promotoria foi trocado por
  "Promotoria de Justiça") e
  `store/captura-5-mesa-do-analista-1280x800.png` (Mesa do Analista em
  quadros, com detalhes ampliados; o "não disponível" de Prescrições
  vencidas virou o número 12). A loja aceita até 5 capturas.

## Gerar o pacote (.zip) para enviar à loja

Desde a versão 37 a extensão fica na pasta `extensao-projudi` (a pasta
`extensao-preview-documentos` tem só um `manifest.json` com a versão "0" e
nunca entra no pacote). Na raiz do repositório, use o script da `principal`:

```bash
node empacotar-chrome.mjs --loja <última versão enviada à loja>
```

Ele gera `pacotes/assistente-projudi-chrome-vNN.zip` só com o que a extensão
usa (`manifest.json`, `icons`, `rules`, `src` e `manual/MANUAL.md`) e recusa
versão inválida ou que não seja maior que a da loja.

## Antes de enviar

- Teste no Projudi o envio por WhatsApp: a permissão `*.amazonaws.com` foi
  retirada por ser usada pelo SEEU; se algum documento do Projudi não for
  enviado, ela precisa voltar.
- A loja pede justificativa para cada permissão (`tabs`, `scripting`,
  `downloads`, `clipboardRead`, `identity`, `declarativeNetRequest`,
  `system.display` e os endereços) e uma política de privacidade.
- Cada envio à loja precisa de um número de versão maior que o anterior.
