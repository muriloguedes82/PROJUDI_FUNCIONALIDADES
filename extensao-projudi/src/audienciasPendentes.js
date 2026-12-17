// Projudi - Mesa do Analista, aba "Análise de Juntadas": quadro "Audiências"
//
// A tela "Listagem de Audiências" do Projudi (menu Audiências → Listagem,
// audiencia/busca.do, formulário audienciaForm) tem, em "Situação da
// Audiência", as opções "Pendentes" (idSituacaoAudiencia = 8: audiências
// DESIGNADAS cuja data já passou e que ainda não foram movimentadas, sem o
// resultado lançado) e "Para Hoje" (7). A tela "Busca de Audiências" (menu
// Audiências → Buscar Pauta, o mesmo audiencia/busca.do com outro _tj) tem
// "Não Movimentadas" (2) e "Tipo da Audiência". O total aparece em
// "N registro(s) encontrado(s)" (div.navLeft), mas só abrindo a tela e
// pesquisando.
//
// Esta funcionalidade cria, logo abaixo do quadro "Para Realizar" da aba
// "Análise de Juntadas", um quadro próprio "Audiências" (versão 36, pedido
// do usuário; antes as duas primeiras linhas ficavam no "Para Realizar"),
// com quatro números, como os demais contadores da aba
// (<span class="contador"> dentro de um link):
//   - "Pendentes" — total e, abaixo, quantas são de réu preso (em
//     vermelho), quantas estão pendentes há mais de 30 dias e a data da mais
//     antiga (com os dias de atraso);
//   - "Para hoje" — total da pauta do dia;
//   - "Futuras" — audiências não movimentadas marcadas de amanhã em diante
//     (Buscar Pauta com Tipo = Todas e Situação = Não Movimentadas). O total
//     dessa busca inclui as pendentes e as de hoje (que já têm número
//     próprio); por decisão do usuário, "Futuras" mostra só as de amanhã em
//     diante;
//   - "Futuras (réu preso)" — quantas das futuras têm réu preso.
// Ao pousar o mouse num número, abre uma janelinha com a lista (processo,
// data, atraso ou hora, tipo, réu preso): mostra 10 linhas e, rolando a
// janelinha, as demais. Clicar no número abre a tela do Projudi já
// pesquisada (Ctrl+clique abre em outra aba).
//
// Como a contagem é feita, repetindo o que a pessoa faria:
//   1. abre a Listagem de Audiências — pelo endereço direto
//      (audiencia/busca.do?actionType=listar) ou, se ele não trouxer o
//      formulário, pelo link "Listagem" do menu Audiências do Projudi (com o
//      _tj codificado), procurado nas janelas acima da Mesa;
//   2. no formulário, marca "Pendentes" (ou "Para Hoje") e mantém os demais
//      campos como vieram (Local da Audiência = a vara da atuação, Tipo =
//      Todos etc.) e envia a pesquisa;
//   3. lê o total e as linhas e, se houver mais páginas, repete a "Próxima
//      Página" do próprio Projudi (o link do #navigator) até ter todas as
//      linhas (réu preso, mais antiga e a lista dependem de todas). Se não
//      conseguir passar de página, usa as linhas que tem e avisa
//      ("nas N primeiras");
//   4. para as futuras, abre a Busca de Audiências pelo link "Buscar Pauta"
//      do menu Audiências (ou, se não achar, pela Listagem, se ela tiver a
//      opção "Não Movimentadas") num quadro oculto da Mesa, com os scripts
//      do Projudi funcionando, escolhe "Todas" no Tipo da Audiência, clica
//      em "Não Movimentadas" e em "Pesquisar" (montar o envio à mão, como
//      nas pendentes, não funciona nessa tela: o Projudi devolve o
//      formulário sem pesquisar). Assim que a primeira
//      página chega, "Futuras" já mostra o total da busca menos as
//      pendentes e as de hoje; as demais páginas (são muitas: 20 por
//      página) são lidas em segundo plano e, ao final, o número é refeito
//      pela data de cada audiência e o de réu preso aparece (até lá, "…").
// As pesquisas são feitas uma depois da outra, para não embaralhar o
// formulário que o Projudi guarda na sessão.
//
// Os números NÃO são guardados: são contados de novo toda vez que a aba é
// aberta, recarregada, reaberta pelo botão Voltar do navegador ou tem o
// conteúdo trocado (ver atualizar()), sem reaproveitar respostas antigas do
// navegador (cache "no-store"), para nunca mostrar um número velho ou de
// outra atuação. Cada número só aparece quando o total é maior que zero
// (versão 24, pedido do usuário); enquanto conta, mostra "…". No visual
// novo da Mesa (visualMesa.js), as linhas (data-pdp-audiencias-*) vão para
// o cartão "Audiências", com tom de destaque próprio, logo abaixo do
// "Para Realizar".
(function () {
	"use strict";
	if (!window.__pdpHostPermitido) return; // só Projudi (ver hostGuard.js)
	if (window.__pdpAudienciasPendentes) return;
	window.__pdpAudienciasPendentes = true;

	// Clique no número das futuras: a Mesa abre a Busca de Audiências (link
	// Buscar Pauta) com "#pdp-aud-nao-movimentadas" no endereço; aqui, já na
	// tela, a pesquisa é feita como a pessoa faria (Tipo: Todas, Situação:
	// Não Movimentadas, Pesquisar).
	if (/^\/projudi\/audiencia\/busca\.do$/.test(location.pathname) && location.hash === "#pdp-aud-nao-movimentadas") {
		const pesquisarAqui = () => {
			try {
				history.replaceState(history.state, "", location.href.replace(/#.*$/, ""));
			} catch (e) { /* segue */ }
			const form = document.getElementById("audienciaForm") || document.querySelector("form[name='audienciaForm']");
			const radio = form && form.querySelector("[name='idSituacaoAudiencia'][value='2']");
			if (!radio) return;
			window.__pdpAudPreencherPauta(form);
			const botao = form.querySelector("#pesquisar, input[type='submit'][value='Pesquisar']");
			if (botao) botao.click();
			else HTMLFormElement.prototype.submit.call(form);
		};
		window.__pdpAudPendentePauta = pesquisarAqui;
	}
	avisarSaida();
	if (!/^\/projudi\/usuario\/mesaAnalista\.do$/.test(location.pathname) && !window.__pdpAudPendentePauta) return;

	// Saída do Projudi (pedido do usuário: por segurança, a última contagem
	// não fica guardada depois disso): clique em "Sair" em qualquer tela, ou
	// a tela de login aberta (sessão encerrada ou expirada). O processo de
	// fundo também apaga tudo ao fechar a última aba do Projudi.
	function avisarSaida() {
		if (window.__pdpAudSaidaVigiada) return;
		window.__pdpAudSaidaVigiada = true;
		const limpar = (motivo) => {
			try {
				chrome.runtime.sendMessage({ type: "AUD_MEMORIA_LIMPAR", motivo }, () => void chrome.runtime.lastError);
			} catch (e) { /* extensão recarregada */ }
		};
		document.addEventListener("click", (ev) => {
			const a = ev.target && ev.target.closest && ev.target.closest("a, button, input[type='button'], input[type='submit']");
			if (!a) return;
			const nome = (a.textContent || a.value || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^[^a-z]+/, "");
			const href = (a.getAttribute && a.getAttribute("href")) || "";
			if (nome === "sair" || /logout|logoff|sair\.do/i.test(href)) limpar("clique em Sair");
		}, true);
		const telaDeLogin = () => {
			const senha = document.querySelector("input[type='password']");
			if (!senha) return false;
			// Com o cabeçalho do usuário na tela, é outra senha (assinatura etc.).
			let logado = !!document.querySelector("#userinfo, .userinfo_label, #areaatuacao");
			try { logado = logado || !!(window.top !== window && window.top.document.querySelector("#userinfo, .userinfo_label, #areaatuacao")); } catch (e) { /* outro endereço */ }
			return !logado;
		};
		const conferir = () => { if (telaDeLogin()) limpar("tela de login"); };
		if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", conferir, { once: true });
		else conferir();
	}

	const TAG = "[Projudi Audiências Pendentes]";
	const RAIZ = location.origin + "/projudi/";
	const LISTAGEM = RAIZ + "audiencia/busca.do?actionType=listar";
	const MAX_PAGINAS = 30;
	const MAX_PAGINAS_PAUTA = 100; // 20 por página: até 2.000 audiências
	const LINHAS_INICIAIS = 10; // linhas da janelinha antes de rolar
	const LINHAS_POR_VEZ = 20; // acrescentadas a cada rolagem até o fim
	const DIAS_ANTIGA = 30;
	const DIA_MS = 24 * 60 * 60 * 1000;
	const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
	const DIAS_LONGOS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

	// fonte: "listagem" (uma pesquisa própria) ou "pauta" (as duas últimas
	// saem da mesma pesquisa da Buscar Pauta, filtrada por filtro()).
	const ITENS = [
		{
			id: "pendentes",
			fonte: "listagem",
			situacao: "8",
			attr: "data-pdp-audiencias-pendentes",
			spanId: "pdpAudienciasPendentes",
			rotulo: "Pendentes:",
			dica: "Audiências designadas cuja data já passou e que ainda não foram movimentadas (Listagem de Audiências → Pendentes)",
			titulo: "Audiências pendentes",
			nomeSituacao: "Pendentes",
			colunas: "atraso",
			pendentes: true,
			vermelho: true,
		},
		{
			id: "hoje",
			fonte: "listagem",
			situacao: "7",
			attr: "data-pdp-audiencias-hoje",
			spanId: "pdpAudienciasHoje",
			rotulo: "Para hoje:",
			dica: "Audiências marcadas para hoje (Listagem de Audiências → Para Hoje)",
			titulo: "Audiências para hoje",
			nomeSituacao: "Para Hoje",
			colunas: "hora",
		},
		{
			id: "semana",
			fonte: "pauta",
			situacao: "2",
			attr: "data-pdp-audiencias-semana",
			spanId: "pdpAudienciasSemana",
			rotulo: "Próximos 7 dias:",
			dica: "Audiências ainda não movimentadas marcadas de amanhã até daqui a 7 dias (Buscar Pauta → Não Movimentadas)",
			titulo: "Audiências nos próximos 7 dias",
			nomeSituacao: "Buscar Pauta, Não Movimentadas",
			colunas: "data",
			largo: true,
			filtro: (l) => ehDaSemana(l),
		},
		{
			id: "futuras",
			fonte: "pauta",
			situacao: "2",
			attr: "data-pdp-audiencias-futuras",
			spanId: "pdpAudienciasFuturas",
			rotulo: "Futuras (todas):", // com e sem réu preso (pedido do usuário)
			dica: "Audiências ainda não movimentadas marcadas de amanhã em diante (Buscar Pauta → Tipo: Todas, Situação: Não Movimentadas)",
			titulo: "Audiências futuras (todas)",
			nomeSituacao: "Buscar Pauta, Não Movimentadas",
			colunas: "data",
			estimativa: true,
			filtro: (l) => ehFutura(l),
		},
		{
			id: "futurasPreso",
			fonte: "pauta",
			situacao: "2",
			attr: "data-pdp-audiencias-futuras-preso",
			spanId: "pdpAudienciasFuturasPreso",
			rotulo: "Futuras (réu preso):",
			dica: "Audiências futuras (de amanhã em diante) em processos com réu preso",
			titulo: "Audiências futuras com réu preso",
			nomeSituacao: "Buscar Pauta, Não Movimentadas",
			colunas: "data",
			preso: true,
			vermelho: true,
			filtro: (l) => ehFutura(l) && l.reuPreso,
		},
		{
			// Duas ou mais audiências marcadas para o MESMO dia e horário (de
			// hoje em diante). Só aparece quando há alguma (pedido do usuário).
			id: "mesmoHorario",
			fonte: "pauta",
			situacao: "2",
			attr: "data-pdp-audiencias-mesmo-horario",
			spanId: "pdpAudienciasMesmoHorario",
			rotulo: "⚠ Mesmo dia e horário:",
			dica: "Audiências ainda não movimentadas, de hoje em diante, marcadas para o mesmo dia e o mesmo horário de outra",
			titulo: "Audiências no mesmo dia e horário",
			nomeSituacao: "Buscar Pauta, Não Movimentadas",
			colunas: "data",
			largo: true,
			vermelho: true,
			soComNumero: true,
			selecionar: (linhas) => noMesmoHorario(linhas),
		},
	];

	const TITULO_QUADRO = "Audiências";
	const ATTR_TABELA = "data-pdp-audiencias-tabela";

	function normalizar(texto) {
		return String(texto || "").replace(/ /g, " ").replace(/\s+/g, " ").trim();
	}

	function semAcento(texto) {
		return normalizar(texto).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
	}

	function naAnaliseDeJuntadas() {
		const atual = document.querySelector("#tabHorz li.currentTab");
		if (atual) return /^An[aá]lise de Juntadas$/i.test(normalizar(atual.textContent));
		return /(^|[?&])actionType=listaAnaliseJuntadas(&|$)/.test(location.search);
	}

	// Quadro "Para Realizar" da aba (o <h4> seguido do <fieldset>).
	function acharTabelaParaRealizar() {
		for (const h4 of document.querySelectorAll("h4")) {
			if (!/^Para Realizar$/i.test(normalizar(h4.textContent))) continue;
			let el = h4.nextElementSibling;
			while (el && el.tagName !== "FIELDSET") el = el.nextElementSibling;
			const tabela = el && el.querySelector("table.form, table");
			if (tabela) return tabela;
		}
		return null;
	}

	// Quadro próprio "Audiências", logo abaixo do "Para Realizar" (um <h4> e um
	// <fieldset><table class="form">, como os quadros do Projudi). Criado uma
	// vez; se o conteúdo da aba for trocado, é criado de novo.
	function acharTabelaAudiencias(paraRealizar) {
		const existente = document.querySelector("table[" + ATTR_TABELA + "]");
		if (existente) return existente;
		if (!paraRealizar) return null;
		const fsModelo = paraRealizar.closest("fieldset");
		if (!fsModelo || !fsModelo.parentNode) return null;
		let h4Modelo = fsModelo.previousElementSibling;
		while (h4Modelo && h4Modelo.tagName !== "H4") h4Modelo = h4Modelo.previousElementSibling;
		const h4 = document.createElement("h4");
		if (h4Modelo) {
			if (h4Modelo.className) h4.className = h4Modelo.className;
			if (h4Modelo.getAttribute("style")) h4.setAttribute("style", h4Modelo.getAttribute("style"));
		}
		h4.classList.remove("pdp-vm-original");
		h4.setAttribute("data-pdp-audiencias-quadro", "");
		h4.textContent = TITULO_QUADRO;
		const fs = document.createElement("fieldset");
		if (fsModelo.className) fs.className = fsModelo.className;
		if (fsModelo.getAttribute("style")) fs.setAttribute("style", fsModelo.getAttribute("style"));
		fs.classList.remove("pdp-vm-original");
		fs.setAttribute("data-pdp-audiencias-quadro", "");
		const tabela = document.createElement("table");
		tabela.className = paraRealizar.className || "form";
		tabela.setAttribute(ATTR_TABELA, "");
		tabela.appendChild(document.createElement("tbody"));
		fs.appendChild(tabela);
		fsModelo.after(h4, fs);
		// No visual novo da Mesa já montado, o quadro original fica escondido
		// e as linhas vão para o cartão (visualMesa.js).
		if (fsModelo.classList.contains("pdp-vm-original")) {
			h4.classList.add("pdp-vm-original");
			fs.classList.add("pdp-vm-original");
		}
		return tabela;
	}

	// ---- Projudi: pesquisa na Listagem de Audiências -------------------------

	function decodificar(bytes, tipo) {
		let charset = /charset=([\w-]+)/i.exec(tipo || "");
		if (!charset) charset = /charset=["']?([\w-]+)/i.exec(new TextDecoder("windows-1252").decode(bytes.slice(0, 4096)));
		try {
			return new TextDecoder((charset && charset[1]) || "windows-1252").decode(bytes);
		} catch (e) {
			return new TextDecoder("windows-1252").decode(bytes);
		}
	}

	async function baixar(url, opcoes) {
		const resposta = await fetch(url, Object.assign({ credentials: "same-origin", cache: "no-store" }, opcoes || {}));
		if (!resposta.ok) throw new Error("HTTP " + resposta.status);
		const bytes = new Uint8Array(await resposta.arrayBuffer());
		const texto = decodificar(bytes, resposta.headers.get("content-type"));
		return new DOMParser().parseFromString(texto, "text/html");
	}

	function enviarPost(url, corpo) {
		return baixar(url, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: corpo.toString(),
		});
	}

	function formularioDe(doc) {
		return doc.getElementById("audienciaForm") || doc.querySelector("form[name='audienciaForm']");
	}

	// Link "Listagem" do menu Audiências, nas janelas acima da Mesa (o menu
	// fica na página que contém o quadro central do Projudi).
	function linksDoMenu(texto) {
		const re = texto || /^Listagem$/i;
		const achados = [];
		let janela = window;
		for (let n = 0; n < 4; n++) {
			let pai;
			try {
				pai = janela.parent;
				if (!pai || pai === janela) break;
				const doc = pai.document; // erro se for de outro endereço
				for (const a of doc.querySelectorAll("a[href*='audiencia/busca.do']")) {
					if (re.test(normalizar(a.textContent))) achados.push(a.href);
				}
			} catch (e) {
				break;
			}
			janela = pai;
		}
		return achados;
	}

	// Campos do formulário como o navegador os enviaria (sem botões e sem a
	// situação, a data e a página, que são escolhidas depois).
	function camposBase(form, excluir) {
		const fora = excluir || ["idSituacaoAudiencia", "dataBusca", "pageNumber"];
		const campos = [];
		for (const el of form.elements) {
			if (!el.name || el.disabled) continue;
			const tipo = (el.type || "").toLowerCase();
			if (["submit", "button", "reset", "image", "file"].includes(tipo)) continue;
			if (fora.includes(el.name)) continue;
			if ((tipo === "checkbox" || tipo === "radio") && !el.checked) continue;
			if (el.tagName === "SELECT") {
				const opcoes = Array.from(el.options);
				let escolhidas = opcoes.filter((o) => o.selected);
				if (!escolhidas.length && !el.multiple && opcoes.length) escolhidas = [opcoes[0]];
				escolhidas.forEach((o) => campos.push([el.name, o.value]));
				continue;
			}
			campos.push([el.name, el.value]);
		}
		return { campos, temPagina: !!form.querySelector("[name='pageNumber']") };
	}

	// Formulário da Listagem (baixado uma vez por atualização da aba).
	async function lerFormulario() {
		const candidatos = [LISTAGEM].concat(linksDoMenu());
		for (const href of candidatos) {
			try {
				const doc = await baixar(href);
				const form = formularioDe(doc);
				if (form && form.querySelector("[name='idSituacaoAudiencia']")) {
					return Object.assign({ acao: new URL(form.getAttribute("action") || LISTAGEM, href).href }, camposBase(form));
				}
				console.log(TAG, href + " não trouxe a Listagem de Audiências");
			} catch (erro) {
				console.log(TAG, href + " falhou (" + erro.message + ")");
			}
		}
		throw new Error("Listagem de Audiências não encontrada");
	}

	// "Tipo da Audiência": a lista na mesma linha do rótulo (ou, sem ela, a
	// lista cujo nome fale em tipo de audiência) passa para "Todas".
	function escolherTodasNoTipo(form) {
		let lista = null;
		for (const td of form.querySelectorAll("td, th, label")) {
			if (!/^tipo da audiencia:?$/.test(semAcento(td.textContent))) continue;
			const linha = td.closest("tr");
			lista = linha && linha.querySelector("select");
			if (lista) break;
		}
		if (!lista) lista = Array.from(form.querySelectorAll("select[name]")).find((s) => /tipo.*audiencia|tipoaudiencia/i.test(s.name)) || null;
		if (!lista) {
			console.log(TAG, "Buscar Pauta: \"Tipo da Audiência\" não encontrado; mantido como veio");
			return;
		}
		const todas = Array.from(lista.options).find((o) => /^tod[ao]s?\b/.test(semAcento(o.textContent)));
		if (!todas) {
			console.log(TAG, "Buscar Pauta: opção \"Todas\" não encontrada no Tipo da Audiência; mantido como veio");
			return;
		}
		if (lista.value !== todas.value) {
			lista.value = todas.value;
			lista.dispatchEvent(new Event("change", { bubbles: true }));
		}
	}

	// Na tela real (com os scripts do Projudi): Tipo = Todas e Situação =
	// Não Movimentadas, clicando na bolinha como a pessoa faria.
	function preencherPauta(form) {
		escolherTodasNoTipo(form);
		const radio = form.querySelector("[name='idSituacaoAudiencia'][value='2']");
		if (radio && !radio.checked) radio.click();
		if (radio) radio.checked = true;
	}
	window.__pdpAudPreencherPauta = preencherPauta;

	// Abre uma página no quadro oculto e espera ela carregar.
	function carregarNoQuadro(quadro, acao) {
		return new Promise((resolve, reject) => {
			const limite = setTimeout(() => {
				quadro.removeEventListener("load", pronto);
				reject(new Error("o Projudi não respondeu a tempo"));
			}, 60000);
			function pronto() {
				clearTimeout(limite);
				quadro.removeEventListener("load", pronto);
				let doc = null;
				try {
					doc = quadro.contentDocument;
				} catch (e) { /* outro endereço */ }
				if (doc) resolve(doc);
				else reject(new Error("página de outro endereço"));
			}
			quadro.addEventListener("load", pronto);
			try {
				acao();
			} catch (erro) {
				clearTimeout(limite);
				quadro.removeEventListener("load", pronto);
				reject(erro);
			}
		});
	}

	// Texto de aviso que o Projudi mostra quando não pesquisa (para o console).
	function avisoDaPagina(doc) {
		const aviso = doc.querySelector(".errorMessage, .error, .erro, #errorMessages, .alert, .mensagemErro, font[color='red']");
		return aviso ? normalizar(aviso.textContent).slice(0, 200) : "";
	}

	// Futuras: a Busca de Audiências (menu Buscar Pauta) é aberta num quadro
	// oculto da própria Mesa, com os scripts do Projudi funcionando: a
	// extensão escolhe "Todas" no Tipo da Audiência, clica em "Não
	// Movimentadas" e em "Pesquisar", como a pessoa faria (montar o envio à
	// mão não basta nessa tela: o Projudi devolve o formulário sem
	// pesquisar). As páginas seguintes são pedidas no mesmo quadro, pela
	// "Próxima Página" do próprio Projudi. aoAvancar(resultado parcial) é
	// chamado a cada página lida.
	async function pesquisarPauta(aoAvancar, cancelada) {
		const candidatos = linksDoMenu(/^Buscar Pauta$/i).concat([LISTAGEM]);
		const quadro = document.createElement("iframe");
		quadro.setAttribute("data-pdp-aud-pauta", "");
		quadro.setAttribute("aria-hidden", "true");
		quadro.tabIndex = -1;
		quadro.style.cssText = "position:fixed;left:-10000px;top:0;width:1000px;height:700px;border:0;visibility:hidden;pointer-events:none";
		document.body.appendChild(quadro);
		try {
			let doc = null;
			let endereco = "";
			for (const href of candidatos) {
				try {
					const tela = await carregarNoQuadro(quadro, () => { quadro.src = href; });
					const form = formularioDe(tela);
					if (form && form.querySelector("[name='idSituacaoAudiencia'][value='2']")) {
						preencherPauta(form);
						const botao = form.querySelector("#pesquisar, input[type='submit'][value='Pesquisar']");
						doc = await carregarNoQuadro(quadro, () => {
							if (botao) botao.click();
							else HTMLFormElement.prototype.submit.call(form);
						});
						endereco = href;
						break;
					}
					console.log(TAG, href + " não trouxe a Busca de Audiências com \"Não Movimentadas\"");
				} catch (erro) {
					console.log(TAG, href + " falhou (" + erro.message + ")");
				}
			}
			if (!doc) throw new Error("Busca de Audiências (Buscar Pauta) não encontrada");
			const semResultado = !doc.querySelector("table.resultTable") && !doc.querySelector("#navigator .navLeft, div.navLeft");
			const radio = doc.querySelector("[name='idSituacaoAudiencia'][value='2']");
			if (semResultado && radio) {
				const aviso = avisoDaPagina(doc);
				throw new Error("o Projudi voltou à tela de busca sem pesquisar" + (aviso ? " (" + aviso + ")" : ""));
			}
			const total = lerTotal(doc);
			const linhas = lerLinhas(doc, doc.baseURI);
			const vistas = new Set(linhas.map(chave));
			let inicio = inicioDaPagina(doc) || 1;
			for (let n = 1; n < MAX_PAGINAS_PAUTA && linhas.length < total; n++) {
				// Outra contagem começou (↻, aba recarregada): esta para aqui,
				// para as duas não se misturarem na sessão do Projudi.
				if (cancelada && cancelada()) throw new Error("contagem substituída por outra mais nova");
				const link = doc.querySelector("#navigator a.arrowNextOn");
				if (!link) break;
				aoAvancar({ total, linhas: linhas.slice(), completo: false, lendo: true });
				let proxima;
				try {
					proxima = await carregarNoQuadro(quadro, () => irParaProxima(doc, link));
				} catch (erro) {
					console.log(TAG, "futuras: a página seguinte falhou (" + erro.message + ")");
					break;
				}
				const inicioNovo = inicioDaPagina(proxima);
				if (!inicioNovo || inicioNovo <= inicio) {
					console.log(TAG, "futuras: a página seguinte não avançou; usando as " + linhas.length + " linhas já lidas");
					break;
				}
				inicio = inicioNovo;
				doc = proxima;
				lerLinhas(proxima, proxima.baseURI).forEach((l) => {
					if (vistas.has(chave(l))) return;
					vistas.add(chave(l));
					linhas.push(l);
				});
			}
			return { total, linhas, completo: linhas.length >= total, endereco };
		} finally {
			quadro.remove();
		}
	}

	// "Próxima Página" no quadro: repete as atribuições do link
	// ("document.forms['audienciaForm']['pageNumber'].value='2'") no
	// formulário da página e o envia; sem elas, clica no link.
	function irParaProxima(doc, link) {
		const trecho = (link.getAttribute("href") || "") + "\n" + (link.getAttribute("onclick") || "");
		const form = formularioDe(doc);
		let achou = false;
		let m;
		const atribuicao = /document\.forms\[['"][^'"]+['"]\]\[['"]([^'"]+)['"]\]\.value\s*=\s*['"]([^'"]*)['"]/g;
		while (form && (m = atribuicao.exec(trecho))) {
			let campo = form.elements.namedItem(m[1]);
			if (campo && campo.length && !campo.tagName) campo = campo[0];
			if (!campo) {
				campo = doc.createElement("input");
				campo.type = "hidden";
				campo.name = m[1];
				form.appendChild(campo);
			}
			campo.value = m[2];
			achou = true;
		}
		if (achou) HTMLFormElement.prototype.submit.call(form);
		else link.click();
	}

	function envioDe(base, item) {
		const campos = base.campos.concat([["idSituacaoAudiencia", item.situacao], ["dataBusca", ""]]);
		if (base.temPagina) campos.push(["pageNumber", "1"]);
		return { acao: base.acao, campos };
	}

	function lerTotal(doc) {
		const nav = doc.querySelector("#navigator .navLeft, div.navLeft");
		const m = nav && /([\d.]+)\s*registro/i.exec(nav.textContent);
		if (m) return parseInt(m[1].replace(/\./g, ""), 10);
		const tabela = tabelaDe(doc);
		if (tabela && tabela.tBodies[0]) return linhasDaTabela(tabela).length;
		if (/nenhum\s+registro|nenhuma\s+audi/i.test(doc.body ? doc.body.textContent : "")) return 0;
		if (formularioDe(doc)) return 0; // formulário sem lista: nenhuma audiência
		throw new Error("total não encontrado na resposta");
	}

	// "exibindo de 21 até 24": o primeiro registro da página.
	function inicioDaPagina(doc) {
		const nav = doc.querySelector("#navigator .navLeft, div.navLeft");
		const m = nav && /exibindo\s+de\s+([\d.]+)/i.exec(nav.textContent);
		return m ? parseInt(m[1].replace(/\./g, ""), 10) : null;
	}

	function paginaAtual(doc) {
		const b = doc.querySelector("#navigator .navRight b");
		const n = b && parseInt(b.textContent, 10);
		return Number.isFinite(n) ? n : 1;
	}

	function tabelaDe(doc) {
		const form = formularioDe(doc);
		return (form && form.querySelector("table.resultTable")) || doc.querySelector("table.resultTable");
	}

	function linhasDaTabela(tabela) {
		return Array.from(tabela.tBodies[0] ? tabela.tBodies[0].rows : []).filter((tr) => tr.cells.length >= 4);
	}

	// Linhas da página: processo, data, tipo e réu preso, pelas colunas do
	// cabeçalho (Processo/Recurso, Partes, Local, Data, Tipo, Modalidade,
	// Situação).
	function lerLinhas(doc, base) {
		const tabela = tabelaDe(doc);
		if (!tabela) return [];
		const cab = Array.from(tabela.querySelectorAll("thead th")).map((th) => semAcento(th.textContent));
		const col = (re, padrao) => {
			const i = cab.findIndex((t) => re.test(t));
			return i >= 0 ? i : padrao;
		};
		const iProc = col(/^processo/, 0);
		const iData = col(/^data/, 3);
		const iTipo = col(/^tipo/, 4);
		const linhas = [];
		for (const tr of linhasDaTabela(tabela)) {
			const celulas = tr.cells;
			const a = celulas[iProc] && celulas[iProc].querySelector("a[href*='processo.do']");
			const numero = normalizar((celulas[iProc] && (celulas[iProc].querySelector("em") || celulas[iProc]).textContent) || "");
			const dataTexto = normalizar(celulas[iData] && celulas[iData].textContent);
			const m = /(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/.exec(dataTexto);
			const data = m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0)) : null;
			linhas.push({
				numero,
				href: a ? new URL(a.getAttribute("href"), base).href : "",
				dataTexto,
				data,
				tipo: normalizar(celulas[iTipo] && celulas[iTipo].textContent),
				reuPreso: !!tr.querySelector(".class_flag_REU_PRESO, img[title='Réu Preso'], img[src*='preso.png']"),
			});
		}
		return linhas;
	}

	// Como a "Próxima Página" do Projudi seria pedida, a partir do link do
	// #navigator: atribuições a campos do formulário ("document.forms[...]
	// [...].value='2'"), endereço comum, location.href=, submitPage(...).
	// Sem padrão conhecido, tenta pageNumber = página atual + 1 (a página que
	// voltar é conferida pelo "exibindo de").
	function pedidoDaProxima(doc, envio) {
		const link = doc.querySelector("#navigator a.arrowNextOn");
		if (!link) return null;
		const href = link.getAttribute("href") || "";
		const onclick = link.getAttribute("onclick") || "";
		const trecho = href + "\n" + onclick;
		const corpo = new URLSearchParams(envio.campos);
		const form = formularioDe(doc);
		if (form) {
			form.querySelectorAll("input[type='hidden'][name]").forEach((campo) => corpo.set(campo.name, campo.value));
		}
		let achou = false;
		let m;
		const atribuicao = /document\.forms\[['"][^'"]+['"]\]\[['"]([^'"]+)['"]\]\.value\s*=\s*['"]([^'"]*)['"]/g;
		while ((m = atribuicao.exec(trecho))) {
			corpo.set(m[1], m[2]);
			achou = true;
		}
		const porId = /getElementById\(\s*['"]([^'"]+)['"]\s*\)\.value\s*=\s*['"]([^'"]*)['"]/g;
		while ((m = porId.exec(trecho))) {
			const campo = form && form.querySelector("#" + CSS.escape(m[1]));
			corpo.set((campo && campo.name) || m[1], m[2]);
			achou = true;
		}
		if (achou) return { url: envio.acao, corpo };
		if (href && !/^\s*(javascript:|#)/i.test(href)) return { url: new URL(href, envio.acao).href };
		const local = /location\.href\s*=\s*['"]([^'"]+)['"]/.exec(trecho);
		if (local) return { url: new URL(local[1], envio.acao).href };
		const submit = /submitPage\(\s*['"]([^'"]+)['"]/.exec(trecho);
		if (submit) return { url: new URL(submit[1], envio.acao).href, corpo };
		console.log(TAG, "\"Próxima Página\" sem padrão conhecido — tentando pageNumber. href:", href || "(nenhum)", "| onclick:", onclick || "(nenhum)");
		corpo.set("pageNumber", String(paginaAtual(doc) + 1));
		return { url: envio.acao, corpo };
	}

	function chave(l) {
		return l.numero + "|" + l.dataTexto + "|" + l.tipo;
	}

	// aoAvancar(resultado parcial): chamado a cada página lida (para mostrar
	// logo o que já se sabe enquanto as demais páginas chegam).
	async function pesquisar(envio, item, maxPaginas, aoAvancar) {
		const doc = await enviarPost(envio.acao, new URLSearchParams(envio.campos));
		if (!formularioDe(doc)) throw new Error("a pesquisa não trouxe a Listagem de Audiências");
		const marcada = doc.querySelector("[name='idSituacaoAudiencia'][value='" + item.situacao + "']");
		if (marcada && !marcada.checked && !marcada.hasAttribute("checked")) throw new Error("a pesquisa não ficou em \"" + item.nomeSituacao + "\"");
		const total = lerTotal(doc);
		const linhas = lerLinhas(doc, envio.acao);
		const vistas = new Set(linhas.map(chave));
		let atual = doc;
		let inicio = inicioDaPagina(doc) || 1;
		const limite = maxPaginas || MAX_PAGINAS;
		for (let n = 1; n < limite && linhas.length < total; n++) {
			if (aoAvancar) aoAvancar({ total, linhas: linhas.slice(), completo: false, lendo: true });
			const pedido = pedidoDaProxima(atual, envio);
			if (!pedido) break;
			let proxima;
			try {
				proxima = pedido.corpo ? await enviarPost(pedido.url, pedido.corpo) : await baixar(pedido.url);
			} catch (erro) {
				console.log(TAG, item.id + ": a página seguinte falhou (" + erro.message + ")");
				break;
			}
			const inicioNovo = inicioDaPagina(proxima);
			if (!formularioDe(proxima) || !inicioNovo || inicioNovo <= inicio) {
				console.log(TAG, item.id + ": a página seguinte não avançou; usando as " + linhas.length + " linhas já lidas");
				break;
			}
			inicio = inicioNovo;
			atual = proxima;
			lerLinhas(proxima, envio.acao).forEach((l) => {
				if (vistas.has(chave(l))) return;
				vistas.add(chave(l));
				linhas.push(l);
			});
		}
		return { total, linhas, completo: linhas.length >= total };
	}

	// Clique no número: envia, na própria página (ou em outra aba), a pesquisa.
	function abrir(envio, alvo) {
		const form = document.createElement("form");
		form.method = "post";
		form.action = envio.acao;
		if (alvo) form.target = alvo;
		form.style.display = "none";
		envio.campos.forEach(([nome, valor]) => {
			const input = document.createElement("input");
			input.type = "hidden";
			input.name = nome;
			input.value = valor;
			form.appendChild(input);
		});
		document.body.appendChild(form);
		form.submit();
		form.remove();
	}

	// ---- Contas ---------------------------------------------------------------

	function hojeMeiaNoite() {
		const d = new Date();
		return new Date(d.getFullYear(), d.getMonth(), d.getDate());
	}

	// De amanhã em diante (a de hoje tem número próprio).
	function ehFutura(l) {
		const h = hojeMeiaNoite();
		return !!l.data && l.data >= new Date(h.getFullYear(), h.getMonth(), h.getDate() + 1);
	}

	// "17/12/2026 13:15" → mesma chave para o mesmo dia e horário.
	function chaveDoHorario(l) {
		const d = l.data;
		return d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate() + " " + d.getHours() + ":" + d.getMinutes();
	}

	// Audiências de hoje em diante que dividem dia e horário com outra.
	function noMesmoHorario(linhas) {
		const h = hojeMeiaNoite();
		const grupos = new Map();
		linhas.forEach((l) => {
			if (!l.data || l.data < h) return;
			const k = chaveDoHorario(l);
			if (!grupos.has(k)) grupos.set(k, []);
			grupos.get(k).push(l);
		});
		const juntas = [];
		grupos.forEach((g) => { if (g.length > 1) juntas.push(...g); });
		return juntas;
	}

	// De amanhã até daqui a 7 dias (inclusive).
	function ehDaSemana(l) {
		const h = hojeMeiaNoite();
		return ehFutura(l) && l.data < new Date(h.getFullYear(), h.getMonth(), h.getDate() + 8);
	}

	// "daqui a 12 dias", "daqui a 14 meses", "daqui a 2 anos e 1 mês".
	function distancia(data) {
		const h = hojeMeiaNoite();
		const dia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
		const dias = Math.round((dia - h) / DIA_MS);
		if (dias < 60) return "daqui a " + plural(dias, "dia", "dias");
		let meses = (dia.getFullYear() - h.getFullYear()) * 12 + dia.getMonth() - h.getMonth();
		if (dia.getDate() < h.getDate()) meses--;
		if (meses < 24) return "daqui a " + plural(meses, "mês", "meses");
		const anos = Math.floor(meses / 12);
		const resto = meses % 12;
		return "daqui a " + plural(anos, "ano", "anos") + (resto ? " e " + plural(resto, "mês", "meses") : "");
	}

	function diasDeAtraso(data) {
		if (!data) return null;
		const dia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
		return Math.max(0, Math.round((hojeMeiaNoite() - dia) / DIA_MS));
	}

	function resumo(resultado) {
		const linhas = resultado.linhas;
		const comData = linhas.filter((l) => l.data);
		const maisAntiga = comData.reduce((a, l) => (!a || l.data < a.data ? l : a), null);
		return {
			reuPreso: linhas.filter((l) => l.reuPreso).length,
			antigas: comData.filter((l) => diasDeAtraso(l.data) > DIAS_ANTIGA).length,
			maisAntiga,
		};
	}

	function plural(n, um, varios) {
		return n + " " + (n === 1 ? um : varios);
	}

	// ---- Tela -----------------------------------------------------------------

	function instalarEstilo() {
		if (document.getElementById("pdp-aud-estilo")) return;
		const estilo = document.createElement("style");
		estilo.id = "pdp-aud-estilo";
		estilo.textContent = [
			".pdp-aud-detalhe { margin-left: 10px; font-size: 11px; color: #555; font-weight: normal; white-space: normal; }",
			".pdp-aud-detalhe .pdp-aud-preso { color: #d00000; font-weight: bold; }",
			".pdp-aud-detalhe .pdp-aud-sep { color: #aaa; margin: 0 4px; }",
			"span.contador.pdp-aud-num-vermelho { color: #d00000; }",
			".pdp-aud-carregando { font-style: italic; color: #777; }",
			"html.pdp-vm .pdp-vm-blocos tr.pdp-aud-linha-larga { grid-column: 1 / -1; }",
			"html.pdp-vm .pdp-vm-audiencias tr.pdp-aud-topo { border-top: 0 !important; padding-top: 0 !important; }",
			"html.pdp-vm .pdp-vm-audiencias tr.pdp-aud-sozinha { grid-column: 1 / -1 !important; }",
			".pdp-aud-recontar { margin-left: 8px; padding: 0 5px; border: 1px solid transparent; border-radius: 4px; background: none; font: inherit; font-size: 13px; line-height: 1.2; color: inherit; cursor: pointer; vertical-align: middle; }",
			".pdp-aud-recontar:hover:not(:disabled) { border-color: currentColor; }",
			".pdp-aud-recontar:disabled { opacity: .45; cursor: default; }",
			".pdp-aud-recontar.pdp-aud-girando { animation: pdp-aud-girar 1s linear infinite; }",
			"@keyframes pdp-aud-girar { to { transform: rotate(360deg); } }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-carregando { font-size: 11px; color: var(--vm-fraco, #999); }",
			"html.pdp-vm .pdp-vm-blocos span.pdp-aud-espera { font-size: 28px; font-weight: 700; line-height: 1.1; color: var(--vm-fraco, #999); }",
			"html.pdp-vm .pdp-vm-blocos span.contador.pdp-aud-num-vermelho { color: var(--vm-urgente, #d00000); }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe { display: block; margin: 2px 0 0; font-size: 12px; line-height: 1.35; color: var(--vm-suave, #555); }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe .pdp-aud-preso { color: var(--vm-urgente, #d00000); }",
			// No cartão estreito do visual novo: uma informação por linha.
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe > span:not(.pdp-aud-sep), html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe > a { display: block; white-space: nowrap; }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe > span.pdp-aud-preso-alerta { display: table; margin: 1px 0; }",
			".pdp-aud-detalhe a.pdp-aud-processo { font-size: inherit !important; font-weight: normal !important; color: inherit !important; text-decoration: underline !important; font-variant-numeric: tabular-nums; }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe.pdp-aud-futuras { font-size: 11px; }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe a.pdp-aud-processo { font-size: 10.5px !important; letter-spacing: -.02em; }",
			"html.pdp-vm .pdp-vm-blocos .pdp-aud-detalhe > .pdp-aud-sep { display: none; }",
			"#pdp-aud-janela { position: fixed; z-index: 2147483000; background: #fff; color: #222; border: 1px solid #b9bfa8; border-radius: 6px;",
			"  box-shadow: 0 6px 22px rgba(0,0,0,.22); font: 12px Arial, Helvetica, sans-serif; max-width: 640px; min-width: 380px; }",
			"#pdp-aud-janela .pdp-aud-jtitulo { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 5px 8px 5px 10px; font-weight: bold; background: #eef0e4; border-bottom: 1px solid #d6dac8; border-radius: 6px 6px 0 0; }",
			"#pdp-aud-janela .pdp-aud-jbaixar { display: inline-flex; gap: 4px; flex: none; }",
			"#pdp-aud-janela .pdp-aud-jbotao { padding: 2px 8px; border: 1px solid #b9bfa8; border-radius: 4px; background: #fff; font: bold 11px Arial, Helvetica, sans-serif; color: #3e4034; cursor: pointer; }",
			"#pdp-aud-janela .pdp-aud-jbotao:hover:not(:disabled) { background: #fff8e6; border-color: #a08a50; }",
			"#pdp-aud-janela .pdp-aud-jbotao:disabled { cursor: progress; color: #8a6a1a; background: #fff8e0; }",
			"#pdp-aud-janela .pdp-aud-javiso { padding: 6px 10px; background: #fff8d8; border-bottom: 1px solid #e5d48a; color: #5a4a10; font-size: 11px; }",
			"#pdp-aud-janela .pdp-aud-javiso.pdp-aud-javiso-ok { background: #e6f2e3; border-color: #b7d3b0; color: #2f5d2a; }",
			// Altura de 10 linhas; as demais, rolando a janelinha.
			"#pdp-aud-janela .pdp-aud-jcorpo { max-height: 282px; overflow: auto; overscroll-behavior: contain; }",
			"#pdp-aud-janela table { border-collapse: collapse; width: 100%; }",
			"#pdp-aud-janela th { position: sticky; top: 0; background: #f7f8f1; text-align: left; padding: 4px 8px; border-bottom: 1px solid #ddd; font-size: 11px; color: #555; }",
			"#pdp-aud-janela td { padding: 4px 8px; border-bottom: 1px solid #eee; vertical-align: top; }",
			"#pdp-aud-janela td.pdp-aud-num { white-space: nowrap; }",
			"#pdp-aud-janela td.pdp-aud-antiga { color: #d00000; font-weight: bold; }",
			"#pdp-aud-janela .pdp-aud-selo { display: inline-block; padding: 0 6px; border-radius: 9px; background: #fde2e2; color: #b00000; font-size: 11px; font-weight: bold; white-space: nowrap; }",
			"#pdp-aud-janela .pdp-aud-jtipos { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 10px; border-bottom: 1px solid #eee; background: #fbfbf6; }",
			"#pdp-aud-janela [hidden] { display: none !important; }",
			".pdp-aud-detalhe .pdp-aud-preso-alerta { display: inline; width: fit-content; padding: 0 6px; -webkit-box-decoration-break: clone; box-decoration-break: clone; line-height: 1.6; border-radius: 9px; background: #fde2e2; color: #a00000; font-weight: bold; }",
			"#pdp-aud-janela tr.pdp-aud-jpreso td { background: #fff0f0; }",
			"#pdp-aud-janela tr.pdp-aud-jdia td { padding: 5px 8px 3px; background: #f4f1e4; color: #6b5a2e; font-size: 11px; font-weight: bold; border-top: 1px solid #e3dcc3; }",
			"#pdp-aud-janela tr.pdp-aud-jdia td span { font-weight: normal; color: #8a7a50; }",
			".pdp-aud-nota-cache { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-left: 6px; font: italic 400 10.5px sans-serif; letter-spacing: 0; text-transform: none; color: #8a7a50; }",
			"#pdp-aud-janela .pdp-aud-jcarregando { margin-left: 8px; font-weight: normal; font-style: italic; font-size: 11px; color: #9a5b06; animation: pdp-aud-pulsar 1.2s ease-in-out infinite; }",
			"@keyframes pdp-aud-pulsar { 50% { opacity: .45; } }",
			"#pdp-aud-janela .pdp-aud-jtipo { padding: 1px 7px; border: 1px solid #e0dcc8; border-radius: 9px; background: #fff; font-size: 11px; color: #444; white-space: nowrap; }",
			"#pdp-aud-janela .pdp-aud-jtipo b { color: #222; }",
			"#pdp-aud-janela .pdp-aud-jtipo[data-tipo] { cursor: pointer; }",
			"#pdp-aud-janela .pdp-aud-jtipo[data-tipo]:hover { border-color: #a08a50; background: #fff8e6; }",
			"#pdp-aud-janela .pdp-aud-jtipo.pdp-aud-jtipo-on, #pdp-aud-janela .pdp-aud-jtipo.pdp-aud-jtipo-on:hover { border-color: #9a5b06; background: #9a5b06; color: #fff; }",
			"#pdp-aud-janela .pdp-aud-jtipo.pdp-aud-jtipo-on b { color: #fff; }",
			"#pdp-aud-janela .pdp-aud-jbusca { display: block; box-sizing: border-box; width: calc(100% - 20px); margin: 6px 10px; padding: 4px 8px; border: 1px solid #ccc; border-radius: 4px; font: 12px Arial, Helvetica, sans-serif; }",
			"#pdp-aud-janela .pdp-aud-jrodape { padding: 6px 10px; color: #666; font-size: 11px; border-top: 1px solid #eee; }",
		].join("\n");
		(document.head || document.documentElement).appendChild(estilo);
	}

	// Linha da extensão no quadro "Audiências" (cria se ainda não houver)
	// e devolve a célula do número.
	function celulaDoTotal(tabela, item) {
		const existente = document.querySelector("tr[" + item.attr + "]");
		if (existente && existente.cells[1]) return existente.cells[1];
		const corpo = tabela.tBodies[0] || tabela;
		const tr = document.createElement("tr");
		tr.setAttribute(item.attr, "");
		if (item.largo) tr.classList.add("pdp-aud-linha-larga");
		const tdRotulo = document.createElement("td");
		tdRotulo.className = "label";
		const modelo = document.querySelector("td.label[style]");
		tdRotulo.setAttribute("style", (modelo && modelo.getAttribute("style")) || "width:150px");
		const label = document.createElement("label");
		label.textContent = item.rotulo;
		label.style.fontWeight = "bold"; // rótulos do quadro em negrito (pedido do usuário)
		label.title = item.dica;
		tdRotulo.appendChild(label);
		const tdValor = document.createElement("td");
		tr.append(tdRotulo, tdValor);
		corpo.appendChild(tr);
		return tdValor;
	}

	// "important": vence o display do visual novo da Mesa (visualMesa.css).
	function mostrarLinha(tr, visivel) {
		if (!tr) return;
		if (visivel) tr.style.removeProperty("display");
		else tr.style.setProperty("display", "none", "important");
		marcarTopo(tr.parentNode);
	}

	// Visual novo: a linha fina que separa os grupos do quadro não aparece
	// no grupo que ficou no alto (quando os de cima estão escondidos).
	function marcarTopo(corpo) {
		if (!corpo || !corpo.querySelectorAll) return;
		const linhas = Array.from(corpo.querySelectorAll(ITENS.map((i) => "tr[" + i.attr + "]").join(",")));
		const visiveis = linhas.filter((tr) => tr.style.display !== "none");
		const primeira = visiveis[0];
		linhas.forEach((tr) => {
			const topo = !!primeira && (tr === primeira || (primeira.hasAttribute("data-pdp-audiencias-futuras") && tr.hasAttribute("data-pdp-audiencias-futuras-preso") && visiveis[1] === tr));
			tr.classList.toggle("pdp-aud-topo", topo);
		});
		// Sem futuras de réu preso, as futuras ocupam a largura toda: a linha
		// fina acima delas fica inteira, e não pela metade.
		const futuras = linhas.find((tr) => tr.hasAttribute("data-pdp-audiencias-futuras"));
		const preso = linhas.find((tr) => tr.hasAttribute("data-pdp-audiencias-futuras-preso"));
		if (futuras) futuras.classList.toggle("pdp-aud-sozinha", !preso || preso.style.display === "none");
	}

	function mostrarEspera(celula) {
		// Sem a classe "contador": "Ocultar contadores zerados"
		// (mesaAnalistaContadores.js) leria o "…" como zero e esconderia a
		// linha enquanto conta.
		const espera = document.createElement("span");
		espera.className = "pdp-aud-espera";
		espera.textContent = "…";
		espera.title = "Contando…";
		celula.replaceChildren(espera, avisoCarregando(celula));
		mostrarLinha(celula.closest("tr"), true);
	}

	// "carregando…" pequeno, abaixo do número, enquanto a contagem não
	// termina (pedido do usuário). Um por célula, reaproveitado.
	function avisoCarregando(celula) {
		if (!celula.__pdpCarregando) {
			celula.__pdpCarregando = texto("span", "pdp-aud-detalhe pdp-aud-carregando", "carregando…");
			celula.__pdpCarregando.title = "A extensão ainda está lendo as páginas do Projudi.";
		}
		return celula.__pdpCarregando;
	}

	function texto(tag, classe, conteudo) {
		const el = document.createElement(tag);
		if (classe) el.className = classe;
		if (conteudo != null) el.textContent = conteudo;
		return el;
	}

	function detalheCom(partes) {
		if (!partes.length) return null;
		const detalhe = texto("span", "pdp-aud-detalhe");
		partes.forEach((p, i) => {
			if (i) detalhe.appendChild(texto("span", "pdp-aud-sep", "·"));
			detalhe.appendChild(p);
		});
		return detalhe;
	}

	// Abaixo do total das pendentes: réu preso, há mais de 30 dias e a mais antiga.
	function detalheDasPendentes(resultado) {
		if (!resultado.total) return null;
		const r = resumo(resultado);
		const partes = [];
		// Réu preso com audiência pendente: em destaque, com o maior atraso
		// entre elas (é o caso que mais exige atenção).
		if (r.reuPreso) {
			const presos = resultado.linhas.filter((l) => l.reuPreso && l.data);
			const maior = presos.reduce((m, l) => Math.max(m, diasDeAtraso(l.data) || 0), 0);
			const alerta = texto("span", "pdp-aud-preso-alerta", "⚠ " + plural(r.reuPreso, "com réu preso", "com réu preso"));
			alerta.title = "Audiências pendentes em processos com réu preso. Na lista, ficam destacadas em vermelho.";
			partes.push(alerta);
			if (presos.length) partes.push(texto("span", "pdp-aud-preso", "a mais atrasada: " + plural(maior, "dia", "dias")));
		}
		if (r.antigas) partes.push(texto("span", "", plural(r.antigas, "há mais de " + DIAS_ANTIGA + " dias", "há mais de " + DIAS_ANTIGA + " dias")));
		if (r.maisAntiga) {
			const dias = diasDeAtraso(r.maisAntiga.data);
			partes.push(texto("span", "", "mais antiga: " + r.maisAntiga.dataTexto.slice(0, 10) + " (" + plural(dias, "dia", "dias") + ")"));
		}
		if (!resultado.completo) partes.push(texto("span", "", "nas " + resultado.linhas.length + " primeiras"));
		return detalheCom(partes);
	}

	// Abaixo das futuras (pedido do usuário), em duas linhas, com o rótulo
	// "mais antiga" (escolha do usuário): a data da ÚLTIMA audiência da
	// pauta (a de data mais distante, a da última página) e o número único
	// do processo dela (link para o processo). Só com todas as páginas lidas.
	function detalheDasFuturas(resultado) {
		const comData = resultado.linhas.filter((l) => l.data);
		const proxima = comData.reduce((a, l) => (!a || l.data >= a.data ? l : a), null);
		const partes = [];
		if (proxima) {
			const quando = texto("span", "", "mais antiga: " + proxima.dataTexto.slice(0, 10));
			quando.title = proxima.dataTexto + (proxima.tipo ? " — " + proxima.tipo : "");
			partes.push(quando);
			// Até quando a pauta já está ocupada.
			partes.push(texto("span", "", distancia(proxima.data)));
			let numero;
			if (proxima.href) {
				numero = texto("a", "pdp-aud-processo", proxima.numero);
				numero.href = proxima.href;
				numero.title = "Abrir o processo";
			} else numero = texto("span", "pdp-aud-processo", proxima.numero);
			partes.push(numero);
		}
		if (!resultado.completo && resultado.linhas.length) partes.push(texto("span", "", "nas " + resultado.linhas.length + " primeiras"));
		const detalhe = detalheCom(partes);
		if (detalhe) detalhe.classList.add("pdp-aud-futuras");
		return detalhe;
	}

	// Abaixo dos próximos 7 dias: quantas são de réu preso.
	// e o dia com mais audiências (só se tiver mais de uma).
	function detalheDaSemana(resultado) {
		const partes = [];
		const presos = resultado.linhas.filter((l) => l.reuPreso).length;
		if (presos) partes.push(texto("span", "pdp-aud-preso", plural(presos, "com réu preso", "com réu preso")));
		const porDia = new Map();
		resultado.linhas.forEach((l) => {
			if (!l.data) return;
			const k = l.dataTexto.slice(0, 10);
			porDia.set(k, (porDia.get(k) || { n: 0, data: l.data }));
			porDia.get(k).n++;
		});
		let cheio = null;
		porDia.forEach((v, k) => { if (!cheio || v.n > cheio.n) cheio = { k, n: v.n, data: v.data }; });
		if (cheio && cheio.n > 1) {
			const dia = texto("span", "", "dia mais cheio: " + DIAS_CURTOS[cheio.data.getDay()] + " " + cheio.k.slice(0, 5) + " (" + cheio.n + ")");
			dia.title = "Dia, nos próximos 7 dias, com mais audiências marcadas: " + cheio.k;
			partes.push(dia);
		}
		return detalheCom(partes);
	}

	// Abaixo do "Mesmo dia e horário": em quantos horários e o primeiro.
	function detalheDoMesmoHorario(resultado) {
		const horarios = new Map();
		resultado.linhas.forEach((l) => horarios.set(chaveDoHorario(l), l));
		if (!horarios.size) return null;
		const primeira = resultado.linhas.reduce((a, l) => (!a || l.data < a.data ? l : a), null);
		return detalheCom([
			texto("span", "", "em " + plural(horarios.size, "horário", "horários")),
			texto("span", "", "o primeiro: " + primeira.dataTexto.slice(0, 16)),
		]);
	}

	// ---- Janelinha com a lista (ao pousar o mouse no número) ------------------

	let janela = null;
	let fecharTimer = null;

	function fecharJanela() {
		clearTimeout(fecharTimer);
		if (janela) janela.remove();
		janela = null;
	}

	function agendarFechar() {
		clearTimeout(fecharTimer);
		fecharTimer = setTimeout(fecharJanela, 300);
	}

	function linhaDaJanela(item, l) {
		const tr = texto("tr");
		const tdNum = tr.appendChild(texto("td", "pdp-aud-num"));
		if (l.href) {
			const a = texto("a", "", l.numero);
			a.href = l.href;
			tdNum.appendChild(a);
		} else tdNum.textContent = l.numero;
		if (item.colunas === "atraso") {
			tr.appendChild(texto("td", "pdp-aud-num", l.dataTexto));
			const dias = diasDeAtraso(l.data);
			tr.appendChild(texto("td", "pdp-aud-num" + (dias > DIAS_ANTIGA ? " pdp-aud-antiga" : ""), dias == null ? "" : plural(dias, "dia", "dias")));
		} else if (item.colunas === "hora") {
			tr.appendChild(texto("td", "pdp-aud-num", l.dataTexto.slice(11) || l.dataTexto));
		} else {
			tr.appendChild(texto("td", "pdp-aud-num", l.dataTexto));
		}
		tr.appendChild(texto("td", "", l.tipo));
		const tdReu = tr.appendChild(texto("td", "pdp-aud-num"));
		if (l.reuPreso) tdReu.appendChild(texto("span", "pdp-aud-selo", "Réu preso"));
		if (l.reuPreso && item.pendentes) tr.classList.add("pdp-aud-jpreso");
		return tr;
	}

	// Mostra as 10 primeiras linhas; ao rolar até perto do fim, acrescenta as
	// seguintes, de 20 em 20, até a última.
	// ---- Baixar a lista (Excel e PDF) -----------------------------------------

	// Colunas exportadas: as mesmas da janelinha, com "Réu preso" em Sim/Não.
	function tabelaParaExportar(item, linhas) {
		const cab = ["Processo", "Data", item.colunas === "atraso" ? "Atraso (dias)" : null, "Tipo", "Réu preso"].filter(Boolean);
		const corpo = linhas.map((l) => {
			const dias = diasDeAtraso(l.data);
			return [l.numero, l.data || l.dataTexto, item.colunas === "atraso" ? (dias == null ? "" : dias) : null, l.tipo, l.reuPreso ? "Sim" : "Não"].filter((v) => v !== null);
		});
		return { cab, corpo };
	}

	function nomeDoArquivo(item, extensao) {
		const h = new Date();
		const dois = (n) => String(n).padStart(2, "0");
		const base = semAcento(item.titulo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
		return base + "-" + h.getFullYear() + "-" + dois(h.getMonth() + 1) + "-" + dois(h.getDate()) + "." + extensao;
	}

	function baixarArquivo(blob, nome) {
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = nome;
		a.style.display = "none";
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 60000);
	}

	// CRC-32 (necessário dentro do arquivo .zip do .xlsx).
	let tabelaCrc = null;
	function crc32(bytes) {
		if (!tabelaCrc) {
			tabelaCrc = new Uint32Array(256);
			for (let n = 0; n < 256; n++) {
				let c = n;
				for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
				tabelaCrc[n] = c >>> 0;
			}
		}
		let c = 0xffffffff;
		for (let i = 0; i < bytes.length; i++) c = tabelaCrc[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
		return (c ^ 0xffffffff) >>> 0;
	}

	// .zip sem compressão (é o que um .xlsx é por dentro).
	function zipSimples(arquivos) {
		const cod = new TextEncoder();
		const partes = [];
		const central = [];
		let posicao = 0;
		const u16 = (v) => [v & 0xff, (v >>> 8) & 0xff];
		const u32 = (v) => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];
		arquivos.forEach(([nome, conteudo]) => {
			const nomeB = cod.encode(nome);
			const dados = cod.encode(conteudo);
			const crc = crc32(dados);
			// versão 20, bit 11 (nomes em UTF-8), sem compressão, data 01/01/1980
			const comum = [].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(dados.length), u32(dados.length), u16(nomeB.length), u16(0));
			const local = new Uint8Array([].concat(u32(0x04034b50), comum));
			partes.push(local, nomeB, dados);
			central.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), comum, u16(0), u16(0), u16(0), u32(0), u32(posicao))), nomeB);
			posicao += local.length + nomeB.length + dados.length;
		});
		const tamCentral = central.reduce((s, b) => s + b.length, 0);
		const fim = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(arquivos.length), u16(arquivos.length), u32(tamCentral), u32(posicao), u16(0)));
		return new Blob(partes.concat(central, [fim]), { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
	}

	function xmlTexto(v) {
		return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	}

	// Planilha .xlsx: título na 1ª linha, cabeçalho em negrito na 3ª, dados abaixo.
	function baixarExcel(item, linhas, titulo) {
		const { cab, corpo } = tabelaParaExportar(item, linhas);
		const letra = (i) => String.fromCharCode(65 + i);
		// Datas como data do Excel (número de dias desde 30/12/1899), para
		// ordenar e filtrar pela coluna; estilo 2 = dd/mm/aaaa hh:mm.
		const serial = (d) => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) - Date.UTC(1899, 11, 30)) / DIA_MS;
		const celula = (ref, v, estilo) => v instanceof Date
			? '<c r="' + ref + '" s="2"><v>' + serial(v) + "</v></c>"
			: typeof v === "number"
			? '<c r="' + ref + '"' + (estilo ? ' s="' + estilo + '"' : "") + "><v>" + v + "</v></c>"
			: '<c r="' + ref + '" t="inlineStr"' + (estilo ? ' s="' + estilo + '"' : "") + "><is><t>" + xmlTexto(v) + "</t></is></c>";
		const linhasXml = ['<row r="1">' + celula("A1", titulo, 1) + "</row>",
			'<row r="3">' + cab.map((c, i) => celula(letra(i) + "3", c, 1)).join("") + "</row>"]
			.concat(corpo.map((r, n) => '<row r="' + (n + 4) + '">' + r.map((v, i) => celula(letra(i) + (n + 4), v)).join("") + "</row>"));
		const larguras = cab.map((c) => ({ Processo: 28, Data: 18, "Atraso (dias)": 13, Tipo: 46, "Réu preso": 11 })[c] || 15);
		const ultima = letra(cab.length - 1) + (corpo.length + 3);
		const planilha = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
			'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
			'<sheetViews><sheetView workbookViewId="0"><pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
			"<cols>" + larguras.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join("") + "</cols>" +
			"<sheetData>" + linhasXml.join("") + "</sheetData>" +
			'<autoFilter ref="A3:' + ultima + '"/></worksheet>';
		const arquivos = [
			["[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
			["_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
			["xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Audiências" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">\'Audiências\'!$A$3:$' + letra(cab.length - 1) + "$" + (corpo.length + 3) + "</definedName></definedNames></workbook>"],
			["xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
			["xl/styles.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
			["xl/worksheets/sheet1.xml", planilha],
		];
		baixarArquivo(zipSimples(arquivos), nomeDoArquivo(item, "xlsx"));
	}

	function htmlTexto(v) {
		return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	}

	// PDF: abre a lista numa página de impressão, já formatada; na janela de
	// impressão do navegador, escolha "Salvar como PDF".
	// A janela do PDF precisa ser aberta no próprio clique (senão o navegador
	// a bloqueia); se a lista ainda está carregando, ela abre com um aviso e
	// é preenchida no fim.
	function abrirJanelaPdf() {
		const janelaPdf = window.open("", "_blank");
		if (!janelaPdf) {
			alert("O navegador bloqueou a janela do PDF. Permita janelas (pop-ups) para o Projudi e tente de novo.");
			return null;
		}
		return janelaPdf;
	}

	function avisoNaJanelaPdf(janelaPdf, mensagem) {
		if (!janelaPdf || janelaPdf.closed) return;
		janelaPdf.document.open();
		janelaPdf.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Carregando…</title></head>' +
			'<body style="font: 14px Arial, Helvetica, sans-serif; color: #333; margin: 40px"><p style="padding: 12px 14px; background: #fff8d8; border: 1px solid #e5d48a; border-radius: 6px">⏳ ' +
			htmlTexto(mensagem) + "</p></body></html>");
		janelaPdf.document.close();
	}

	function baixarPdf(item, linhas, titulo, janelaJaAberta) {
		const { cab, corpo } = tabelaParaExportar(item, linhas);
		const janelaPdf = janelaJaAberta || abrirJanelaPdf();
		if (!janelaPdf || janelaPdf.closed) return;
		const agora = new Date();
		const quando = agora.toLocaleDateString("pt-BR") + " " + agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
		const html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + htmlTexto(nomeDoArquivo(item, "pdf").replace(/\.pdf$/, "")) + "</title><style>" +
			"@page { size: A4; margin: 14mm 12mm; } body { font: 11px Arial, Helvetica, sans-serif; color: #222; margin: 0; } @media screen { body { margin: 16px; } }" +
			"h1 { font-size: 16px; margin: 0 0 2px; } .sub { color: #555; margin: 0 0 10px; }" +
			"table { border-collapse: collapse; width: 100%; } th, td { border: 1px solid #bbb; padding: 3px 6px; text-align: left; vertical-align: top; }" +
			"th { background: #eee; } thead { display: table-header-group; } tr { page-break-inside: avoid; } .preso { color: #b00000; font-weight: bold; }" +
			".aviso { margin: 0 0 10px; padding: 6px 8px; background: #fff8d8; border: 1px solid #e5d48a; } @media print { .aviso { display: none; } }" +
			"</style></head><body>" +
			'<p class="aviso">Na janela de impressão, escolha <b>Salvar como PDF</b> em "Destino".</p>' +
			"<h1>" + htmlTexto(titulo) + '</h1><p class="sub">' + htmlTexto(corpo.length + " audiência(s) · gerado em " + quando + " pela extensão, a partir do Projudi") + "</p>" +
			"<table><thead><tr>" + cab.map((c) => "<th>" + htmlTexto(c) + "</th>").join("") + "</tr></thead><tbody>" +
			corpo.map((r) => "<tr>" + r.map((v) => (v instanceof Date ? v.toLocaleDateString("pt-BR") + " " + v.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : v)).map((v, i) => "<td" + (cab[i] === "Réu preso" && v === "Sim" ? ' class="preso"' : "") + ">" + htmlTexto(v) + "</td>").join("") + "</tr>").join("") +
			"</tbody></table></body></html>";
		janelaPdf.document.open();
		janelaPdf.document.write(html);
		janelaPdf.document.close();
		janelaPdf.focus();
		setTimeout(() => janelaPdf.print(), 300);
	}

	// Esperas pelo fim da leitura das páginas (botões de baixar acionados
	// antes de a lista ficar completa): item.id → [{ progresso, pronto, falhou }].
	const esperas = new Map();

	function avisarEsperas(item, resultado) {
		const lista = esperas.get(item.id);
		if (!lista) return;
		if (resultado && resultado.lendo) {
			lista.forEach((e) => e.progresso(resultado));
			return;
		}
		esperas.delete(item.id);
		lista.forEach((e) => (resultado ? e.pronto(resultado) : e.falhou()));
	}

	function ordenarPorData(linhas) {
		return linhas.slice().sort((a, b) => (a.data && b.data ? a.data - b.data : 0));
	}

	// Etiquetas de tipo marcadas (tipo exato) e texto digitado, juntos.
	// O texto digitado vale para o número do processo (com ou sem pontos e
	// traços), o tipo, o dia da semana ("sexta") ou a data, sempre no padrão
	// dd/mm/aaaa e a partir do começo (pedido do usuário): a lista vai sendo
	// filtrada enquanto se digita — "07" mostra as dos dias 07, "07/0" as de
	// 07/01 a 07/09, "07/01/2027" só as desse dia; "7/1" não acha nada. A
	// hora segue o mesmo jeito: "13:" mostra as das 13 horas, "13:15" as
	// desse horário. Com mais de uma palavra (ex.: "preliminar 15/01" ou
	// "15/01 13:15"), cada uma precisa aparecer.
	function filtrarLinhas(todas, tipos, textoBusca) {
		const termos = semAcento(textoBusca || "").split(/\s+/).filter(Boolean);
		if (!termos.length && !tipos.size) return todas;
		const combina = (l) => {
			const data = l.dataTexto || "";
			const numero = semAcento(l.numero).replace(/[.\-\s]/g, "");
			const textos = semAcento(l.tipo + " " + (l.data ? DIAS_LONGOS[l.data.getDay()] : ""));
			return termos.every((t) => {
				if (/^\d{1,2}$/.test(t) || /^\d{1,2}\/[\d\/]*$/.test(t)) return data.startsWith(t); // data
				if (/^\d{1,2}:\d{0,2}$/.test(t)) return data.slice(11).startsWith(t); // hora
				if (/^[\d.\-]+$/.test(t)) return numero.includes(t.replace(/[.\-]/g, "")); // processo
				return textos.includes(t);
			});
		};
		return todas.filter((l) => (!tipos.size || tipos.has(tipoCurto(l.tipo))) && (!termos.length || combina(l)));
	}

	// "Audiência de Instrução e Julgamento" → "Instrução e Julgamento".
	function tipoCurto(tipo) {
		return normalizar(tipo).replace(/^audi[eê]ncia\s+(de\s+|do\s+|da\s+)?/i, "") || "Sem tipo";
	}

	// Resumo por tipo, do mais comum ao menos comum (topo da janelinha).
	// Refeito a cada página que chega (as contagens sobem), mantendo
	// marcadas as etiquetas escolhidas. Com um tipo só, fica escondido.
	// Enquanto lendo, as etiquetas ficam no lugar (só os números mudam e as
	// novas entram no fim), para não fugirem do mouse; no fim, do mais comum
	// ao menos comum.
	function resumoPorTipo(caixa, linhas, escolhidos, lendo) {
		const contagem = new Map();
		linhas.forEach((l) => {
			const t = tipoCurto(l.tipo);
			contagem.set(t, (contagem.get(t) || 0) + 1);
		});
		escolhidos.forEach((t) => { if (!contagem.has(t)) contagem.set(t, 0); });
		caixa.hidden = contagem.size < 2;
		const ordem = Array.from(caixa.querySelectorAll(".pdp-aud-jtipo")).map((e) => e.dataset.tipo);
		const lugar = (t) => (lendo && ordem.includes(t) ? ordem.indexOf(t) : Infinity);
		caixa.replaceChildren();
		Array.from(contagem.entries()).sort((a, b) => lugar(a[0]) - lugar(b[0]) || b[1] - a[1]).forEach(([t, n]) => {
			const etiqueta = caixa.appendChild(texto("span", "pdp-aud-jtipo"));
			const marcada = escolhidos.has(t);
			etiqueta.dataset.tipo = t;
			etiqueta.setAttribute("role", "button");
			etiqueta.setAttribute("aria-pressed", String(marcada));
			if (marcada) etiqueta.classList.add("pdp-aud-jtipo-on");
			etiqueta.appendChild(texto("b", "", String(n)));
			etiqueta.appendChild(document.createTextNode(" " + t));
		});
	}

	// Andamento da leitura: "70 de 581" quando o total já é conhecido.
	function andamentoDe(item, r) {
		if (!r.lendo && r.atualizando) return "(conferindo as páginas…)";
		return "(" + (item.estimativa && r.total ? r.linhas.length + " de " + r.total : r.linhas.length + " lidas até agora") + ")";
	}

	// Mostra as 10 primeiras linhas; ao rolar até perto do fim, acrescenta as
	// seguintes, de 20 em 20, até a última. Com mais de 10, há um campo para
	// filtrar pelo número do processo ou pelo tipo (a lista recomeça do
	// início a cada letra).
	function abrirJanela(link, item, resultado) {
		fecharJanela();
		if (!resultado.linhas.length) return;
		const j = texto("div");
		j.id = "pdp-aud-janela";
		j.setAttribute("role", "dialog");
		const titulo = texto("div", "pdp-aud-jtitulo");
		const nomeDaLista = titulo.appendChild(texto("span", "", item.titulo + " (" + resultado.total + ")"));
		// "carregando…" ao lado do título só enquanto as páginas chegam
		// (pedido do usuário); some quando a lista está completa.
		const carregandoTitulo = nomeDaLista.appendChild(texto("span", "pdp-aud-jcarregando"));
		const marcarCarregando = (r) => {
			carregandoTitulo.hidden = !r.lendo && !r.atualizando;
			carregandoTitulo.textContent = r.lendo ? "carregando…" : "atualizando…";
		};
		marcarCarregando(resultado);
		j.appendChild(titulo);
		// Mudam enquanto as páginas chegam (ver j.__pdpAtualizar).
		let resultadoAtual = resultado;
		let todas = ordenarPorData(resultado.linhas);
		// Baixar: a lista toda ou, com o filtro em uso, só as encontradas.
		const botoes = titulo.appendChild(texto("span", "pdp-aud-jbaixar"));
		let filtroEmUso = () => false;
		const tituloDoArquivo = () => {
			const partes = [];
			if (tiposEscolhidos.size) partes.push("tipo: " + Array.from(tiposEscolhidos).join(", "));
			if (busca && busca.value.trim()) partes.push("filtro: " + busca.value.trim());
			return item.titulo + (partes.length ? " — " + partes.join(" · ") : "");
		};
		// Se as páginas ainda estão chegando, o arquivo espera a lista
		// completa (todas as audiências precisam constar dele): o botão mostra
		// "⏳ carregando…" e uma faixa na janelinha explica e mostra o
		// andamento. Os filtros valem como estavam no clique.
		let aguardando = 0;
		let faixa = null;
		const mostrarFaixa = (mensagem, pronto) => {
			if (!faixa) {
				faixa = texto("div", "pdp-aud-javiso");
				titulo.after(faixa);
			}
			faixa.classList.toggle("pdp-aud-javiso-ok", !!pronto);
			faixa.textContent = mensagem;
		};
		const gerar = (nome, linhasFinais, tituloArq, janelaPdf) => {
			if (nome === "Excel") baixarExcel(item, linhasFinais, tituloArq);
			else baixarPdf(item, linhasFinais, tituloArq, janelaPdf);
		};
		[["Excel", "Baixar a lista em planilha do Excel (.xlsx)"], ["PDF", "Abrir a lista para salvar em PDF"]].forEach(([nome, dica]) => {
			const b = botoes.appendChild(texto("button", "pdp-aud-jbotao", "⬇ " + nome));
			b.type = "button";
			b.title = dica;
			b.addEventListener("click", (ev) => {
				ev.preventDefault();
				if (b.disabled) return;
				const tiposNoClique = new Set(tiposEscolhidos);
				const textoNoClique = busca ? busca.value : "";
				const tituloArq = tituloDoArquivo();
				const atual = link.__pdpEstado ? link.__pdpEstado.resultado : resultado;
				if (!atual.lendo && !atual.atualizando) {
					gerar(nome, filtrarLinhas(ordenarPorData(atual.linhas), tiposNoClique, textoNoClique), tituloArq);
					return;
				}
				const janelaPdf = nome === "PDF" ? abrirJanelaPdf() : null;
				if (nome === "PDF" && !janelaPdf) return;
				const espera = "Carregando todas as audiências: o " + nome + " será gerado assim que a última página do Projudi chegar.";
				avisoNaJanelaPdf(janelaPdf, espera);
				aguardando++;
				b.disabled = true;
				b.textContent = "⏳ carregando…";
				// Andamento: "70 de 581" quando o total já é conhecido (futuras).
				const andamento = (r) => andamentoDe(item, r);
				mostrarFaixa("⏳ " + espera + " " + andamento(atual));
				const terminar = () => {
					aguardando--;
					b.disabled = false;
					b.textContent = "⬇ " + nome;
				};
				if (!esperas.has(item.id)) esperas.set(item.id, []);
				esperas.get(item.id).push({
					progresso: (r) => {
						if (janela === j) mostrarFaixa("⏳ " + espera + " " + andamento(r));
					},
					pronto: (r) => {
						terminar();
						const finais = filtrarLinhas(ordenarPorData(r.linhas), tiposNoClique, textoNoClique);
						if (janela === j) mostrarFaixa("✓ Lista completa (" + r.linhas.length + "): " + nome + " gerado com " + plural(finais.length, "audiência", "audiências") + ".", true);
						gerar(nome, finais, tituloArq, janelaPdf);
					},
					falhou: () => {
						terminar();
						if (janela === j) mostrarFaixa("Não foi possível ler todas as páginas agora; o " + nome + " não foi gerado. Tente de novo pelo ↻.");
						avisoNaJanelaPdf(janelaPdf, "Não foi possível ler todas as páginas do Projudi agora. Feche esta janela e tente de novo.");
					},
				});
			});
		});
		const tiposEscolhidos = new Set();
		const tipos = j.appendChild(texto("div", "pdp-aud-jtipos"));
		resumoPorTipo(tipos, todas, tiposEscolhidos);
		// O campo de filtro só aparece com mais de 10 audiências (pode surgir
		// depois, quando as páginas seguintes chegam).
		const busca = j.appendChild(texto("input", "pdp-aud-jbusca"));
		busca.type = "search";
		busca.placeholder = "Filtrar por número do processo, tipo ou data (dd/mm/aaaa)";
		busca.setAttribute("aria-label", "Filtrar a lista");
		busca.hidden = todas.length <= LINHAS_INICIAIS;
		const corpo = texto("div", "pdp-aud-jcorpo");
		const tabela = texto("table");
		const cab = texto("tr");
		const titulos = { atraso: ["Processo", "Data", "Atraso", "Tipo", "Réu"], hora: ["Processo", "Hora", "Tipo", "Réu"], data: ["Processo", "Data", "Tipo", "Réu"] }[item.colunas];
		titulos.forEach((t) => cab.appendChild(texto("th", "", t)));
		tabela.appendChild(texto("thead")).appendChild(cab);
		const tbody = tabela.appendChild(texto("tbody"));
		const rodape = texto("div", "pdp-aud-jrodape");
		let linhas = todas;
		let mostradas = 0;
		const atualizarRodape = () => {
			const partes = [];
			if (linhas !== todas) partes.push(plural(linhas.length, "encontrada", "encontradas") + " de " + todas.length + ".");
			if (linhas.length > LINHAS_INICIAIS) partes.push(linhas.length + " na lista: role para ver as demais.");
			if (resultadoAtual.lendo) partes.push("⏳ Lendo as demais páginas do Projudi… " + andamentoDe(item, resultadoAtual));
			else if (resultadoAtual.atualizando) partes.push("⏳ Lista da contagem " + quandoFoi(resultadoAtual.daMemoria) + "; conferindo no Projudi…");
			else if (resultadoAtual.total > todas.length) partes.push("Mostrando " + todas.length + " de " + resultadoAtual.total + ".");
			partes.push("Clique no número para abrir a tela do Projudi.");
			rodape.textContent = partes.join(" ");
		};
		// Separadas por dia (pedido do usuário): uma linha "Quinta-feira,
		// 17/12/2026 — 4 audiências" antes da primeira de cada dia. Na lista
		// "para hoje" (um dia só), não há separação. Os totais por dia são
		// os da lista do momento (com os filtros) e são corrigidos quando
		// chegam páginas novas.
		const porDia = item.colunas !== "hora";
		const diaDe = (l) => (l.dataTexto || "").slice(0, 10);
		let contagemPorDia = new Map();
		const cabecalhosDosDias = new Map();
		const contarDias = () => {
			contagemPorDia = new Map();
			linhas.forEach((l) => contagemPorDia.set(diaDe(l), (contagemPorDia.get(diaDe(l)) || 0) + 1));
		};
		const textoDoDia = (l) => {
			const n = contagemPorDia.get(diaDe(l)) || 0;
			return " — " + plural(n, "audiência", "audiências");
		};
		const acrescentar = (quantas) => {
			const fim = Math.min(linhas.length, mostradas + quantas);
			for (; mostradas < fim; mostradas++) {
				const l = linhas[mostradas];
				if (porDia && (!mostradas || diaDe(linhas[mostradas - 1]) !== diaDe(l))) {
					const tr = texto("tr", "pdp-aud-jdia");
					const td = tr.appendChild(texto("td"));
					td.colSpan = titulos.length;
					td.appendChild(document.createTextNode((l.data ? DIAS_LONGOS[l.data.getDay()] + ", " : "") + (diaDe(l) || "Sem data")));
					const quantasNoDia = td.appendChild(texto("span", "", textoDoDia(l)));
					cabecalhosDosDias.set(diaDe(l), { span: quantasNoDia, l });
					tbody.appendChild(tr);
				}
				tbody.appendChild(linhaDaJanela(item, l));
			}
			atualizarRodape();
		};
		const corrigirDias = () => {
			contarDias();
			cabecalhosDosDias.forEach((c) => { c.span.textContent = textoDoDia(c.l); });
		};
		contarDias();
		acrescentar(LINHAS_INICIAIS);
		corpo.addEventListener("scroll", () => {
			if (mostradas < linhas.length && corpo.scrollTop + corpo.clientHeight >= corpo.scrollHeight - 40) acrescentar(LINHAS_POR_VEZ);
		});
		// Filtros: etiquetas de tipo (uma ou várias; o tipo EXATO: "Instrução"
		// não traz "Instrução e Julgamento") e o texto digitado (número do
		// processo ou parte do tipo). Valem juntos. Clicar de novo numa
		// etiqueta a desmarca.
		const aplicarFiltro = () => {
			linhas = filtrarLinhas(todas, tiposEscolhidos, busca.value);
			contarDias();
			cabecalhosDosDias.clear();
			tbody.replaceChildren();
			mostradas = 0;
			corpo.scrollTop = 0;
			acrescentar(LINHAS_INICIAIS + LINHAS_POR_VEZ);
		};
		filtroEmUso = () => aguardando > 0 || tiposEscolhidos.size > 0 || !!busca.value.trim() || document.activeElement === busca;
		tipos.addEventListener("click", (ev) => {
			const etiqueta = ev.target.closest(".pdp-aud-jtipo");
			if (!etiqueta) return;
			const tipo = etiqueta.dataset.tipo;
			if (tiposEscolhidos.has(tipo)) tiposEscolhidos.delete(tipo);
			else tiposEscolhidos.add(tipo);
			const marcada = tiposEscolhidos.has(tipo);
			etiqueta.classList.toggle("pdp-aud-jtipo-on", marcada);
			etiqueta.setAttribute("aria-pressed", String(marcada));
			aplicarFiltro();
		});
		busca.addEventListener("input", aplicarFiltro);
		corpo.appendChild(tabela);
		j.appendChild(corpo);
		j.appendChild(rodape);
		j.addEventListener("mouseenter", () => clearTimeout(fecharTimer));
		// Com um filtro em uso, a janelinha não fecha ao tirar o mouse; fecha
		// ao clicar fora dela ou com Esc.
		j.addEventListener("mouseleave", () => {
			if (filtroEmUso()) return;
			agendarFechar();
		});
		document.body.appendChild(j);
		janela = j;
		const foraDela = (ev) => {
			if (!janela || janela !== j) return document.removeEventListener("mousedown", foraDela, true);
			if (!j.contains(ev.target) && filtroEmUso()) {
				document.removeEventListener("mousedown", foraDela, true);
				fecharJanela();
			}
		};
		document.addEventListener("mousedown", foraDela, true);
		j.addEventListener("keydown", (ev) => {
			if (ev.key === "Escape") fecharJanela();
		});
		// A janelinha fica com a altura das 10 primeiras linhas; já põe mais
		// uma leva abaixo delas, para a barra de rolagem aparecer.
		const ajustarAltura = () => {
			if (corpo.style.maxHeight) return;
			const decima = tbody.rows[LINHAS_INICIAIS - 1];
			if (decima && mostradas < linhas.length) {
				corpo.style.maxHeight = Math.ceil(decima.offsetTop + decima.offsetHeight + 1) + "px";
				acrescentar(LINHAS_POR_VEZ);
			}
		};
		// Abaixo do número (ou acima, se não couber), sem sair da tela.
		const posicionar = () => {
			const r = link.getBoundingClientRect();
			const largura = j.offsetWidth;
			const altura = j.offsetHeight;
			let x = Math.min(r.left, window.innerWidth - largura - 8);
			let y = r.bottom + 6;
			if (y + altura > window.innerHeight - 8 && r.top - altura - 6 > 8) y = r.top - altura - 6;
			j.style.left = Math.max(8, x) + "px";
			j.style.top = Math.max(8, y) + "px";
		};
		ajustarAltura();
		posicionar();
		// Enquanto as páginas do Projudi chegam, a janelinha aberta acompanha
		// (pedido do usuário): título, etiquetas de tipo, linhas e rodapé são
		// atualizados sem precisar tirar o mouse e pousá-lo de novo. Os
		// filtros escolhidos e a posição da rolagem são mantidos.
		j.__pdpLink = link;
		j.__pdpAtualizar = (novo) => {
			if (!novo || novo === resultadoAtual) return;
			resultadoAtual = novo;
			todas = ordenarPorData(novo.linhas);
			nomeDaLista.firstChild.textContent = item.titulo + " (" + novo.total + ")";
			marcarCarregando(novo);
			resumoPorTipo(tipos, todas, tiposEscolhidos, !!novo.lendo);
			busca.hidden = todas.length <= LINHAS_INICIAIS && !busca.value;
			const antes = linhas;
			linhas = filtrarLinhas(todas, tiposEscolhidos, busca.value);
			// As que já estão na tela continuam iguais (as páginas vêm em
			// ordem de data): só faltam as novas, que entram ao rolar.
			let mesmas = mostradas <= linhas.length;
			for (let i = 0; mesmas && i < mostradas; i++) mesmas = linhas[i] === antes[i];
			const alturaAntes = j.offsetHeight;
			corrigirDias();
			if (mesmas) {
				if (mostradas < LINHAS_INICIAIS + LINHAS_POR_VEZ) acrescentar(LINHAS_INICIAIS + LINHAS_POR_VEZ - mostradas);
				else atualizarRodape();
			} else {
				const rolagem = corpo.scrollTop;
				const quantas = Math.max(mostradas, LINHAS_INICIAIS + LINHAS_POR_VEZ);
				cabecalhosDosDias.clear();
				tbody.replaceChildren();
				mostradas = 0;
				acrescentar(quantas);
				corpo.scrollTop = rolagem;
			}
			ajustarAltura();
			if (j.offsetHeight !== alturaAntes) posicionar();
		};
	}

	// Mostra (ou atualiza) o número. estado = { resultado, envio, provisorio }:
	// o link é criado uma vez e lê o estado do momento ao ser usado (os
	// números das futuras mudam enquanto as páginas chegam).
	function mostrarTotal(celula, item, estado) {
		const resultado = estado.resultado;
		let link = celula.__pdpAudLink;
		if (!link || !celula.contains(link)) {
			link = document.createElement("a");
			link.href = LISTAGEM;
			link.title = "Abrir a tela do Projudi (" + item.nomeSituacao + ")";
			const span = document.createElement("span");
			span.id = item.spanId;
			link.appendChild(span);
			link.__pdpSpan = span;
			link.addEventListener("click", (ev) => {
				ev.preventDefault();
				fecharJanela();
				const nome = ev.ctrlKey || ev.metaKey || ev.shiftKey ? "pdpAudiencias" + Date.now() : "";
				// Janela aberta já no clique (senão o navegador a bloqueia).
				if (nome) window.open("about:blank", nome);
				const envio = link.__pdpEstado.envio;
				if (envio.url) {
					const destino = envio.url.replace(/#.*$/, "") + "#pdp-aud-nao-movimentadas";
					if (nome) window.open(destino, nome);
					else location.href = destino;
				} else abrir(envio, nome);
			});
			let abrirTimer = null;
			link.addEventListener("mouseenter", () => {
				clearTimeout(fecharTimer);
				clearTimeout(abrirTimer);
				abrirTimer = setTimeout(() => abrirJanela(link, item, link.__pdpEstado.resultado), 250);
			});
			link.addEventListener("mouseleave", () => {
				clearTimeout(abrirTimer);
				agendarFechar();
			});
			celula.__pdpAudLink = link;
		}
		link.__pdpEstado = estado;
		const span = link.__pdpSpan;
		const valor = estado.total == null ? "…" : String(estado.total);
		// "contador" só com número (ver mostrarEspera).
		// Em vermelho: pendentes e futuras com réu preso (pedido do usuário).
		const classe = (estado.total == null ? "pdp-aud-espera" : "contador") + (item.vermelho ? " pdp-aud-num-vermelho" : "");
		if (span.className !== classe) span.className = classe;
		if (span.textContent !== valor) span.textContent = valor;
		span.title = estado.total == null ? "Lendo as páginas da Busca de Audiências…" : estado.provisorio ? "Conferindo as datas nas demais páginas…" : "";
		mostrarLinha(celula.closest("tr"), item.soComNumero ? estado.total > 0 : estado.total == null || estado.total > 0);
		const filhos = [link];
		let detalhe = null;
		if (item.pendentes) detalhe = detalheDasPendentes(resultado);
		else if (item.id === "semana" && !resultado.lendo) detalhe = detalheDaSemana(resultado);
		else if (item.id === "mesmoHorario" && !resultado.lendo) detalhe = detalheDoMesmoHorario(resultado);
		else if (item.fonte === "pauta" && !resultado.lendo) detalhe = detalheDasFuturas(resultado);
		if (detalhe) filhos.push(detalhe);
		// Só enquanto o número ainda não existe (pedido do usuário): com o
		// total já na tela, não aparece, mesmo com páginas ainda chegando.
		if (estado.total == null) filhos.push(avisoCarregando(celula));
		const iguais = filhos.length === celula.childNodes.length && filhos.every((f, i) => celula.childNodes[i] === f);
		if (!iguais) celula.replaceChildren(...filhos);
		if (janela && janela.__pdpLink === link) janela.__pdpAtualizar(resultado);
		avisarEsperas(item, resultado);
	}

	function naoDisponivel(celula, item) {
		if (item) avisarEsperas(item, null);
		const aviso = document.createElement("span");
		aviso.textContent = "não disponível";
		aviso.title = "Não foi possível abrir a tela de audiências do Projudi agora.";
		celula.replaceChildren(aviso);
		celula.__pdpAudLink = null;
		mostrarLinha(celula.closest("tr"), !(item && item.soComNumero));
	}

	// Futuras (e com réu preso), a partir do que já se leu da Buscar Pauta.
	// Enquanto as páginas chegam: "Futuras" = total da busca − pendentes − de
	// hoje (se essas duas foram contadas), e réu preso fica em "…". Com todas
	// as páginas lidas, os dois são contados pela data de cada audiência.
	function estadoDaPauta(item, resultado, envio, totais) {
		const linhas = item.selecionar ? item.selecionar(resultado.linhas) : resultado.linhas.filter(item.filtro);
		const filtrado = { total: linhas.length, linhas, completo: resultado.completo, lendo: !!resultado.lendo };
		if (resultado.completo) return { resultado: filtrado, envio, total: linhas.length, provisorio: false };
		// Faltam páginas (ainda chegando ou que não vieram): as futuras pela
		// conta acima; réu preso, só no fim (ou nas linhas lidas).
		let total = null;
		if (item.estimativa && totais.pendentes != null && totais.hoje != null) total = Math.max(0, resultado.total - totais.pendentes - totais.hoje);
		else if (!resultado.lendo) total = linhas.length;
		if (total != null) filtrado.total = total;
		return { resultado: filtrado, envio, total, provisorio: !!resultado.lendo };
	}

	// A contagem é refeita a cada vez que a aba é carregada ou atualizada:
	//   - ao abrir ou recarregar a aba (o script roda de novo);
	//   - ao voltar a ela pelo botão Voltar do navegador (página restaurada
	//     da memória do navegador, evento pageshow com persisted);
	//   - se o conteúdo da aba for trocado sem recarregar a página (as linhas
	//     somem e são recriadas pelo observador abaixo).
	// Só vale a contagem mais recente (rodada): uma mais antiga que termine
	// depois não sobrescreve os números.
	let rodada = 0;
	let contando = false;

	// ---- Memória da última contagem (pedido do usuário) -----------------------
	// Ao abrir a aba, os números da última contagem aparecem na hora, com o
	// aviso "contagem de há 2 h · atualizando…" no título do quadro, enquanto
	// a extensão conta de novo; cada número é trocado pelo novo quando fica
	// pronto. Pendentes e Para hoje só são aproveitados se forem do mesmo dia;
	// os da pauta são refeitos a partir das datas guardadas (o que era de
	// amanhã passa a ser de hoje etc.). Fica só neste navegador, separada
	// por atuação (a de outra atuação nunca aparece); sem saber a atuação,
	// nada é guardado nem mostrado.
	function atuacaoAtual() {
		const docs = [document];
		try { if (window.top && window.top.document) docs.push(window.top.document); } catch (e) { /* outro endereço */ }
		try { if (window.parent && window.parent.document) docs.push(window.parent.document); } catch (e) { /* outro endereço */ }
		for (const doc of docs) {
			const el = doc.getElementById("areaatuacao");
			const t = el && normalizar(el.textContent);
			if (t) return t;
		}
		return "";
	}

	function chaveDaMemoria() {
		const atuacao = atuacaoAtual();
		return atuacao ? "pdpAudienciasUltimaContagem:" + location.host + ":" + atuacao : null;
	}
	let memoriaEm = null; // hora da contagem guardada que está na tela

	function hojeTexto() {
		const h = new Date();
		return h.getFullYear() + "-" + (h.getMonth() + 1) + "-" + h.getDate();
	}

	function guardarLinhas(linhas) {
		return linhas.map((l) => [l.numero, l.href, l.dataTexto, l.data ? l.data.getTime() : null, l.tipo, l.reuPreso ? 1 : 0]);
	}

	function lerLinhasGuardadas(lista) {
		return (lista || []).map((v) => ({ numero: v[0], href: v[1], dataTexto: v[2], data: v[3] == null ? null : new Date(v[3]), tipo: v[4], reuPreso: !!v[5] }));
	}

	// A memória fica no processo de fundo da extensão (background.js), só
	// em memória (chrome.storage.session): nunca é gravada em disco, some ao
	// fechar o navegador e é apagada ao sair do Projudi (ver avisarSaida).
	function pedirAoFundo(mensagem) {
		return new Promise((ok) => {
			try {
				if (typeof chrome === "undefined" || !chrome.runtime || !chrome.runtime.sendMessage) return ok(null);
				chrome.runtime.sendMessage(mensagem, (resposta) => {
					void chrome.runtime.lastError;
					ok(resposta && resposta.ok ? resposta.valor : null);
				});
			} catch (e) {
				ok(null);
			}
		});
	}

	function lerMemoria(chave) {
		if (!chave) return Promise.resolve(null);
		return pedirAoFundo({ type: "AUD_MEMORIA_LER", chave });
	}

	// Junta "parte" ao que já está guardado (listagem e pauta são gravadas
	// em momentos diferentes).
	let gravando = Promise.resolve();
	function guardarMemoria(chave, parte) {
		if (!chave) return;
		gravando = gravando.then(() => lerMemoria(chave)).then((atual) => {
			const novo = Object.assign({ listagem: {} }, atual || {});
			if (parte.listagem) novo.listagem = Object.assign({}, novo.listagem, parte.listagem);
			if (parte.pauta) novo.pauta = parte.pauta;
			return pedirAoFundo({ type: "AUD_MEMORIA_GRAVAR", chave, valor: novo });
		}).catch(() => {});
	}

	// "há 5 min", "há 2 h", "de ontem, 17:40", "de 14/12, 09:05".
	function quandoFoi(ms) {
		const min = Math.max(0, Math.round((Date.now() - ms) / 60000));
		if (min < 1) return "de agora há pouco";
		if (min < 60) return "de há " + min + " min";
		const d = new Date(ms);
		const hora = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
		const h = hojeMeiaNoite();
		if (d >= h) return "de há " + Math.round(min / 60) + " h";
		if (d >= new Date(h.getTime() - DIA_MS)) return "de ontem, " + hora;
		return "de " + String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + ", " + hora;
	}

	// Botão ↻ no título do quadro (o original e o cartão do visual novo):
	// conta tudo de novo sem recarregar a página. Fica apagado, girando,
	// enquanto uma contagem está em andamento.
	function garantirBotoes() {
		const titulos = [document.querySelector("h4[data-pdp-audiencias-quadro]"), document.querySelector(".pdp-vm-audiencias h4.pdp-vm-cartao-titulo")];
		titulos.forEach((h4) => {
			if (!h4) return;
			let botao = h4.querySelector("button.pdp-aud-recontar");
			if (!botao) {
				botao = document.createElement("button");
				botao.type = "button";
				botao.className = "pdp-aud-recontar";
				botao.textContent = "↻";
				botao.addEventListener("click", (ev) => {
					ev.preventDefault();
					ev.stopPropagation();
					if (!contando) atualizar();
				});
				h4.appendChild(botao);
			}
			botao.disabled = contando;
			botao.classList.toggle("pdp-aud-girando", contando);
			let nota = h4.querySelector("span.pdp-aud-nota-cache");
			if (contando && memoriaEm) {
				if (!nota) {
					nota = texto("span", "pdp-aud-nota-cache");
					botao.before(nota);
				}
				nota.textContent = quandoFoi(memoriaEm) + " · atualizando…";
				nota.title = "Números da última contagem, guardados neste navegador. A extensão está contando de novo; cada número é trocado pelo novo quando fica pronto.";
			} else if (nota) nota.remove();
			const dica = contando ? "Contando as audiências…" : "Contar as audiências de novo";
			if (botao.title !== dica) {
				botao.title = dica;
				botao.setAttribute("aria-label", dica);
			}
		});
	}

	async function atualizar() {
		if (!naAnaliseDeJuntadas()) return;
		const tabela = acharTabelaAudiencias(acharTabelaParaRealizar());
		if (!tabela) {
			console.log(TAG, "quadro \"Para Realizar\" não encontrado na Análise de Juntadas");
			return;
		}
		instalarEstilo();
		fecharJanela();
		const minha = ++rodada;
		contando = true;
		garantirBotoes();
		// O cartão do visual novo é montado logo depois (visualMesa.js).
		requestAnimationFrame(garantirBotoes);
		setTimeout(garantirBotoes, 600);
		try {
			await contar(tabela, minha);
		} finally {
			if (minha === rodada) {
				contando = false;
				garantirBotoes();
			}
		}
	}

	async function contar(tabela, minha) {
		const celulas = {};
		ITENS.forEach((item) => {
			celulas[item.id] = celulaDoTotal(tabela, item);
		});
		const totais = { pendentes: null, hoje: null };
		const listagem = ITENS.filter((item) => item.fonte === "listagem");
		const pauta = ITENS.filter((item) => item.fonte === "pauta");
		// Última contagem guardada: aparece já, marcada como "atualizando".
		const chave = chaveDaMemoria();
		const memoria = await lerMemoria(chave);
		if (minha !== rodada) return;
		const daMemoria = {};
		memoriaEm = null;
		const marcar = (estado, quando) => {
			estado.resultado.atualizando = true;
			estado.resultado.daMemoria = quando;
			memoriaEm = memoriaEm ? Math.min(memoriaEm, quando) : quando;
			return estado;
		};
		listagem.forEach((item) => {
			const m = memoria && memoria.listagem && memoria.listagem[item.id];
			if (!m || m.dia !== hojeTexto()) return;
			const resultado = { total: m.total, linhas: lerLinhasGuardadas(m.linhas), completo: m.completo };
			totais[item.id] = m.total;
			mostrarTotal(celulas[item.id], item, marcar({ resultado, envio: m.envio, total: m.total }, m.quando));
			daMemoria[item.id] = true;
		});
		const mp = memoria && memoria.pauta;
		if (mp && mp.completo) {
			const base = { total: mp.total, linhas: lerLinhasGuardadas(mp.linhas), completo: true };
			pauta.forEach((item) => {
				mostrarTotal(celulas[item.id], item, marcar(estadoDaPauta(item, base, { url: mp.endereco || "" }, totais), mp.quando));
				daMemoria[item.id] = true;
			});
		}
		ITENS.forEach((item) => {
			if (daMemoria[item.id]) return;
			mostrarEspera(celulas[item.id]);
			if (item.soComNumero) mostrarLinha(celulas[item.id].closest("tr"), false);
		});
		garantirBotoes();
		let base = null;
		try {
			base = await lerFormulario();
		} catch (erro) {
			if (minha !== rodada) return;
			console.warn(TAG, "não foi possível contar:", erro);
			listagem.forEach((item) => naoDisponivel(celulas[item.id], item));
		}
		// Uma pesquisa depois da outra, para não embaralhar a sessão do Projudi.
		for (const item of base ? listagem : []) {
			const envio = envioDe(base, item);
			try {
				const resultado = await pesquisar(envio, item);
				if (minha !== rodada) return;
				console.log(TAG, item.id + ": total", resultado.total, "| linhas lidas", resultado.linhas.length);
				totais[item.id] = resultado.total;
				mostrarTotal(celulas[item.id], item, { resultado, envio, total: resultado.total });
				guardarMemoria(chave, { listagem: { [item.id]: { dia: hojeTexto(), quando: Date.now(), total: resultado.total, completo: resultado.completo, linhas: guardarLinhas(resultado.linhas), envio } } });
			} catch (erro) {
				if (minha !== rodada) return;
				console.warn(TAG, item.id + ": não foi possível contar:", erro);
				naoDisponivel(celulas[item.id], item);
			}
		}
		if (minha !== rodada) return;
		// Futuras: a Buscar Pauta, lida até a última página em segundo plano.
		try {
			const envio = { url: linksDoMenu(/^Buscar Pauta$/i)[0] || "" };
			const mostrar = (resultado) => {
				if (minha !== rodada) return;
				pauta.forEach((item) => {
					const estado = estadoDaPauta(item, resultado, envio, totais);
					// Com a contagem guardada na tela, ela fica até a nova
					// terminar (só o andamento vai para quem espera um download).
					if (daMemoria[item.id] && resultado.lendo) avisarEsperas(item, estado.resultado);
					else mostrarTotal(celulas[item.id], item, estado);
				});
			};
			const resultado = await pesquisarPauta(mostrar, () => minha !== rodada);
			if (minha !== rodada) return;
			if (resultado.endereco) envio.url = resultado.endereco;
			if (resultado.completo) guardarMemoria(chave, { pauta: { quando: Date.now(), total: resultado.total, completo: true, endereco: envio.url, linhas: guardarLinhas(resultado.linhas) } });
			console.log(TAG, "futuras: total da busca", resultado.total, "| linhas lidas", resultado.linhas.length,
				"| " + pauta.map((item) => item.id + " " + (item.selecionar ? item.selecionar(resultado.linhas) : resultado.linhas.filter(item.filtro)).length).join(" | "));
			mostrar(resultado);
		} catch (erro) {
			if (minha !== rodada) return;
			console.warn(TAG, "futuras: não foi possível contar:", erro);
			pauta.forEach((item) => naoDisponivel(celulas[item.id], item));
		}
	}

	function vigiarConteudo() {
		let agendado = false;
		const faltaLinha = () => ITENS.some((item) => !document.querySelector("tr[" + item.attr + "]"));
		new MutationObserver(() => {
			if (agendado || !faltaLinha()) return;
			if (!naAnaliseDeJuntadas() || !acharTabelaParaRealizar()) return;
			agendado = true;
			setTimeout(() => {
				agendado = false;
				if (faltaLinha()) atualizar();
			}, 300);
		}).observe(document.body, { childList: true, subtree: true });
	}

	function iniciar() {
		if (window.__pdpAudPendentePauta) {
			window.__pdpAudPendentePauta();
			return;
		}
		atualizar();
		if (document.body) vigiarConteudo();
		window.addEventListener("pageshow", (ev) => {
			if (ev.persisted) atualizar();
		});
	}

	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
	else iniciar();
})();
