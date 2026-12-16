// Cenas V34–V35: Menu da extensão e endereço/Mandado Regionalizado (versões 2.9.89–2.9.91).
"use strict";

// Catálogo do Menu (espelha src/funcionalidades.js).
const MENU = [
	["Documentos e movimentações", [
		["preview", "Pré-visualização e WhatsApp", "Íntegra do documento ao passar o mouse e envio de arquivos por WhatsApp Web."],
		["email", "Envio por e-mail (Outlook)", "Botão \"✉️ Enviar por e-mail\" com destinatários e remetentes salvos."],
		["destaque", "Destaque de movimentações", "Cores por tipo de usuário (Magistrado, MP, Advogado) na aba Movimentações."],
		["expandir", "Expandir anexos / ocultar sem arquivo", "Expande os anexos e oculta movimentações sem arquivo."]]],
	["Ações rápidas e atalhos", [
		["acoesRapidas", "Ações rápidas e Minhas Preferências", "Botões do painel \"Ações\", preferências salvas e combos."],
		["habilitarAdvogado", "(Des)Habilitar Advogado", "Tela de advogados do processo num popup.", ["acoesRapidas"]],
		["editarPartes", "Editar Partes/Outros", "Tela \"Partes do Processo\" num popup.", ["acoesRapidas", "habilitarAdvogado"]],
		["alvara", "Alvará Eletrônico", "Cadastro de alvará eletrônico pelo painel de Ações rápidas.", ["acoesRapidas", "habilitarAdvogado"]],
		["juntarDocumento", "Juntar Documento", "Juntada de documento digitado com preferências gravadas.", ["acoesRapidas"]],
		["oraculo", "Oráculo", "Atalho para a consulta de antecedentes da parte."]]],
	["Informações do processo", [
		["reus", "Réus no cabeçalho", "Réus/Indiciados/Noticiados, com RG e CPF, no cabeçalho do processo."],
		["suspensao", "Indicador de suspensão ativa", "Card ao lado do número do processo com suspensões ativas."]]],
	["Pendências, mesa e listas", [
		["listaTarefas", "Listas de tarefas", "Bolinhas coloridas e tarefas escritas nas telas de análise."],
		["prefLinha", "Minhas Preferências na linha (⭐)", "Aplica preferências e combos direto na linha do processo.", ["listaTarefas", "acoesRapidas"]]]],
];

function abrirMenu() {
	const itens = MENU.flatMap(g => g[1]);
	const estado = Object.fromEntries(itens.map(i => [i[0], true]));
	const nome = id => itens.find(i => i[0] === id)[1];
	let html = "";
	for (const [g, lista] of MENU) {
		html += '<div class="gh">' + g + "</div>";
		for (const [id, n, d, rq] of lista)
			html += '<div class="it" data-id="' + id + '"><span class="sw"></span><div><div class="nm">' + n + '</div><div class="ds">' + d + "</div>" + (rq ? '<div class="rq">Requer: ' + rq.map(nome).join(", ") + "</div>" : "") + "</div></div>";
	}
	const m = add('<div id="x-menu"><div class="mh"><div><b>Menu da extensão</b><small>Projudi · versão ' + VERSAO_EXTENSAO + '</small></div><span class="mx">✕</span></div>' +
		'<div class="geral" id="mgeral"><span class="sw" id="mgsw"></span><div><div class="nm" id="mgnm">Extensão ativada no PROJUDI</div><div class="ds" id="mgds">Desligue para pausar todas as funcionalidades sem perder suas escolhas.</div></div></div>' +
		'<div class="mb"><div class="mb-in"><div class="cnt" id="mcnt">Funcionalidades: 25 de 25 ativas</div>' + html + '</div><div class="aviso" id="mav" hidden></div></div>' +
		'<div class="mf"><h4>Abrir os sistemas (cards ao lado da balança)</h4><div id="m-abertura" style="border:1px solid #c7d2e2;border-radius:6px;padding:4px 6px;margin-bottom:8px;color:#13396b">Automático (padrão): 2º monitor ou popup <span style="float:right">▾</span></div><h4>Preferências e combos</h4><div class="btns"><span class="bt" id="m-exp">⬇ Exportar</span><span class="bt" id="m-imp">⬆ Importar</span><span class="bt" id="m-pad">↺ Padrão</span></div>' +
		'<div class="nota">Use "Exportar" e, no outro computador, "Importar" o mesmo arquivo para levar tudo junto. <u>Termos de Uso</u>.</div><div class="bt manual" id="m-manual">📖 Manual do Usuário</div></div></div>');
	const api = {
		el: m,
		async geral(ligar) {
			await S.click("#mgsw");
			$("#mgsw").classList.toggle("off", !ligar);
			$("#mgeral").classList.toggle("off", !ligar);
			$("#mgnm").textContent = ligar ? "Extensão ativada no PROJUDI" : "Extensão desativada no PROJUDI";
			$("#mgds").textContent = ligar ? "Desligue para pausar todas as funcionalidades sem perder suas escolhas." : "Nenhuma funcionalidade funciona até você ativar de novo. Suas escolhas ficam guardadas.";
			$("#x-menu .mb-in").style.opacity = ligar ? 1 : .45;
			$("#x-menuicon .dot").hidden = ligar;
		},
		aviso(t, ok) { const a = $("#mav"); a.hidden = false; a.className = "aviso" + (ok ? " ok" : ""); a.innerHTML = t; },
		semAviso() { $("#mav").hidden = true; },
		async mudar(id, ligar) {
			const nodo = $('[data-id="' + id + '"] .sw');
			await S.click(nodo);
			const extras = [];
			const set = (i, v) => { if (estado[i] !== v) { estado[i] = v; $('[data-id="' + i + '"] .sw').classList.toggle("off", !v); } };
			estado[id] = ligar; nodo.classList.toggle("off", !ligar);
			if (!ligar) itens.forEach(([i, , , rq]) => { if (estado[i] && (rq || []).some(r => !estado[r])) { set(i, false); extras.push(i); } });
			else (itens.find(i => i[0] === id)[3] || []).forEach(r => { if (!estado[r]) { set(r, true); extras.push(r); } });
			const n = Object.values(estado).filter(Boolean).length + 25 - itens.length - (window.__fora || 0);
			$("#mcnt").textContent = "Funcionalidades: " + n + " de 25 ativas";
			$("#x-menuicon .dot").hidden = n === 25;
			api.aviso(extras.length ? (ligar ? "Também ativada(s), pois são necessárias: " : "Também desativada(s), pois dependem dela: ") + extras.map(nome).join(", ") + "." : "As mudanças valem a partir do próximo carregamento da página. <b>Recarregar agora</b>");
			return extras;
		},
		async rolar(y, ms = 900) { const b = $("#x-menu .mb-in"); const y0 = -parseFloat(b.style.top || "0"); await tween(ms, k => (b.style.top = -(y0 + (y - y0) * k) + "px")); },
	};
	return api;
}

// ------------------------------------------------------------------ V34
CENAS.V34 = {
	arquivo: "V34-menu-da-extensao.mp4",
	titulo: "Menu da extensão (ícone da balança)",
	secao: "2.6",
	async run() {
		telaProcesso({});
		await S.titleCard("VÍDEO V34", "Menu da extensão", "Ligue e desligue funções, leve suas preferências a outro computador e abra o manual.");
		S.hl("#x-menuicon", 5);
		await S.cap("No canto superior direito, logo abaixo de <b>Sair</b>, fica o <b>ícone da balança</b>: o Menu da extensão.");
		S.hlOff();
		await S.cap("Clique no ícone para abrir o Menu.");
		await S.click("#x-menuicon");
		const menu = abrirMenu();
		await S.cap("Logo abaixo do título fica a <b>chave geral</b>: <b>Extensão ativada no PROJUDI</b>.", { ms: 5000 });
		await S.cap("Para pausar a extensão inteira, desligue a chave geral.");
		await menu.geral(false);
		S.hl("#x-menuicon", 5);
		await S.cap("A faixa fica <b>vermelha</b>, nenhuma função atua a partir do próximo carregamento e o ícone ganha o <b>pontinho vermelho</b>. Suas escolhas ficam guardadas.", { ms: 5600 });
		S.hlOff();
		await S.cap("Para voltar a usar, ligue a chave de novo.");
		await menu.geral(true);
		await S.cap("Em <b>Funcionalidades</b>, cada função tem uma <b>chave liga/desliga</b>. No topo: quantas estão ativas.");
		await S.cap("Vamos desligar <b>Destaque de movimentações</b>.");
		await menu.mudar("destaque", false);
		S.hl("#x-menuicon", 5);
		await S.cap("Um <b>pontinho vermelho</b> no ícone avisa que há funções desligadas. A mudança vale a partir do próximo carregamento — use <b>Recarregar agora</b>.", { ms: 5200 });
		S.hlOff();
		await menu.rolar(190);
		await S.cap("Algumas funções dependem de outras (em dourado: <b>Requer</b>). Desligar <b>Ações rápidas</b>…");
		await menu.mudar("acoesRapidas", false);
		await S.cap("…desliga também as que dependem dela. O Menu avisa quais.", { ms: 3800 });
		await S.cap("Ligar <b>Editar Partes/Outros</b> liga junto as que ela exige.");
		await menu.mudar("editarPartes", true);
		await S.cap("Ao ligar uma função, as funções de que ela precisa também são ligadas — e o Menu avisa.", { ms: 3800 });
		await menu.rolar(0, 600);
		menu.semAviso();
		S.hl("#m-abertura");
		await S.cap("Em <b>Abrir os sistemas</b> você escolhe como os cards ao lado da balança abrem: automático (2º monitor ou popup), sempre no popup, ou sempre fora dele.", { ms: 5200 });
		S.hlOff();
		await S.cap("Em <b>Preferências e combos</b> ficam os botões de cópia de segurança.");
		await S.click("#m-exp");
		menu.aviso("Backup exportado (preferências, combos, listas de tarefas, contatos…). Guarde o arquivo e use \"Importar\" no outro computador.", true);
		await S.cap("<b>⬇ Exportar</b> baixa um arquivo com todas as suas preferências, combos, listas, contatos e as funções desligadas.", { ms: 4600 });
		await S.click("#m-imp");
		menu.aviso("<b>Importar este backup?</b> Contém: 12 preferências, 3 combos, 4 listas de tarefas, 6 contatos. As preferências deste computador serão <b>substituídas</b>. <u>Cancelar</u> · <b>Importar</b>");
		await S.cap("<b>⬆ Importar</b>, no outro computador, mostra um <b>resumo</b> do arquivo e só substitui as preferências depois da sua confirmação.", { ms: 5000 });
		menu.semAviso();
		await S.click("#m-pad");
		itens_reativar();
		menu.aviso("Todas as funcionalidades foram reativadas.", true);
		await S.cap("<b>↺ Padrão</b> religa todas as funções, sem apagar nenhuma preferência.");
		await S.cap("Por fim, <b>📖 Manual do Usuário</b> abre este manual numa nova aba.");
		await S.click("#m-manual");
		browser(["Projudi - Processo " + PROC, "*Assistente Projudi - Manual do Usuário"], "chrome-extension://…/src/manual.html");
		document.querySelectorAll("#x-menu").forEach(n => n.remove());
		const app = add('<div class="manual-app"><div class="topo"><div><small>Assistente Projudi · versão ' + VERSAO_EXTENSAO + '</small><b>Manual do Usuário</b></div><div class="busca" id="mbusca" style="color:#fff">Buscar no manual…</div></div>' +
			'<div class="idx"><b>Apresentação</b><br>1. Apresentação<br>2. Primeiros passos<br>&nbsp;&nbsp;2.6 Menu da extensão<br>3. Leitura do processo<br>4. Informações extras<br>5. Envio de documentos<br>…<br>Anexo A — Histórico de versões</div>' +
			'<div class="ct"><div class="card"><h3>3.1 Pré-visualização de documentos</h3><p><a class="link" id="lv">▶ <b>Vídeo V03</b> — Pré-visualização de documentos</a></p><p><b>Para que serve:</b> ler a íntegra de um documento sem abrir outra aba.</p></div></div></div>');
		await S.cap("O manual tem <b>índice lateral</b> e <b>busca</b>.");
		await S.type("#mbusca", "whatsapp", { speed: 90 });
		await S.cap("Os links <b>▶ Vídeo</b> tocam na própria página.");
		await S.click("#lv");
		add('<div class="vid-fundo"><div class="vid-caixa"><div class="vid-cab"><span>Vídeo V03 — Pré-visualização de documentos</span><span>✕ Fechar</span></div><div class="vid-tela">▶</div></div></div>');
		await sleep(2500);
		await S.endCard("Ícone da balança → chave geral · Funcionalidades (liga/desliga) · Exportar/Importar/Padrão · 📖 Manual do Usuário.");

		function itens_reativar() { $$("#x-menu .sw").forEach(n => n.classList.remove("off")); $("#mcnt").textContent = "Funcionalidades: 25 de 25 ativas"; $("#x-menuicon .dot").hidden = true; }
	},
};

// ------------------------------------------------------------------ V35
CENAS.V35 = {
	arquivo: "V35-endereco-e-mandado-regionalizado.mp4",
	titulo: "Endereço da parte e Mandado Regionalizado",
	secao: "9.7",
	async run() {
		telaProcesso({ acoesAbertas: true });
		$("#areaatuacao").textContent = "Vara Criminal de Pinhais";
		await S.titleCard("VÍDEO V35", "Endereço da parte e Mandado Regionalizado", "Veja o endereço ao ordenar e deixe a extensão sugerir o tipo de mandado.");
		await S.cap("Abra <b>Ordenar Cumprimentos</b> (grupo <b>Ordenações</b>).");
		await S.click('[data-g="Ordenações"]');
		const pn = panelAt(acaoPanel("Ordenações", [{ nome: "Ordenar Cumprimentos" }]), '[data-g="Ordenações"]', { w: 380 });
		await S.click('[data-open="Ordenar Cumprimentos"]');
		pn.remove();
		await abrindo("Ordenar Cumprimentos", 900);
		const ender = ["Ponta Grossa", "Pinhais"];
		popup("Ordenar Cumprimentos", '<table class="pj-form"><tr><td class="l">Tipo de Cumprimento:</td><td><span class="pj-select" id="f-tc">Selecione</span></td></tr>' +
			'<tr><td class="l">Referente a(s) parte(s):</td><td id="f-partes">' + REUS.map((r, i) => '<div><label><input type="checkbox" data-p="' + i + '"> ' + r.nome + ' (Réu)</label><div class="ende" data-e="' + i + '" style="display:none;margin-left:22px;color:#4b431d;background:#fff8d8;padding:2px 6px;font-size:11px"></div></div>').join("") + '</td></tr>' +
			'<tr id="linha-tm" style="display:none"><td class="l">Tipo do Mandado:</td><td><span class="pj-select" id="f-tm">Mandado Comum</span></td></tr>' +
			'<tr id="linha-cd" style="display:none"><td class="l">Comarca de Destino:</td><td><span class="pj-select" id="f-cd">Ponta Grossa</span> <span class="pj-select" id="f-cm" style="min-width:180px">Central de Mandados de Ponta Grossa</span></td></tr>' +
			'<tr><td></td><td id="nota"></td></tr></table><div class="pj-btnbar" style="justify-content:flex-start;margin-left:190px"><span class="pj-btn primary">Ordenar</span><span class="pj-btn">Cancelar</span></div>', { h: 540 });
		const ends = ["📍 (1) R das Flores, 230 Bairro: Jardim Carvalho Cidade: PONTA GROSSA/PR CEP: 84000-000", "📍 (1) R das Palmeiras, 15 Bairro: Centro Cidade: PINHAIS/PR CEP: 83320-000"];
		const nota = t => ($("#nota").innerHTML = '<div style="background:#fff8d8;border:1px solid #d9c46a;padding:5px 8px;font-size:11px;color:#4b431d;max-width:520px">' + t + "</div>");
		await S.cap("Ao <b>marcar uma parte</b>, o endereço dela aparece logo abaixo, lido da aba <b>Partes e Outros</b>.");
		await S.click('[data-p="0"]'); $('[data-p="0"]').checked = true;
		const e0 = $('[data-e="0"]'); e0.textContent = ends[0]; e0.style.display = "block";
		S.hl(e0, 3); await sleep(1800); S.hlOff();
		await S.cap("Agora escolha o Tipo de Cumprimento <b>MANDADO</b>. A extensão compara a cidade com a comarca do seu juízo (Pinhais).");
		await selecionar("#f-tc", "MANDADO");
		$("#linha-tm").style.display = "";
		await sleep(600);
		$("#f-tm").textContent = "Mandado Regionalizado"; $("#linha-cd").style.display = "";
		nota("Parte com endereço em PONTA GROSSA (outra comarca): Tipo do Mandado alterado para Mandado Regionalizado e comarca de destino marcada.");
		S.hl("#linha-tm", 3);
		await S.cap("Cidade de <b>outra comarca</b> da lista: vira <b>Mandado Regionalizado</b>, com a comarca de destino marcada.", { ms: 4500 });
		S.hlOff();
		await S.cap("Uma <b>nota amarela</b> explica o que foi feito. Se preferir outro tipo, <b>a sua escolha manual sempre prevalece</b>.", { ms: 4500 });
		await S.cap("Se a parte for da <b>própria comarca</b>, o mandado fica <b>Comum</b>. Desmarque esta parte e marque a outra:");
		await S.click('[data-p="0"]'); $('[data-p="0"]').checked = false; e0.style.display = "none";
		await S.click('[data-p="1"]'); $('[data-p="1"]').checked = true;
		const e1 = $('[data-e="1"]'); e1.textContent = ends[1]; e1.style.display = "block";
		$("#f-tm").textContent = "Mandado Comum"; $("#linha-cd").style.display = "none";
		nota("Endereço em PINHAIS (comarca do juízo): Mandado Comum.");
		await S.cap("Cidade da própria comarca: <b>Mandado Comum</b> (volta para Comum se foi a extensão que tinha escolhido Regionalizado).", { ms: 4600 });
		await S.cap("Endereço sem cidade, partes em comarcas diferentes ou cidade fora da lista (ex.: outro estado): <b>nada é alterado</b>.", { ms: 4600 });
		await S.endCard("Marcar a parte → endereço aparece · MANDADO → Regionalizado ou Comum conforme a cidade · a sua escolha manual prevalece.");
	},
};

// ------------------------------------------------------------------ V36
CENAS.V36 = {
	arquivo: "V36-dispensar-cumprimentos.mp4",
	titulo: "Dispensar cumprimentos para expedir",
	secao: "6.4",
	async run() {
		telaProcesso({});
		$("#quadroPendencias table").insertAdjacentHTML("beforeend", '<tr><td class="l">Cumprimentos para Expedir:</td><td><a class="link">Ofício à Copel: 2</a> <button class="x-btn small" id="b-cump">Dispensar pendências</button></td></tr>');
		await S.titleCard("VÍDEO V36", "Dispensar cumprimentos para expedir", "Remova as pendências de expedição de um mesmo tipo.");
		await S.cap("Confira o <b>tipo e a quantidade</b>: o botão remove todos os cumprimentos pendentes daquele tipo.");
		await S.click("#b-cump");
		$("#b-cump").disabled = true;
		$("#b-cump").textContent = "Dispensando 1/2…";
		await S.cap("A extensão remove um cumprimento por vez e confere a confirmação do Projudi.");
		$("#b-cump").textContent = "Dispensando 2/2…";
		await sleep(1200);
		$("#b-cump").textContent = "Cumprimentos dispensados (2)";
		await S.cap("Ao terminar, recarregue a página para atualizar os contadores do quadro Pendências.");
		await S.cap("Se houver erro, a sequência para em <b>Conferir dispensa (X/N)</b>. Confira a listagem antes de repetir.");
		await S.endCard("Pendências → Cumprimentos para Expedir → Dispensar pendências.");
	},
};

// ------------------------------------------------------------------ V62
CENAS.V62 = {
	arquivo: "V62-dispensar-decurso-de-cumprimentos.mp4",
	titulo: "Dispensar decurso de cumprimentos",
	secao: "6.5",
	async run() {
		telaProcesso({});
		$("#quadroPendencias table").insertAdjacentHTML("beforeend", '<tr><td class="l">Cumprimentos Aguardando Análise de Decurso:</td><td><a class="link">Ofício em Reiteração: 01</a> <button class="x-btn small" id="b-dec">Dispensar decurso</button></td></tr>');
		await S.titleCard("VÍDEO V62", "Dispensar decurso de cumprimentos", "Dispense a análise do decurso sem sair da tela do processo.");
		await S.cap("Na linha <b>Cumprimentos Aguardando Análise de Decurso</b>, confira o cumprimento e clique em <b>Dispensar decurso</b>.");
		await S.click("#b-dec");
		$("#b-dec").disabled = true;
		$("#b-dec").textContent = "Dispensando decurso…";
		await S.cap("Sem você ver, a extensão abre a lista, clica em <b>Visualizar</b>, em <b>Dispensar Decurso</b> e responde <b>OK</b>.");
		await sleep(1200);
		$("#b-dec").textContent = "Decurso dispensado";
		$("#b-dec").style.background = "#e5f4e8";
		await S.cap("Pronto: <b>Decurso dispensado</b>. Recarregue a página para atualizar o quadro Pendências.");
		await S.endCard("Pendências → Cumprimentos Aguardando Análise de Decurso → Dispensar decurso.");
	},
};

// ------------------------------------------------------------------ V63
CENAS.V63 = {
	arquivo: "V63-analisar-decurso-de-cumprimentos.mp4",
	titulo: "Analisar decurso de cumprimentos",
	secao: "6.5",
	async run() {
		telaProcesso({});
		$("#quadroPendencias table").insertAdjacentHTML("beforeend", '<tr><td class="l">Cumprimentos Aguardando Análise de Decurso:</td><td><a class="link">Ofício em Reiteração: 01</a> <button class="x-btn small" id="b-disp">Dispensar decurso</button> <button class="x-btn small" id="b-ana">Analisar decurso</button> <span id="s-ana" style="display:none;margin-left:8px;padding:3px 8px;border-radius:4px;font-size:11px;background:#eef4fb;color:#1f4a7a"></span><div id="m-ana" style="display:none;position:absolute;margin-top:6px;padding:8px;background:#fff;border:1px solid #ccc;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.18);font-size:12px;z-index:5"><b>Analisar Decurso</b><div style="margin:6px 0;padding:4px 8px;border:1px solid #e8cf8a;background:#fff8e6;border-radius:6px">Abrir a análise</div><div style="margin:6px 0;padding:4px 8px;border:1px solid #e8cf8a;background:#fff8e6;border-radius:6px">+ Nova preferência</div><div style="color:#666;font-size:11px">Preferências de Analisar Decurso:</div><div id="p-ana" style="margin:6px 0;padding:4px 8px;border:1px solid #e8cf8a;background:#fff8e6;border-radius:6px">Certidão de decurso ✏️ 🗑</div></div></td></tr>');
		await S.titleCard("VÍDEO V63", "Analisar decurso de cumprimentos", "Analise o decurso com uma preferência, sem sair da tela do processo.");
		await S.cap("Na linha <b>Cumprimentos Aguardando Análise de Decurso</b>, clique em <b>Analisar decurso</b>.");
		await S.click("#b-ana");
		$("#m-ana").style.display = "block";
		await S.cap("O menu é o mesmo do Analisar Decurso das listas: <b>Abrir a análise</b>, <b>+ Nova preferência</b> e as preferências salvas.");
		await S.click("#p-ana");
		$("#m-ana").style.display = "none";
		const st = $("#s-ana");
		st.style.display = "inline-block";
		st.textContent = "Abrindo a análise com ★ Certidão de decurso…";
		await S.cap("A extensão abre o cumprimento, clica em <b>Analisar Decurso de Prazo</b> e em <b>Adicionar</b>, e preenche a <b>Inserir Arquivo</b>.", { ms: 4600 });
		await S.cap("No <b>Assinar Arquivos</b>, ela para: <b>assine você mesmo(a)</b> no assinador.", { ms: 4200 });
		st.textContent = "Concluindo a análise…";
		await S.cap("Depois da assinatura, ela clica em <b>Confirmar Inclusão</b> e em <b>Concluir</b>.");
		st.style.background = "#e5f4e8"; st.style.color = "#206334";
		st.textContent = "✅ Análise do decurso concluída com ★ Certidão de decurso";
		$("#b-ana").textContent = "Decurso analisado";
		$("#b-ana").disabled = true; $("#b-disp").disabled = true;
		await S.cap("Pronto. Recarregue a página para atualizar o quadro Pendências.");
		await S.endCard("Pendências → Cumprimentos Aguardando Análise de Decurso → Analisar decurso → preferência → assinar.");
	},
};

// ------------------------------------------------------------------ V37
// Caixinha ao lado do evento para escolher a movimentação de referência das
// Ações rápidas (src/movimentoBase.js).
function caixinhasMovimentacao() {
	document.querySelectorAll("#movs tr[id]").forEach(tr => {
		const seq = tr.id.split(",")[1];
		tr.cells[0].insertAdjacentHTML("afterbegin", '<input type="checkbox" class="x-movbase x-ext-chk" id="mb-' + seq + '" style="margin:0 4px 0 0;vertical-align:middle">');
	});
}
function marcarMovimentacao(seq) {
	document.querySelectorAll("#movs .x-movbase").forEach(c => {
		c.checked = c.id === "mb-" + seq;
		c.style.opacity = seq && !c.checked ? "0.35" : "";
		c.closest("tr").querySelectorAll("td").forEach(td => (td.style.boxShadow = c.checked ? "inset 0 2px 0 #1f6feb, inset 0 -2px 0 #1f6feb" : ""));
	});
}
CENAS.V37 = {
	arquivo: "V37-escolher-a-movimentacao.mp4",
	titulo: "Escolher a movimentação das Ações rápidas",
	secao: "7.7",
	async run() {
		telaProcesso({ acoesAbertas: true });
		caixinhasMovimentacao();
		await S.titleCard("VÍDEO V37", "Escolher a movimentação das Ações rápidas", "Marque o evento a partir do qual a remessa, a intimação ou a ordenação será feita.");
		await S.cap("Na aba <b>Movimentações</b>, cada movimentação ganha uma <b>caixinha</b> na primeira coluna, à esquerda do número (Seq.).");
		await S.cap("Sem nenhuma marcada, tudo continua como antes: a extensão parte da movimentação <b>mais recente</b>.");
		await S.click("#mb-36");
		marcarMovimentacao(36);
		await S.cap("Marque a movimentação de referência — por exemplo, o <b>despacho</b> que manda remeter os autos. É como clicar em “Movimentar a Partir Desta Movimentação”.", { ms: 5200 });
		await S.cap("As demais caixinhas ficam <b>esmaecidas</b> e não podem ser marcadas: só uma movimentação por vez.", { ms: 4200 });
		await S.click("#mb-36");
		marcarMovimentacao(0);
		await S.cap("Para escolher outra, primeiro <b>desmarque</b> a atual — as caixinhas voltam a ficar livres.", { ms: 4200 });
		await S.click("#mb-36");
		marcarMovimentacao(36);
		await S.cap("As caixinhas dos <b>arquivos</b> (para WhatsApp e e-mail) continuam como antes, independentes desta.", { ms: 4200 });
		await S.cap("Agora use as Ações rápidas normalmente. Exemplo: grupo <b>Remessa</b> → preferência salva.");
		await S.click('[data-g="Remessa"]');
		const pn = panelAt(acaoPanel("Remessa", [{ nome: "Realizar Remessa", prefs: ["Vista ao MP - 5 dias"] }, { nome: "Remessa Eletrônica para o Tribunal de Justiça" }]), '[data-g="Remessa"]', { w: 420 });
		await S.click('[data-pref="Vista ao MP - 5 dias"]', { dx: -40 });
		pn.remove();
		const t = toast("Abrindo “Realizar Remessa” a partir da movimentação 36 “DESPACHO - MERO EXPEDIENTE”… <u style=\"margin-left:10px\">Cancelar</u>", { left: 330, top: 330 });
		await S.cap("O aviso “Abrindo…” mostra de qual movimentação a ação vai partir.", { ms: 3600 });
		t.remove();
		popup("Realizar Remessa", dlgRemessa({ op: "op-mp", dest: "Ministério Público", fin: "Vista", prazo: "5" }), { top: 120, h: 470 });
		bar('Confirmar “Realizar Remessa” com a preferência “Vista ao MP - 5 dias”? <span class="x-btn small green" id="sim">✅ Sim, executar</span> <span class="x-btn small">Cancelar</span>', { top: 78 });
		await S.cap("O diálogo abre preenchido, como sempre. Confira e clique em <b>✅ Sim, executar</b>.");
		await S.click("#sim");
		$(".x-bar").remove();
		$(".x-popup .bd").innerHTML = '<div class="x-dlg-title">Realizar Remessa</div><div style="padding:16px"><div class="pj-msg-ok">Remessa realizada com sucesso.</div></div>';
		await S.cap("A remessa fica vinculada à movimentação marcada — é ela que o destinatário vê como referência.", { ms: 4200 });
		$(".x-popup").remove();
		marcarMovimentacao(0);
		await S.cap("Vale para <b>Ir e abrir</b>, preferências, <b>⭐ Minhas Preferências</b> e <b>🔗 Combos</b> (todas as etapas usam a movimentação marcada no início).", { ms: 5200 });
		await S.cap("Quando a tela recarrega, a marcação some. Para voltar ao automático, basta desmarcar.");
		await S.endCard("Aba Movimentações → marcar a caixinha do evento → Ações rápidas/preferência/combo → conferir → ✅ Sim, executar.");
	},
};

// ------------------------------------------------------------------ V38
// Preferência gravada a partir de um movimento (pref.movimento, ver
// showCaptureToolbar/resolveDialogUrl em src/quickActions.js).
CENAS.V38 = {
	arquivo: "V38-preferencia-a-partir-de-um-movimento.mp4",
	titulo: "Preferência a partir de um movimento",
	secao: "7.7",
	async run() {
		telaProcesso({ acoesAbertas: true });
		caixinhasMovimentacao();
		await S.titleCard("VÍDEO V38", "Preferência a partir de um movimento", "A preferência guarda o nome do movimento e sempre parte dele.");
		await S.cap("Para gravar: marque a caixinha do movimento — por exemplo, <b>RECEBIDA A DENÚNCIA</b>.");
		await S.click("#mb-32");
		marcarMovimentacao(32);
		await S.cap("Depois, crie a preferência como sempre: <b>+ Nova preferência</b>.");
		await S.click('[data-g="Remessa"]');
		let pn = panelAt(acaoPanel("Remessa", [{ nome: "Realizar Remessa" }, { nome: "Remessa Eletrônica para o Tribunal de Justiça" }]), '[data-g="Remessa"]', { w: 420 });
		await S.click('[data-nova="Realizar Remessa"]');
		pn.remove();
		await abrindo("Realizar Remessa", 900);
		popup("Realizar Remessa", dlgRemessa({ op: "op-del", dest: "Delegacia de Exemplo", fin: "Cumprimento", prazo: "30" }), { top: 120, h: 470 });
		const b = bar('Preencha o diálogo e clique em <span class="x-btn small" id="salvarpref">💾 Salvar como preferência</span>', { top: 78 });
		await S.click("#salvarpref");
		modal('<h3>Salvar como preferência</h3><div class="x-note">Campos que serão gravados:</div><div class="x-list"><div>Remessa: Enviar à Delegacia</div><div>Destino: Delegacia de Exemplo</div><div>Prazo (dias): 30</div><div><b>Movimento de referência: RECEBIDA A DENÚNCIA</b></div></div><div style="margin-top:8px">Nome da preferência:</div><div class="x-field" id="nm"></div><div style="text-align:right;margin-top:10px"><span class="pj-btn">Cancelar</span> <span class="pj-btn primary" id="ok">Salvar</span></div>', { top: 170 });
		await S.cap("A lista do que será gravado mostra o <b>Movimento de referência</b>.");
		await S.type("#nm", "Delegacia - cumprir denúncia");
		await S.click("#ok");
		closeModal(); b.remove(); $(".x-popup").remove();
		marcarMovimentacao(0);
		await S.click('[data-g="Remessa"]');
		pn = panelAt(acaoPanel("Remessa", [{ nome: "Realizar Remessa", prefs: ["Delegacia - cumprir denúncia 📌"] }]), '[data-g="Remessa"]', { w: 420 });
		await S.cap("A preferência ganha um <b>📌</b>. Em qualquer processo, ela procura o movimento com esse nome (o mais recente)…", { ms: 4600 });
		await S.click('[data-pref="Delegacia - cumprir denúncia 📌"]', { dx: -40 });
		pn.remove();
		const t = toast("Abrindo “Realizar Remessa” a partir da movimentação “RECEBIDA A DENÚNCIA”… <u style=\"margin-left:10px\">Cancelar</u>", { left: 360, top: 330 });
		await S.cap("…e parte dele, sem você marcar nada.", { ms: 3000 });
		t.remove();
		await S.cap("Se o processo <b>não tiver</b> esse movimento, a extensão avisa e pergunta:");
		modal('<div style="display:flex;justify-content:space-between;gap:8px"><b>★ Delegacia - cumprir denúncia — Realizar Remessa</b><span style="color:#888">✕</span></div>' +
			'<p style="margin:10px 0">Não localizei o movimento "RECEBIDA A DENÚNCIA" na aba Movimentações deste processo. Deseja prosseguir mesmo assim com "Realizar Remessa"?</p>' +
			'<p style="margin:8px 0;color:#666;font-size:12px;font-style:italic">Prosseguir executa pela regra geral (a partir da movimentação mais recente, como se a preferência não tivesse movimento). Cancelar não executa nada.</p>' +
			'<div style="display:flex;gap:6px;justify-content:flex-end"><span class="x-btn small green" id="okm">✅ Prosseguir</span><span class="x-btn small">Cancelar</span></div>', { w: 480, top: 150 });
		await S.cap("<b>✅ Prosseguir</b> segue pela regra geral; <b>Cancelar</b> não executa nada.", { ms: 4000 });
		await S.click("#okm");
		closeModal();
		await S.cap("Preferências gravadas <b>sem</b> caixinha marcada continuam como sempre. E uma caixinha marcada na hora tem prioridade.", { ms: 5200 });
		await S.endCard("Marcar o movimento → + Nova preferência → 💾 Salvar (Movimento de referência) → ★ nome 📌 → parte do movimento com esse nome.");
	},
};

// ------------------------------------------------------------------ V39
// Cards dos sistemas do CNJ ao lado da balança do Menu (src/sistemasCnj.js,
// nomes e cores em src/sistemasCnjLista.js). Fila da balança para a
// esquerda (row-reverse), com a largura de cada nome.
function cardCnj(s) {
	const el = document.createElement("div");
	el.id = "x-cnj-" + s.id;
	el.title = s.nome + " (" + (s.orgao || "CNJ") + ")";
	el.textContent = s.rotulo;
	// Como na extensão desde a 2.55.0: um pouco mais baixos que a balança
	// (aqui 20 de 24 px), letra 10px e pouco espaço interno.
	el.style.cssText = "height:20px;box-sizing:border-box;padding:0 4px;border-radius:5px;background:linear-gradient(135deg," + s.cor.claro + "," + s.cor.escuro + ");border:1.5px solid " + s.cor.borda + ";color:" + s.cor.texto + ";font:700 10px/1 Arial,sans-serif;white-space:nowrap;display:flex;align-items:center;box-shadow:0 1px 4px rgba(0,0,0,.25)";
	return el;
}
const ALFA_CNJ = l => l.slice().sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" }));
// Fila em ordem alfabética + card "Outros" colado à balança; painel do
// "Outros" (oculto) com os sistemas marcados `outros: true`.
function iconesSistemasCnj() {
	const ic = $("#x-menuicon");
	const fila = add('<div id="x-cnj-fila"></div>', ic.parentElement);
	fila.style.cssText = "position:absolute;right:40px;top:52px;z-index:30;display:flex;gap:4px";
	ALFA_CNJ(self.PDP_SISTEMAS_CNJ.filter(s => !s.outros)).forEach(s => fila.append(cardCnj(s)));
	const outros = cardCnj({ id: "outros", nome: "Outros sistemas", orgao: "extensão", rotulo: "Outros ▾", cor: { claro: "#ffffff", escuro: "#e4e7eb", borda: "#8a939c", texto: "#3d4650" } });
	fila.append(outros);
	const painel = add('<div id="x-cnj-painel"><div style="font-weight:bold;margin-bottom:6px;color:#333">Outros sistemas</div><div id="x-cnj-lista" style="display:flex;flex-wrap:wrap;gap:4px"></div><div style="margin-top:8px;color:#777">Clique para abrir. Arraste um card daqui para cima de um card da fila para trocar os dois de lugar; arraste um card da fila para cá para guardá-lo.</div></div>', ic.parentElement);
	painel.style.cssText = "position:absolute;right:40px;top:80px;z-index:31;width:270px;box-sizing:border-box;padding:8px 10px;background:#fff;border:1px solid #c8ced6;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.18);font:11px/1.35 Arial,sans-serif;color:#444;display:none";
	ALFA_CNJ(self.PDP_SISTEMAS_CNJ.filter(s => s.outros)).forEach(s => $("#x-cnj-lista").append(cardCnj(s)));
	return fila;
}
function painelCnj(aberto) {
	$("#x-cnj-painel").style.display = aberto ? "block" : "none";
	$("#x-cnj-outros").textContent = "Outros " + (aberto ? "▴" : "▾");
}
// Anima o card `el` até a posição do card `alvo` (efeito de arrastar).
async function arrastarCnj(el, alvo, ms = 1300) {
	const r0 = el.getBoundingClientRect(), r1 = alvo.getBoundingClientRect();
	const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2), dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
	el.style.position = "relative";
	el.style.zIndex = "40";
	alvo.style.outline = "2px dashed #2a6cb3";
	alvo.style.outlineOffset = "2px";
	await S.move("#" + el.id);
	await Promise.all([
		S.move("#" + el.id, { dx: dx, dy: dy, ms: ms }),
		tween(ms, k => { el.style.transform = "translate(" + dx * k + "px," + dy * k + "px) scale(1.08)"; }),
	]);
	el.style.transform = "";
	el.style.position = "";
	el.style.zIndex = "";
	alvo.style.outline = "";
}
CENAS.V39 = {
	arquivo: "V39-sistemas-do-cnj.mp4",
	titulo: "Sistemas do CNJ",
	secao: "8.7",
	async run() {
		telaProcesso({});
		iconesSistemasCnj();
		await S.titleCard("VÍDEO V39", "Sistemas do CNJ e outros", "Cards ao lado da balança abrem SerpJud, BNMP, Sisbajud, Renajud e outros num popup, sem sair do processo.");
		S.hl("#x-cnj-fila", 4);
		await S.cap("No alto da tela, à esquerda da balança dourada do Menu, ficam os cards dos <b>sistemas</b>, em <b>ordem alfabética</b>.", { ms: 4600, bottom: true });
		S.hlOff();
		await S.cap("Passe o mouse sobre um card para ver o nome completo do sistema.", { bottom: true });
		await S.cap("O card <b>Outros</b>, colado à balança, guarda mais sistemas. Clique nele.", { bottom: true });
		await S.click("#x-cnj-outros");
		painelCnj(true);
		await S.cap("O painel traz <b>COPEL</b>, <b>FUPEN</b>, <b>SANEPAR</b> e <b>SESP</b>. Clique num deles para abri-lo.", { ms: 4400, bottom: true });
		await S.cap("Para trazer um deles para a fila, arraste-o <b>para cima de um card da fila</b> — por exemplo, o SANEPAR sobre o CNIEP.", { ms: 4600, bottom: true });
		const sanepar = $("#x-cnj-sanepar"), cniep = $("#x-cnj-cniep");
		await arrastarCnj(sanepar, cniep);
		cniep.replaceWith(sanepar);
		$("#x-cnj-lista").replaceChildren(...ALFA_CNJ(self.PDP_SISTEMAS_CNJ.filter(s => (s.outros && s.id !== "sanepar") || s.id === "cniep")).map(s => s.id === "cniep" ? cniep : $("#x-cnj-" + s.id)));
		await S.cap("Os dois trocam de lugar: o SANEPAR fica na fila e o CNIEP vai para dentro do <b>Outros</b>.", { ms: 4400, bottom: true });
		painelCnj(false);
		await S.cap("Para mudar a posição na fila, arraste um card para o lado. Para guardá-lo, arraste-o para cima do <b>Outros</b>.", { ms: 4600, bottom: true });
		const sniper = $("#x-cnj-sniper");
		await arrastarCnj(sniper, $("#x-cnj-outros"));
		$("#x-cnj-lista").append(sniper);
		await S.cap("Tudo fica guardado como sua preferência — inclusive depois de atualizar a extensão — e vai junto no <b>⬇ Exportar</b> do Menu.", { ms: 4600, bottom: true });
		await S.cap("Um clique sem arrastar abre o sistema. Com <b>dois monitores</b>, ele abre direto numa janela no outro monitor.", { ms: 4400, bottom: true });
		await S.cap("Com <b>um monitor só</b>, abre num popup sobre o processo. Clique, por exemplo, no <b>SerpJud</b>.", { ms: 4000, bottom: true });
		await S.click("#x-cnj-serpjud");
		await abrindo("SerpJud", 1000);
		popup("SERP-JUD — Sistema Eletrônico dos Registros Públicos", '<div style="padding:30px;text-align:center;font-size:14px;color:#333"><div style="font-size:22px;font-weight:bold;color:#0d3560;margin-bottom:14px">SERP-JUD</div>Entre com o seu acesso do CNJ para consultar os registros públicos.<br><br><span class="pj-btn primary">Entrar</span><br><br><i style="color:#666">(tela do sistema — conteúdo ilustrativo)</i></div>', { hd: "SerpJud — CNJ", h: 520 });
		$("#x-fechar").outerHTML = '<span><span id="x-fora" style="margin-right:16px">🗂 Nova aba</span><span id="x-fechar">✕ Fechar</span></span>';
		await S.cap("O sistema abre num <b>popup</b> sobre a tela do processo, como os das ações rápidas. Entre com o seu acesso e trabalhe nele.", { ms: 4200, bottom: true });
		S.hl("#x-fora");
		await S.cap("Prefere fora do popup? <b>🗂 Nova aba</b> abre o sistema numa aba nova, ao lado da do processo.", { ms: 4400, bottom: true });
		S.hlOff();
		await S.cap("No Menu (balança), em <b>Abrir os sistemas</b>, dá para escolher: automático, sempre no popup ou sempre fora dele.", { ms: 4600, bottom: true });
		await S.cap("Para voltar ao processo, clique em <b>✕ Fechar</b> (ou tecle <b>Esc</b>). Os outros cards funcionam do mesmo jeito.", { bottom: true });
		await S.click("#x-fechar");
		$(".x-popup").remove();
		await S.endCard("Card do sistema → 2º monitor (se houver) ou popup → ✕ Fechar. Para mudar: Menu → Abrir os sistemas.");
	},
};

// Balões "Alterar" e "⭐" ao lado da classe e do assunto (alterarClasseAssuntos.js).
// Desde a 2.55.2: retangulares, cantos levemente curvos, compactos e sem ✏️/💲/➕.
const ESTILO_BALAO = "display:inline-block;margin-left:6px;padding:0 5px;font:11px/15px Arial,sans-serif;color:#222;text-decoration:none;white-space:nowrap;background:linear-gradient(to bottom,#fafafa,#e9e9e9);border:1px solid #adadad;border-radius:3px;box-shadow:0 1px 2px rgba(0,0,0,.08)";
function cardsAlterar() {
	const par = id => ' <a id="' + id + '" style="' + ESTILO_BALAO + '">Alterar</a><a id="' + id + '-pref" style="' + ESTILO_BALAO + ';margin-left:4px;padding:0 4px">⭐</a>';
	$("#info tr:first-child td:nth-child(2)").insertAdjacentHTML("beforeend", par("x-alt-classe"));
	$("#row-assunto td:nth-child(2)").insertAdjacentHTML("beforeend", par("x-alt-assunto"));
}

// ------------------------------------------------------------------ V42
CENAS.V42 = {
	arquivo: "V42-alterar-classe-e-assuntos.mp4",
	titulo: "Alterar Classe/Assuntos",
	secao: "8.8",
	async run() {
		telaProcesso({});
		cardsAlterar();
		await S.titleCard("VÍDEO V42", "Alterar Classe/Assuntos", "A tela do botão “Alterar” (Informações Gerais) num popup, direto do cabeçalho do processo.");
		S.hl("#info", 4);
		await S.cap("No cabeçalho do processo, ao lado da <b>Classe Processual</b> e do <b>Assunto Principal</b>, há o card <b>Alterar</b>.");
		S.hlOff();
		await S.cap("Funciona em qualquer aba — não é preciso abrir <b>Informações Gerais</b>. Clique no da classe.");
		await S.click("#x-alt-classe");
		await abrindo("Alterar Classe/Assuntos", 1100);
		const campo = (rot, val, id) => '<tr' + (id ? ' id="' + id + '"' : "") + '><td class="l" style="width:230px"><b style="color:#c00">*</b> ' + rot + '</td><td><span class="pj-select" style="min-width:420px;display:inline-block">' + val + '</span> <span class="pj-btn">🔍</span></td></tr>';
		popup("Alteração de Processo",
			'<h4 style="margin:0 0 6px;color:#0d3560">Informações Processuais</h4><table class="pj-info" style="width:100%">' +
			campo("Classe Processual:", "283 - Ação Penal - Procedimento Ordinário", "x-ed-classe") +
			'<tr><td class="l">Motivo da Alteração da Classe Processual:</td><td><span id="x-ed-motivo">○ Retificação &nbsp; ○ Evolução</span></td></tr>' +
			campo("Assunto Principal:", "3418 - Furto Qualificado", "x-ed-assunto") +
			'<tr><td class="l">Assuntos Secundários:</td><td><span class="pj-btn">Adicionar</span> <span class="pj-btn">Remover</span></td></tr></table>' +
			'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn" id="x-ed-salvar">Salvar</span><span class="pj-btn">Voltar</span></div>',
			{ hd: "Alterar Classe/Assuntos — popup da extensão" });
		S.hl("#x-ed-classe", 3);
		await S.cap("Abre a tela de alteração do processo (a mesma do botão nativo <b>Alterar</b>), já no campo clicado.");
		S.hlOff();
		await S.click("#x-ed-classe .pj-btn");
		$("#x-ed-classe .pj-select").textContent = "10943 - Execução da Pena";
		$("#x-ed-motivo").textContent = "○ Retificação   ● Evolução";
		await S.cap("Escolha a nova classe e o <b>motivo</b> (Retificação ou Evolução), como de costume no Projudi.");
		await S.cap("Para os assuntos, use o card do <b>Assunto Principal</b> — é a mesma tela, com os assuntos secundários.", { ms: 2600 });
		await S.click("#x-ed-salvar");
		$(".x-popup").remove();
		$("#info tr:first-child td:nth-child(2)").firstChild.textContent = "Execução da Pena";
		S.hl("#info", 4);
		await S.cap("Ao <b>Salvar</b>, o popup fecha sozinho e a tela do processo é recarregada com a classe nova.");
		S.hlOff();
		await S.endCard("Alterar (classe ou assunto, no cabeçalho) → tela de alteração em popup → Salvar → a tela do processo é atualizada.");
	},
};

// ------------------------------------------------------------------ V43
CENAS.V43 = {
	arquivo: "V43-preferencia-de-alteracao-de-classe.mp4",
	titulo: "Preferência de alteração de classe",
	secao: "8.8",
	async run() {
		telaProcesso({});
		cardsAlterar();
		await S.titleCard("VÍDEO V43", "Preferência de alteração de classe", "Grave uma vez a classe e o motivo; depois, um clique altera e salva.");
		await S.cap("Ao lado de <b>Alterar</b> há a <b>⭐</b>. Clique na da classe.");
		await S.click("#x-alt-classe-pref");
		let pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Alterar classe</h4><span class="x-btn small" id="x-nova" style="font-weight:bold">+ Nova preferência</span></div><p style="color:#666;margin:0 0 4px">Nenhuma preferência gravada.</p>', "#x-alt-classe-pref", { w: 300 });
		pn.style.left = "330px"; pn.style.top = "180px";
		await S.click("#x-nova");
		pn.remove();
		await abrindo("Alterar Classe/Assuntos", 900);
		const campo = (rot, val, id) => '<tr' + (id ? ' id="' + id + '"' : "") + '><td class="l" style="width:230px"><b style="color:#c00">*</b> ' + rot + '</td><td><span class="pj-select" style="min-width:420px;display:inline-block">' + val + '</span> <span class="pj-btn">🔍</span></td></tr>';
		popup("Alteração de Processo",
			'<div style="margin:0 0 10px;padding:8px 10px;border:1px solid #d4b106;background:#fffbe6;color:#5c4400;border-radius:4px"><b>⭐ Gravando preferência.</b> Escolha a nova classe e o <b>Motivo da Alteração</b> e clique em <b>Salvar</b>. Esse clique só grava a preferência: <b>o processo não é alterado agora</b>.</div>' +
			'<table class="pj-info" style="width:100%">' +
			campo("Classe Processual:", "283 - Ação Penal - Procedimento Ordinário", "x-ed-classe") +
			'<tr><td class="l">Motivo da Alteração da Classe Processual:</td><td><span id="x-ed-motivo">○ Retificação &nbsp; ○ Evolução</span></td></tr>' +
			campo("Assunto Principal:", "3418 - Furto Qualificado") + "</table>" +
			'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn" id="x-ed-salvar">Salvar</span><span class="pj-btn">Voltar</span></div>',
			{ hd: "Alterar Classe/Assuntos — popup da extensão" });
		await S.cap("O aviso amarelo indica que você está <b>gravando</b> uma preferência.");
		await S.click("#x-ed-classe .pj-btn");
		$("#x-ed-classe .pj-select").textContent = "279 - Inquérito Policial";
		await S.click("#x-ed-motivo");
		$("#x-ed-motivo").textContent = "○ Retificação   ● Evolução";
		await S.cap("Escolha a classe e o motivo e clique em <b>Salvar</b>.");
		await S.click("#x-ed-salvar");
		const m = modal('<b>Nome da preferência:</b><div class="pj-select" style="display:block;margin:8px 0">Inquérito Policial (Evolução)</div><span class="x-btn small green" id="x-ok">OK</span>', { w: 380, top: 200 });
		await S.cap("A extensão só guarda o que você escolheu — <b>o processo não é alterado</b> — e pede um nome.");
		await S.click("#x-ok");
		closeModal();
		$(".x-popup").remove();
		await S.cap("Pronto. Para usar, clique na <b>⭐</b> e no nome da preferência.");
		await S.click("#x-alt-classe-pref");
		pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Alterar classe</h4><span class="x-btn small" style="font-weight:bold">+ Nova preferência</span></div><div class="x-fcard" style="display:flex;justify-content:space-between;margin-bottom:2px"><span id="x-pref">★ Inquérito Policial (Evolução)</span><span class="i">🗑</span></div>', "#x-alt-classe-pref", { w: 320 });
		pn.style.left = "330px"; pn.style.top = "180px";
		await S.click("#x-pref");
		pn.remove();
		const t = toast("★ Inquérito Policial (Evolução) — preenchendo…", { left: 470, top: 90 });
		await sleep(1200);
		t.innerHTML = "★ Inquérito Policial (Evolução) — salvando…";
		await sleep(1200);
		t.remove();
		$("#info tr:first-child td:nth-child(2)").firstChild.textContent = "Inquérito Policial";
		S.hl("#info", 4);
		await S.cap("A extensão escolhe a classe, marca o motivo e clica em <b>Salvar</b> sozinha. A tela é recarregada já com a classe nova.", { ms: 3600 });
		S.hlOff();
		await S.endCard("⭐ → + Nova preferência → classe + motivo → Salvar (só grava). Depois: ⭐ → ★ preferência → alterado e salvo, sem confirmação.");
	},
};

// ------------------------------------------------------------------ V44
// Tela inicial do processo (aba Movimentações) num painel, ao pousar o mouse
// sobre o número do processo nas listas de decurso de prazo.
function painelProcesso(n, x, y) {
	const abas = ABAS.map(([k, nm]) => '<span class="pj-tab' + (k === "mov" ? " on" : "") + '">' + nm + "</span>").join("");
	const linhas = MOVS.slice(0, 6).map((m, i) => '<tr class="' + (i % 2 ? "alt" : "") + '"><td>' + m.seq + "</td><td>" + m.data + "</td><td>" + (m.files.length ? '<span class="pj-plus">+</span>' : "") + m.ev + "</td><td>" + m.por + '<span class="papel">' + m.papel + "</span></td></tr>").join("");
	const p = add('<div class="x-preview" id="x-proc" style="width:760px;height:500px;background:#fff">' +
		'<div class="hd"><span class="t">Processo ' + n + ' — Movimentações</span><span class="x-btn small" id="x-fixar" style="background:#f5f7ef;color:#35412b">📌 Fixar</span><span>Abrir em nova aba ↗</span><span>✕</span></div>' +
		'<div id="x-proc-bd" style="position:relative;height:464px;overflow:hidden">' +
		'<div style="padding:8px 12px;font-size:12px"><div class="pj-title">Processo <em class="attention">' + n + '</em><span class="dias">(212 dia(s) em tramitação)</span></div>' +
		'<table class="pj-info"><tr><td class="l">Classe Processual:</td><td>Ação Penal - Procedimento Ordinário</td><td class="l">Juízo:</td><td>Vara Criminal de Exemplo</td></tr></table>' +
		'<div class="pj-tabs">' + abas + '</div><table class="pj-table" id="x-proc-movs"><tr><th style="width:40px">Seq.</th><th style="width:110px">Data</th><th>Evento</th><th style="width:200px">Movimentado Por</th></tr>' + linhas + "</table></div>" +
		'<div id="x-proc-load" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#f5f7ef;color:#35412b;font-size:13px">Carregando o processo…</div>' +
		"</div></div>");
	Object.assign(p.style, { left: x + "px", top: y + "px" });
	return p;
}

CENAS.V44 = {
	arquivo: "V44-processo-ao-passar-o-mouse.mp4",
	titulo: "Processo ao passar o mouse no Decurso de Prazo, nas Juntadas, nas Conclusões e nos Cumprimentos, no Expedir e nos Paralisados",
	secao: "9.8",
	async run() {
		telaLista("Decurso de Prazo - Intimação", { path: "intimacaoBusca.do", col: "Data Decurso" });
		await S.titleCard("VÍDEO V44", "Processo ao passar o mouse", "Veja a tela do processo, já na aba Movimentações, sem sair da lista de decurso de prazo, de juntadas, de conclusões, de cumprimentos, do Expedir ou de paralisados.");
		await S.cap("Nas listas de <b>Decurso de Prazo</b> (Intimação, Auxiliares da Justiça e Citações/Notificações), pare o mouse sobre o <b>número do processo</b>.");
		const link = $('#lista tr[data-i="1"] a.link');
		await S.move(link);
		await sleep(500);
		let p = painelProcesso(LISTA[1].n, 470, 180);
		await sleep(900);
		$("#x-proc-load").textContent = "Abrindo a aba Movimentações…";
		await sleep(800);
		$("#x-proc-load").remove();
		await S.cap("A tela do processo abre num painel sobre a lista, já na aba <b>Movimentações</b>. Role dentro dele normalmente.");
		S.hl("#x-proc-movs", 4);
		await S.cap("Dentro do painel a tela funciona como sempre: passe o mouse sobre um arquivo para lê-lo.");
		S.hlOff();
		await S.cap("Para fechar: tire o mouse do número e do painel, clique em <b>✕</b> ou tecle <b>Esc</b>.");
		await S.move({ x: 300, y: 560 });
		p.remove();
		await sleep(500);
		telaLista("Análise de Juntadas");
		await S.cap("Na lista da <b>Análise de Juntadas</b> é igual: pare o mouse sobre o <b>número do processo</b>.");
		await S.cap("Quer o painel aberto mesmo tirando o mouse? Clique em <b>📌 Fixar</b>.");
		await S.move($('#lista tr[data-i="3"] a.link'));
		await sleep(500);
		p = painelProcesso(LISTA[3].n, 470, 180);
		await sleep(900);
		$("#x-proc-load").remove();
		await S.click("#x-fixar");
		$("#x-fixar").textContent = "📌 Fixado";
		p.style.outline = "2px solid #b59a1f";
		await S.move({ x: 300, y: 560 });
		await S.cap("Fixado, ele só fecha no <b>✕</b>. “Abrir em nova aba” abre o processo do jeito tradicional.", { ms: 3200 });
		p.remove();
		telaLista("Conclusões", { path: "conclusao.do", col: "Dt. Retorno" });
		await S.cap("Nas <b>Conclusões</b> também: pare o mouse sobre o <b>número do processo</b>. O <b>Analisar</b> continua mostrando o documento do Juiz.");
		await S.move($('#lista tr[data-i="2"] a.link'));
		await sleep(500);
		p = painelProcesso(LISTA[2].n, 470, 180);
		$("#x-proc-load").textContent = "Localizando o processo…";
		await sleep(1100);
		$("#x-proc-load").remove();
		await S.cap("Em seguida, a tela do processo abre no painel, já na aba <b>Movimentações</b>.", { ms: 2800 });
		await S.move({ x: 300, y: 560 });
		p.remove();
		telaLista("Demais Cumprimentos", { path: "cumprimentoCartorio.do", col: "Tipo", rows: LISTA.map(r => Object.assign({}, r, { d: "Intimação" })) });
		await S.cap("Nas listas de cumprimentos (<b>Demais Cumprimentos</b> e <b>Mandados</b>) e no <b>Expedir Intimações/Citação</b> é igual: pare o mouse sobre o <b>número do processo</b>.");
		await S.move($('#lista tr[data-i="4"] a.link'));
		await sleep(500);
		p = painelProcesso(LISTA[4].n, 470, 180);
		await sleep(900);
		$("#x-proc-load").remove();
		await sleep(1800);
		await S.move({ x: 300, y: 560 });
		p.remove();
		telaLista("Processos Paralisados", { path: "processoBuscaParalisado.do", col: "Dias Paralisado", rows: LISTA.map((r, i) => Object.assign({}, r, { d: String(54 + i * 7) })) });
		await S.cap("Na lista de <b>Processos Paralisados</b> também: pare o mouse sobre o <b>número do processo</b>.");
		await S.move($('#lista tr[data-i="0"] a.link'));
		await sleep(500);
		p = painelProcesso(LISTA[0].n, 470, 180);
		await sleep(900);
		$("#x-proc-load").remove();
		await sleep(1800);
		await S.move({ x: 300, y: 560 });
		p.remove();
		await S.endCard("Decurso de Prazo, Juntadas, Conclusões, Cumprimentos, Expedir ou Paralisados: mouse parado sobre o número do processo = tela do processo na aba Movimentações. 📌 Fixar mantém aberto; Esc ou ✕ fecha.");
	},
};

// ------------------------------------------------------------------ V45
// ⭐ em lote (preferenciasNaLinha.js): caixinha abaixo do "+" da primeira
// coluna e a barra "⭐ Em lote" acima da tabela.
CENAS.V45 = {
	arquivo: "V45-preferencias-em-lote.mp4",
	titulo: "Preferências em lote (⭐ Em lote)",
	secao: "9.3",
	async run() {
		telaLista("Análise de Juntadas");
		$$("#lista tr[data-i]").forEach((tr, i) => {
			tr.cells[0].innerHTML = '<div style="text-align:center"><span style="display:inline-block;width:11px;height:11px;border:1px solid #777;font:bold 10px/10px Arial;text-align:center">+</span><div style="margin-top:4px"><input type="checkbox" class="x-ext-chk" data-lote="' + i + '"></div></div>';
		});
		$$(".x-rowslot").forEach((s, i) => (s.innerHTML = ' <span class="x-btn small">+</span> <span class="x-btn small">⭐</span><span class="st" data-st="' + i + '" style="margin-left:6px;font-size:11px"></span>'));
		$("#slot-legenda").innerHTML = '<div id="x-lote" style="display:flex;gap:8px;align-items:center;margin:6px 0;padding:5px 8px;background:#fffaf0;border:1px solid #e8cf8a;border-radius:6px;font-size:12px">' +
			'<b>⭐ Em lote:</b> <label><input type="checkbox"> marcar todos</label> <span id="x-cont" style="color:#5a6b4a">0 processo(s) marcado(s)</span>' +
			' <span class="x-btn small" id="x-exec" style="opacity:.5">⭐ Executar preferência nos marcados</span> <span id="x-lote-st" style="color:#1f4a7a;font-weight:bold"></span></div>';
		const marcar = async i => { await S.click('[data-lote="' + i + '"]'); $('[data-lote="' + i + '"]').checked = true; };
		const cont = n => { $("#x-cont").textContent = n + " processo(s) marcado(s)"; $("#x-exec").style.opacity = n ? "1" : ".5"; };
		await S.titleCard("VÍDEO V45", "Preferências em lote (⭐ Em lote)", "A mesma preferência ou combo em vários processos da lista, um de cada vez.");
		await S.cap("Cada linha ganhou uma <b>caixinha de marcar</b>, logo abaixo do <b>+</b> da primeira coluna.");
		await marcar(0); cont(1);
		await marcar(2); cont(2);
		await marcar(3); cont(3);
		S.hl("#x-lote", 2);
		await S.cap("A barra <b>⭐ Em lote</b>, acima da tabela, conta os processos marcados (há também “marcar todos”).");
		S.hlOff();
		await S.click("#x-exec");
		const pn = panelAt('<h4>⭐ Em lote — 3 processo(s) marcado(s)</h4>' + favBlocos([
			{ icon: "📦", title: "Realizar Remessa", cards: [{ name: "Remessa MP", id: "card" }] },
			{ icon: "📤", title: "Enviar Concluso", cards: [{ name: "Concluso p/ sentença" }] },
		]), "#x-exec", { w: 440 });
		pn.style.left = "420px"; pn.style.top = "250px";
		await S.cap("Escolha a preferência ou o combo — os mesmos cards da ⭐ da linha.");
		await S.click("#card");
		pn.remove();
		modal('<h3>Em lote (3 processos) · ★ Remessa MP</h3><div>Dispensar as juntadas pendentes de cada processo marcado antes de executar a preferência?</div><div style="color:#888;font-style:italic;margin-top:6px">A resposta vale para os 3 processos marcados.</div><div style="text-align:right;margin-top:12px"><span class="pj-btn primary" id="sim">✅ Sim, dispensar juntadas</span> <span class="pj-btn">Não, seguir sem isso</span></div>', { w: 540, top: 200 });
		await S.cap("A pergunta sobre as pendências é feita <b>uma vez só</b>, para todos os marcados.", { ms: 3800 });
		await S.click("#sim");
		closeModal();
		modal('<h3>Confirmar o lote</h3><div>Executar ★ Remessa MP — Realizar Remessa em 3 processo(s):</div>' +
			'<div style="font-family:monospace;margin:6px 0 6px 10px">1. ' + LISTA[0].n + '<br>2. ' + LISTA[2].n + '<br>3. ' + LISTA[3].n + '</div>' +
			'<div>Antes, em cada processo: dispensar juntadas (automático).</div><div style="margin-top:6px">Se ocorrer um erro, o lote para no processo com erro.</div>' +
			'<div style="text-align:right;margin-top:12px"><span class="pj-btn">Cancelar</span> <span class="pj-btn primary" id="okLote">OK</span></div>', { w: 540, top: 190 });
		await S.cap("Antes de começar, a extensão mostra <b>a lista dos processos</b> que serão afetados e o que será feito automaticamente. Confira e clique em <b>OK</b>.", { ms: 4400 });
		await S.click("#okLote");
		closeModal();
		for (const [k, i] of [[1, 0], [2, 2], [3, 3]]) {
			$("#x-lote-st").textContent = "Processo " + k + " de 3: " + LISTA[i].n + "…";
			const tr = $('#lista tr[data-i="' + i + '"]');
			tr.style.outline = "2px solid #f0b400";
			const st = $('[data-st="' + i + '"]');
			st.textContent = "Dispensando juntadas…";
			await sleep(700);
			st.textContent = "✅ Juntada(s) dispensada(s) · ★ Remessa MP: abrindo…";
			popup("Realizar Remessa — " + LISTA[i].n, dlgRemessa({ op: "op-mp", dest: "Ministério Público", fin: "Manifestação", prazo: "5" }), { top: 120, h: 480 });
			bar('Confirmar “Realizar Remessa” com a preferência “Remessa MP”? <span class="x-btn small green" id="exec">✅ Sim, executar</span> <span class="x-btn small">Cancelar</span>', { top: 78 });
			if (k === 1) await S.cap("O popup de cada processo abre preenchido: basta <b>✅ Sim, executar</b>.");
			await S.click("#exec");
			$(".x-bar").remove(); $(".x-popup").remove();
			st.textContent = "✅ Juntada(s) dispensada(s) · ★ Remessa MP: concluída";
			$('[data-lote="' + i + '"]').checked = false;
			tr.style.outline = "";
			cont(3 - k);
		}
		$("#x-lote-st").textContent = "Lote concluído: 3 executado(s)";
		S.hl("#x-lote", 3);
		await S.cap("Cada processo executado é desmarcado; os que não forem executados <b>continuam marcados</b>.");
		S.hlOff();
		await S.cap("Se der <b>erro</b> num processo, o lote <b>para ali</b>: os seguintes não são tocados e continuam marcados.", { ms: 3800 });
		await S.endCard("Marque os processos → ⭐ Executar preferência nos marcados → card → uma resposta → ✅ Sim, executar em cada um.");
	},
};

// ------------------------------------------------------------------ V46
// "Remessa Eletrônica para a Turma Recursal" no grupo Remessa das ações
// rápidas (ACTION_GROUPS em src/quickActions.js). A tela do Projudi
// (remessaAutos.do, "Envio do Processo ... para a Instância Superior") não
// tem campos da remessa: a preferência é gravada sem campos e só abre a
// tela e confirma (ACTIONS_PREF_SEM_CAMPOS).
function telaEnvioInstanciaSuperior() {
	return '<h3 style="margin:0 0 8px">Envio do Processo ' + PROC + ' para a Instância Superior</h3>' +
		'<table class="pj-form"><tr><td class="l">Processo:</td><td><u>' + PROC + '</u></td></tr>' +
		'<tr><td class="l">Vara:</td><td>Juizado Especial Cível de Exemplo</td></tr>' +
		'<tr><td class="l">Classe Processual:</td><td>436 - Procedimento do Juizado Especial Cível</td></tr>' +
		'<tr><td class="l">Polo Ativo:</td><td>JOSÉ EXEMPLO</td></tr>' +
		'<tr><td class="l">Polo Passivo:</td><td>EMPRESA EXEMPLO S/A</td></tr></table>' +
		'<h4 style="margin:10px 0 4px">Advogados</h4>' +
		'<table class="pj-table" style="width:640px"><tr><th style="width:24px"></th><th>OAB</th><th>Advogado/Sociedade de Advogados</th><th>Partes</th></tr>' +
		'<tr><td><input type="radio"></td><td>12345N-PR</td><td>JOÃO EXEMPLO</td><td>(Polo Ativo) JOSÉ EXEMPLO</td></tr></table>' +
		'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn">Adicionar</span><span class="pj-btn">Alterar</span><span class="pj-btn">Remover</span></div>' +
		'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn primary" id="f-confirmar">Confirmar</span><span class="pj-btn">Voltar</span></div>';
}
CENAS.V46 = {
	arquivo: "V46-remessa-turma-recursal.mp4",
	titulo: "Remessa para a Turma Recursal",
	secao: "7.1",
	async run() {
		telaProcesso({ acoesAbertas: true });
		const acoes = prefs => [{ nome: "Realizar Remessa" }, { nome: "Remessa Eletrônica para o Tribunal de Justiça" }, { nome: "Remessa Eletrônica para a Turma Recursal", prefs }];
		await S.titleCard("VÍDEO V46", "Remessa para a Turma Recursal", "Nos Juizados Especiais, pelo botão Remessa — e com preferência.");
		await S.cap("Clique no grupo <b>Remessa</b>.");
		await S.click('[data-g="Remessa"]');
		let pn = panelAt(acaoPanel("Remessa", acoes()), '[data-g="Remessa"]', { w: 440 });
		await S.cap("Além das remessas de sempre, aparece <b>Remessa Eletrônica para a Turma Recursal</b>.", { ms: 3600 });
		await S.cap("Para gravar uma preferência, clique em <b>+ Nova preferência</b> nela.");
		await S.click('[data-nova="Remessa Eletrônica para a Turma Recursal"]');
		pn.remove();
		await abrindo("Remessa Eletrônica para a Turma Recursal", 900);
		popup("Remessa Eletrônica para a Turma Recursal", telaEnvioInstanciaSuperior(), { top: 120, h: 470 });
		const b = bar('Preencha o diálogo e clique em <span class="x-btn small" id="salvarpref">💾 Salvar como preferência</span>', { top: 78 });
		await S.cap("Abre a tela <b>Envio do Processo para a Instância Superior</b>. Ela não tem campos da remessa: só confere os dados e os advogados.", { ms: 4400 });
		await S.click("#salvarpref");
		modal('<h3>Salvar como preferência</h3><div class="x-note">Esta tela não tem campos para gravar: a preferência só abre "Remessa Eletrônica para a Turma Recursal" e pede a confirmação (que clica em "Confirmar").</div><div style="margin-top:8px">Nome da preferência:</div><div class="x-field" id="nm"></div><div style="text-align:right;margin-top:10px"><span class="pj-btn">Cancelar</span> <span class="pj-btn primary" id="ok">Salvar</span></div>', { top: 170 });
		await S.cap("A preferência guarda só a ação — a bolinha do advogado, que muda de processo para processo, fica de fora.", { ms: 4200 });
		await S.type("#nm", "Turma Recursal");
		await S.click("#ok");
		closeModal(); b.remove(); $(".x-popup").remove();
		await S.click('[data-g="Remessa"]');
		pn = panelAt(acaoPanel("Remessa", acoes(["Turma Recursal"])), '[data-g="Remessa"]', { w: 440 });
		await S.cap("Pronto: a preferência <b>★ Turma Recursal</b> fica no painel.", { ms: 3200 });
		await S.click('[data-pref="Turma Recursal"]', { dx: -30 });
		pn.remove();
		await abrindo("Remessa Eletrônica para a Turma Recursal", 900);
		popup("Remessa Eletrônica para a Turma Recursal", telaEnvioInstanciaSuperior(), { top: 120, h: 470 });
		const c = bar('Confirmar "Remessa Eletrônica para a Turma Recursal" com a preferência "Turma Recursal"? <span class="x-btn small green" id="sim">✅ Sim, executar</span> <span class="x-btn small">Cancelar</span>', { top: 78 });
		await S.cap("Confira a tela e clique em <b>✅ Sim, executar</b> — a extensão clica em <b>Confirmar</b>.", { ms: 3600 });
		await S.click("#sim");
		c.remove(); $(".x-popup").remove();
		await S.endCard("Remessa → Turma Recursal → + Nova preferência → 💾 Salvar (sem campos) → ★ preferência → ✅ Sim, executar (Confirmar).");
	},
};

// ------------------------------------------------------------------ V47
// Linha "Valor da Causa" + botão "Novo Valor da Causa" no cabeçalho do processo (alterarValorCausa.js).
CENAS.V47 = {
	arquivo: "V47-novo-valor-da-causa.mp4",
	titulo: "Novo Valor da Causa",
	secao: "8.9",
	async run() {
		telaProcesso({});
		$("#row-assunto").insertAdjacentHTML("afterend",
			'<tr id="row-valor"><td class="l">Valor da Causa:</td><td colspan="3"><span id="x-valor">R$ 324,80</span> <a id="x-novo-valor" style="' + ESTILO_BALAO + '">Novo Valor da Causa</a></td></tr>');
		await S.titleCard("VÍDEO V47", "Novo Valor da Causa", "Informe o novo valor: a extensão altera e salva no processo, sem abrir a tela de alteração.");
		S.hl("#row-valor", 4);
		await S.cap("No cabeçalho do processo, a extensão mostra a linha <b>Valor da Causa</b>, com o card <b>Novo Valor da Causa</b> ao lado.");
		S.hlOff();
		await S.cap("Ela aparece em qualquer aba — não é preciso abrir <b>Informações Gerais</b>.", { ms: 2600 });
		await S.click("#x-novo-valor");
		const pn = panelAt('<h4>Novo Valor da Causa</h4><p style="color:#555;margin:0 0 8px">Valor atual: R$ 324,80</p>' +
			'<div><b>Novo valor: R$</b> <span class="pj-input" id="x-nv" style="min-width:120px;display:inline-block;text-align:right"></span></div>' +
			'<p style="color:#666;margin:6px 0 8px">Digite o valor com os centavos (ex.: 1.500,00). Ao salvar, o Projudi registra a alteração nas Movimentações.</p>' +
			'<div style="display:flex;gap:6px;justify-content:flex-end"><span class="x-btn small" id="x-nv-salvar"><b>Salvar</b></span><span class="x-btn small">Cancelar</span></div>', "#x-novo-valor", { w: 340 });
		const ra = $("#x-novo-valor").getBoundingClientRect();
		pn.style.left = ra.left + "px"; pn.style.top = ra.bottom + 6 + "px";
		await S.cap("Abre um quadrinho com o valor atual. Digite o <b>novo valor</b>, com os centavos.");
		await S.type("#x-nv", "1.500,00");
		await S.click("#x-nv-salvar");
		pn.remove();
		const t = toast("Novo Valor da Causa — abrindo a tela de alteração…", { left: 420, top: 90 });
		await sleep(1100);
		t.textContent = "Novo Valor da Causa — preenchendo R$ 1.500,00…";
		await sleep(1100);
		t.textContent = "Novo Valor da Causa — salvando…";
		await S.cap("Sem abrir nenhuma tela, a extensão preenche o <b>Valor da Causa</b> na tela de alteração e clica em <b>Salvar</b> sozinha.", { ms: 3800 });
		t.remove();
		$("#x-valor").textContent = "R$ 1.500,00";
		S.hl("#row-valor", 4);
		await S.cap("A tela do processo é recarregada já com o valor novo; o Projudi registra a alteração na aba <b>Movimentações</b>.", { ms: 3800 });
		S.hlOff();
		await S.endCard("Informações Gerais → Novo Valor da Causa → digite o valor → Salvar → alterado e salvo no processo.");
	},
};

// ------------------------------------------------------------------ V48
// Aviso de versão nova (cartão abaixo do ícone da balança).
CENAS.V48 = {
	arquivo: "V48-aviso-de-versao-nova.mp4",
	titulo: "Aviso de versão nova e atualização",
	secao: "2.3",
	async run() {
		telaProcesso({});
		await S.titleCard("VÍDEO V48", "Aviso de versão nova", "Quando sai uma versão nova, a extensão avisa — exporte suas preferências e atualize.");
		add('<span class="dotnova"></span>', $("#x-menuicon"));
		const card = add('<div id="x-novidade"><div class="mh"><span style="font-size:20px">🆕</span><div><b>Há novidades na extensão!</b><small>Versão nova: 2.26.0 · a sua: 2.25.0</small></div></div><div class="ct" id="nv-ct">' +
			'<p>Saiu uma versão nova da extensão Assistente Projudi. <u style="color:#1f5591">Ver o que mudou</u>.</p>' +
			'<div class="obs"><b>Observação:</b> antes de atualizar, exporte suas preferências (botão 1). Se depois da atualização elas não aparecerem, é só importá-las de novo pelo Menu (ícone da balança → ⬆ Importar).</div>' +
			'<div class="bts"><span class="bt pri" id="nv-exp">1. Exportar preferências</span><span class="bt" id="nv-atu">2. Atualizar</span></div><div class="ok" id="nv-ok" hidden></div>' +
			'<div class="depois">Agora não (lembrar amanhã)</div></div></div>');
		S.hl("#x-novidade", 5);
		await S.cap("Quando sai uma versão nova, aparece este aviso logo abaixo do <b>ícone da balança</b> (que ganha um ponto azul).", { ms: 4600 });
		S.hlOff();
		await S.cap("Leia a <b>Observação</b>: antes de atualizar, exporte suas preferências.", { ms: 3800 });
		await S.click("#nv-exp");
		$("#nv-exp").className = "bt feito"; $("#nv-exp").textContent = "✔ 1. Exportar preferências";
		$("#nv-atu").className = "bt pri";
		const ok = $("#nv-ok"); ok.hidden = false; ok.textContent = "Preferências exportadas: o arquivo está na pasta Downloads. Guarde-o até terminar a atualização.";
		await S.cap("O arquivo com as preferências vai para a pasta <b>Downloads</b>. Guarde-o.", { ms: 3800 });
		await S.cap("Agora clique em <b>2. Atualizar</b>: a versão nova é baixada.");
		await S.click("#nv-atu");
		$("#nv-ct").innerHTML = '<p>A versão nova foi baixada (arquivo PROJUDI_FUNCIONALIDADES-principal.zip, na pasta Downloads). Para terminar:</p>' +
			'<ol><li>Abra o arquivo baixado e copie a pasta extensao-preview-documentos que está dentro dele.</li><li>Cole-a por cima da pasta da extensão que você já tem (no mesmo lugar), substituindo os arquivos.</li><li>Clique em "↻ Recarregar a extensão" abaixo.</li><li>Recarregue (F5) as abas do Projudi, WhatsApp Web e Outlook.</li></ol>' +
			'<div class="bts"><span class="bt pri" id="nv-rec">↻ Recarregar a extensão</span><span class="bt">Abrir tela de extensões</span></div>';
		await S.cap("Siga os passos: copie a pasta nova <b>por cima da pasta atual</b>, no mesmo lugar.", { ms: 4600 });
		await S.cap("Depois clique em <b>↻ Recarregar a extensão</b> e aperte <b>F5</b> nas abas abertas.", { ms: 3800 });
		await S.click("#nv-rec");
		card.remove();
		$("#x-menuicon .dotnova").remove();
		await S.cap("Pronto: extensão atualizada, com as suas preferências. Se faltar alguma, use <b>⬆ Importar</b> no Menu com o arquivo exportado.", { ms: 5000 });
		await S.endCard("Aviso 🆕 → 1. Exportar preferências → 2. Atualizar → copiar a pasta por cima → ↻ Recarregar a extensão → F5.");
	},
};

// ------------------------------------------------------------------ V49
// Preferência de assunto secundário (⭐ Secundários, alterarClasseAssuntos.js).
CENAS.V49 = {
	arquivo: "V49-preferencia-de-assunto-secundario.mp4",
	titulo: "Preferência de assunto secundário",
	secao: "8.8",
	async run() {
		telaProcesso({});
		cardsAlterar();
		$("#row-assunto td:nth-child(2)").insertAdjacentHTML("beforeend", '<a id="x-alt-sec-pref" style="' + ESTILO_BALAO + ';margin-left:4px;padding:0 4px">⭐ Secundários</a>');
		await S.titleCard("VÍDEO V49", "Preferência de assunto secundário", "Grave uma vez o assunto secundário; depois, um clique inclui e salva.");
		S.hl("#x-alt-sec-pref", 3);
		await S.cap("Na linha do <b>Assunto Principal</b> há o balão <b>⭐ Secundários</b> (se o processo já tem assunto secundário, a ⭐ fica na linha dele).");
		S.hlOff();
		await S.click("#x-alt-sec-pref");
		let pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Assuntos secundários</h4><span class="x-btn small" id="x-nova" style="font-weight:bold">+ Nova preferência</span></div><p style="color:#666;margin:0 0 4px">Nenhuma preferência gravada.</p>', "#x-alt-sec-pref", { w: 320 });
		pn.style.left = "430px"; pn.style.top = "205px";
		await S.click("#x-nova");
		pn.remove();
		await abrindo("Alterar Classe/Assuntos", 900);
		const campo = (rot, val) => '<tr><td class="l" style="width:230px"><b style="color:#c00">*</b> ' + rot + '</td><td><span class="pj-select" style="min-width:420px;display:inline-block">' + val + '</span> <span class="pj-btn">🔍</span></td></tr>';
		popup("Alteração de Processo",
			'<div style="margin:0 0 10px;padding:8px 10px;border:1px solid #d4b106;background:#fffbe6;color:#5c4400;border-radius:4px"><b>⭐ Gravando preferência.</b> Clique em <b>Adicionar</b> dos <b>Assuntos Secundários</b>, pesquise, marque o assunto e clique em <b>Selecionar</b>. Esse clique só grava a preferência: <b>o assunto não entra no processo agora</b>.</div>' +
			'<table class="pj-info" style="width:100%">' +
			campo("Classe Processual:", "283 - Ação Penal - Procedimento Ordinário") +
			campo("Assunto Principal:", "3418 - Furto Qualificado") +
			'<tr id="x-ed-sec"><td class="l">Assuntos Secundários:</td><td><table class="pj-info" style="width:420px;margin-bottom:4px"><tr><td style="width:24px">○</td><td>3416 - Furto</td></tr></table><span class="pj-btn" id="x-ed-add">Adicionar</span> <span class="pj-btn">Remover</span></td></tr></table>' +
			'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn">Salvar</span><span class="pj-btn">Voltar</span></div>',
			{ hd: "Alterar Classe/Assuntos — popup da extensão" });
		S.hl("#x-ed-sec", 3);
		await S.cap("A tela abre já nos <b>Assuntos Secundários</b>, com o aviso amarelo de que você está <b>gravando</b>.");
		S.hlOff();
		await S.click("#x-ed-add");
		const jan = modal('<b>Seleção de Assunto</b><div style="margin:8px 0">Descrição: <span class="pj-select" style="display:inline-block;min-width:200px">furto de coisa comum</span> <span class="pj-btn">Pesquisar</span></div>' +
			'<div style="border:1px solid #ccc;padding:6px;margin-bottom:8px">○ 3416 - Furto<br><span id="x-dlg-3418">○ 3418 - Furto de coisa comum</span><br>○ 5564 - Furto Privilegiado</div><span class="x-btn small" id="x-dlg-sel">Selecionar</span> <span class="x-btn small">Cancelar</span>', { w: 420, top: 170 });
		await S.cap("Na janela de seleção do Projudi, pesquise o assunto e marque-o.");
		await S.click("#x-dlg-3418");
		$("#x-dlg-3418").textContent = "● 3418 - Furto de coisa comum";
		await S.cap("Clique em <b>Selecionar</b>. A extensão só guarda o assunto — <b>nada é alterado</b> — e pede um nome.");
		await S.click("#x-dlg-sel");
		closeModal();
		modal('<b>Nome da preferência:</b><div class="pj-select" style="display:block;margin:8px 0">Furto de coisa comum</div><span class="x-btn small green" id="x-ok">OK</span>', { w: 380, top: 200 });
		await S.click("#x-ok");
		closeModal();
		$(".x-popup").remove();
		await S.cap("Para usar, clique em <b>⭐ Secundários</b> e no nome da preferência.");
		await S.click("#x-alt-sec-pref");
		pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Assuntos secundários</h4><span class="x-btn small" style="font-weight:bold">+ Nova preferência</span></div><div style="display:flex;gap:4px;margin-bottom:2px"><span class="x-btn small" id="x-pref" style="flex:1">★ Furto de coisa comum</span><span class="x-btn small">🗑</span></div>', "#x-alt-sec-pref", { w: 340 });
		pn.style.left = "430px"; pn.style.top = "205px";
		await S.click("#x-pref");
		pn.remove();
		const t = toast("★ Furto de coisa comum — pesquisando o assunto…", { left: 430, top: 90 });
		await sleep(1100);
		t.innerHTML = "★ Furto de coisa comum — selecionando o assunto…";
		await sleep(1100);
		t.innerHTML = "★ Furto de coisa comum — salvando…";
		await sleep(1100);
		t.remove();
		await S.cap("A extensão faz sozinha o mesmo caminho — Adicionar, pesquisa, Selecionar —, confere se o assunto entrou na lista e só então clica em <b>Salvar</b>.", { ms: 4200 });
		await S.endCard("⭐ Secundários → + Nova preferência → Adicionar → marcar → Selecionar (só grava). Depois: ⭐ → ★ preferência → incluído e salvo, sem confirmação.");
	},
};

// ------------------------------------------------------------------ V50
// ✖ ao lado de cada assunto secundário do cabeçalho (alterarClasseAssuntos.js).
CENAS.V50 = {
	arquivo: "V50-remover-assunto-secundario.mp4",
	titulo: "Remover assunto secundário",
	secao: "8.8",
	async run() {
		telaProcesso({});
		cardsAlterar();
		const x = id => '<a id="' + id + '" style="' + ESTILO_BALAO + ';margin-left:6px;padding:0 6px;color:#a00">✖</a>';
		$("#row-assunto").insertAdjacentHTML("afterend", '<tr id="row-sec"><td class="l" style="vertical-align:top">Assuntos Secundários:</td><td colspan="3"><ul style="margin:0;padding-left:18px">' +
			'<li id="x-li-1">3416 - Furto' + x("x-rem-1") + '</li><li id="x-li-2">12194 - Contra a Mulher' + x("x-rem-2") + '</li></ul>' +
			'<a style="' + ESTILO_BALAO + '">Alterar</a><a style="' + ESTILO_BALAO + ';margin-left:4px;padding:0 4px">⭐</a></td></tr>');
		await S.titleCard("VÍDEO V50", "Remover assunto secundário", "Um clique no ✖ tira o assunto do processo e salva, sem abrir a tela de alteração.");
		S.hl("#row-sec", 3);
		await S.cap("No cabeçalho, cada assunto da linha <b>Assuntos Secundários</b> tem no fim o balão <b>✖</b>.");
		S.hlOff();
		await S.click("#x-rem-2");
		modal('<b>Remover o assunto secundário "12194 - Contra a Mulher" deste processo?</b><p style="margin:8px 0">A alteração é salva em seguida, sem abrir a tela de alteração.</p><span class="x-btn small green" id="x-ok">OK</span> <span class="x-btn small">Cancelar</span>', { w: 420, top: 200 });
		await S.cap("A extensão pede confirmação.");
		await S.click("#x-ok");
		closeModal();
		const t = toast("✖ 12194 - Contra a Mulher — removendo da lista…", { left: 430, top: 90 });
		await sleep(1200);
		t.innerHTML = "✖ 12194 - Contra a Mulher — salvando…";
		await sleep(1200);
		t.remove();
		$("#x-li-2").remove();
		S.hl("#row-sec", 4);
		await S.cap("Ela faz o mesmo que o <b>Remover</b> da tela de alteração, confere se o assunto saiu da lista e clica em <b>Salvar</b>. A tela é recarregada sem ele.", { ms: 4000 });
		S.hlOff();
		await S.endCard("✖ ao lado do assunto secundário → confirmar → removido e salvo.");
	},
};

// ------------------------------------------------------------------ V51
// Documento do Juiz (despacho/decisão/sentença) ao pousar o mouse no
// "Analisar" da lista Retorno de Conclusão (previewConclusao.js).
function listaConclusao() {
	telaLista("Retorno de Conclusão", { path: "conclusao.do", col: "Retorno em" });
	$("#lista tr:first-child").insertAdjacentHTML("beforeend", '<th style="width:80px"></th>');
	document.querySelectorAll("#lista tr[data-i]").forEach(tr => tr.insertAdjacentHTML("beforeend", '<td><a class="link x-analisar">Analisar</a></td>'));
}
function janelaDoc(n, file, x, y, i, total) {
	const p = preview(file, x, y, 560, 440);
	$(".hd .t", p).textContent = (total > 1 ? i + "/" + total + " · " : "") + file + " — Processo " + n;
	$(".hd .t", p).insertAdjacentHTML("afterend", '<span class="x-btn small x-fixar" style="background:#f5f7ef;color:#35412b">📌 Fixar</span>');
	return p;
}

CENAS.V51 = {
	arquivo: "V51-documento-da-conclusao.mp4",
	titulo: "Documento do Juiz no Retorno de Conclusão",
	secao: "9.9",
	async run() {
		listaConclusao();
		await S.titleCard("VÍDEO V51", "Documento do Juiz ao passar o mouse", "Leia o despacho, a decisão ou a sentença sem sair da lista Retorno de Conclusão.");
		await S.cap("Na lista <b>Retorno de Conclusão</b>, pare o mouse sobre o <b>Analisar</b> da linha.");
		await S.move($('#lista tr[data-i="1"] .x-analisar'));
		await sleep(500);
		let p = janelaDoc(LISTA[1].n, "Despacho.pdf", 420, 150, 1, 1);
		await S.cap("Abre só o documento que o Juiz fez — o da linha <b>Documentos</b> da tela Movimentar Processo —, sem precisar clicar duas vezes em Analisar.");
		await S.cap("Para fechar: tire o mouse do Analisar e da janela, clique em <b>✕</b> ou tecle <b>Esc</b>.");
		await S.move({ x: 200, y: 600 });
		p.remove();
		await sleep(400);
		await S.cap("Se a conclusão tiver mais de um arquivo, abre <b>uma janela para cada um</b>, em cascata.");
		await S.move($('#lista tr[data-i="3"] .x-analisar'));
		await sleep(500);
		let p2 = janelaDoc(LISTA[3].n, "Certidao de Baixa.pdf", 400, 130, 2, 2);
		let p1 = janelaDoc(LISTA[3].n, "Decisao Recebimento.pdf", 440, 170, 1, 2);
		await sleep(1000);
		await S.cap("Para ver o outro arquivo, <b>clique na janela de trás</b>: ela passa para a frente.");
		await S.click({ x: 420, y: 144 });
		p2.remove(); p1.remove();
		p1 = janelaDoc(LISTA[3].n, "Decisao Recebimento.pdf", 400, 130, 1, 2);
		p2 = janelaDoc(LISTA[3].n, "Certidao de Baixa.pdf", 440, 170, 2, 2);
		await sleep(1200);
		await S.cap("O <b>✕</b> fecha só aquela janela; as outras continuam abertas.");
		await S.click({ x: 990, y: 184 });
		p2.remove();
		await sleep(800);
		p2 = janelaDoc(LISTA[3].n, "Certidao de Baixa.pdf", 440, 170, 2, 2);
		await S.cap("Quer as janelas abertas mesmo tirando o mouse? Clique em <b>📌 Fixar</b>.");
		await S.click($(".x-fixar", p2));
		[p1, p2].forEach(j => { $(".x-fixar", j).textContent = "📌 Fixado"; j.style.outline = "2px solid #b59a1f"; });
		await S.move({ x: 200, y: 600 });
		await S.cap("Fixadas, só fecham no <b>✕</b>. Clicar no <b>Analisar</b> continua abrindo a tela como sempre.", { ms: 3200 });
		p1.remove(); p2.remove();
		await S.endCard("Mouse parado sobre o Analisar = documento do Juiz, uma janela por arquivo. 📌 Fixar mantém aberto; Esc ou ✕ fecha.");
	},
};

// ------------------------------------------------------------------ V52
// "Analisar Decurso" e "Dispensar" na própria lista de decurso de prazo,
// abaixo do sequencial.
CENAS.V52 = {
	arquivo: "V52-analisar-e-dispensar-decurso-na-lista.mp4",
	titulo: "Analisar e Dispensar decurso na lista",
	secao: "9.10",
	async run() {
		telaLista("Decurso de Prazo - Intimação", { path: "intimacaoBusca.do", col: "Data Decurso" });
		$$("#lista tr[data-i]").forEach((tr, i) => {
			tr.children[1].insertAdjacentHTML("beforeend",
				'<div class="x-dec" data-dec="' + i + '" style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px">' +
				'<span class="x-btn small" data-an="' + i + '">Analisar Decurso</span>' +
				'<span class="x-btn small" data-di="' + i + '">Dispensar</span>' +
				'<span class="st" data-st="' + i + '" style="flex-basis:100%;font-size:11px"></span></div>');
		});
		await S.titleCard("VÍDEO V52", "Analisar e Dispensar decurso na lista", "Os botões da tela da intimação, direto na linha do processo.");
		await S.cap("Nas listas de <b>Decurso de Prazo</b>, cada linha aguardando análise ganha, abaixo do <b>Seq.</b>, os botões <b>Analisar Decurso</b> e <b>Dispensar</b>.");
		S.hl('[data-dec="0"]', 3);
		await sleep(1200);
		S.hlOff();
		await S.cap("<b>Dispensar</b>: a extensão abre a intimação escondida, clica em Dispensar e responde <b>OK</b> à confirmação do Projudi, sozinha.");
		await S.click('[data-di="0"]');
		const st = $('[data-st="0"]');
		st.textContent = "Dispensando…";
		await sleep(1500);
		$$('[data-dec="0"] .x-btn').forEach(b => b.remove());
		st.innerHTML = '<span style="color:#216b32">✅ Decurso de prazo dispensado com sucesso</span>';
		S.hl(st, 3);
		await S.cap("No fim, a linha mostra <b>“Decurso de prazo dispensado com sucesso”</b>. Você continua na lista.");
		S.hlOff();
		await S.cap("<b>Analisar Decurso</b> abre um menu: abrir a análise, criar uma preferência ou usar uma já salva.");
		await S.click('[data-an="2"]');
		const pn = panelAt('<h4>Analisar Decurso</h4><div class="x-chip" style="display:block;border-radius:6px;padding:6px 8px;margin:0 0 4px">Abrir a análise</div>' +
			'<div class="x-chip" id="nova-pref" style="display:block;border-radius:6px;padding:6px 8px;margin:0 0 4px">+ Nova preferência</div>' +
			'<div style="font-size:11px;color:#5a6b4a;margin:6px 0 4px">Preferências de Analisar Decurso:</div>' +
			'<div class="x-chip" id="pref-cert" style="display:block;border-radius:6px;padding:6px 8px;margin:0">★ Certidão de decurso <span style="float:right">✏️ 🗑</span></div>' +
			'<div style="font-size:11px;color:#5a6b4a;margin:6px 0 4px">Do 📎 Juntar Documento:</div>' +
			'<div class="x-chip" style="display:block;border-radius:6px;padding:6px 8px;margin:0">★ Certidão padrão</div>', '[data-an="2"]', { w: 320 });
		S.hl("#nova-pref", 3);
		await S.cap("<b>+ Nova preferência</b>: faça a inclusão do arquivo uma vez; no <b>Assinar Arquivos</b> a extensão pede um nome e salva. ✏️ edita e 🗑 remove.", { ms: 5200 });
		S.hlOff();
		await S.cap("Escolha uma preferência: a extensão clica em <b>Adicionar</b> e preenche o Tipo do Arquivo, o Modelo e o texto.");
		await S.click("#pref-cert");
		pn.remove();
		const st2 = $('[data-st="2"]');
		st2.textContent = "Abrindo a análise com ★ Certidão de decurso…";
		await sleep(900);
		popup("Analisar Decurso — ★ Certidão de decurso", '<div style="font-size:12px"><b>Inserir Arquivo</b> — Tipo do Arquivo: <span class="pj-select">Certidão</span> · Modelo: <span class="pj-select">Documento em branco</span></div><div style="margin-top:10px"><span class="pj-input" style="min-width:420px;min-height:60px;display:inline-block">Certifico que decorreu o prazo…</span></div><div style="margin-top:12px"><span class="pj-btn primary" id="assinar">Assinar Arquivos</span></div>', { hd: "Analisar Decurso — ★ Certidão de decurso", top: 120, h: 360 });
		await S.cap("Você só <b>assina</b> no assinador. Depois a extensão clica em <b>Confirmar Inclusão</b> e em <b>Concluir</b>.");
		await S.click("#assinar");
		$(".x-popup").remove();
		$$('[data-dec="2"] .x-btn').forEach(b => b.remove());
		st2.innerHTML = '<span style="color:#216b32">✅ Análise do decurso concluída com ★ Certidão de decurso</span>';
		S.hl(st2, 3);
		await S.cap("Ao terminar, o popup fecha sozinho e a linha mostra o resultado. A lista não é recarregada.");
		S.hlOff();
		const lote = add('<div class="x-bar" style="position:fixed;left:16px;right:16px;top:206px;z-index:50;background:#f7f9f3;border:1px solid #d5dcc8;border-radius:6px;padding:6px 10px;font-size:12px;color:#333">' +
			'<b>⭐ Em lote:</b> ☑ marcar todos · 3 processo(s) marcado(s) · <span class="x-btn small">⭐ Executar preferência nos marcados</span> │ <span class="x-btn small" id="lote-disp">Dispensar nos marcados</span> <span class="x-btn small" id="lote-anal">Analisar decurso nos marcados</span></div>');
		S.hl("#lote-disp", 3);
		await S.cap("Em lote: marque os processos e use <b>Dispensar nos marcados</b> ou <b>Analisar decurso nos marcados</b> (com uma preferência), na barra <b>⭐ Em lote</b>.", { ms: 5600 });
		await S.cap("Antes do <b>Dispensar nos marcados</b>, a extensão mostra <b>a lista dos processos</b>. Se algum falhar, o lote <b>para nele</b> e os seguintes continuam marcados.", { ms: 5200 });
		S.hlOff();
		await S.cap("As mesmas preferências também estão no <b>⭐</b> (seção <b>📝 Analisar Decurso</b>), na linha e em <b>⭐ Executar preferência nos marcados</b>.", { ms: 4800 });
		await S.cap("Os processos são tratados um de cada vez. Na análise, você assina cada documento; o feito é desmarcado.");
		lote.remove();
		await S.endCard("Dispensar = confirmação aceita sozinha. Analisar Decurso = análise no popup, com preferência (+ Nova, ✏️, 🗑). Em lote: Dispensar / Analisar nos marcados.");
	},
};

// ------------------------------------------------------------------ V53
// "Analisar" (Pré-Análise) dos cumprimentos com preferências, no card ⭐
// das listas Demais Cumprimentos e Mandados: a gravação termina no clique
// do usuário em "Assinar e Expedir"/"Postergar Assinatura", e o "☆ padrão"
// da Seleção de Documentos grava o movimento cujos documentos são anexados.
CENAS.V53 = {
	arquivo: "V53-pre-analise-com-preferencias.mp4",
	titulo: "Pré-Análise com preferências",
	secao: "9.11",
	async run() {
		telaLista("Mandados", { path: "cumprimentoCartorioMandado.do", col: "Natureza do Mandado", rows: LISTA.map(r => Object.assign({}, r, { d: "Intimação" })) });
		$$(".x-rowslot").forEach((s, i) => (s.innerHTML = ' <span class="x-btn small">+</span> <span class="x-btn small" data-star="' + i + '">⭐</span><span class="st" data-st="' + i + '" style="margin-left:6px;font-size:11px"></span>'));
		await S.titleCard("VÍDEO V53", "Pré-Análise com preferências", "Faça o Analisar de um cumprimento com um texto pronto — e anexe os documentos de um movimento.");
		await S.cap("Em <b>Mandados</b> (e em <b>Demais Cumprimentos</b>), o <b>⭐</b> da linha tem a seção <b>📝 Analisar (Pré-Análise)</b>.");
		await S.click('[data-star="0"]');
		let pn = panelAt('<h4>⭐ Minhas Preferências</h4><div style="font-size:11px;color:#5a6b4a;margin:4px 0">📝 ANALISAR (PRÉ-ANÁLISE)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
			'<div class="x-chip" id="nova" style="display:block;border-radius:6px;padding:8px;margin:0"><b>+ Nova preferência</b></div>' +
			'<div class="x-chip" style="display:block;border-radius:6px;padding:8px;margin:0"><b>★ Alvará padrão</b><div style="color:#666">postergar assinatura</div></div></div>', '[data-star="0"]', { w: 420 });
		pn.style.left = "520px"; pn.style.top = "200px";
		await S.cap("<b>+ Nova preferência</b> abre a Pré-Análise no popup e grava o que você fizer.");
		await S.click("#nova");
		pn.remove();
		popup("Pré-Análise", '<div style="font-size:12px">Tipo do Arquivo: <span class="pj-select">Mandado</span> · Modelo: <span class="pj-select">Documento em Branco</span> <span class="pj-btn">Digitar Texto</span></div><div style="margin-top:10px"><span class="pj-input" style="min-width:420px;min-height:50px;display:inline-block">Intime-se a parte da medida protetiva…</span></div><div style="margin-top:12px"><span class="pj-btn primary" id="salvar">Salvar e Concluir</span></div>', { hd: "Analisar — gravando nova preferência", top: 120, h: 360 });
		await S.cap("Escolha o Tipo do Arquivo e o Modelo, digite o texto e clique em <b>Salvar e Concluir</b>.");
		await S.click("#salvar");
		$(".x-popup").remove();
		popup("Mandado", '<div style="font-size:12px"><b>Documento(s) do Processo/Recurso</b><div style="border:1px solid #ccc;padding:6px;margin:6px 0">0 registro(s) encontrado(s) <span class="pj-btn" id="adicionar" style="float:right">Adicionar</span></div></div>' +
			'<div style="margin-top:30px;text-align:right"><span class="pj-btn" id="assinar">Assinar e Expedir</span> <span class="pj-btn" id="postergar">Postergar Assinatura</span></div>', { hd: "Analisar — gravando nova preferência", top: 120, h: 300 });
		await S.cap("Na tela do mandado, se precisar anexar documentos do processo, clique em <b>Adicionar</b>.");
		await S.click("#adicionar");
		modal('<h3>Seleção de Documentos</h3><table style="font-size:12px;width:100%">' +
			'<tr><td>02/10/2026</td><td><b>CONCEDIDA A MEDIDA PROTETIVA</b> <label style="color:#7a5b00"><input type="checkbox" id="padrao"> ☆ padrão</label></td></tr>' +
			'<tr><td></td><td style="padding-left:16px"><input type="checkbox" id="doc1"> Decisão — online.pdf</td></tr>' +
			'<tr><td>01/10/2026</td><td><b>RECEBIDOS OS AUTOS</b> <label style="color:#7a5b00"><input type="checkbox"> ☆ padrão</label></td></tr>' +
			'</table><div style="text-align:right;margin-top:12px"><span class="pj-btn primary" id="selecionar">Selecionar</span> <span class="pj-btn">Voltar</span></div>', { w: 560, top: 170 });
		await S.cap("Ao lado de cada movimento aparece <b>☆ padrão</b>. Marque o movimento cujos documentos devem ir sempre (ex.: <b>Concedida a Medida Protetiva</b>): os documentos dele são marcados.", { ms: 5600 });
		await S.click("#padrao");
		$("#padrao").checked = true; $("#doc1").checked = true;
		await sleep(600);
		await S.click("#selecionar");
		closeModal();
		await S.cap("Depois clique, como sempre, em <b>Assinar e Expedir</b> ou <b>Postergar Assinatura</b>: a preferência é gravada nesse clique, com o botão escolhido.", { ms: 5200 });
		await S.click("#postergar");
		modal('<h3>tst.tjpr.jus.br diz</h3><div>Nome para esta preferência de "Analisar" (cumprimentos):</div><div class="x-field" id="nm" style="margin-top:6px"></div><div style="text-align:right;margin-top:10px"><span class="pj-btn primary" id="ok">OK</span> <span class="pj-btn">Cancelar</span></div>', { w: 480, top: 200 });
		await S.type("#nm", "Mandado MPU");
		await S.click("#ok");
		closeModal();
		$(".x-popup").remove();
		const st = $('[data-st="0"]');
		st.innerHTML = '<span style="color:#216b32">Preferência "Mandado MPU" salva · assinatura postergada</span>';
		S.hl(st, 3);
		await S.cap("A preferência aparece no ⭐, com ✏️ (editar) e 🗑 (remover).");
		S.hlOff();
		await S.click('[data-star="2"]');
		pn = panelAt('<h4>⭐ Minhas Preferências</h4><div class="x-chip" id="usar" style="display:block;border-radius:6px;padding:8px;margin:0"><b>★ Mandado MPU</b><div style="color:#666">+ documentos · postergar assinatura</div></div>', '[data-star="2"]', { w: 300 });
		pn.style.left = "520px"; pn.style.top = "280px";
		await S.cap("Para usar: <b>⭐ → ★ Mandado MPU</b>. A extensão faz a pré-análise, procura o movimento padrão mais recente e anexa os documentos dele.", { ms: 5200 });
		await S.click("#usar");
		pn.remove();
		const st2 = $('[data-st="2"]');
		st2.textContent = "★ Mandado MPU: pré-análise no popup…";
		await sleep(1200);
		st2.textContent = "★ Mandado MPU: 1 documento(s) anexado(s)…";
		await sleep(1200);
		st2.innerHTML = '<span style="color:#216b32">★ Mandado MPU: pré-análise concluída e assinatura postergada</span>';
		await S.cap("Se o movimento não existir no processo, nada é anexado e a extensão para antes do fim, para você conferir. Também funciona em lote.", { ms: 5200 });
		await S.endCard("⭐ → + Nova preferência → Salvar e Concluir → (Adicionar → ☆ padrão → Selecionar) → Assinar e Expedir ou Postergar → nome.");
	},
};

// ------------------------------------------------------------------ V54
// Card ⭐ da linha com muitas preferências: o topo do painel (título, campo
// "Buscar" e "+ Nova · Analisar (Pré-Análise)") fica fixo enquanto os cards
// rolam, e o painel nunca passa do fim da tela.
CENAS.V54 = {
	arquivo: "V54-painel-da-estrela-com-muitas-preferencias.mp4",
	titulo: "⭐ da linha com muitas preferências",
	secao: "9.3",
	async run() {
		telaLista("Demais Cumprimentos", { path: "cumprimentoCartorio.do", col: "Tipo de Cumprimento", rows: LISTA.map(r => Object.assign({}, r, { d: "Alvará" })) });
		$$(".x-rowslot").forEach((s, i) => (s.innerHTML = ' <span class="x-btn small">+</span> <span class="x-btn small" data-star="' + i + '">⭐</span><span class="st" data-st="' + i + '" style="margin-left:6px;font-size:11px"></span>'));
		await S.titleCard("VÍDEO V54", "⭐ da linha com muitas preferências", "Busca e “+ Nova preferência” sempre à vista no topo do painel.");
		await S.cap("Com muitas preferências, o card <b>⭐</b> fica comprido. O painel agora <b>cabe sempre na tela</b> e rola por dentro.");
		await S.click('[data-star="4"]');
		const nomes = (pref, n) => Array.from({ length: n }, (_, i) => ({ name: pref + " " + (i + 1) }));
		const blocos = favBlocos([
			{ icon: "📦", title: "Realizar Remessa", cards: nomes("Remessa", 7).concat([{ name: "Remessa MP", id: "c-mp" }]) },
			{ icon: "📤", title: "Enviar Concluso", cards: nomes("Concluso", 8) },
			{ icon: "👥", title: "Intimar Partes", cards: nomes("Intimação", 9) },
			{ icon: "👥", title: "Citar Partes", cards: nomes("Citação", 6) },
			{ icon: "↕️", title: "Ordenar Cumprimentos", cards: nomes("Ordenação", 7) },
		]);
		const pn = panelAt(
			'<div id="topo" style="position:sticky;top:-8px;background:#fff;margin:-8px -8px 6px;padding:8px;border-bottom:1px solid #e3e8dc;z-index:1">' +
				'<h4>⭐ Minhas Preferências — ' + LISTA[4].n + '</h4>' +
				'<div style="display:flex;gap:6px"><span class="x-field" id="busca" style="flex:1;min-height:0;padding:3px 6px;font-size:12px;color:#333"><span style="color:#999">🔍 Buscar preferência…</span></span>' +
				'<span class="x-btn small" id="nova-topo" style="font-weight:bold">+ Nova · Analisar (Pré-Análise)</span></div></div>' +
				'<div id="blocos">' + blocos + '</div>' +
				'<div id="sec-pre"><div style="font-size:11px;color:#5a6b4a;margin:8px 0 4px;font-weight:bold">📝 ANALISAR (PRÉ-ANÁLISE)</div>' +
				'<span class="x-fcard"><span style="font-weight:normal">Analisar (Pré-Análise)</span> + Nova preferência</span> <span class="x-fcard">★ Alvará padrão</span></div>',
			'[data-star="4"]', { w: 560 });
		pn.style.left = "430px"; pn.style.top = "150px"; pn.style.maxHeight = "400px"; pn.style.overflow = "auto";
		S.hl("#topo", 2);
		await S.cap("No <b>topo</b>, que fica parado enquanto os cards rolam: o campo <b>Buscar</b> e o botão <b>+ Nova preferência</b> do Analisar (Pré-Análise).", { ms: 5600, bottom: true });
		S.hlOff();
		await tween(1600, k => { pn.scrollTop = k * 260; });
		await S.cap("Ao rolar a lista, o topo continua à vista — não é preciso diminuir o zoom para achar o <b>+ Nova preferência</b>.", { ms: 4800, bottom: true });
		await tween(900, k => { pn.scrollTop = 260 * (1 - k); });
		await S.type("#busca", "mp");
		$$("#blocos .x-fcard").forEach(c => { if (c.id !== "c-mp") c.style.display = "none"; });
		$$("#blocos .x-fgrp").forEach(g => { if (!g.querySelector("#c-mp")) g.style.display = "none"; });
		$$("#sec-pre .x-fcard")[1].style.display = "none";
		await S.cap("Digite parte do nome para ver só os cards que o contêm (o nome da ação também vale). Sem acento também acha.", { ms: 4800, bottom: true });
		await S.click("#nova-topo");
		pn.remove();
		popup("Pré-Análise", '<div style="font-size:12px">Tipo do Arquivo: <span class="pj-select">Alvará</span> · Modelo: <span class="pj-select">Documento em Branco</span> <span class="pj-btn">Digitar Texto</span></div>', { hd: "Analisar — gravando nova preferência", top: 120, h: 240 });
		await S.cap("O botão do topo faz o mesmo que o card <b>+ Nova preferência</b> da seção: abre a Pré-Análise e grava o que você fizer (veja 9.11).", { ms: 5200 });
		$(".x-popup").remove();
		await S.endCard("⭐ na linha → Buscar ou + Nova preferência, sempre no topo do painel.");
	},
};

// ------------------------------------------------------------------ V55
// Painéis de preferências da tela do processo com muitas preferências
// (painelPreferencias.js): "+ Nova preferência" na linha do nome da ação,
// busca no topo e topo fixo no ⭐ Minhas Preferências.
CENAS.V55 = {
	arquivo: "V55-paineis-com-muitas-preferencias.mp4",
	titulo: "Painéis com muitas preferências",
	secao: "7.8",
	async run() {
		telaProcesso({ acoesAbertas: true });
		await S.titleCard("VÍDEO V55", "Painéis com muitas preferências", "Busca e “+ Nova preferência” sempre à vista, em todos os painéis.");
		await S.cap("Com muitas preferências, os painéis crescem. Exemplo: grupo <b>Partes</b>.");
		await S.click('[data-g="Partes"]');
		const muitas = (p, k) => Array.from({ length: k }, (_, i) => p + " " + (i + 1));
		const busca = '<div style="position:sticky;top:-8px;background:#fff;margin:-8px -8px 6px;padding:8px;border-bottom:1px solid #e3e8dc;z-index:1"><span class="x-field" id="bq" style="display:block;min-height:0;padding:3px 6px;font-size:12px;color:#333"><span style="color:#999">🔍 Buscar preferência…</span></span></div>';
		let pn = panelAt(busca + acaoPanel("Partes", [
			{ nome: "Intimar Partes", prefs: muitas("Intimação", 6) },
			{ nome: "Notificar Partes", prefs: muitas("Notificação", 4) },
			{ nome: "Citar Partes", prefs: muitas("Citação", 6).concat(["Citação por edital"]) },
		]), '[data-g="Partes"]', { w: 400 });
		pn.style.maxHeight = "430px"; pn.style.overflow = "auto";
		S.hl('[data-nova="Citar Partes"]', 3);
		await S.cap("O <b>+ Nova preferência</b> fica na linha do nome de cada ação, ao lado de <b>Abrir</b> — não lá embaixo, depois de todas as preferências.", { ms: 5400, bottom: true });
		S.hlOff();
		await S.type("#bq", "edital");
		$$(".x-chip", pn).forEach(c => { if (!/edital/.test(c.textContent)) c.style.display = "none"; });
		await S.cap("Com <b>6 ou mais</b> preferências aparece a busca no topo: digite parte do nome (ou da ação) e só as que combinam ficam à vista.", { ms: 5200, bottom: true });
		pn.remove();
		await S.cap("No <b>⭐ Minhas Preferências</b>, o topo fica parado ao rolar: título, <b>✏️ Editar posição</b>, <b>Mostrar todas</b> e a busca.", { ms: 4800, bottom: true });
		await S.click("#x-fav");
		const blocos = favBlocos([
			{ icon: "📨", title: "Intimar Partes", cards: muitas("Intimação", 6).map(n => ({ name: n })) },
			{ icon: "📤", title: "Enviar Concluso", cards: muitas("Concluso", 5).map(n => ({ name: n })) },
			{ icon: "📦", title: "Realizar Remessa", cards: muitas("Remessa", 4).map(n => ({ name: n })).concat([{ name: "Remessa MP", id: "c-mp" }]) },
			{ icon: "📎", title: "Juntar Documento", cards: muitas("Certidão", 6).map(n => ({ name: n })) },
		], { tools: true });
		pn = panelAt('<div style="position:sticky;top:-8px;background:#fff;margin:-8px -8px 6px;padding:8px;border-bottom:1px solid #e3e8dc;z-index:1">' +
			'<div style="display:flex;justify-content:space-between;align-items:center"><h4 style="margin:0">⭐ Minhas Preferências</h4><span class="x-btn small">✏️ Editar posição</span></div>' +
			'<label style="display:block;margin-top:6px;font-size:12px"><input type="checkbox"> Mostrar todas (+12)</label>' +
			'<span class="x-field" id="bq2" style="display:block;min-height:0;padding:3px 6px;font-size:12px;margin-top:4px;color:#333"><span style="color:#999">🔍 Buscar preferência…</span></span></div>' +
			'<div id="g2">' + blocos + '</div>', "#x-fav", { w: 600 });
		await S.type("#bq2", "mp");
		$$("#g2 .x-fcard").forEach(c => { if (c.id !== "c-mp") c.style.display = "none"; });
		$$("#g2 .x-fgrp").forEach(g => { if (!g.querySelector("#c-mp")) g.style.display = "none"; });
		await S.cap("Com a busca preenchida, aparecem <b>todas</b> as que combinam — mesmo as que o <b>Mostrar todas</b> esconderia.", { ms: 4800, bottom: true });
		pn.remove();
		await S.cap("O mesmo vale para a ⭐ de Alterar Classe/Assuntos, o 📎 Juntar Documento e o Analisar Decurso.", { ms: 5000 });
		await S.endCard("Muitas preferências? 🔍 Buscar no topo · + Nova preferência sempre à vista.");
	},
};

// ------------------------------------------------------------------ V56
// Linha "Prioridade" do cabeçalho: ✖, Incluir e ⭐ (alterarPrioridades.js).
CENAS.V56 = {
	arquivo: "V56-incluir-e-remover-prioridades.mp4",
	titulo: "Incluir e remover prioridades",
	secao: "8.10",
	async run() {
		telaProcesso({});
		const x = id => '<a id="' + id + '" style="' + ESTILO_BALAO + ';margin-left:4px;padding:0 6px;color:#a00">✖</a>';
		const VD = "Violência doméstica e familiar contra a mulher (conforme art. 33 da Lei 11.340/2006)";
		$("#row-assunto").insertAdjacentHTML("afterend", '<tr id="row-prio"><td class="l" style="vertical-align:top">Prioridade:</td><td colspan="3"><em id="x-prio" style="font-weight:bold;color:#c00">' +
			'<span>Maior que 60 anos (conforme Lei 10.741/2003)</span>, <span id="x-vd">' + VD + x("x-rem-vd") + '</span></em>' +
			'<a id="x-incluir" style="' + ESTILO_BALAO + '">Incluir</a><a id="x-prio-pref" style="' + ESTILO_BALAO + ';margin-left:4px;padding:0 4px">⭐</a></td></tr>');
		await S.titleCard("VÍDEO V56", "Incluir e remover prioridades", "✖ remove, Incluir acrescenta e ⭐ repete a mesma alteração com um clique — sempre já salvo no processo.");
		S.hl("#row-prio", 3);
		await S.cap("No cabeçalho, a linha <b>Prioridade</b> ganha um <b>✖</b> ao lado de cada prioridade que pode ser tirada, e os balões <b>Incluir</b> e <b>⭐</b>.", { ms: 4200 });
		S.hlOff();
		await S.cap("A prioridade por idade não tem ✖: é o próprio Projudi que a coloca, e ela não aparece na Seleção de Prioridade.", { ms: 4000 });
		await S.click("#x-rem-vd");
		modal('<b>Remover a prioridade "' + VD + '" deste processo?</b><p style="margin:8px 0">A alteração é salva em seguida, sem abrir a tela de alteração.</p><span class="x-btn small green" id="x-ok">OK</span> <span class="x-btn small">Cancelar</span>', { w: 460, top: 200 });
		await S.click("#x-ok");
		closeModal();
		let t = toast("✖ Violência doméstica… — abrindo a seleção de prioridade…", { left: 430, top: 90 });
		await sleep(1100);
		t.innerHTML = "✖ Violência doméstica… — selecionando…";
		await sleep(1000);
		t.innerHTML = "✖ Violência doméstica… — salvando…";
		await sleep(1000);
		t.remove();
		$("#x-prio").innerHTML = "<span>Maior que 60 anos (conforme Lei 10.741/2003)</span>";
		await S.cap("A extensão desmarca a prioridade na <b>Seleção de Prioridade</b>, confere e clica em <b>Salvar</b>. A tela é recarregada sem ela.", { ms: 4200 });
		await S.click("#x-incluir");
		await abrindo("Prioridades", 900);
		popup("Alteração do Processo",
			'<div style="margin:0 0 10px;padding:8px 10px;border:1px solid #d4b106;background:#fffbe6;color:#5c4400;border-radius:4px"><b>Incluir prioridade.</b> Na <b>Seleção de Prioridade</b>, marque as prioridades e clique em <b>Selecionar</b>: a extensão <b>salva em seguida</b> e recarrega o processo.</div>' +
			'<table class="pj-info" style="width:100%"><tr><td class="l" style="width:160px">Juiz:</td><td><span class="pj-select" style="min-width:300px;display:inline-block">JuizTogado (Titular)</span></td></tr>' +
			'<tr style="background:#fff3b0"><td class="l">Prioridade:</td><td><span class="pj-select" id="x-ed-prio" style="min-width:420px;display:inline-block">&nbsp;</span> <span class="pj-btn">🔍</span></td></tr></table>' +
			'<div class="pj-btnbar" style="justify-content:flex-start"><span class="pj-btn">Salvar</span><span class="pj-btn">Voltar</span></div>',
			{ hd: "Prioridades — popup da extensão" });
		const caixa = (id, n) => '<div style="padding:2px 0"><span id="' + id + '">☐</span> ' + n + "</div>";
		modal('<b>Seleção de Prioridade</b><div style="border:1px solid #ccc;padding:6px;margin:8px 0">' + caixa("x-c-ap", "Alienação Parental (conforme art. 4º da Lei 12.318/2010)") +
			caixa("x-c-ch", "Crime Hediondo (conforme art. 394-A do Código de Processo Penal)") + caixa("x-c-vd", VD) +
			'</div><span class="x-btn small" id="x-dlg-sel">Selecionar</span> <span class="x-btn small">Cancelar</span>', { w: 480, top: 170 });
		await S.cap("O popup já abre com a <b>Seleção de Prioridade</b> do Projudi. Marque as prioridades que quer incluir.");
		await S.click("#x-c-ch");
		$("#x-c-ch").textContent = "☑";
		await S.cap("Clique em <b>Selecionar</b>: a extensão clica em <b>Salvar</b> sozinha.");
		await S.click("#x-dlg-sel");
		closeModal();
		$("#x-ed-prio").textContent = "Crime Hediondo (conforme art. 394-A do Código de Processo Penal)";
		await sleep(900);
		$(".x-popup").remove();
		$("#x-prio").innerHTML = "<span>Maior que 60 anos (conforme Lei 10.741/2003)</span>, <span>Crime Hediondo (conforme art. 394-A do Código de Processo Penal)" + x("x-rem-ch") + "</span>";
		await S.cap("O popup fecha e o processo é recarregado, já com a prioridade nova.", { ms: 3600 });
		await S.click("#x-prio-pref");
		let pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Prioridades</h4><span class="x-btn small" style="font-weight:bold">+ Nova preferência</span></div>' +
			'<div style="display:flex;gap:4px;margin-bottom:2px"><span class="x-btn small" id="x-pref" style="flex:1">★ Violência doméstica</span><span class="x-btn small">🗑</span></div>', "#x-prio-pref", { w: 340 });
		await S.cap("Na <b>⭐</b>, <b>+ Nova preferência</b> grava uma inclusão (ou remoção) feita na Seleção de Prioridade — sem alterar o processo naquela hora.", { ms: 4600 });
		await S.click("#x-pref");
		pn.remove();
		t = toast("★ Violência doméstica — selecionando…", { left: 430, top: 90 });
		await sleep(1100);
		t.innerHTML = "★ Violência doméstica — salvando…";
		await sleep(1000);
		t.remove();
		$("#x-prio").insertAdjacentHTML("beforeend", ", <span>" + VD + x("x-rem-vd2") + "</span>");
		await S.cap("Depois, um clique na preferência inclui a prioridade e salva, sem confirmação.", { ms: 3800 });
		await S.endCard("✖ → confirmar → removida e salva · Incluir → marcar → Selecionar → salva · ⭐ → ★ preferência → incluída e salva.");
	},
};

// ------------------------------------------------------------------ V58
CENAS.V58 = {
	arquivo: "V58-escolher-funcoes-e-botoes.mp4",
	titulo: "Escolher funções e botões (busca, Desativar todas)",
	secao: "2.6",
	async run() {
		telaProcesso({ acoesAbertas: true });
		await S.titleCard("VÍDEO V58", "Escolher funções e botões", "Esconda o que você não usa e deixe a extensão do jeito da sua rotina.");
		await S.click("#x-menuicon");
		const menu = abrirMenu();
		const BOTOES = [["Concluso", '[data-g="Concluso"]'], ["Remessa", '[data-g="Remessa"]'], ["Ordenações", '[data-g="Ordenações"]'], ["Partes", '[data-g="Partes"]'],
			["Suspender", '[data-g="Suspender"]'], ["Transitar", '[data-g="Transitar"]'], ["Arquivar", '[data-g="Arquivar"]'], ["Outras", '[data-g="Outras"]'],
			["⭐ Minhas Preferências", "#x-fav"], ["🔗 Combos", "#x-combos"], ["🖍️ Destacar mov.", "#x-destacar"], ["📋 Colar processo", "#x-clip"]];
		const MINI = "display:inline-block;flex:none;width:26px;height:14px;border-radius:7px;position:relative;vertical-align:middle;margin-right:7px";
		const mini = on => '<span class="mini" style="' + MINI + ";background:" + (on ? "#1f5591" : "#aeb8c6") + '"><span style="position:absolute;top:2px;left:' + (on ? 14 : 2) + 'px;width:10px;height:10px;border-radius:50%;background:#fff"></span></span>';
		$("#mcnt").outerHTML = '<div class="cnt" id="mcnt"><div id="mcnt-t">Funcionalidades no PROJUDI: 25 de 25 ativas</div><div style="text-align:right"><u id="m-todas" style="color:#1f5591">Desativar todas</u></div></div>' +
			'<div id="m-busca" style="border:1px solid #c3ccd9;border-radius:6px;padding:6px 8px;margin-bottom:4px;color:#25324a;min-height:15px"></div>';
		const placeholder = () => { if (!$("#m-busca").textContent) $("#m-busca").innerHTML = '<span style="color:#98a3b5">🔎 Procurar funcionalidade ou botão…</span>'; };
		placeholder();
		$('[data-id="acoesRapidas"]').insertAdjacentHTML("afterend", '<div id="m-partes" style="margin:0 0 6px 44px;font-size:12px"><div id="m-psum" style="color:#1f5591">▸ Botões: 12 de 12 à mostra</div><div id="m-plista" hidden>' +
			BOTOES.map((b, i) => '<div data-pt="' + i + '" style="display:flex;align-items:center;padding:2px 0">' + mini(true) + "<span>Botão \"" + b[0] + "\"</span></div>").join("") +
			'<div style="color:#5b6980;font-size:11px;margin-top:2px">Esconder um botão vale na hora, sem recarregar a página.</div></div></div>');
		S.hl("#m-busca", 3);
		await S.cap("No alto da lista há uma <b>busca</b>: digite parte do nome para achar a função (ou o botão) depressa.", { ms: 4200 });
		S.hlOff();
		await S.type("#m-busca", "combos", { speed: 110 });
		$$("#x-menu .it, #x-menu .gh").forEach(n => { n.style.display = n.dataset.id === "acoesRapidas" || n.textContent === "Ações rápidas e atalhos" ? "" : "none"; });
		await S.cap("Fica só o que tem esse nome: <b>Ações rápidas e Minhas Preferências</b>.");
		await S.cap("As funções com vários botões mostram a lista <b>Botões</b>, logo abaixo. Clique para abrir.");
		await S.click("#m-psum");
		$("#m-psum").textContent = "▾ Botões: 12 de 12 à mostra";
		$("#m-plista").hidden = false;
		await S.cap("Cada botão tem a sua <b>chave</b>. Assim você esconde só o que não usa, sem perder o resto da função.", { ms: 4200 });
		const esconder = async (i) => {
			const linha = $('[data-pt="' + i + '"]');
			await S.click(linha.querySelector(".mini"));
			linha.querySelector(".mini").outerHTML = mini(false);
			linha.querySelector("span:last-child").style.color = "#98a3b5";
			$(BOTOES[i][1]).style.display = "none";
		};
		S.hl('[data-g="Remessa"]', 3);
		await S.cap("Vamos esconder o botão <b>Remessa</b> da barra de botões.");
		S.hlOff();
		await esconder(1);
		$("#m-psum").textContent = "▾ Botões: 11 de 12 à mostra";
		await S.cap("Ele <b>some da tela na hora</b> — não precisa recarregar a página.", { ms: 3600 });
		S.hl("#x-clip", 3);
		await S.cap("Agora o <b>📋 Colar processo</b>, que você também não usa.");
		S.hlOff();
		await esconder(11);
		$("#m-psum").textContent = "▾ Botões: 10 de 12 à mostra";
		$("#mcnt-t").textContent = "Funcionalidades no PROJUDI: 25 de 25 ativas · 2 botão(ões) escondido(s)";
		await S.cap("Para mostrar de novo, é só ligar a chave do botão outra vez.");
		$("#m-busca").textContent = "";
		placeholder();
		$("#m-plista").hidden = true;
		$("#m-psum").textContent = "▸ Botões: 10 de 12 à mostra";
		$$("#x-menu .it, #x-menu .gh").forEach(n => { n.style.display = ""; });
		S.hl("#m-todas", 3);
		await S.cap("Quer montar a extensão do zero? <b>Desativar todas</b> desliga todas as funções deste sistema…", { ms: 4200 });
		S.hlOff();
		await S.click("#m-todas");
		menu.aviso("<b>Desativar todas as funcionalidades do PROJUDI?</b> Você liga, uma a uma, só as que usa. Preferências e combos salvos não são apagados. <u>Cancelar</u> · <b>Desativar todas</b>");
		await S.cap("…depois de confirmar. Nada do que você salvou é apagado.", { ms: 3400 });
		$$("#x-menu .it .sw").forEach(n => n.classList.add("off"));
		$("#mcnt-t").textContent = "Funcionalidades no PROJUDI: 0 de 25 ativas";
		$("#x-menuicon .dot").hidden = false;
		menu.aviso("Todas as funcionalidades do PROJUDI foram desativadas. Ligue as que você usa.");
		await S.cap("Então ligue <b>só as que você usa</b>, por exemplo a pré-visualização de documentos.");
		await S.click('[data-id="preview"] .sw');
		$('[data-id="preview"] .sw').classList.remove("off");
		$("#mcnt-t").textContent = "Funcionalidades no PROJUDI: 1 de 25 ativas";
		menu.aviso("As mudanças valem a partir do próximo carregamento da página. <b>Recarregar agora</b>");
		await S.cap("As funções valem a partir do próximo carregamento da página (<b>Recarregar agora</b>). <b>↺ Padrão</b> volta a ativar tudo.", { ms: 4600 });
		await S.endCard("Menu → 🔎 busca · lista Botões: esconda cada botão na hora · Desativar todas → ligue só o que usa · ↺ Padrão volta tudo.");
	},
};

// ------------------------------------------------------------------ V59
CENAS.V59 = {
	arquivo: "V59-mudar-a-ordem-dos-botoes.mp4",
	titulo: "Mudar a ordem dos botões da barra",
	secao: "2.4",
	async run() {
		telaProcesso({ acoesAbertas: true });
		// A barra real mostra os botões só com o nome (sem símbolos, exceto a
		// ⭐ e do 🔗 Combos), Suspender/Transitar/Arquivar ficam dentro do Outras, e as duas
		// linhas começam com ⭐ Minhas Preferências e Combos.
		$$("#x-group .x-btn").forEach(b => { if (b.id !== "x-fav" && b.id !== "x-combos") b.textContent = b.textContent.replace(/^[^\wÀ-ú▸▾↕]+\s*/u, ""); });
		$$('[data-g="Suspender"], [data-g="Transitar"], [data-g="Arquivar"]').forEach(b => b.remove());
		const linha1 = $("#x-line-grupos"), linha2 = $("#x-toggle").parentElement;
		linha1.appendChild($("#x-toggle"));
		linha1.insertBefore($("#x-fav"), linha1.firstChild);
		linha2.insertBefore($("#x-combos"), linha2.firstChild);
		$("#x-partes").textContent = "Editar Partes";
		$('[data-g="Partes"]').textContent = "Int. Partes";
		Object.assign($("#x-combos").style, { background: "linear-gradient(#f3f8fe,#e3eefb)", borderColor: "#b9d0f0", color: "#1a5fb4" });
		Object.assign($("#x-fav").style, { background: "linear-gradient(#fffaeb,#fbedc4)", borderColor: "#e2c77c", color: "#6b4e00" });
		await S.titleCard("VÍDEO V59", "Mudar a ordem dos botões", "Arraste os botões da barra para deixar os que você mais usa onde preferir.");
		S.hl("#x-fav", 2);
		await S.cap("A barra tem duas linhas: a de cima começa sempre com <b>⭐ Minhas Preferências</b>…", { ms: 3600 });
		S.hl("#x-combos", 2);
		await S.cap("…e a de baixo, sempre com <b>Combos</b>.", { ms: 3000 });
		S.hlOff();
		S.hl("#x-clip", 3);
		await S.cap("Para mudar um botão de lugar, <b>arraste-o</b> com o mouse — até para a outra linha. Por exemplo, o <b>Colar processo</b> para perto do <b>Outras</b>.", { ms: 4800 });
		S.hlOff();
		const clip = $("#x-clip"), outras = $('[data-g="Outras"]');
		await arrastarCnj(clip, outras);
		outras.after(clip);
		await S.cap("Os outros botões <b>se ajeitam</b> sozinhos. A nova ordem fica <b>salva</b> e vale em todos os processos.", { ms: 4400 });
		await S.cap("Um clique sem arrastar continua abrindo o botão normalmente.");
		await S.click("#x-menuicon");
		abrirMenu();
		await S.cap("Para voltar à ordem original: Menu (balança) → <b>Ações rápidas</b> → lista <b>Botões</b> → <b>↺ Ordem original</b>.", { ms: 4600 });
		await S.endCard("⭐ abre a linha de cima e Combos a de baixo · arraste os demais botões para mudar a ordem (fica salva) · Menu → Ações rápidas → Botões → ↺ Ordem original.");
	},
};

// ------------------------------------------------------------------ V60
// ⭐ ao lado do "Agendar" da linha "Audiência" (agendarAudiencia.js): grava o
// Tipo da Audiência no clique em "Manual" e, depois, abre o agendamento
// manual desse tipo com um clique.
CENAS.V60 = {
	arquivo: "V60-agendar-audiencia-com-preferencias.mp4",
	titulo: "Agendar Audiência com preferências",
	secao: "8.11",
	async run() {
		const TIPO = "Audiência de Instrução e Julgamento";
		const AMARELO = "margin:0 0 10px;padding:8px 10px;border:1px solid #d4b106;background:#fffbe6;color:#5c4400;border-radius:4px";
		const VERDE = "margin:0 0 10px;padding:8px 10px;border:1px solid #6aa84f;background:#eef7e8;color:#274e13;border-radius:4px";
		const processo = () => {
			telaProcesso({ tab: "gerais" });
			$("#row-assunto").insertAdjacentHTML("afterend", '<tr id="row-aud"><td class="l">Audiência:</td><td colspan="3"><a class="link" id="x-agendar">Agendar</a>' +
				'<a id="x-aud-pref" style="' + ESTILO_BALAO + ';padding:0 4px">⭐</a></td></tr>');
		};
		const telaEscolha = (aviso, tipo) => {
			browser(["*Projudi - Agendar Audiência"], "https://projudi.tjpr.jus.br/projudi/audiencia/agendaAudiencia.do?_tj=8f2a…");
			screen(pjHeader() + '<div class="pj-body"><div class="pj-title">Processo <em class="attention">' + PROC + "</em></div>" +
				(aviso ? '<div id="x-aviso" style="' + AMARELO + '">' + aviso + "</div>" : "") +
				'<h4 style="margin:10px 0 6px;color:#0d3560">Agendar Audiência</h4><table class="pj-info">' +
				'<tr><td class="l">* Vara:</td><td><span class="pj-select" style="min-width:260px;display:inline-block">Vara Criminal de Exemplo</span></td></tr>' +
				'<tr id="row-tipo"><td class="l">* Tipo da Audiência:</td><td><span class="pj-select" id="x-tipo" style="min-width:260px;display:inline-block">' + (tipo || "Audiência Preliminar") + "</span></td></tr>" +
				'<tr><td class="l">Previsão:</td><td>Sem previsão. Grade de audiência não configurada.</td></tr></table>' +
				'<div class="pj-btnbar" style="justify-content:flex-start;margin-left:190px"><span class="pj-btn">Automática</span><span class="pj-btn" id="x-manual">Manual</span><span class="pj-btn">Voltar</span></div></div>');
		};
		const telaDoTipo = aviso => {
			browser(["*Projudi - Agendar Audiência"], "https://projudi.tjpr.jus.br/projudi/audiencia/agendaAudiencia.do?actionType=listar");
			screen(pjHeader() + '<div class="pj-body">' + '<div id="x-aviso" style="' + VERDE + '"><b>' + aviso + "</b></div>" +
				'<div class="pj-title">Agendar ' + TIPO + "</div>" +
				'<table class="pj-info"><tr><td class="l">Vara:</td><td>Vara Criminal de Exemplo</td></tr>' +
				'<tr><td class="l">Período:</td><td><span class="pj-input">04/11/2026</span> à <span class="pj-input">04/12/2026</span></td></tr>' +
				'<tr><td class="l">Modalidade:</td><td>◉ Indiferente ○ Presencial ○ Videoconferência</td></tr></table>' +
				'<div class="pj-btnbar" style="justify-content:flex-start;margin-left:190px"><span class="pj-btn">Pesquisar</span><span class="pj-btn">Agendar</span><span class="pj-btn">Voltar</span></div></div>');
		};
		processo();
		await S.titleCard("VÍDEO V60", "Agendar Audiência com preferências", "A ⭐ do “Agendar” escolhe o tipo da audiência e clica em Manual por você; o agendamento você continua à mão.");
		S.hl("#row-aud", 3);
		await S.cap("No cabeçalho do processo, a linha <b>Audiência</b> ganha uma <b>⭐</b> ao lado do <b>Agendar</b>.", { ms: 4000 });
		S.hlOff();
		await S.click("#x-aud-pref");
		let pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Agendar Audiência</h4><span class="x-btn small" id="x-nova" style="font-weight:bold">+ Nova preferência</span></div>' +
			'<div style="color:#666">Nenhuma preferência gravada.</div>', "#x-aud-pref", { w: 380 });
		await S.cap("Para gravar, clique em <b>+ Nova preferência</b>.");
		await S.click("#x-nova");
		pn.remove();
		telaEscolha("<b>⭐ Gravando preferência.</b> Escolha o <b>Tipo da Audiência</b> (e a Vara, se for o caso) e clique em <b>Manual</b>. A extensão grava a escolha, pede o nome da preferência e segue para a tela de agendamento, onde você continua normalmente.");
		await S.cap("Abre-se a tela <b>Agendar Audiência</b> do Projudi, com o aviso amarelo. Escolha o <b>Tipo da Audiência</b>…", { ms: 4200 });
		await selecionar("#x-tipo", TIPO);
		await S.cap("…e clique em <b>Manual</b>, como sempre.");
		await S.click("#x-manual");
		modal('<b>Nome da preferência:</b><div class="pj-input" style="display:block;margin:8px 0">Instrução e Julgamento</div><span class="x-btn small green" id="x-ok">OK</span> <span class="x-btn small">Cancelar</span>', { w: 420, top: 180 });
		await S.cap("A extensão pede o <b>nome da preferência</b> (já sugere o nome do tipo).");
		await S.click("#x-ok");
		closeModal();
		telaDoTipo('Preferência "★ Instrução e Julgamento" gravada. Continue o agendamento nesta tela.');
		await S.cap("Gravada! O Projudi segue para a tela <b>Agendar Audiência de …</b>, e você continua o agendamento normalmente.", { ms: 4200 });
		processo();
		await S.cap("Da próxima vez, basta a <b>⭐</b>…");
		await S.click("#x-aud-pref");
		pn = panelAt('<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid #e3e8dc;padding-bottom:6px;margin-bottom:6px"><h4 style="margin:0">⭐ Preferências — Agendar Audiência</h4><span class="x-btn small" style="font-weight:bold">+ Nova preferência</span></div>' +
			'<div style="display:flex;gap:4px;margin-bottom:2px"><span class="x-btn small" id="x-pref" style="flex:1">Instrução e Julgamento</span><span class="x-btn small">🗑</span></div>', "#x-aud-pref", { w: 380 });
		await S.click("#x-pref");
		pn.remove();
		telaEscolha("<b>★ Instrução e Julgamento:</b> escolhendo o que foi gravado e clicando em <b>Manual</b>…");
		await sleep(700);
		$("#x-tipo").textContent = TIPO;
		S.hl("#row-tipo", 2);
		await S.cap("…e a extensão abre o <b>Agendar Audiência</b>, escolhe o tipo gravado e clica em <b>Manual</b> sozinha.", { ms: 3600 });
		S.hlOff();
		telaDoTipo('"★ Instrução e Julgamento" aplicada. Continue o agendamento nesta tela.');
		await S.cap("Você já chega à tela <b>Agendar Audiência de Instrução e Julgamento</b>: daqui em diante, é com você.", { ms: 4200 });
		processo();
		await S.click("#x-fav");
		pn = panelAt("<h4 style=\"margin:0 0 6px\">⭐ Minhas Preferências</h4>" + favBlocos([
			{ icon: "", title: "Agendar Audiência", id: "x-bloco-aud", cards: [{ name: "Instrução e Julgamento" }] },
			{ icon: "🔗", title: "Combos", cards: [{ name: "Intimar MP + agendar AIJ", combo: true, id: "x-combo-aud" }] },
		], { tools: true }), "#x-fav", { w: 520 });
		S.hl("#x-bloco-aud", 2);
		await S.cap("A mesma preferência aparece em <b>⭐ Minhas Preferências</b>, no bloco <b>Agendar Audiência</b>, e pode entrar nos <b>🔗 Combos</b>.", { ms: 4400 });
		S.hlOff();
		await S.cap("No combo, a etapa abre o agendamento e o combo <b>espera</b> você voltar à tela do processo para seguir — deixe-a por último.", { ms: 4400 });
		pn.remove();
		await S.endCard("⭐ → + Nova preferência → Tipo → Manual → nome · Depois: ⭐ → preferência → tela de agendamento já aberta.");
	},
};

// ------------------------------------------------------------------ V61
// Localizador na coluna do número, nas listas do Projudi: lido da linha
// "Localizadores:" da aba Informações Gerais; ✏️ troca ou inclui um
// localizador do Histórico de Localizadores (localizadorNaListaProjudi.js).
CENAS.V61 = {
	arquivo: "V61-localizador-na-lista-projudi.mp4",
	titulo: "Localizador na lista (Projudi)",
	secao: "9.12",
	async run() {
		telaLista("Análise de Juntadas");
		const ITEM = "display:inline-block;margin-left:3px;padding:0 6px;font-size:11px;color:#1e3a8a;background:#eff6ff;border:1px solid #bfdbfe;border-radius:4px";
		const BT = "display:inline-block;margin-left:3px;padding:0 4px;font-size:11px;background:#fff;border:1px solid #cbd5e1;border-radius:4px";
		const VAZIO = ' <i style="color:#64748b">Localizador não cadastrado</i>';
		const nomes = [[], ["AGUARDA LAUDO"], [], ["ALEGAÇÕES FINAIS - DEFESA"], ["ARQUIVAR"], []];
		const linha = (i, conteudo) => {
			const d = $('[data-locl="' + i + '"]');
			d.innerHTML = "📍" + conteudo;
			return d;
		};
		const mostrar = (i, extra = "") => linha(i, (nomes[i].length ? nomes[i].map((n, k) => '<span style="' + ITEM + '" id="x-chip-' + i + "-" + k + '">' + n + "</span>").join("") : VAZIO) +
			'<span style="' + BT + '" id="x-ed-' + i + '">✏️</span><span style="' + BT + '">↻</span>' + extra);
		// Coluna nova "Localizadores", a última da tabela.
		$("#lista tr").insertAdjacentHTML("beforeend", '<th id="x-col-loc">Localizadores</th>');
		$$("#lista tr[data-i]").forEach(tr => {
			tr.insertAdjacentHTML("beforeend", '<td style="min-width:230px"><div data-locl="' + tr.dataset.i + '" style="font-size:11px;color:#334155"></div></td>');
			linha(tr.dataset.i, ' <i style="color:#64748b">aguardando…</i>');
		});
		await S.titleCard("VÍDEO V61", "Localizador na lista (Projudi)", "Veja, troque ou inclua o localizador de cada processo sem sair da lista de juntadas ou conclusões.");
		for (let i = 0; i < nomes.length; i++) {
			linha(i, ' <i style="color:#64748b">lendo…</i>');
			await sleep(i < 2 ? 900 : 350);
			mostrar(i);
		}
		S.hl("#x-col-loc", 3);
		await S.cap("Uma coluna nova, <b>Localizadores</b>, no fim da tabela, mostra o que consta em <b>Localizadores:</b> na aba <b>Informações Gerais</b> de cada processo.", { ms: 4800 });
		S.hlOff();
		S.hl('[data-locl="0"]', 3);
		await S.cap("Sem localizador, aparece o texto do próprio Projudi: “Localizador não cadastrado”.", { ms: 3600 });
		S.hlOff();
		await S.click("#x-ed-0");
		const painel = '<h4 style="margin:0 0 6px">📍 Localizadores — ' + LISTA[0].n + "</h4>";
		const pn = panelAt(painel + '<div style="padding:5px 7px;background:#f1f5f9;border-radius:4px">Abrindo o Histórico de Localizadores em segundo plano…</div>', "#x-ed-0", { w: 380 });
		pn.style.left = Math.max(20, $("#x-ed-0").getBoundingClientRect().right - 400) + "px"; pn.style.top = "250px";
		await sleep(1500);
		const ATIVOS = ["AGUARDA LAUDO", "ARQUIVAR", "MALOTE DIGITAL", "SIGILOSO"];
		const corpo = (no, trocar, st) => painel + (st ? '<div style="padding:5px 7px;background:#ecfdf5;color:#065f46;border-radius:4px;margin-bottom:6px">' + st + "</div>" : "") +
			'<div style="font-size:11px;font-weight:bold;color:#475569">NO PROCESSO</div>' +
			(no.length ? no.map((n, k) => '<div style="display:flex;justify-content:space-between;margin:3px 0"><span style="' + ITEM + '">' + n + '</span><span style="' + BT + '" id="x-rem-' + k + '">✖</span></div>').join("") : '<div style="color:#64748b;font-style:italic;margin:3px 0">Localizador não cadastrado</div>') +
			'<div style="font-size:11px;font-weight:bold;color:#475569;margin-top:6px">' + (trocar ? "TROCAR POR" : "INCLUIR") + "</div>" +
			'<div style="font-size:11px;margin:3px 0" id="x-trocar">' + (trocar ? "☑" : "☐") + " Baixar demais localizadores em aberto (trocar)</div>" +
			'<div class="pj-input" style="display:block;margin:3px 0">Pesquisar localizador...</div>' +
			ATIVOS.filter(n => !no.includes(n)).map(n => '<div class="x-btn small" style="display:block;text-align:left;margin:3px 0" id="x-add-' + n.slice(0, 3) + '">' + (trocar ? "🔁 " : "➕ ") + n + "</div>").join("");
		pn.innerHTML = corpo([], true);
		await S.cap("O <b>✏️</b> abre o painel: em cima, o localizador do processo; embaixo, os localizadores ativos da tela <b>Histórico de Localizadores</b>.", { ms: 4800 });
		await S.click("#x-add-AGU");
		pn.innerHTML = corpo(["AGUARDA LAUDO"], true, "\"AGUARDA LAUDO\" é agora o localizador do processo.");
		nomes[0] = ["AGUARDA LAUDO"];
		mostrar(0);
		await S.cap("Clique no localizador: a extensão o escolhe no Histórico de Localizadores e clica em <b>Adicionar</b>. A linha da lista já mostra o novo.", { ms: 4600 });
		await S.click("#x-trocar");
		pn.innerHTML = corpo(["AGUARDA LAUDO"], false);
		await S.cap("Com <b>Baixar demais localizadores em aberto</b> marcada, o escolhido substitui os atuais; desmarcada, ele é <b>incluído</b>.", { ms: 4600 });
		await S.click("#x-add-SIG");
		pn.innerHTML = corpo(["AGUARDA LAUDO", "SIGILOSO"], false, "\"SIGILOSO\" incluído no processo.");
		nomes[0] = ["AGUARDA LAUDO", "SIGILOSO"];
		mostrar(0);
		await sleep(2200);
		pn.remove();
		await S.cap("Para tirar um localizador, <b>clique nele</b> na coluna.", { ms: 3800 });
		await S.click("#x-chip-1-0");
		const chip = $("#x-chip-1-0");
		chip.style.cssText += ";color:#991b1b;background:#fef2f2;border-color:#fca5a5";
		chip.textContent = "AGUARDA LAUDO ⊗";
		const dica = toast("Remover do processo", { left: chip.getBoundingClientRect().left, top: chip.getBoundingClientRect().bottom + 6 });
		await sleep(1400);
		dica.remove();
		modal('<b>Remover o localizador "AGUARDA LAUDO" do processo ' + LISTA[1].n + '?</b><p style="margin:8px 0"></p><span class="x-btn small green" id="x-ok">OK</span> <span class="x-btn small">Cancelar</span>', { w: 480, top: 200 });
		await S.cap("Confirme. A extensão clica no <b>Remover</b> da linha dele no Histórico de Localizadores, em segundo plano.");
		await S.click("#x-ok");
		closeModal();
		linha(1, '<span style="' + ITEM + '">AGUARDA LAUDO</span> <span style="padding:1px 6px;border-radius:4px;background:#f1f5f9">Removendo "AGUARDA LAUDO"…</span>');
		await sleep(1800);
		nomes[1] = [];
		mostrar(1, ' <span style="padding:1px 6px;border-radius:4px;background:#ecfdf5;color:#065f46">✅ "AGUARDA LAUDO" removido do processo.</span>');
		S.hl('[data-locl="1"]', 3);
		await S.cap("A linha mostra o resultado.", { ms: 3400 });
		S.hlOff();
		await S.endCard("Lista do Projudi → coluna Localizadores (o que está em Informações Gerais) → clique no localizador para removê-lo · ✏️ → 🔁 trocar ou ➕ incluir (Histórico de Localizadores).");
	},
};

// ------------------------------------------------------------------ V64
CENAS.V64 = {
	arquivo: "V64-secao-preferencias.mp4",
	titulo: "Seção Preferências na tela do processo",
	secao: "7.9",
	async run() {
		telaProcesso({});
		$("#pend-conclusao").closest("tr").remove(); // só juntadas: uma pergunta
		const blocos = [
			{ icon: "", title: "Enviar Concluso", cards: [{ name: "Concluso p/ sentença", id: "sp-concluso" }, { name: "Concluso p/ despacho" }] },
			{ icon: "", title: "Intimar Partes", cards: [{ name: "Intimar MP - ciência 5 dias" }] },
			{ icon: "", title: "Realizar Remessa", cards: [{ name: "Remessa MP" }] },
			{ icon: "", title: "Juntar Documento", cards: [{ name: "Certidão de decurso" }] },
			{ icon: "🔗", title: "Combos", cards: [{ name: "Decurso + concluso", combo: true }] },
		];
		$("#quadroPendencias").insertAdjacentHTML("afterend",
			'<fieldset class="pj-fieldset" id="sp"><legend>Preferências <small style="font-weight:normal;color:#999">(6)</small> ' +
			'<span class="x-btn small" id="sp-rec">▾ Recolher</span> <span class="x-btn small" id="sp-org">⚙ Organizar</span></legend>' +
			'<div id="sp-corpo">' + favBlocos(blocos) + "</div></fieldset>");
		await S.titleCard("VÍDEO V64", "Seção Preferências", "Todas as preferências e combos sempre à vista, abaixo do quadro Pendências.");
		S.hl("#sp", 3);
		await S.cap("Logo abaixo do quadro <b>Pendências</b> fica a seção <b>Preferências</b>, com os mesmos blocos do <b>⭐ Minhas Preferências</b>.", { ms: 4800 });
		S.hlOff();
		await S.cap("Sem pendências, ela aparece logo <b>acima dos botões do Projudi</b> (Pedido Incidental, Juntar Documento…).", { ms: 4200 });
		await S.cap("Um clique no card executa. Exemplo: <b>★ Concluso p/ sentença</b>.");
		await S.click("#sp-concluso");
		perguntaPend("★ Concluso p/ sentença — Enviar Concluso", ...PERG_JUNTADAS);
		await S.cap("Como sempre, vem antes a pergunta sobre as <b>pendências</b> do processo.", { ms: 4000 });
		await S.click("#pend-sim");
		closeModal();
		$("#slot-juntada").innerHTML = '<span class="x-inline"><span class="msg">Juntada(s) já dispensada(s) - Movimentação permitida.</span></span>';
		popup("Enviar Concluso", dlgConcluso({ tipo: "Para sentença", mag: "JULIANA MAGISTRADA" }), { top: 120, h: 500 });
		bar('Confirmar “Enviar Concluso” com a preferência “Concluso p/ sentença”? <span class="x-btn small green" id="sim">✅ Sim, executar</span> <span class="x-btn small">Cancelar</span>', { top: 78 });
		await S.cap("O diálogo abre preenchido. Confira e clique em <b>✅ Sim, executar</b>.");
		await S.click("#sim");
		$(".x-bar").remove(); $(".x-popup").remove();
		S.hl("#sp-org", 2);
		await S.cap("Para editar, remover ou mudar a ordem, use <b>⚙ Organizar</b> (abre o ⭐ Minhas Preferências).", { ms: 4200 });
		S.hlOff();
		await S.cap("E <b>▾ Recolher</b> deixa só o título à vista — a escolha fica salva.");
		await S.click("#sp-rec");
		$("#sp-corpo").style.display = "none";
		$("#sp-rec").textContent = "▸ Mostrar";
		await sleep(1500);
		await S.endCard("Seção Preferências (abaixo das Pendências) → clique no card → pendências? → conferir → ✅ Sim, executar · ⚙ Organizar · ▾ Recolher.");
	},
};

// ------------------------------------------------------------------ V65
CENAS.V65 = {
	arquivo: "V65-juntadas-em-uma-unica-pagina.mp4",
	titulo: "Listas em uma única página (Análise de Juntadas)",
	secao: "9.13",
	async run() {
		const nomes = ["Ação Penal - Proc. Ordinário", "Inquérito Policial", "Medidas Protetivas de Urgência", "Ação Penal - Proc. Sumário"];
		const extra = [];
		for (let i = 0; i < 6; i++) {
			extra.push({ n: "00" + (17 + i) + "777-0" + i + ".2025.8.16.0001", seq: String(45200 + i * 7), cl: nomes[i % nomes.length], d: "2" + (1 - (i >> 2)) + "/09/2026" });
		}
		telaLista("Análise de Juntadas", { pag: "Total de registros nesta página: 6 · ‹ 1 ›" });
		$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
		$("#paginacao").style.margin = "0 0 6px";
		await S.titleCard("VÍDEO V65", "Análise de Juntadas em uma única página", "Todas as juntadas numa só tela, sem clicar em Próxima Página.");
		await S.cap("Ao abrir a <b>Análise de Juntadas</b>, o Projudi mostra a lista em várias páginas.");
		S.hl("#paginacao", 3);
		$("#paginacao").innerHTML = "Total de registros nesta página: 6 · ‹ 1 › · <span style=\"color:#555\">Reunindo todas as páginas nesta tela… buscando a página 2 (6 juntadas até agora).</span>";
		await S.cap("Agora a extensão busca <b>sozinha</b> as páginas seguintes, enquanto você já pode trabalhar na lista.", { ms: 4200 });
		S.hlOff();
		const tab = $("#lista");
		extra.forEach((r, k) => {
			const i = LISTA.length + k;
			tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td><a class="link">' + r.n + '</a><br><span style="color:#555;font-size:11px">Seq.: ' + r.seq + "</span></td><td>" + r.cl + "</td><td>" + r.d + "</td></tr>");
		});
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todas as juntadas em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		S.hl("#paginacao", 3);
		await S.cap("As juntadas das outras páginas entram <b>no fim da mesma tabela</b>, e a navegação de páginas dá lugar ao total.", { ms: 4600 });
		S.hlOff();
		await S.cap("Marque as juntadas que quiser e use <b>Análise Múltipla</b>, <b>Analisar</b> ou <b>Dispensar</b> como sempre — valem para todas.", { ms: 4600 });
		await S.endCard("Análise de Juntadas → a extensão reúne todas as páginas → uma só tabela, com o total no lugar da navegação.");
	},
};

// ------------------------------------------------------------------ V66
CENAS.V66 = {
	arquivo: "V66-conclusoes-em-uma-unica-pagina.mp4",
	titulo: "Listas em uma única página (Conclusões)",
	secao: "9.13",
	async run() {
		const nomes = ["Ação Penal - Proc. Ordinário", "Inquérito Policial", "Execução de Medidas Alternativas"];
		const extra = [];
		for (let i = 0; i < 6; i++) {
			extra.push({ n: "00" + (31 + i) + "888-1" + i + ".2025.8.16.0001", seq: String(45300 + i * 9), cl: nomes[i % nomes.length], d: "1" + (9 - (i >> 1)) + "/10/2026" });
		}
		telaLista("Conclusões", { path: "conclusao.do", col: "Dt. Retorno", pag: "Total de registros nesta página: 6 · ‹ 1 ›" });
		$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
		$("#paginacao").style.margin = "0 0 6px";
		await S.titleCard("VÍDEO V66", "Conclusões em uma única página", "Todo o retorno de conclusão numa só tela, sem clicar em Próxima Página.");
		await S.cap("A lista de <b>Conclusões</b> (Retorno de Conclusão) também vem do Projudi em várias páginas.");
		S.hl("#paginacao", 3);
		$("#paginacao").innerHTML = "Total de registros nesta página: 6 · ‹ 1 › · <span style=\"color:#555\">Reunindo todas as páginas nesta tela… buscando a página 2 (6 conclusões até agora).</span>";
		await S.cap("Como na Análise de Juntadas, a extensão traz <b>sozinha</b> as páginas seguintes, com os mesmos filtros.", { ms: 4200 });
		S.hlOff();
		const tab = $("#lista");
		extra.forEach((r, k) => {
			const i = LISTA.length + k;
			tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td><a class="link">' + r.n + '</a><br><span style="color:#555;font-size:11px">Seq.: ' + r.seq + "</span></td><td>" + r.cl + "</td><td>" + r.d + "</td></tr>");
		});
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todas as conclusões em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		S.hl("#paginacao", 3);
		await S.cap("As conclusões das outras páginas entram <b>no fim da mesma tabela</b>, e a navegação dá lugar ao total.", { ms: 4600 });
		S.hlOff();
		await S.endCard("Conclusões → a extensão reúne todas as páginas → uma só tabela, com o total no lugar da navegação.");
	},
};

// ------------------------------------------------------------------ V67
CENAS.V67 = {
	arquivo: "V67-mandados-em-uma-unica-pagina.mp4",
	titulo: "Listas em uma única página (Mandados)",
	secao: "9.13",
	async run() {
		const nomes = ["Mandado de Intimação", "Mandado de Citação", "Mandado de Intimação de Audiência"];
		const extra = [];
		for (let i = 0; i < 6; i++) {
			extra.push({ n: "00" + (41 + i) + "999-2" + i + ".2025.8.16.0001", seq: String(45400 + i * 11), cl: nomes[i % nomes.length], d: "2" + (2 - (i >> 2)) + "/09/2026" });
		}
		const rows = LISTA.map((r, i) => Object.assign({}, r, { cl: nomes[i % nomes.length] }));
		telaLista("Mandados", { path: "cumprimentoCartorioMandado.do", col: "Data retorno", rows: rows,
			pag: 'Total de registros nesta página: 6 · <span class="pj-select" style="min-width:90px">30 por pág.</span> ‹ 1 ›' });
		$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
		$("#paginacao").style.margin = "0 0 6px";
		$$("#lista th")[2].textContent = "Natureza do Mandado";
		await S.titleCard("VÍDEO V67", "Mandados em uma única página", "Todos os mandados retornados numa só tela, sem clicar em Próxima Página.");
		await S.cap("A lista de <b>Mandados</b> (por exemplo, os mandados retornados) também vem em várias páginas.");
		S.hl("#paginacao", 3);
		$("#paginacao").innerHTML = 'Total de registros nesta página: 6 · <span class="pj-select" style="min-width:90px">30 por pág.</span> ‹ 1 › · <span style="color:#555">Reunindo todas as páginas nesta tela… buscando a página 2 (6 mandados até agora).</span>';
		await S.cap("A extensão traz <b>sozinha</b> as páginas seguintes, com os mesmos filtros — sem precisar escolher <b>500 por pág.</b>", { ms: 4400 });
		S.hlOff();
		const tab = $("#lista");
		extra.forEach((r, k) => {
			const i = LISTA.length + k;
			tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td><a class="link">' + r.n + '</a><br><span style="color:#555;font-size:11px">Seq.: ' + r.seq + "</span></td><td>" + r.cl + "</td><td>" + r.d + "</td></tr>");
		});
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todos os mandados em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		S.hl("#paginacao", 3);
		await S.cap("Os mandados das outras páginas entram <b>no fim da mesma tabela</b>, e a navegação dá lugar ao total.", { ms: 4600 });
		S.hlOff();
		await S.endCard("Mandados → a extensão reúne todas as páginas → uma só tabela, com o total no lugar da navegação.");
	},
};

// ------------------------------------------------------------------ V68
CENAS.V68 = {
	arquivo: "V68-multas-fupen-e-juiz-das-garantias-em-uma-unica-pagina.mp4",
	titulo: "Listas em uma única página (Multas FUPEN e Juiz das Garantias)",
	secao: "9.13",
	async run() {
		// 1) Listagem de Multas - Sistema FUPEN
		const multas = LISTA.map((r, i) => ({ n: r.n, seq: String(371100 + i), cl: ["Vencida", "Paga", "Em aberto"][i % 3], d: "R$ " + (150 + i * 37) + ",90" }));
		telaLista("Listagem de Multas - Sistema FUPEN", { path: "criminal/multaFupen.do", col: "Valor", rows: multas,
			pag: "45 registro(s) encontrado(s), exibindo de 1 até 6 · ‹ 1, 2, 3 ›" });
		$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
		$("#paginacao").style.margin = "0 0 6px";
		$$("#lista th")[2].textContent = "Situação";
		await S.titleCard("VÍDEO V68", "Multas FUPEN e Juiz das Garantias", "Mais duas listas do Projudi numa só tela, sem clicar em Próxima Página.");
		await S.cap("A <b>Listagem de Multas - Sistema FUPEN</b> também vem do Projudi em várias páginas.");
		S.hl("#paginacao", 3);
		$("#paginacao").innerHTML = '45 registro(s) encontrado(s), exibindo de 1 até 6 · ‹ 1, 2, 3 › · <span style="color:#555">Reunindo todas as páginas nesta tela… buscando a página 2 (6 multas até agora).</span>';
		await S.cap("A extensão traz <b>sozinha</b> as páginas seguintes, com os mesmos filtros.", { ms: 3800 });
		S.hlOff();
		const tab = $("#lista");
		for (let k = 0; k < 6; k++) {
			const i = LISTA.length + k;
			tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td><a class="link">00' + (51 + k) + '123-3' + k + '.2024.8.16.0001</a><br><span style="color:#555;font-size:11px">Seq.: ' + (371200 + k) + "</span></td><td>" + ["Vencida", "Em aberto"][k % 2] + "</td><td>R$ " + (210 + k * 41) + ",90</td></tr>");
		}
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todas as multas em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		S.hl("#paginacao", 3);
		await S.cap("As multas das outras páginas entram <b>no fim da mesma tabela</b>, com o total no lugar da navegação.", { ms: 4400 });
		S.hlOff();

		// 2) Processos com suspeita de incompetência - Juiz das Garantias
		const procs = LISTA.map((r, i) => ({ n: r.n, seq: r.seq, cl: ["279 - Inquérito Policial", "283 - Ação Penal"][i % 2], d: "2" + (i % 3) + "/09/2025" }));
		procs[3] = { n: "Segredo de justiça", seq: "—", cl: "Segredo de justiça", d: "Segredo de justiça" };
		telaLista("Processos com suspeita de incompetência - Juiz das Garantias", { path: "juizo_garantia.do", col: "Data de Distribuição", rows: procs,
			pag: "44 registro(s) encontrado(s), exibindo de 1 até 6 · ‹ 1, 2, 3 ›" });
		$("#lista").before($("#paginacao"));
		$("#paginacao").style.margin = "0 0 6px";
		$("#browser .url").textContent = "https://projudi.tjpr.jus.br/projudi/judiciario/juizo_garantia.do";
		$$("#lista tr[data-i]")[3].cells[1].textContent = "Segredo de justiça"; // sem link nem Seq., como no Projudi
		await S.cap("O mesmo vale para a fila <b>Processos com suspeita de incompetência - Juiz das Garantias</b>.", { ms: 4000 });
		const tab2 = $("#lista");
		for (let k = 0; k < 6; k++) {
			const i = LISTA.length + k;
			const segredo = k === 2;
			tab2.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td>' + (segredo ? "Segredo de justiça" : '<a class="link">00' + (61 + k) + '456-4' + k + '.2025.8.16.0001</a>') + "</td><td>" + (segredo ? "Segredo de justiça" : "279 - Inquérito Policial") + "</td><td>" + (segredo ? "Segredo de justiça" : "1" + k + "/09/2025") + "</td></tr>");
		}
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todos os processos em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		S.hl("#paginacao", 3);
		await S.cap("Todos os processos numa só tabela — inclusive os em <b>Segredo de justiça</b>.", { ms: 4200 });
		S.hlOff();
		await S.endCard("Multas FUPEN e Juiz das Garantias → a extensão reúne todas as páginas → uma só tabela, com o total no lugar da navegação.");
	},
};

// ------------------------------------------------------------------ V69
CENAS.V69 = {
	arquivo: "V69-intimacoes-em-uma-unica-pagina.mp4",
	titulo: "Listas em uma única página (Intimações)",
	secao: "9.13",
	async run() {
		function reunir(tab, rotulo, col3) {
			for (let k = 0; k < 6; k++) {
				const i = LISTA.length + k;
				tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '"><td><input type="checkbox"></td><td><a class="link">00' + (71 + k) + '321-5' + k + '.2025.8.16.0001</a><br><span style="color:#555;font-size:11px">Seq.: ' + (45500 + k * 13) + "</span></td><td>" + col3(k) + "</td><td>1" + k + "/10/2026</td></tr>");
			}
			$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todas as intimações em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		}
		function acima() {
			$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
			$("#paginacao").style.margin = "0 0 6px";
		}

		// 1) Expedir Intimações
		telaLista("Expedir Intimações", { path: "expedirIntimacao.do", col: "Entrada", pag: "Total de registros nesta página: 6 · ‹ 1 ›" });
		acima();
		await S.titleCard("VÍDEO V69", "Intimações em uma única página", "Expedir Intimações e listas de decurso de prazo numa só tela.");
		await S.cap("No <b>Expedir Intimações</b>, a extensão também traz <b>sozinha</b> as páginas seguintes.", { ms: 3800 });
		$("#paginacao").innerHTML = 'Total de registros nesta página: 6 · ‹ 1 › · <span style="color:#555">Reunindo todas as páginas nesta tela… buscando a página 2 (6 intimações até agora).</span>';
		await sleep(1500);
		reunir($("#lista"), "Expedir", k => ["Pessoal", "Advogado", "Ministério Público"][k % 3]);
		S.hl("#paginacao", 3);
		await S.cap("Todas as intimações para expedir ficam <b>numa só tabela</b>, com o total no lugar da navegação.", { ms: 4200 });
		S.hlOff();

		// 2) Intimação (decurso de prazo) — com e sem Sequencial
		telaLista("Intimação", { path: "intimacaoBusca.do", seqField: true, col: "Data Decurso", pag: "Total de registros nesta página: 6 · ‹ 1 ›" });
		acima();
		await S.cap("O mesmo acontece nas listas de <b>decurso de prazo</b>: <b>Intimação</b> e <b>Intimação de Auxiliares da Justiça</b>.", { ms: 4200 });
		$("#paginacao").innerHTML = 'Total de registros nesta página: 6 · ‹ 1 › · <span style="color:#555">Reunindo todas as páginas nesta tela… buscando a página 2 (6 intimações até agora).</span>';
		await sleep(1500);
		reunir($("#lista"), "Intimação", k => ["Ação Penal - Proc. Ordinário", "Inquérito Policial"][k % 2]);
		S.hl("#paginacao", 3);
		await S.cap("Com o campo <b>Sequencial</b> vazio, a lista inteira vem numa só página.", { ms: 3800 });
		S.hlOff();
		S.hl("#f-seq", 3);
		await S.cap("Preenchendo o <b>Sequencial</b> e clicando em <b>Filtrar</b>, vale o filtro de sempre: só os processos com aquele dígito, de todas as páginas.", { ms: 5200 });
		S.hlOff();
		await S.endCard("Expedir Intimações · Intimação · Auxiliares da Justiça → a extensão reúne todas as páginas → uma só tabela.");
	},
};

// ------------------------------------------------------------------ V70
CENAS.V70 = {
	arquivo: "V70-arquivos-do-mais-nas-listas-reunidas.mp4",
	titulo: "Listas em uma única página (arquivos do +)",
	secao: "9.13",
	async run() {
		telaLista("Análise de Juntadas", { pag: "" });
		$("#lista").before($("#paginacao")); // no Projudi a navegação fica acima da tabela
		$("#paginacao").style.margin = "0 0 6px";
		$("#paginacao").innerHTML = '<span style="background:#fff8d8;border:1px solid #d9c46a;padding:3px 8px">Todas as juntadas em uma única página: 12 registro(s) (2 páginas do Projudi reunidas).</span>';
		const tab = $("#lista");
		for (let k = 0; k < 6; k++) {
			const i = LISTA.length + k;
			tab.insertAdjacentHTML("beforeend", '<tr class="' + (i % 2 ? "alt" : "") + '" data-i="' + i + '"><td><input type="checkbox"></td><td><a class="link">00' + (81 + k) + '654-6' + k + '.2025.8.16.0001</a><br><span style="color:#555;font-size:11px">Seq.: ' + (45600 + k * 7) + "</span></td><td>" + ["Ação Penal - Proc. Ordinário", "Inquérito Policial"][k % 2] + "</td><td>2" + k + "/09/2026</td></tr>");
		}
		// "+" na primeira coluna de cada linha, com a linha oculta dos arquivos logo abaixo
		$$("#lista tr[data-i]").forEach(tr => {
			const i = tr.dataset.i;
			tr.cells[0].insertAdjacentHTML("beforeend", ' <span class="x-btn small" id="mais' + i + '" style="padding:0 5px">+</span>');
			tr.insertAdjacentHTML("afterend", '<tr id="arq' + i + '" style="display:none"><td></td><td colspan="3" id="arqc' + i + '" style="background:#f7f9fc"></td></tr>');
		});
		await S.titleCard("VÍDEO V70", "Arquivos do + nas listas reunidas", "O + mostra os arquivos de qualquer página, mesmo com a lista numa só tela.");
		await S.cap("Numa lista reunida, o <b>+</b> de cada linha continua mostrando os arquivos da juntada.");
		async function abrir(i, arquivos) {
			await S.click("#mais" + i);
			$("#mais" + i).textContent = "−";
			$("#arq" + i).style.display = "";
			$("#arqc" + i).innerHTML = '<span style="color:#666;font-size:11px">Carregando os arquivos…</span>';
			await sleep(1300);
			$("#arqc" + i).innerHTML = arquivos.map(a => '📄 <a class="link">' + a + "</a>").join("<br>");
		}
		await abrir(1, ["Manifestação do MP.pdf"]);
		await S.cap("Ao clicar, aparece <b>Carregando os arquivos…</b> e, logo depois, a lista de arquivos.", { ms: 4000 });
		await abrir(8, ["Petição.pdf", "Procuração.pdf"]);
		await S.cap("Vale também para as juntadas trazidas das <b>outras páginas</b>: a extensão busca os arquivos na página de onde a linha veio.", { ms: 5000 });
		await S.endCard("Lista reunida → + da linha → Carregando os arquivos… → arquivos da juntada.");
	},
};

// ------------------------------------------------------------------ V71
function telaInicio() {
	browser(["*Projudi - Início"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalista.do?actionType=listaInicio");
	const linha = (rot, val, id) => '<tr' + (id ? ' id="' + id + '"' : "") + '><td class="l" style="width:260px">' + rot + "</td><td>" + val + "</td></tr>";
	const verm = (n, id) => '<a class="link" ' + (id ? 'id="' + id + '" ' : "") + 'style="color:red;text-decoration:underline">' + n + "</a>";
	screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Início</div>' +
		'<fieldset class="pj-fieldset"><legend>Processos</legend><table class="pj-form" id="inicio">' +
		linha("Ativos:", '<a class="link"><u>4071</u></a>') +
		linha("Físicos:", "0") +
		linha("Processos Suspensos por Tempo Indeterminado:", '<a class="link"><u>0</u></a>') +
		linha("Processos Paralisados (+30 dias):", "Secretaria: " + verm(812) + " &nbsp;&nbsp; Em Remessa: " + verm(41) + " &nbsp;&nbsp; Em Remessa (exceto processos conclusos): " + verm(22) + " &nbsp;&nbsp; Razões Externas: " + verm(0), "p30") +
		linha("Processos Cujos Precedentes Foram Julgados:", verm(0)) +
		"</table></fieldset></div>");
	return verm;
}
CENAS.V71 = {
	arquivo: "V71-paralisados-90-dias-no-inicio.mp4",
	titulo: "Processos Paralisados (+90 dias) na tela Início",
	secao: "9.14",
	async run() {
		const verm = telaInicio();
		await S.titleCard("VÍDEO V71", "Paralisados há mais de 90 dias", "O total aparece na tela Início, logo abaixo dos paralisados +30 dias.");
		S.hl("#p30", 3);
		await S.cap("Na tela <b>Início</b>, o Projudi mostra os <b>Processos Paralisados (+30 dias)</b>.", { ms: 3800 });
		S.hlOff();
		$("#p30").insertAdjacentHTML("afterend", '<tr id="p90"><td class="l" style="width:260px">Processos Paralisados (+90 dias):</td><td>Secretaria: <span id="v90">…</span> &nbsp;&nbsp; Em Remessa: <span id="r90">…</span> &nbsp;&nbsp; Em Remessa (exceto processos conclusos): <span id="e90">…</span></td></tr>');
		S.hl("#p90", 3);
		await S.cap("Logo abaixo, a extensão acrescenta a linha <b>Processos Paralisados (+90 dias)</b> e faz a contagem sozinha.", { ms: 4200 });
		$("#v90").outerHTML = verm(195, "v90");
		await sleep(600);
		$("#r90").outerHTML = verm(17, "r90");
		await sleep(600);
		$("#e90").outerHTML = verm(9, "e90");
		await S.cap("Cada total é o mesmo da <b>Busca por Processos Paralisados</b> com <b>91</b> dias no mínimo: na <b>Secretaria</b> e <b>em remessa</b>.", { ms: 4600 });
		S.hlOff();
		await S.click("#v90");
		browser(["*Projudi - Busca por Processos Paralisados"], "https://projudi.tjpr.jus.br/projudi/processo/processoBuscaParalisado.do?actionType=pesquisar");
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Busca por Processos Paralisados</div>' +
			'<fieldset class="pj-fieldset"><table class="pj-form"><tr><td class="l">Local em que está paralisado:</td><td>◉ Na secretaria &nbsp; ○ Em remessa</td></tr>' +
			'<tr><td class="l">Mínimo de dias paralisado:</td><td><span class="pj-input" id="dias" style="background:#fff8d8">91</span></td></tr></table></fieldset>' +
			'<div id="nav90" style="margin:6px 0;font-size:12px">195 registro(s) encontrado(s), exibindo de 1 até 20</div>' +
			'<table class="pj-table"><tr><th>Processo</th><th>Classe Processual</th><th>Dias paralisado</th></tr>' +
			[0, 1, 2, 3].map(k => '<tr class="' + (k % 2 ? "alt" : "") + '"><td><a class="link">000' + (41 + k) + '87-1' + k + '.2024.8.16.0001</a></td><td>' + ["Ação Penal - Proc. Ordinário", "Inquérito Policial"][k % 2] + "</td><td>" + (412 - k * 37) + "</td></tr>").join("") +
			"</table></div>");
		S.hl("#nav90", 3);
		await S.cap("Clicando no número, abre a <b>Busca por Processos Paralisados</b> já pesquisada com <b>91</b> dias.", { ms: 4600 });
		S.hlOff();
		await S.endCard("Tela Início → Processos Paralisados (+90 dias) → clique no total → lista dos processos.");
	},
};

// ------------------------------------------------------------------ V72
CENAS.V72 = {
	arquivo: "V72-totais-da-mesa-do-escrivao-na-analise-de-juntadas.mp4",
	titulo: "Totais da Mesa do Escrivão Criminal na Análise de Juntadas",
	secao: "9.15",
	async run() {
		browser(["*Projudi - Mesa do Analista"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalista.do?actionType=listaAnaliseJuntadas");
		const linha = (rot, val, id) => '<tr' + (id ? ' id="' + id + '"' : "") + '><td class="l" style="width:220px">' + rot + "</td><td>" + val + "</td></tr>";
		const num = (n, id) => '<a class="link" ' + (id ? 'id="' + id + '" ' : "") + 'style="font-weight:bold"><u>' + n + "</u></a>";
		const abas = ["Início", "Citações e Intimações", "Análise de Juntadas", "Outros Cumprimentos", "Lembretes", "Cumprimentos de Medidas", "Mesa do Escrivão Criminal"]
			.map((a) => '<span style="display:inline-block;padding:3px 8px;margin-right:2px;border:1px solid #9a9;border-bottom:0;border-radius:4px 4px 0 0;font-size:12px;' + (a === "Análise de Juntadas" ? "background:#fff;font-weight:bold" : "background:#e4ead8") + '">' + a + "</span>").join("");
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Mesa do Analista Judiciário</div><div>' + abas + "</div>" +
			'<fieldset class="pj-fieldset"><legend>Para Realizar</legend><table class="pj-form" id="realizar">' +
			linha("Juntadas:", num(804)) +
			linha("Retorno de Conclusão:", num(71)) +
			linha("Mandados aguardando análise de retorno:", num(49)) +
			linha("Autuação da Guia de Execução pendente (Exportação Criminal):", num(33)) +
			linha("Prestações Pecuniárias em atraso:", num(8)) +
			"</table></fieldset></div>");
		await S.titleCard("VÍDEO V72", "Totais da Mesa do Escrivão Criminal", "Feitos sem infração penal, Reavaliação da prisão provisória, Prescrições vencidas e Processos com apreensões sem registro no SNGB aparecem na Análise de Juntadas.");
		await S.cap("Na <b>Mesa do Escrivão Criminal</b>, os quadros <b>Feitos sem infração penal</b>, <b>Reavaliação da prisão provisória</b> e <b>Prescrições</b> não mostram o total: é preciso clicar neles.", { ms: 5000 });
		$("#realizar").insertAdjacentHTML("beforeend", linha("Feitos sem infração penal:", '<span id="vsi">…</span>', "lsi") + linha("Reavaliação da prisão provisória a cada 90 dias (Art. 316, CPP):", '<span id="vrp">…</span>', "lrp") + linha("Prescrições vencidas:", '<span id="vpv">…</span>', "lpv") + linha("Processos com apreensões sem registro no SNGB:", '<span id="vsn">…</span>', "lsn"));
		S.hl("#lsi", 3);
		await S.cap("Na aba <b>Análise de Juntadas</b>, a extensão acrescenta as quatro linhas no fim do quadro <b>Para Realizar</b>.", { ms: 4600 });
		$("#vsi").outerHTML = num(32, "vsi");
		$("#vrp").outerHTML = num(26, "vrp");
		$("#vpv").outerHTML = num(27, "vpv");
		$("#vsn").outerHTML = num(14, "vsn");
		S.hl("#lpv", 3);
		await S.cap("Em instantes aparecem os totais. Nas <b>Prescrições vencidas</b>, conta só as <b>sem sentença anotada</b>, <b>agrupadas por processo</b>.", { ms: 4800 });
		S.hl("#lsn", 3);
		await S.cap("<b>Processos com apreensões sem registro no SNGB</b> conta os bens do relatório de mesmo nome (Relatórios Dinâmicos).", { ms: 4800 });
		S.hlOff();
		await S.click("#vsi");
		browser(["*Projudi - Feitos sem infração penal"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalistaEscrivao.do?actionType=pesquisarProcessosSemInfracaoPenal");
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Feitos Ativos Com Pendência De Anotação Da Infração Penal</div>' +
			'<div id="navsi" style="margin:6px 0;font-size:12px">32 registro(s) encontrado(s), exibindo de 1 até 20</div>' +
			'<table class="pj-table"><tr><th>Processo</th><th>Classe Processual (Assunto Principal)</th><th>Dias Paralisado</th></tr>' +
			[0, 1, 2, 3].map((k) => '<tr class="' + (k % 2 ? "alt" : "") + '"><td><a class="link">00' + (49 + k) + '38-1' + k + '.2026.8.16.0001</a></td><td>' + ["Medidas Protetivas (Ameaça)", "Inquérito Policial (Vias de fato)"][k % 2] + "</td><td>" + (44 - k * 7) + "</td></tr>").join("") +
			"</table></div>");
		S.hl("#navsi", 3);
		await S.cap("Clicando no número, abre a lista dos <b>feitos sem infração penal</b>.", { ms: 4200 });
		S.hlOff();
		await S.endCard("Análise de Juntadas → Para Realizar → Feitos sem infração penal → clique no total → lista dos feitos.");
	},
};

// ------------------------------------------------------------------ V73
// Usa o CSS de verdade da extensão (src/visualMesa.css); o HTML dos quadros é
// o mesmo que src/visualMesa.js monta a partir da página do Projudi.
CENAS.V73 = {
	arquivo: "V73-visual-novo-da-mesa-do-analista.mp4",
	titulo: "Visual novo da Mesa do Analista",
	secao: "9.16",
	async run() {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = "../../extensao-preview-documentos/src/visualMesa.css";
		document.head.appendChild(css);
		const ABAS_MESA = ["Início", "Citações e Intimações", "Análise de Juntadas", "Outros Cumprimentos", "Lembretes", "Cumprimentos de Medidas", "Mesa do Escrivão Criminal"];
		const abas = on => '<div id="tabHorz"><ul>' + ABAS_MESA.map(a => '<li class="' + (a === on ? "currentTab" : "") + '"><div class="tabCenter"><a>' + a + "</a></div></li>").join("") + "</ul></div>";
		const linha = (rot, n, urg) => '<tr class="pdp-vm-linha"><td class="label pdp-vm-rotulo">' + rot + '</td><td class="pdp-vm-valor"><a><span class="contador' + (urg ? " urgente" : "") + '">' + n + "</span></a></td></tr>";
		const cartao = (tit, estilo, linhas, o = {}) => '<section class="pdp-vm-cartao pdp-vm-' + estilo + (o.urg ? " pdp-vm-urgente" : "") + (o.largo ? " pdp-vm-largo" : "") + '"><h4 class="pdp-vm-cartao-titulo">' + tit + '</h4><table class="form pdp-vm-tabela"><tbody>' + linhas.join("") + "</tbody></table></section>";
		const cores = '<span class="pdp-vm-cores">Cor: ' + [["projudi", "#f3f3e2", "#63735f"], ["oliva", "#dfe0d2", "#56613c"], ["areia", "#e2d9c6", "#6b5a3a"], ["salvia", "#d8dfd4", "#4a6650"], ["nevoa", "#d9dfe4", "#3e5a6e"], ["escuro", "#2c302b", "#b9c79a"]].map(c => '<button class="pdp-vm-cor" id="cor-' + c[0] + '" style="background:linear-gradient(135deg,' + c[1] + ' 50%,' + c[2] + ' 50%)" aria-pressed="' + (c[0] === "projudi") + '"></button>').join("") + "</span>";
		const mesa = (aba, corpo) => {
			const cor = document.documentElement.getAttribute("data-pdp-vm-cor") || "projudi";
			browser(["*Projudi - Mesa do Analista"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalista.do");
			screen(pjHeader() + '<div class="pj-body" style="padding:10px 18px"><form id="mesaAnalistaForm"><h3 class="pdp-vm-titulo" style="margin:4px 0 0;color:#4b5536;font-size:17px">Mesa do Analista Judiciário ' + cores + "</h3>" + abas(aba) +
				'<div class="masterBlockSubInfoHorz" style="padding:14px"><div class="pdp-vm-painel">' + corpo + "</div></div></form></div>");
			$$(".pdp-vm-cor").forEach(bt => bt.setAttribute("aria-pressed", String(bt.id === "cor-" + cor)));
		};

		// Antes: a tela original, com rótulos à direita e números pequenos.
		browser(["*Projudi - Mesa do Analista"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalista.do");
		const itens = [["Juntadas", 804], ["Retorno de Conclusão", 71], ["Mandados aguardando análise de retorno", 49], ["Cartas Eletrônicas aguardando análise de retorno", 11], ["Multas Fupen vencidas e pendentes de ordenação", 47], ["Processos com suspeita de incompetência - Juiz das Garantias", 45]];
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Mesa do Analista Judiciário</div><div class="pj-tabs">' + ABAS_MESA.map(a => '<span class="pj-tab' + (a === "Análise de Juntadas" ? " on" : "") + '">' + a + "</span>").join("") + "</div>" +
			'<table style="margin-top:10px;font-size:11px"><tr><td style="vertical-align:top;padding-right:60px"><b style="color:#5b6b4a">Com Urgência</b><br><br>Juntadas: <u style="color:red">12</u><br>Retorno de Conclusão: <u style="color:red">11</u></td><td style="vertical-align:top;text-align:right"><b style="color:#5b6b4a">Para Realizar</b><br><br>' +
			itens.map(([n, c]) => "<b>" + n + ":</b> <u>" + c + "</u>").join("<br>") + "</td></tr></table></div>");
		await S.titleCard("VÍDEO V73", "Visual novo da Mesa do Analista", "Os mesmos números e links, organizados em quadros.");
		await S.cap("Assim era a <b>Mesa do Analista</b>: rótulos longos, números pequenos e muito espaço vazio.", { ms: 4200 });

		// Depois: Análise de Juntadas em quadros.
		document.documentElement.classList.add("pdp-vm", "pdp-vm-montado");
		document.documentElement.setAttribute("data-pdp-vm-cor", "projudi");
		mesa("Análise de Juntadas", '<div class="pdp-vm-juntadas"><div class="pdp-vm-col-esq">' +
			cartao("Com Urgência", "blocos", [linha("Juntadas", 12, true), linha("Retorno de Conclusão", 11, true)], { urg: true }) +
			cartao("Para Realizar", "blocos", [linha("Juntadas", 804), linha("Retorno de Conclusão", 71)]) + '</div><div class="pdp-vm-col-dir">' +
			cartao("Retornos de cumprimento", "lista", [linha("Mandados aguardando análise de retorno", 49), linha("Cartas Eletrônicas aguardando análise de retorno", 11), linha("Diligências aguardando retorno", 13)]) +
			cartao("Multas Fupen e custas", "lista", [linha("Multas Fupen vencidas e pendentes de ordenação", 47), linha("Multas Fupen vencidas e pendentes de reenvio ao Fupen", 36), linha("Prestações Pecuniárias em atraso", 8)]) +
			cartao("Outros", "lista", [linha("Autuação da Guia de Execução pendente", 33), linha("Processos com suspeita de incompetência - Juiz das Garantias", 45)]) + "</div></div>");
		await S.cap("Com a extensão, juntadas e conclusões ficam à esquerda, com o <b>urgente</b> em vermelho; os demais assuntos, em <b>quadros</b> à direita.", { ms: 4600 });
		S.hl(".pdp-vm-lista", 2);
		await S.cap("Os demais itens ficam <b>agrupados por assunto</b>. Clicar num número abre a mesma lista de sempre.", { ms: 4400 });
		S.hlOff();

		// Cor
		await S.click("#cor-areia");
		document.documentElement.setAttribute("data-pdp-vm-cor", "areia");
		$$(".pdp-vm-cor").forEach(b => b.setAttribute("aria-pressed", String(b.id === "cor-areia")));
		await S.cap("Nas bolinhas ao lado do título, escolha o tom: <b>Projudi original</b> (padrão), <b>Oliva fosco</b>, <b>Areia</b>, <b>Sálvia</b>, <b>Névoa</b> ou <b>Escuro suave</b>. A escolha fica guardada.", { ms: 5000 });

		// Mesa do Escrivão Criminal
		const atalho = (nome, chips) => '<div class="pdp-vm-atalho"><table><tbody><tr><td><b><label>' + nome + "</label></b>" + (chips || []).map(c => ' <a class="pdp-vm-chip">' + c + "</a>").join("") + "</td></tr></tbody></table></div>";
		const grupo = (t, lista) => '<section class="pdp-vm-cartao pdp-vm-atalhos"><h4 class="pdp-vm-cartao-titulo"><span>' + t + '</span><span class="pdp-vm-qtd">' + lista.length + "</span></h4>" + lista.join("") + "</section>";
		mesa("Mesa do Escrivão Criminal", '<div class="pdp-vm-escrivao"><div class="pdp-vm-barra"><span id="busca-atalho" style="display:inline-block;width:260px;min-height:18px;padding:6px 10px;border:1px solid var(--vm-linha);border-radius:6px;background:#fff;font-size:13px"></span><span class="pdp-vm-contagem">35 atalhos em 7 grupos</span></div><div class="pdp-vm-colunas">' +
			grupo("Réu preso e prisões", [atalho("Feitos de réu preso", ["Sem sentença anotada", "Todos"]), atalho("Flagrantes em andamento"), atalho("Monitoração Eletrônica", ["Expiradas", "A Expirar", "Ativas"])]) +
			grupo("Prazos vencidos e atrasos", [atalho("Mandados com prazo vencido"), atalho("Prescrições", ["Vencidas", "A vencer"]), atalho("Fianças com prazo excedido")]) +
			grupo("Bens, fianças e valores", [atalho("Apreensões em aberto"), atalho("Fianças não levantadas"), atalho("Multa do FUPEN")]) + "</div></div>");
		await S.cap("Na <b>Mesa do Escrivão Criminal</b>, os atalhos ficam separados por assunto, e as opções entre colchetes viram botõezinhos.", { ms: 5000 });
		await S.type("#busca-atalho", "fiança");
		$$(".pdp-vm-atalho").forEach(a => { if (!/fian/i.test(a.textContent)) a.setAttribute("data-pdp-vm-oculta", ""); });
		$$(".pdp-vm-atalhos").forEach(c => { if (!c.querySelector(".pdp-vm-atalho:not([data-pdp-vm-oculta])")) c.setAttribute("data-pdp-vm-oculta", ""); });
		$$(".pdp-vm-atalhos").forEach(c => { c.querySelector(".pdp-vm-qtd").textContent = String(c.querySelectorAll(".pdp-vm-atalho:not([data-pdp-vm-oculta])").length); });
		$(".pdp-vm-contagem").textContent = "2 atalho(s) encontrado(s)";
		await S.cap("Em <b>Procurar atalho</b>, digite parte do nome para achar o atalho na hora.", { ms: 4200 });
		await S.endCard("Mesa do Analista → quadros por assunto → mesma lista de sempre ao clicar. Cor: bolinhas ao lado do título ou Menu.");
	},
};

// ------------------------------------------------------------------ V74
// Usa o CSS de verdade da extensão (src/conclusoesPorJuiz.css); o HTML dos
// cards é o mesmo que src/conclusoesPorJuiz.js monta. Nomes fictícios.
CENAS.V74 = {
	arquivo: "V74-conclusoes-por-juiz.mp4",
	titulo: "Conclusões por juiz",
	secao: "9.17",
	async run() {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = "../../extensao-preview-documentos/src/conclusoesPorJuiz.css";
		document.head.appendChild(css);
		const COR_TIPO = { "SENTENÇA": "#3b82f6", "DECISÃO": "#f59e0b", "DESPACHO": "#10b981" };
		const JUIZES = [
			["Rafael Tavares Neto", "RN", "#d97706", [["DESPACHO", 4], ["DECISÃO", 1]], [0, 0, 3]],
			["Fernanda Souza Prado", "FP", "#0d9488", [["SENTENÇA", 9]], [1, 2, 6]],
			["Carlos Eduardo Lima", "CL", "#7c3aed", [["DECISÃO", 14], ["SENTENÇA", 3]], [4, 5, 10]],
			["Ana Beatriz Moreira", "AM", "#2563eb", [["SENTENÇA", 18], ["DECISÃO", 6], ["DESPACHO", 2]], [2, 0, 20]],
		];
		const linhas = [];
		JUIZES.forEach(([nome, , , tipos]) => tipos.forEach(([t, n]) => { for (let k = 0; k < Math.min(n, 2); k++) linhas.push([nome, t]); }));
		const tabela = '<table class="pj-table" id="lista"><tr><th>Analisar</th><th>Dt. Remessa</th><th>Processo</th><th>Tipo de conclusão</th><th>Responsável</th></tr>' +
			linhas.map((l, i) => '<tr class="' + (i % 2 ? "alt" : "") + '" data-j="' + l[0] + '" data-t="' + l[1] + '"><td><a class="link">Analisar</a></td><td>' + String(10 + (i % 18)).padStart(2, "0") + '/10/2026</td><td><a class="link">00' + (31 + i) + "27-4" + (i % 10) + '.2026.8.16.0001</a></td><td>' + l[1] + "</td><td>" + l[0] + "</td></tr>").join("") + "</table>";
		browser(["*Projudi - Conclusões"], "https://projudi.tjpr.jus.br/projudi/processo/conclusao.do");
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Conclusões</div><div id="slot"></div>' +
			'<div style="margin:6px 0;font-size:12px">Todas as conclusões em uma única página: 57 registro(s).</div>' + tabela + "</div>");
		await S.titleCard("VÍDEO V74", "Conclusões por juiz", "Total de conclusões de cada juiz, separado por tipo.");
		await S.cap("Na lista <b>Conclusões</b>, era preciso contar linha por linha para saber quantas conclusões há com cada juiz.", { ms: 4200 });

		const ponto = (t) => '<i class="pdp-cpj-ponto" style="background:' + COR_TIPO[t] + '"></i>';
		const PRESO = '<svg width="11" height="11" viewBox="0 0 12 12" style="vertical-align:-1px"><rect x="1" y="1" width="10" height="10" fill="#555"/><path d="M3 1v10M6 1v10M9 1v10" stroke="#ddd" stroke-width="1"/></svg>';
		const marcas = (m) => '<div class="pdp-cpj-marcas">' + (m[0] ? '<button type="button" class="pdp-cpj-marca pdp-cpj-marca-atraso">⏱ ' + m[0] + "</button>" : "") +
			(m[1] ? '<button type="button" class="pdp-cpj-marca pdp-cpj-marca-preso">' + PRESO + m[1] + "</button>" : "") + "</div>";
		const card = ([nome, , cor, tipos, m]) => {
			const tot = tipos.reduce((a, b) => a + b[1], 0);
			return '<article class="pdp-cpj-card" data-j="' + nome + '" style="--pdp-cpj-cor:' + cor + '"><button type="button" class="pdp-cpj-cab"><span class="pdp-cpj-nome">' + nome + '</span><span class="pdp-cpj-total"><strong>' + tot + "</strong><small>conclusões</small></span></button>" +
				'<div class="pdp-cpj-barra">' + tipos.map(([t, n]) => '<span class="pdp-cpj-seg" style="width:' + (n / tot) * 100 + "%;background:" + COR_TIPO[t] + '"></span>').join("") + "</div>" +
				'<ul class="pdp-cpj-tipos">' + tipos.map(([t, n]) => '<li><button type="button" class="pdp-cpj-tipo" data-t="' + t + '">' + ponto(t) + '<span class="pdp-cpj-tipo-nome">' + t + '</span><span class="pdp-cpj-tipo-pct">' + Math.round((n / tot) * 100) + '%</span><span class="pdp-cpj-tipo-n">' + n + "</span></button></li>").join("") + "</ul>" + (m[0] || m[1] ? marcas(m) : "") + "</article>";
		};
		$("#slot").innerHTML = '<section class="pdp-cpj" id="pdp-conclusoes-juiz"><div class="pdp-cpj-topo"><div class="pdp-cpj-titulo"><span class="pdp-cpj-titulo-texto">Conclusões por juiz</span><span class="pdp-cpj-geral">57 conclusões</span></div>' +
			'<div class="pdp-cpj-resumo">' + [["SENTENÇA", 30], ["DECISÃO", 21], ["DESPACHO", 6]].map(([t, n]) => '<button type="button" class="pdp-cpj-chip" data-t="' + t + '" style="--pdp-cpj-chip-cor:' + COR_TIPO[t] + '">' + t + " · " + n + "</button>").join("") + '</div><span id="slot-limpar"></span><button type="button" class="pdp-cpj-copiar" id="copiar">📋 Copiar resumo</button></div>' +
			'<div class="pdp-cpj-grade">' + JUIZES.map(card).join("") + "</div></section>";
		S.hl("#pdp-conclusoes-juiz", 4);
		await S.cap("A extensão mostra, acima da tabela, um <b>card para cada juiz</b> com o total de conclusões dele.", { ms: 4600 });
		S.hl(".pdp-cpj-card .pdp-cpj-tipos", 4);
		await S.cap("Dentro do card, o total e a porcentagem de cada <b>tipo de conclusão</b>: Sentença, Decisão, Despacho…", { ms: 4600 });
		S.hlOff();
		S.hl(".pdp-cpj-card:nth-child(3) .pdp-cpj-marcas", 4);
		await S.cap("No pé do card: <b>⏱</b> conclusões há mais de <b>120 dias</b>, e o símbolo de <b>réu preso</b> do Projudi, com quantas são de réu preso.", { ms: 5200 });
		S.hlOff();
		const alvo = '.pdp-cpj-card[data-j="Carlos Eduardo Lima"] .pdp-cpj-tipo[data-t="DECISÃO"]';
		await S.click(alvo);
		$(alvo).classList.add("pdp-cpj-tipo-ativo");
		$$(".pdp-cpj-card").forEach((c) => c.classList.add(c.dataset.j === "Carlos Eduardo Lima" ? "pdp-cpj-ativo" : "pdp-cpj-apagado"));
		$("#slot-limpar").outerHTML = '<button type="button" class="pdp-cpj-limpar" id="limpar">Mostrar todas</button>';
		$$("#lista tr[data-j]").forEach((tr) => { if (!(tr.dataset.j === "Carlos Eduardo Lima" && tr.dataset.t === "DECISÃO")) tr.style.display = "none"; });
		await S.cap("Clique num tipo para ver na tabela <b>só aquelas conclusões</b> daquele juiz. Clicando no nome, aparecem todas as dele.", { ms: 5000 });
		await S.click("#limpar");
		$$("#lista tr[data-j]").forEach((tr) => { tr.style.display = ""; });
		$$(".pdp-cpj-card").forEach((c) => c.classList.remove("pdp-cpj-ativo", "pdp-cpj-apagado"));
		$$(".pdp-cpj-tipo-ativo").forEach((b) => b.classList.remove("pdp-cpj-tipo-ativo"));
		$("#limpar").style.display = "none";
		await S.cap("Em <b>Mostrar todas</b>, a lista volta inteira. Até lá, o filtro fica guardado, mesmo recarregando a lista.", { ms: 4200 });
		const chip = '.pdp-cpj-chip[data-t="SENTENÇA"]';
		await S.click(chip);
		$(chip).classList.add("pdp-cpj-chip-ativo");
		$$(".pdp-cpj-card").forEach((c) => { if (!c.querySelector('.pdp-cpj-tipo[data-t="SENTENÇA"]')) c.classList.add("pdp-cpj-apagado"); });
		$$('.pdp-cpj-tipo[data-t="SENTENÇA"]').forEach((b) => b.classList.add("pdp-cpj-tipo-ativo"));
		$("#limpar").style.display = "";
		$$("#lista tr[data-j]").forEach((tr) => { if (tr.dataset.t !== "SENTENÇA") tr.style.display = "none"; });
		await S.cap("As etiquetas de tipo do alto também filtram: <b>SENTENÇA · 30</b> mostra todas as sentenças, de todos os juízes.", { ms: 5000 });
		await S.click("#limpar");
		$(chip).classList.remove("pdp-cpj-chip-ativo");
		$$(".pdp-cpj-card").forEach((c) => c.classList.remove("pdp-cpj-apagado"));
		$$(".pdp-cpj-tipo-ativo").forEach((b) => b.classList.remove("pdp-cpj-tipo-ativo"));
		$$("#lista tr[data-j]").forEach((tr) => { tr.style.display = ""; });
		$("#limpar").style.display = "none";
		await S.click("#copiar");
		$("#copiar").textContent = "✓ Copiado";
		await S.cap("<b>📋 Copiar resumo</b> copia os totais de cada juiz em texto, para colar num e-mail.", { ms: 4200 });
		await S.endCard("Conclusões → cards por juiz → total por tipo → clique para ver só aquelas conclusões.");
	},
};

// ------------------------------------------------------------------ V75
// Usa o CSS de verdade da extensão (src/totaisJuntadasPorTipo.css); o HTML
// dos cards é o mesmo que src/totaisJuntadasPorTipo.js monta.
CENAS.V75 = {
	arquivo: "V75-totais-de-juntadas-por-tipo.mp4",
	titulo: "Totais de juntadas por tipo na Análise de Juntadas",
	secao: "9.18",
	async run() {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = "../../extensao-preview-documentos/src/totaisJuntadasPorTipo.css";
		document.head.appendChild(css);
		const CORES = ["#63735f", "#9a6a2f", "#4f6d7a", "#a0522d"];
		const tipos = ["JUNTADA DE MANIFESTAÇÃO", "JUNTADA DE RESPOSTA DE OFÍCIO", "JUNTADA DE MANIFESTAÇÃO", "JUNTADA DE CERTIDÃO", "JUNTADA DE RESPOSTA DE OFÍCIO", "JUNTADA DE MANIFESTAÇÃO"];
		const curto = { "JUNTADA DE MANIFESTAÇÃO": "Manifestação", "JUNTADA DE RESPOSTA DE OFÍCIO": "Resposta de ofício", "JUNTADA DE CERTIDÃO": "Certidão" };
		telaLista("Análise de Juntadas", { col: "Tipo de Documento", rows: LISTA.map((r, i) => Object.assign({}, r, { d: "<b>" + tipos[i] + "</b>" })), pag: "Todas as juntadas em uma única página: 6 registro(s)." });
		$$("#lista tr[data-i]").forEach((tr) => tr.setAttribute("data-tipo", tipos[+tr.getAttribute("data-i")]));
		const contagem = {};
		tipos.forEach((t) => (contagem[t] = (contagem[t] || 0) + 1));
		const ordem = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a] || a.localeCompare(b));
		const card = (k, t, ativo) => {
			const n = contagem[t], pct = Math.round((n / tipos.length) * 100);
			return '<button type="button" id="c-' + k + '" class="pdp-jtipo-card' + (ativo === t ? " pdp-jtipo-ativo" : ativo ? " pdp-jtipo-apagado" : "") + '" style="--pdp-jtipo-cor:' + CORES[k] + '">' +
				'<span class="pdp-jtipo-cab"><strong class="pdp-jtipo-total">' + n + '</strong><span class="pdp-jtipo-nome">' + curto[t] + "</span></span>" +
				'<span class="pdp-jtipo-pct">' + pct + "% do total</span></button>";
		};
		const painel = (ativo, config) => {
			$("#slot-legenda").innerHTML = '<section id="pdp-juntadas-tipo" class="pdp-jtipo"><div class="pdp-jtipo-topo"><div class="pdp-jtipo-titulo"><span class="pdp-jtipo-titulo-texto">Juntadas por tipo</span><span class="pdp-jtipo-geral">' +
				tipos.length + " juntadas · " + ordem.length + " tipos" + (ativo ? " · mostrando " + contagem[ativo] + " de " + tipos.length : "") + "</span></div>" +
				'<span class="pdp-jtipo-dica">' + (ativo ? "Filtrando: " + ativo : "Clique num card para ver só aquele tipo na lista.") + "</span>" +
				(ativo ? '<button type="button" id="limpar" class="pdp-jtipo-limpar">Mostrar todas</button>' : "") +
				'<button type="button" id="engrenagem" class="pdp-jtipo-engrenagem">⚙ Personalizar</button></div>' +
				'<div class="pdp-jtipo-grade pdp-jtipo-uma-linha" style="--pdp-jtipo-colunas:3">' + ordem.map((t, k) => card(k, t, ativo)).join("") + "</div>" +
				(config ? '<div class="pdp-jtipo-config"><div class="pdp-jtipo-config-titulo">Personalizar os cards (fica salvo para as próximas vezes)</div>' +
					'<label class="pdp-jtipo-config-linha">Quantos cards mostrar por padrão: <span class="pdp-jtipo-config-numero" id="limite" style="display:inline-block;min-height:20px"></span><span class="pdp-jtipo-config-ajuda"> (vazio = todos; os maiores vêm primeiro)</span></label>' +
					'<div class="pdp-jtipo-config-linha">Tipos mostrados por padrão: <label class="pdp-jtipo-config-opcao"><input type="radio" name="m" checked> todos os tipos</label><label class="pdp-jtipo-config-opcao"><input type="radio" name="m"> só os marcados abaixo</label></div>' +
					'<div class="pdp-jtipo-config-acoes"><button type="button" id="salvar" class="pdp-jtipo-salvar">Salvar</button><button type="button" class="pdp-jtipo-limpar">Cancelar</button><button type="button" class="pdp-jtipo-link">Voltar ao padrão (10 maiores)</button></div></div>' : "") +
				"</section>";
			$$("#lista tr[data-i]").forEach((tr) => (tr.style.display = !ativo || tr.getAttribute("data-tipo") === ativo ? "" : "none"));
		};
		await S.titleCard("VÍDEO V75", "Totais de juntadas por tipo", "Um card por tipo de documento; clique para ver só aquele tipo.");
		painel(null);
		S.hl("#pdp-juntadas-tipo", 3);
		await S.cap("Acima da lista da <b>Análise de Juntadas</b>, a extensão mostra um card para cada <b>tipo de documento</b>, com o total e a <b>porcentagem</b>.", { ms: 4800 });
		S.hlOff();
		await S.click("#c-1");
		painel(ordem[1]);
		await S.cap("Clicando num card, a lista passa a mostrar <b>só as juntadas daquele tipo</b>. As caixas das escondidas são desmarcadas.", { ms: 4800 });
		await S.click("#limpar");
		painel(null);
		await S.cap("Para ver todas de novo, clique em <b>Mostrar todas</b> (ou de novo no card destacado).", { ms: 4000 });
		await S.click("#engrenagem");
		painel(null, true);
		await S.type("#limite", "8");
		await S.cap("Em <b>⚙ Personalizar</b>, escolha <b>quantos cards</b> e <b>quais tipos</b> aparecem por padrão. Os demais ficam em <b>+ N tipos</b>.", { ms: 5000 });
		await S.endCard("Análise de Juntadas → card do tipo → só as juntadas daquele tipo → Mostrar todas. ⚙ Personalizar: quantos e quais tipos.");
	},
};

// ------------------------------------------------------------------ V76
// Usa o CSS de verdade da extensão (src/dispensaPorTipoJuntada.css); o HTML
// do quadro é o mesmo que src/dispensaPorTipoJuntada.js monta.
CENAS.V76 = {
	arquivo: "V76-dispensa-rapida-por-tipo-na-analise-de-juntadas.mp4",
	titulo: "Dispensa rápida por tipo na Análise de Juntadas",
	secao: "9.19",
	async run() {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = "../../extensao-preview-documentos/src/dispensaPorTipoJuntada.css";
		document.head.appendChild(css);
		const card = (nome, total, id, cor) => '<div class="pdp-dpt-card" id="' + id + '" style="--cor:' + cor + '"><button class="pdp-dpt-acao" type="button"><span class="pdp-dpt-total">' + total + '</span><span class="pdp-dpt-nome">' + nome + '</span></button><button class="pdp-dpt-tirar" type="button">×</button></div>';
		const juntadas = [
			["0012443-52.2026.8.16.0033", "JUNTADA DE ANOTAÇÃO DE DISTRIBUIÇÃO", "10/11/2026 12:56"],
			["0004118-20.2025.8.16.0033", "JUNTADA DE MANIFESTAÇÃO", "10/11/2026 14:02"],
			["0012580-34.2026.8.16.0033", "JUNTADA DE ANOTAÇÃO DE DISTRIBUIÇÃO", "11/11/2026 17:27"],
			["0009921-07.2024.8.16.0033", "JUNTADA DE CERTIDÃO", "11/11/2026 09:40"],
			["0012525-83.2026.8.16.0033", "JUNTADA DE ANOTAÇÃO DE DISTRIBUIÇÃO", "11/11/2026 15:25"],
		];
		const tabela = (lista) => '<table class="pj-table" id="tab"><tr><th>☐</th><th>Processo</th><th>Tipo de Documento</th><th>Data de Envio</th></tr>' +
			lista.map((j, k) => '<tr class="' + (k % 2 ? "alt" : "") + '"><td>☐</td><td><a class="link">' + j[0] + "</a></td><td><b>" + j[1] + "</b></td><td>" + j[2] + "</td></tr>").join("") + "</table>";
		const tela = (lista, quadro) => {
			browser(["*Projudi - Análise de Juntadas"], "https://projudi.tjpr.jus.br/projudi/processo/analisarJuntada.do?actionType=listar");
			screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Análise de Juntadas</div>' + (quadro || "") +
				'<fieldset class="pj-fieldset"><table class="pj-form"><tr><td class="l">Tipo Movimento:</td><td><span class="pj-input">Todos</span></td></tr></table></fieldset>' +
				tabela(lista) + '<div style="margin-top:8px"><span class="x-btn small">Análise Múltipla</span> <span class="x-btn small">Analisar</span> <span class="x-btn small">Dispensar</span></div></div>');
		};
		const quadro = (cards, aviso) => '<div class="pdp-dpt" id="pdp-dispensa-tipo"><div class="pdp-dpt-topo"><span class="pdp-dpt-titulo">Dispensa rápida por tipo</span><button class="pdp-dpt-mais" id="mais" type="button">+ Preferência</button></div><div class="pdp-dpt-cards">' + cards + "</div>" +
			(aviso ? '<div class="pdp-dpt-aviso" id="aviso">' + aviso + "</div>" : "") + "</div>";

		tela(juntadas);
		await S.titleCard("VÍDEO V76", "Dispensa rápida por tipo", "Dispense de uma vez todas as juntadas de um mesmo tipo, como as anotações de distribuição.");
		await S.cap("Na <b>Análise de Juntadas</b>, dispensar um tipo de juntada exigia filtrar, marcar uma a uma e clicar em <b>Dispensar</b>.", { ms: 4600 });
		tela(juntadas, quadro('<span class="pdp-dpt-vazio">Nenhuma preferência ainda. Clique em + Preferência e escolha o tipo de juntada que quer dispensar com um clique.</span>'));
		S.hl("#pdp-dispensa-tipo", 3);
		await S.cap("Agora, abaixo do título, aparece o quadro <b>Dispensa rápida por tipo</b>. Ele vem vazio: você cria as preferências que quiser.", { ms: 4800 });
		S.hlOff();
		await S.click("#mais");
		document.querySelector(".pdp-dpt-topo").insertAdjacentHTML("beforeend", '<span class="pdp-dpt-escolha" id="esc"><select><option>JUNTADA DE ANOTAÇÃO DE DISTRIBUIÇÃO (3)</option><option>JUNTADA DE CERTIDÃO (23)</option></select><button type="button" id="acr">Acrescentar</button><button type="button">Cancelar</button></span>');
		await S.cap("Em <b>+ Preferência</b>, escolha o tipo de juntada e clique em <b>Acrescentar</b>. O <b>×</b> tira uma preferência.", { ms: 4400 });
		await S.click("#acr");
		document.getElementById("esc").remove();
		document.querySelector(".pdp-dpt-cards").innerHTML = card("Juntada de anotação de distribuição", 3, "c1", "#526b32") + card("Juntada de certidão", 23, "c2", "#2f6f8f") + card("Juntada de manifestação", 92, "c3", "#a0522d");
		await S.cap("Cada preferência mostra o total do tipo, com uma cor própria. Só aparecem as que têm juntadas na lista.", { ms: 4600 });
		await sleep(800);
		await S.click("#c1 .pdp-dpt-acao");
		await S.cap("Clique na preferência: a extensão pergunta se deve dispensar as <b>3</b> juntadas do tipo. Confirme com <b>OK</b>.", { ms: 4400 });
		document.getElementById("c1").classList.add("pdp-dpt-card-andamento");
		document.getElementById("c1").insertAdjacentHTML("beforeend", '<span class="pdp-dpt-barra" style="width:66%"></span>');
		document.getElementById("pdp-dispensa-tipo").insertAdjacentHTML("beforeend", '<div class="pdp-dpt-aviso" id="aviso">Dispensando as juntadas do tipo Juntada de anotação de distribuição… 2 dispensada(s).</div>');
		await S.cap("Sem você ver, ela filtra pelo tipo, marca só as juntadas dele e clica em <b>Dispensar</b>, até não sobrar nenhuma.", { ms: 4800 });
		tela(juntadas.filter((j) => !/DISTRIBUI/.test(j[1])), quadro(card("Juntada de certidão", 23, "c2", "#2f6f8f") + card("Juntada de manifestação", 92, "c3", "#a0522d") + '<span class="pdp-dpt-zeradas">+1 sem juntadas agora</span>', "3 juntada(s) do tipo Juntada de anotação de distribuição dispensada(s)."));
		S.hl("#aviso", 3);
		await S.cap("No fim, a lista é atualizada e o quadro mostra quantas foram dispensadas. A preferência zerada sai de vista até haver juntadas de novo.", { ms: 5000 });
		S.hlOff();
		await S.endCard("Análise de Juntadas → Dispensa rápida por tipo → + Preferência → clique na preferência → OK.");
	},
};

// ------------------------------------------------------------------ V77
CENAS.V77 = {
	arquivo: "V77-audiencias-pendentes-na-analise-de-juntadas.mp4",
	titulo: "Quadro Audiências na Análise de Juntadas",
	secao: "9.20",
	async run() {
		browser(["*Projudi - Mesa do Analista"], "https://projudi.tjpr.jus.br/projudi/usuario/mesaAnalista.do?actionType=listaAnaliseJuntadas");
		const linha = (rot, val, id) => '<tr' + (id ? ' id="' + id + '"' : "") + '><td class="l" style="width:220px">' + rot + "</td><td>" + val + "</td></tr>";
		const num = (n, id) => '<a class="link" ' + (id ? 'id="' + id + '" ' : "") + 'style="font-weight:bold"><u>' + n + "</u></a>";
		const abas = ["Início", "Citações e Intimações", "Análise de Juntadas", "Outros Cumprimentos", "Lembretes", "Cumprimentos de Medidas"]
			.map((a) => '<span style="display:inline-block;padding:3px 8px;margin-right:2px;border:1px solid #9a9;border-bottom:0;border-radius:4px 4px 0 0;font-size:12px;' + (a === "Análise de Juntadas" ? "background:#fff;font-weight:bold" : "background:#e4ead8") + '">' + a + "</span>").join("");
		screen(pjHeader() + '<div class="pj-body" style="position:relative"><div class="pj-h2">Mesa do Analista Judiciário</div><div>' + abas + "</div>" +
			'<fieldset class="pj-fieldset"><legend>Para Realizar</legend><table class="pj-form" id="realizar">' +
			linha("Juntadas:", num(804)) +
			linha("Retorno de Conclusão:", num(71)) +
			linha("Mandados aguardando análise de retorno:", num(49)) +
			linha("Prestações Pecuniárias em atraso:", num(8)) +
			"</table></fieldset>" +
			'<fieldset class="pj-fieldset" id="quadroAud" style="display:none;border-color:#dfbd83;background:linear-gradient(#f6e6c6,#fff 40px)"><legend style="color:#9a5b06">Audiências</legend><table class="pj-form" id="aud"></table></fieldset></div>');
		await S.titleCard("VÍDEO V77", "Quadro Audiências", "Pendentes, para hoje e futuras (com réu preso) na Análise de Juntadas.");
		await S.cap("No Projudi, as <b>audiências pendentes</b>, <b>de hoje</b> e <b>futuras</b> só aparecem em <b>Audiências → Listagem</b> ou <b>Buscar Pauta</b>, pesquisando.", { ms: 4800 });
		$("#quadroAud").style.display = "";
		$("#aud").insertAdjacentHTML("beforeend", linha("<b>Pendentes:</b>", num(7, "vap") + '<span id="dap" style="margin-left:10px;font-size:11px;color:#555"><b style="color:#d00000">2 com réu preso</b> · 2 há mais de 30 dias · mais antiga: 06/10/2026 (71 dias)</span>', "lap") + linha("<b>Para hoje:</b>", num(3, "vah"), "lah") +
			linha("<b>Próximos 7 dias:</b>", num(4, "vas") + '<span style="margin-left:10px;font-size:11px;color:#d00000;font-weight:bold">3 com réu preso</span>', "las") +
			linha("<b>Futuras (todas):</b>", num(581, "vaf") + '<span style="margin-left:10px;font-size:11px;color:#555">mais antiga: 16/02/2028 · daqui a 14 meses · <u>0009289-94.2024.8.16.0033</u></span>', "laf") + linha("<b>Futuras (réu preso):</b>", '<a class="link" style="font-weight:bold;color:#d00000"><u>28</u></a>', "lafp"));
		S.hl("#quadroAud", 3);
		await S.cap("Na aba <b>Análise de Juntadas</b>, a extensão cria o quadro <b>Audiências</b>, logo abaixo do <b>Para Realizar</b> — cada número só aparece quando há pelo menos uma.", { ms: 5200 });
		S.hlOff();
		S.hl("#lap", 3);
		await S.cap("Nas pendentes, também quantas são de <b>réu preso</b> (em vermelho), quantas passam de <b>30 dias</b> e a <b>mais antiga</b>.", { ms: 5000 });
		S.hlOff();
		S.hl("#las", 3);
		await S.cap("<b>Próximos 7 dias</b>: as audiências de amanhã até daqui a uma semana, com quantas são de <b>réu preso</b>.", { ms: 4600 });
		S.hlOff();
		S.hl("#laf", 3);
		await S.cap("<b>Futuras</b>: as não movimentadas de amanhã em diante (Buscar Pauta). O de <b>réu preso</b> aparece quando todas as páginas são lidas.", { ms: 5400 });
		S.hlOff();
		await S.move("#vap");
		const r = $("#vap").getBoundingClientRect();
		const linhasJ = [["0006201-77.2026.8.16.0033", "27/07/2026 09:20", "108 dias", "Exame de Insanidade Mental", true], ["0002236-91.2026.8.16.0033", "18/08/2026 08:00", "86 dias", "Exame de Insanidade Mental", false], ["0001219-54.2025.8.16.0033", "06/10/2026 13:00", "37 dias", "Audiência Preliminar", false], ["0012415-55.2024.8.16.0033", "06/11/2026 13:00", "6 dias", "Audiência Preliminar", true]];
		document.body.insertAdjacentHTML("beforeend", '<div id="jan" style="position:fixed;left:' + r.left + "px;top:" + (r.bottom + 6) + 'px;background:#fff;border:1px solid #b9bfa8;border-radius:6px;box-shadow:0 6px 22px rgba(0,0,0,.22);font:12px Arial;z-index:50">' +
			'<div style="padding:6px 10px;font-weight:bold;background:#eef0e4">Audiências pendentes (7)</div><table style="border-collapse:collapse">' +
			'<tr style="color:#555;font-size:11px"><th style="padding:3px 8px;text-align:left">Processo</th><th style="padding:3px 8px;text-align:left">Data</th><th style="padding:3px 8px;text-align:left">Atraso</th><th style="padding:3px 8px;text-align:left">Tipo</th><th style="padding:3px 8px;text-align:left">Réu</th></tr>' +
			linhasJ.map((l) => '<tr><td style="padding:3px 8px"><u>' + l[0] + '</u></td><td style="padding:3px 8px">' + l[1] + '</td><td style="padding:3px 8px;' + (parseInt(l[2]) > 30 ? "color:#d00000;font-weight:bold" : "") + '">' + l[2] + '</td><td style="padding:3px 8px">' + l[3] + '</td><td style="padding:3px 8px">' + (l[4] ? '<span style="background:#fde2e2;color:#b00000;border-radius:9px;padding:0 6px;font-weight:bold;font-size:11px">Réu preso</span>' : "") + "</td></tr>").join("") +
			"</table></div>");
		await S.cap("Pousando o mouse no número, abre a <b>lista das audiências</b>: processo, data, dias de atraso, tipo e <b>réu preso</b>. A lista mostra 10; role para ver as demais.", { ms: 5200 });
		$("#jan").remove();
		await S.click("#vap");
		browser(["*Projudi - Listagem de Audiências"], "https://projudi.tjpr.jus.br/projudi/audiencia/busca.do?actionType=listar");
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Listagem de Audiências</div>' +
			'<fieldset class="pj-fieldset"><table class="pj-form"><tr><td class="l">Situação da Audiência:</td><td>○ Para Hoje &nbsp; <span style="background:#fff8d8">◉ Pendentes</span> &nbsp; ○ Movimentadas Hoje &nbsp; ○ Para a data</td></tr>' +
			'<tr><td class="l">Local da Audiência:</td><td>Vara Criminal</td></tr></table></fieldset>' +
			'<div id="navap" style="margin:6px 0;font-size:12px">24 registro(s) encontrado(s), exibindo de 1 até 20</div>' +
			'<table class="pj-table"><tr><th>Processo/Recurso</th><th>Data</th><th>Tipo da Audiência</th><th>Situação da Audiência</th></tr>' +
			[0, 1, 2, 3].map((k) => '<tr class="' + (k % 2 ? "alt" : "") + '"><td><a class="link">000' + (62 + k) + '1-7' + k + '.2026.8.16.0001</a></td><td>' + ["27/07/2026 09:20", "18/08/2026 08:00", "28/08/2026 08:50", "22/09/2026 09:40"][k] + "</td><td>" + ["Audiência de Instrução e Julgamento", "Audiência de Custódia"][k % 2] + '</td><td><a class="link">DESIGNADA</a></td></tr>').join("") +
			"</table></div>");
		S.hl("#navap", 3);
		await S.cap("Clicando no número, abre a <b>Listagem de Audiências</b> já pesquisada em <b>Pendentes</b>.", { ms: 4600 });
		S.hlOff();
		await S.endCard("Análise de Juntadas → quadro Audiências → mouse no número (lista) ou clique (tela do Projudi já pesquisada).");
	},
};

// ------------------------------------------------------------------ V78
CENAS.V78 = {
	arquivo: "V78-dias-de-atraso-na-listagem-de-audiencias.mp4",
	titulo: "Dias de atraso na Listagem de Audiências",
	secao: "9.18",
	async run() {
		browser(["*Projudi - Listagem de Audiências"], "https://projudi.tjpr.jus.br/projudi/audiencia/busca.do?actionType=listar");
		const dados = [["0006201-77.2026.8.16.0033", "27/07/2026 09:20", 108, "Exame de Insanidade Mental"], ["0002236-91.2026.8.16.0033", "18/08/2026 08:00", 86, "Exame de Insanidade Mental"], ["0001219-54.2025.8.16.0033", "06/10/2026 13:00", 37, "Audiência Preliminar"], ["0010645-90.2025.8.16.0033", "23/10/2026 14:45", 20, "Audiência Preliminar"], ["0012415-55.2024.8.16.0033", "06/11/2026 13:00", 6, "Audiência Preliminar"]];
		screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Listagem de Audiências</div>' +
			'<fieldset class="pj-fieldset"><table class="pj-form"><tr><td class="l">Situação da Audiência:</td><td>○ Para Hoje &nbsp; ◉ Pendentes &nbsp; ○ Movimentadas Hoje &nbsp; ○ Para a data</td></tr></table></fieldset>' +
			'<div id="nav" style="margin:6px 0;font-size:12px">24 registro(s) encontrado(s), exibindo de 1 até 20</div>' +
			'<table class="pj-table" id="tab"><tr id="cab"><th>Processo/Recurso</th><th id="thData">Data</th><th>Tipo da Audiência</th><th>Situação da Audiência</th></tr>' +
			dados.map((l, k) => '<tr class="' + (k % 2 ? "alt" : "") + '"><td><a class="link">' + l[0] + '</a></td><td class="d">' + l[1] + "</td><td>" + l[3] + '</td><td><a class="link">DESIGNADA</a></td></tr>').join("") +
			"</table></div>");
		await S.titleCard("VÍDEO V78", "Dias de atraso nas audiências pendentes", "Coluna Atraso e Listagem de Audiências numa página só.");
		await S.cap("Na <b>Listagem de Audiências</b> pesquisada em <b>Pendentes</b>, o Projudi mostra só a data de cada audiência.", { ms: 4400 });
		$("#nav").textContent = "Todas as audiências em uma única página: 24 registro(s) (2 páginas do Projudi reunidas).";
		S.hl("#nav", 3);
		await S.cap("Com <b>Listas em uma única página</b>, as audiências de todas as páginas vêm na mesma tela.", { ms: 4400 });
		S.hlOff();
		$("#thData").insertAdjacentHTML("afterend", '<th id="thAtraso">Atraso</th>');
		document.querySelectorAll("#tab td.d").forEach((td, k) => {
			const n = dados[k][2];
			td.insertAdjacentHTML("afterend", '<td style="text-align:center;' + (n > 30 ? "color:#c00000;font-weight:bold;background:#fdeaea" : "color:#444") + '">' + n + " dias</td>");
		});
		S.hl("#thAtraso", 3);
		await S.cap("A extensão acrescenta a coluna <b>Atraso</b>: os dias desde a data da audiência.", { ms: 4400 });
		await S.cap("As pendentes há <b>mais de 30 dias</b> ficam em destaque, em vermelho.", { ms: 4200 });
		S.hlOff();
		await S.endCard("Audiências → Listagem → Pendentes → coluna Atraso (mais de 30 dias em destaque).");
	},
};


CENAS.V79 = {
 arquivo: "V79-atalho-movimentar-no-evento.mp4",
 titulo: "Atalho Movimentar no evento",
 secao: "7.7",
 async run() {
  browser(["Projudi - Movimentações"], "https://projudi.tjpr.jus.br/projudi/");
  screen(pjHeader() + '<div class="pj-body"><div class="pj-h2">Movimentações</div><table class="pj-table"><tr><th>Seq.</th><th>Evento</th></tr><tr><td>9</td><td><button id="atalho">…</button> PROFERIDO DESPACHO DE MERO EXPEDIENTE<div id="opcoes" style="display:none;padding:10px 0"><button>Concluso</button> <button>Remessa</button> <button id="ordenar">Ordenações</button> <button>Int. Partes</button> <button>Outras</button> <button>⭐ Preferências</button> <button>🔗 Combos</button></div></td></tr></table><div id="painel" style="display:none;padding:16px;background:#fff8e8;border:1px solid #c9ceb7">Movimentação de referência: 9 — PROFERIDO DESPACHO DE MERO EXPEDIENTE<br><br><b>Ordenar Cumprimentos</b> &nbsp; <button>Ir e abrir</button> &nbsp; <button>+ Nova preferência</button></div></div>');
  S.hl("#atalho", 3);
  await S.cap("Passe o mouse em <b>…</b>, antes da primeira linha do evento.", { ms: 2200 });
  $("#opcoes").style.display = "block";
  S.hlOff(); S.hl("#opcoes", 3);
  await S.cap("Escolha um grupo de ações, preferências ou combos. O hover ainda não muda a referência.", { ms: 2400 });
  $("#opcoes").style.display = "none"; $("#painel").style.display = "block";
  S.hlOff(); S.hl("#painel", 3);
  await S.cap("Ao escolher <b>Ordenações</b>, o painel abre junto ao evento 9. Confira os dados antes de confirmar.", { ms: 2800 });
  S.hlOff();
 }
};
