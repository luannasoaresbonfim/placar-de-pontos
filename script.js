let pontosA = 0;
let pontosB = 0;
let setsA = 0;
let setsB = 0;
let setAtual = 1;
let saqueAtual = 'A'; 
let timeoutsA = 0;
let timeoutsB = 0;
let jogoEmAndamento = true;

// ALTERAÇÃO AQUI: Definimos 3 como o máximo de sets,
// tornando o 3º set o decisivo (tie-break).
const MAX_SETS = 3; 

const PONTOS_SET_NORMAL = 25;
const PONTOS_TIE_BREAK = 15;
const MAX_TIMEOUTS = 2;

// ... (O restante do código JavaScript permanece o mesmo) ...

// Referências aos elementos HTML
const pontosADisplay = document.getElementById('pontosA');
const pontosBDisplay = document.getElementById('pontosB');
const setsADisplay = document.getElementById('setsA');
const setsBDisplay = document.getElementById('setsB');
const setAtualDisplay = document.getElementById('setAtualDisplay');
const mensagemDisplay = document.getElementById('mensagem');
const nomeTimeA = document.getElementById('nomeTimeA');
const nomeTimeB = document.getElementById('nomeTimeB');

const saqueA_Display = document.getElementById('saqueA');
const saqueB_Display = document.getElementById('saqueB');
const timeoutsA_Display = document.getElementById('timeoutsA');
const timeoutsB_Display = document.getElementById('timeoutsB');

const avisoRodizioDisplay = document.getElementById('avisoRodizio');
const trocaLadoMensagem = document.getElementById('trocaLadoMensagem');

function atualizarPlacar() {
    pontosADisplay.textContent = pontosA;
    pontosBDisplay.textContent = pontosB;
    setsADisplay.textContent = setsA;
    setsBDisplay.textContent = setsB;
    setAtualDisplay.textContent = `Set ${setAtual}`;
    timeoutsA_Display.textContent = timeoutsA;
    timeoutsB_Display.textContent = timeoutsB;
    
    // Atualiza Saque Visual
    saqueA_Display.style.visibility = (saqueAtual === 'A') ? 'visible' : 'hidden';
    saqueB_Display.style.visibility = (saqueAtual === 'B') ? 'visible' : 'hidden';

    // Limpa mensagens de aviso
    mensagemDisplay.textContent = '';
    mensagemDisplay.classList.remove('vitoria');
    avisoRodizioDisplay.style.visibility = 'hidden';
    trocaLadoMensagem.textContent = '';


    // Lógica de Troca de Lado (Tie-Break)
    if (setAtual === MAX_SETS && (pontosA === 8 || pontosB === 8)) {
        trocaLadoMensagem.textContent = "TROCA DE LADO!";
    } else if (setAtual === MAX_SETS && (pontosA > 8 || pontosB > 8)) {
        // Remove a mensagem após a troca inicial
        trocaLadoMensagem.textContent = ''; 
    }


    // Verifica a vitória do Jogo
    const setsParaVencerJogo = Math.ceil(MAX_SETS / 2);
    if (setsA === setsParaVencerJogo) {
        exibirMensagemVitoriaJogo(nomeTimeA.textContent);
        jogoEmAndamento = false;
        return true;
    } else if (setsB === setsParaVencerJogo) {
        exibirMensagemVitoriaJogo(nomeTimeB.textContent);
        jogoEmAndamento = false;
        return true;
    }
    return false;
}

function adicionarPonto(time) {
    if (!jogoEmAndamento) return; 

    // Quem ganhou o ponto
    const pontoVencedor = time; 
    // Quem estava sacando antes
    const saqueAnterior = saqueAtual; 

    if (time === 'A') {
        pontosA++;
    } else if (time === 'B') {
        pontosB++;
    }

    // Lógica de Rodízio (Side Out)
    // O rodízio ocorre se o time que ganhou o ponto NÃO era o time que estava sacando.
    if (pontoVencedor !== saqueAnterior) {
        // Troca o Saque (Side Out)
        saqueAtual = pontoVencedor; 
        
        // Exibe aviso de Rodízio (o time que ganhou o saque deve rodar)
        avisoRodizioDisplay.textContent = `${pontoVencedor === 'A' ? nomeTimeA.textContent : nomeTimeB.textContent} DEVE FAZER O RODÍZIO!`;
        avisoRodizioDisplay.style.visibility = 'visible';

    } else {
        // Se o time que estava sacando ganhou o ponto, ele continua sacando (rally point)
        avisoRodizioDisplay.style.visibility = 'hidden';
    }

    verificarFimSet();
    atualizarPlacar();
}

function subtrairPonto(time) {
    if (time === 'A' && pontosA > 0) {
        pontosA--;
    } else if (time === 'B' && pontosB > 0) {
        pontosB--;
    }
    atualizarPlacar();
}

function verificarFimSet() {
    const isTieBreak = setAtual === MAX_SETS;
    const pontosParaVencer = isTieBreak ? PONTOS_TIE_BREAK : PONTOS_SET_NORMAL;
    const diferenca = Math.abs(pontosA - pontosB);

    let vencedorSet = null;

    if (pontosA >= pontosParaVencer && diferenca >= 2) {
        vencedorSet = 'A';
    } else if (pontosB >= pontosParaVencer && diferenca >= 2) {
        vencedorSet = 'B';
    }

    if (vencedorSet) {
        // Incrementa sets
        if (vencedorSet === 'A') {
            setsA++;
            exibirMensagemVitoriaSet(nomeTimeA.textContent, `${pontosA} a ${pontosB}`);
        } else {
            setsB++;
            exibirMensagemVitoriaSet(nomeTimeB.textContent, `${pontosB} a ${pontosA}`);
        }

        // Verifica a vitória do jogo após a contagem do set
        if (atualizarPlacar()) {
            return; // Jogo terminou
        }
        
        // Reseta o set e prepara para o próximo
        iniciarNovoSet();
    }
}

function iniciarNovoSet() {
    if (setsA + setsB < MAX_SETS) {
        setAtual++;
        pontosA = 0;
        pontosB = 0;
        timeoutsA = 0;
        timeoutsB = 0;
        
        // Define o saque para o próximo set
        // Regra: O saque no set ímpar (1, 3, 5) é o mesmo time que sacou no set ímpar anterior (simples para este placar)
        // ou geralmente o perdedor do set anterior. Vamos manter simples e apenas alternar.
        saqueAtual = (setAtual % 2 !== 0) ? 'A' : 'B'; 
    }
    atualizarPlacar();
}

function adicionarTimeout(time) {
    if (!jogoEmAndamento) return; 
    
    if (time === 'A') {
        if (timeoutsA < MAX_TIMEOUTS) {
            timeoutsA++;
        } else {
            alert(`${nomeTimeA.textContent} já utilizou seus ${MAX_TIMEOUTS} tempos neste set!`);
        }
    } else if (time === 'B') {
        if (timeoutsB < MAX_TIMEOUTS) {
            timeoutsB++;
        } else {
            alert(`${nomeTimeB.textContent} já utilizou seus ${MAX_TIMEOUTS} tempos neste set!`);
        }
    }
    atualizarPlacar();
}

function resetarSet() {
    if (!jogoEmAndamento) {
        alert("O jogo já terminou. Use 'Novo Jogo' para recomeçar.");
        return;
    }
    if (confirm(`Deseja realmente resetar o Set ${setAtual}? A pontuação e tempos técnicos serão perdidos, mas a contagem de Sets será mantida.`)) {
        pontosA = 0;
        pontosB = 0;
        timeoutsA = 0;
        timeoutsB = 0;
        // O saque é mantido, mas o placar zera.
        atualizarPlacar();
    }
}

function resetarPlacarGeral() {
    if (confirm("Deseja iniciar um Novo Jogo? Todas as pontuações e sets serão zerados.")) {
        pontosA = 0;
        pontosB = 0;
        setsA = 0;
        setsB = 0;
        setAtual = 1;
        saqueAtual = 'A';
        timeoutsA = 0;
        timeoutsB = 0;
        jogoEmAndamento = true;
        nomeTimeA.textContent = 'Time A';
        nomeTimeB.textContent = 'Time B';
        atualizarPlacar();
    }
}

function exibirMensagemVitoriaSet(time, placarSet) {
    mensagemDisplay.textContent = `Set ${setAtual} encerrado! ${time} venceu por ${placarSet}.`;
    mensagemDisplay.classList.add('vitoria');
}

function exibirMensagemVitoriaJogo(time) {
    mensagemDisplay.textContent = `FIM DE JOGO! ${time} vence o jogo!`;
    mensagemDisplay.classList.add('vitoria');
}

// Inicializa o placar ao carregar
atualizarPlacar();