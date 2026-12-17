// Gera o pacote (.zip) da extensão para enviar à Chrome Web Store.
// Uso, na raiz do repositório:
//   node empacotar-chrome.mjs              -> gera pacotes/assistente-projudi-chrome-vNN.zip
//   node empacotar-chrome.mjs --loja 35    -> também confere se a versão é maior que a 35 (a última enviada à loja)
//
// O pacote sai SEMPRE da pasta extensao-projudi. A pasta extensao-preview-documentos
// tem só um manifest.json com a versão "0" (para calar o aviso de versão nova das
// cópias antigas, ver extensao-preview-documentos/LEIA-ME.md) e nunca entra no pacote.
// Precisa do programa "zip".
import { readFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = dirname(fileURLToPath(import.meta.url));
const PASTA = join(RAIZ, "extensao-projudi");
// Só o que a extensão usa; o resto da pasta (notas, testes, scripts, imagens da loja) fica de fora.
const INCLUIR = ["manifest.json", "icons", "rules", "src", "manual/MANUAL.md"];

function parar(msg) { console.error("ERRO: " + msg); process.exit(1); }

const manifest = JSON.parse(readFileSync(join(PASTA, "manifest.json"), "utf8"));
const versao = String(manifest.version || "");
if (!/^[1-9]\d*$/.test(versao)) parar(`versão "${versao}" inválida em extensao-projudi/manifest.json (deve ser um número inteiro maior que 0).`);
if (!manifest.manifest_version || !manifest.name) parar("extensao-projudi/manifest.json não parece o manifest da extensão.");

const iLoja = process.argv.indexOf("--loja");
if (iLoja > 0) {
	const loja = Number(process.argv[iLoja + 1]);
	if (!Number.isInteger(loja)) parar("informe a versão da loja depois de --loja (ex.: --loja 35).");
	if (Number(versao) <= loja) parar(`a versão ${versao} não é maior que a ${loja}, já enviada à loja: a loja recusaria o pacote.`);
}

const stub = join(RAIZ, "extensao-preview-documentos", "manifest.json");
if (!existsSync(stub) || JSON.parse(readFileSync(stub, "utf8")).version !== "0")
	console.warn("AVISO: extensao-preview-documentos/manifest.json deveria existir com a versão \"0\" (veja o LEIA-ME.md dessa pasta).");

for (const item of INCLUIR) if (!existsSync(join(PASTA, item))) parar(`falta extensao-projudi/${item}.`);

mkdirSync(join(RAIZ, "pacotes"), { recursive: true });
const destino = join(RAIZ, "pacotes", `assistente-projudi-chrome-v${versao}.zip`);
rmSync(destino, { force: true });
execFileSync("zip", ["-r", "-q", "-X", destino, ...INCLUIR, "-x", "*.DS_Store", "*Thumbs.db"], { cwd: PASTA, stdio: "inherit" });
console.log(`Pacote gerado: pacotes/assistente-projudi-chrome-v${versao}.zip (versão ${versao}).`);
