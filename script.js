/* ==========================================================================
   SINTETIZADOR DE ÁUDIO WEB (NATIVO & SEM DEPENDÊNCIAS)
   ========================================================================== */
class SoundSynth {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        // Resumir se estiver suspenso (política dos navegadores)
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playBeep(freq, type, duration, delay = 0) {
        if (this.muted) return;
        this.init();

        setTimeout(() => {
            try {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = type;
                osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

                // Curva de decaimento suave para evitar estalidos
                gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start();
                osc.stop(this.ctx.currentTime + duration);
            } catch (e) {
                console.warn("Áudio bloqueado pelo navegador até interação física:", e);
            }
        }, delay * 1000);
    }

    playClick() {
        this.playBeep(650, 'sine', 0.08);
    }

    playPlayerMove() {
        this.playBeep(520, 'sine', 0.1);
    }

    playAiMove() {
        this.playBeep(440, 'triangle', 0.12);
    }

    playWin() {
        // Acorde maior ascendente e festivo (Dó - Mi - Sol - Dó)
        this.playBeep(261.63, 'sine', 0.2, 0);     // C4
        this.playBeep(329.63, 'sine', 0.2, 0.08);  // E4
        this.playBeep(392.00, 'sine', 0.2, 0.16);  // G4
        this.playBeep(523.25, 'triangle', 0.4, 0.24); // C5
    }

    playLose() {
        // Melodia triste descendente com onda dente de serra suave
        this.playBeep(220.00, 'triangle', 0.25, 0);    // A3
        this.playBeep(174.61, 'triangle', 0.25, 0.12);  // F3
        this.playBeep(130.81, 'sine', 0.5, 0.24);     // C3
    }

    playTie() {
        // Dois beeps curtos e monótonos
        this.playBeep(293.66, 'sine', 0.15, 0);    // D4
        this.playBeep(293.66, 'sine', 0.15, 0.12);  // D4
    }
}

/* ==========================================================================
   MOTOR DE PARTÍCULAS CANVAS (VITÓRIAS EMOCIONANTES)
   ========================================================================== */
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.active = false;

        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    startExplosion(winner) {
        this.particles = [];
        this.active = true;

        let colors = [];
        if (winner === 'X') {
            colors = ['#00f2fe', '#4facfe', '#ffffff', '#00a8ff', '#70a1ff'];
        } else if (winner === 'O') {
            colors = ['#ff2e93', '#ff8e53', '#ffffff', '#ff6b6b', '#ff4757'];
        } else {
            colors = ['#f5af19', '#ff9f43', '#ffffff', '#ffc048'];
        }

        const count = 100;
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 7;
            this.particles.push({
                x: centerX,
                y: centerY,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5, // Leve tendência para subir
                size: 2.5 + Math.random() * 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                life: 1.0,
                decay: 0.008 + Math.random() * 0.015
            });
        }

        this.loop();
    }

    loop() {
        if (!this.active) return;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.12; // Gravidade
            p.life -= p.decay;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = p.life;
            this.ctx.shadowBlur = 8;
            this.ctx.shadowColor = p.color;
            this.ctx.fill();
        }

        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.loop());
        } else {
            this.active = false;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    stop() {
        this.active = false;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

/* ==========================================================================
   LÓGICA PRINCIPAL DO JOGO E IA (MINIMAX)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Estado do Jogo
    let board = Array(9).fill('');
    let isGameActive = false;
    let gameMode = 'pvp'; // 'pvp' ou 'pve'
    let aiDifficulty = 'easy'; // 'easy', 'medium', 'impossible'
    let humanSymbol = 'X'; // O jogador humano começa escolhendo X ou O
    let currentTurn = 'X'; // 'X' sempre começa de acordo com as regras de CSS
    
    // Placar
    let scores = { X: 0, O: 0, ties: 0 };

    // Instâncias das Classes Auxiliares
    const audio = new SoundSynth();
    const particles = new ParticleSystem('particleCanvas');

    // Mapeamento das Combinações de Vitória e Estilos da Linha
    const WIN_COMBOS = [
        { combo: [0, 1, 2], style: { top: '16.67%', left: '5%', width: '90%', transform: 'rotate(0deg)' } },
        { combo: [3, 4, 5], style: { top: '50%', left: '5%', width: '90%', transform: 'rotate(0deg)' } },
        { combo: [6, 7, 8], style: { top: '83.33%', left: '5%', width: '90%', transform: 'rotate(0deg)' } },
        { combo: [0, 3, 6], style: { top: '5%', left: '16.67%', width: '90%', transform: 'rotate(90deg)' } },
        { combo: [1, 4, 7], style: { top: '5%', left: '50%', width: '90%', transform: 'rotate(90deg)' } },
        { combo: [2, 5, 8], style: { top: '5%', left: '83.33%', width: '90%', transform: 'rotate(90deg)' } },
        { combo: [0, 4, 8], style: { top: '8.5%', left: '8.5%', width: '116%', transform: 'rotate(45deg)' } },
        { combo: [2, 4, 6], style: { top: '8.5%', left: '91.5%', width: '116%', transform: 'rotate(135deg)' } }
    ];

    // Elementos do DOM
    const setupScreen = document.getElementById('setupScreen');
    const gameScreen = document.getElementById('gameScreen');
    const modePvpBtn = document.getElementById('modePvp');
    const modePveBtn = document.getElementById('modePve');
    const aiDifficultyGroup = document.getElementById('aiDifficultyGroup');
    const diffButtons = document.querySelectorAll('.diff-btn');
    const selectXBtn = document.getElementById('selectX');
    const selectOBtn = document.getElementById('selectO');
    const startGameBtn = document.getElementById('startGameBtn');
    
    const boardElement = document.getElementById('board');
    const cells = document.querySelectorAll('.cell');
    const winLine = document.getElementById('winLine');
    const turnText = document.getElementById('turnText');
    const turnProgressBar = document.getElementById('turnProgressBar');
    const soundToggleBtn = document.getElementById('soundToggle');
    
    const scoreXElement = document.getElementById('scoreX');
    const scoreOElement = document.getElementById('scoreO');
    const scoreTiesElement = document.getElementById('scoreTies');
    const scoreLabelX = document.getElementById('scoreLabelX');
    const scoreLabelO = document.getElementById('scoreLabelO');
    
    const resetBoardBtn = document.getElementById('resetBoardBtn');
    const resetScoreBtn = document.getElementById('resetScoreBtn');
    const backToSetupBtn = document.getElementById('backToSetupBtn');
    
    // Overlay de Fim de Jogo
    const gameOverOverlay = document.getElementById('gameOverOverlay');
    const resultIcon = document.getElementById('resultIcon');
    const resultTitle = document.getElementById('resultTitle');
    const resultSubtitle = document.getElementById('resultSubtitle');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const overlaySetupBtn = document.getElementById('overlaySetupBtn');

    /* ==========================================================================
       EVENT LISTENERS - CONFIGURAÇÃO INICIAL
       ========================================================================== */
    
    // Alternar som ativado/mudo
    soundToggleBtn.addEventListener('click', () => {
        audio.muted = !audio.muted;
        const icon = soundToggleBtn.querySelector('i');
        if (audio.muted) {
            icon.className = 'fas fa-volume-mute';
            soundToggleBtn.style.color = 'var(--text-muted)';
        } else {
            icon.className = 'fas fa-volume-up';
            soundToggleBtn.style.color = 'var(--color-x)';
            audio.playClick();
        }
    });

    // Escolha do modo de jogo
    modePvpBtn.addEventListener('click', () => {
        gameMode = 'pvp';
        modePvpBtn.classList.add('active');
        modePveBtn.classList.remove('active');
        aiDifficultyGroup.classList.add('hidden');
        audio.playClick();
    });

    modePveBtn.addEventListener('click', () => {
        gameMode = 'pve';
        modePveBtn.classList.add('active');
        modePvpBtn.classList.remove('active');
        aiDifficultyGroup.classList.remove('hidden');
        audio.playClick();
    });

    // Escolha da Dificuldade da IA
    diffButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            diffButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            aiDifficulty = btn.dataset.diff;
            audio.playClick();
        });
    });

    // Escolha de Símbolo (Quem começa)
    selectXBtn.addEventListener('click', () => {
        humanSymbol = 'X';
        selectXBtn.classList.add('active');
        selectOBtn.classList.remove('active');
        audio.playClick();
    });

    selectOBtn.addEventListener('click', () => {
        humanSymbol = 'O';
        selectOBtn.classList.add('active');
        selectXBtn.classList.remove('active');
        audio.playClick();
    });

    // Iniciar jogo
    startGameBtn.addEventListener('click', () => {
        audio.playClick();
        setupScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        gameScreen.className = 'fade-in';
        
        initializeScoreLabels();
        resetScoreboard();
        startNewRound();
    });

    /* ==========================================================================
       GERENCIAMENTO DE RODADAS E PLACAR
       ========================================================================== */
    
    function initializeScoreLabels() {
        if (gameMode === 'pvp') {
            scoreLabelX.textContent = 'Jogador 1 (X)';
            scoreLabelO.textContent = 'Jogador 2 (O)';
        } else {
            if (humanSymbol === 'X') {
                scoreLabelX.textContent = 'Você (X)';
                scoreLabelO.textContent = 'Computador (O)';
            } else {
                scoreLabelX.textContent = 'Computador (X)';
                scoreLabelO.textContent = 'Você (O)';
            }
        }
    }

    function startNewRound() {
        board = Array(9).fill('');
        isGameActive = true;
        currentTurn = 'X'; // Sempre começa com X
        
        // Resetar tabuleiro no DOM
        cells.forEach(cell => {
            cell.className = 'cell';
            cell.removeAttribute('disabled');
        });
        
        winLine.className = 'win-line';
        winLine.style.width = '0';
        particles.stop();

        updateTurnIndicator();
        
        // Se a IA deve começar (Humano escolheu O e IA é o X)
        if (gameMode === 'pve' && humanSymbol === 'O') {
            isGameActive = false; // Bloqueia cliques temporariamente
            setTimeout(triggerAiMove, 600);
        }
    }

    function updateTurnIndicator() {
        if (currentTurn === 'X') {
            turnText.textContent = gameMode === 'pve' && humanSymbol === 'O' ? 'Turno da IA (X)' : 'Turno de X';
            turnText.style.color = 'var(--color-x)';
            turnProgressBar.className = 'turn-progress-fill is-x';
        } else {
            turnText.textContent = gameMode === 'pve' && humanSymbol === 'X' ? 'Turno da IA (O)' : 'Turno de O';
            turnText.style.color = 'var(--color-o)';
            turnProgressBar.className = 'turn-progress-fill is-o';
        }
    }

    function resetScoreboard() {
        scores = { X: 0, O: 0, ties: 0 };
        scoreXElement.textContent = '0';
        scoreOElement.textContent = '0';
        scoreTiesElement.textContent = '0';
    }

    /* ==========================================================================
       LÓGICA DE CLIQUE NAS CÉLULAS E JOGADAS
       ========================================================================== */
    
    cells.forEach(cell => {
        cell.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            
            // Ignorar cliques se o jogo estiver inativo ou a célula já ocupada
            if (!isGameActive || board[index] !== '') return;

            makeMove(index, currentTurn);
            audio.playPlayerMove();

            if (checkGameOver(currentTurn)) return;

            // Alterna turno
            currentTurn = currentTurn === 'X' ? 'O' : 'X';
            updateTurnIndicator();

            // Se for modo PvE e o jogo continuar, acionar a IA
            if (gameMode === 'pve' && isGameActive) {
                isGameActive = false; // Bloqueia interação humana
                setTimeout(triggerAiMove, 500);
            }
        });
    });

    function makeMove(index, symbol) {
        board[index] = symbol;
        const cell = cells[index];
        cell.classList.add(symbol.toLowerCase());
        cell.setAttribute('disabled', 'true');
    }

    /* ==========================================================================
       VERIFICAÇÃO DE VENCEDOR E EMPATE
       ========================================================================== */
    
    function checkGameOver(symbol) {
        // 1. Verificar vitória
        for (let i = 0; i < WIN_COMBOS.length; i++) {
            const { combo, style } = WIN_COMBOS[i];
            if (board[combo[0]] === symbol && board[combo[1]] === symbol && board[combo[2]] === symbol) {
                handleWin(symbol, combo, style);
                return true;
            }
        }

        // 2. Verificar empate
        if (!board.includes('')) {
            handleTie();
            return true;
        }

        return false;
    }

    function handleWin(winner, combo, style) {
        isGameActive = false;

        // Desenhar a linha de vitória com cor adequada
        const winColor = winner === 'X' ? 'var(--color-x)' : 'var(--color-o)';
        winLine.style.setProperty('--win-color', winColor);
        winLine.style.top = style.top;
        winLine.style.left = style.left;
        winLine.style.transform = style.transform;
        
        // Ativar classe para transição suave de CSS
        winLine.classList.add('active');
        // Usar setTimeout para animar a largura
        setTimeout(() => {
            winLine.style.width = style.width;
        }, 50);

        // Destacar células vencedoras
        combo.forEach(idx => {
            cells[idx].style.transform = 'scale(1.05)';
            cells[idx].style.borderColor = winColor;
            cells[idx].style.boxShadow = winner === 'X' ? 'var(--neon-shadow-x)' : 'var(--neon-shadow-o)';
        });

        // Atualizar placar
        scores[winner]++;
        if (winner === 'X') scoreXElement.textContent = scores.X;
        else scoreOElement.textContent = scores.O;

        // Efeitos sonoros e partículas
        const isHumanWinner = (gameMode === 'pve' && winner === humanSymbol) || gameMode === 'pvp';
        if (isHumanWinner) {
            audio.playWin();
        } else {
            audio.playLose();
        }

        // Mostrar tela de fim de jogo com delay refinado
        setTimeout(() => {
            particles.startExplosion(winner);
            showGameOverScreen(winner);
        }, 900);
    }

    function handleTie() {
        isGameActive = false;
        scores.ties++;
        scoreTiesElement.textContent = scores.ties;
        
        audio.playTie();
        
        setTimeout(() => {
            particles.startExplosion('TIE');
            showGameOverScreen('TIE');
        }, 600);
    }

    /* ==========================================================================
       TELA FINAL / OVERLAY DE FIM DE JOGO
       ========================================================================== */
    
    function showGameOverScreen(result) {
        gameOverOverlay.classList.remove('hidden');
        gameOverOverlay.style.opacity = '1';
        
        // Reset de ícones
        resultIcon.className = 'result-icon-container';
        
        if (result === 'TIE') {
            resultIcon.classList.add('is-tie');
            resultIcon.innerHTML = '<i class="fas fa-handshake"></i>';
            resultTitle.textContent = 'Deu Velha!';
            resultSubtitle.textContent = 'Um duelo equilibrado. Ninguém conseguiu dominar o tabuleiro!';
            resultTitle.style.color = 'var(--color-tie)';
        } else {
            const isHuman = gameMode === 'pvp' || result === humanSymbol;
            resultIcon.classList.add(result === 'X' ? 'is-x' : 'is-o');
            
            if (result === 'X') {
                resultIcon.innerHTML = '<span>X</span>';
                resultTitle.style.color = 'var(--color-x)';
            } else {
                resultIcon.innerHTML = '<span>O</span>';
                resultTitle.style.color = 'var(--color-o)';
            }

            if (gameMode === 'pvp') {
                resultTitle.textContent = `Vitória do ${result}!`;
                resultSubtitle.textContent = `O jogador ${result} dominou esta partida e levou o ponto!`;
            } else {
                if (isHuman) {
                    resultTitle.textContent = 'Você Venceu!';
                    resultSubtitle.textContent = 'Fantástico! Você superou os cálculos do Computador.';
                } else {
                    resultTitle.textContent = 'IA Venceu!';
                    resultSubtitle.textContent = 'Mais sorte na próxima! O algoritmo calculou todos os seus passos.';
                }
            }
        }
    }

    function hideGameOverScreen() {
        gameOverOverlay.style.opacity = '0';
        setTimeout(() => {
            gameOverOverlay.classList.add('hidden');
        }, 300);
    }

    /* ==========================================================================
       INTELIGÊNCIA ARTIFICIAL (IA) E ALGORITMOS
       ========================================================================== */
    
    function triggerAiMove() {
        if (!isGameActive && board.includes('')) {
            const aiSymbol = humanSymbol === 'X' ? 'O' : 'X';
            let bestIndex;

            if (aiDifficulty === 'easy') {
                bestIndex = getRandomMove();
            } else if (aiDifficulty === 'medium') {
                bestIndex = getMediumMove(aiSymbol, humanSymbol);
            } else {
                bestIndex = getImpossibleMove(aiSymbol, humanSymbol);
            }

            if (bestIndex !== undefined) {
                makeMove(bestIndex, aiSymbol);
                audio.playAiMove();

                if (!checkGameOver(aiSymbol)) {
                    currentTurn = humanSymbol;
                    isGameActive = true; // Devolve o controle para o jogador
                    updateTurnIndicator();
                }
            }
        }
    }

    // 1. IA Fácil: Movimentos Aleatórios
    function getRandomMove() {
        const availableMoves = board.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // 2. IA Média: IA ganha se puder, bloqueia se necessário, senão faz aleatório
    function getMediumMove(ai, opponent) {
        // Tenta ganhar
        for (let i = 0; i < WIN_COMBOS.length; i++) {
            const combo = WIN_COMBOS[i].combo;
            const values = combo.map(idx => board[idx]);
            const emptyCount = values.filter(v => v === '').length;
            const aiCount = values.filter(v => v === ai).length;
            
            if (emptyCount === 1 && aiCount === 2) {
                return combo[values.indexOf('')];
            }
        }

        // Tenta bloquear o oponente
        for (let i = 0; i < WIN_COMBOS.length; i++) {
            const combo = WIN_COMBOS[i].combo;
            const values = combo.map(idx => board[idx]);
            const emptyCount = values.filter(v => v === '').length;
            const opponentCount = values.filter(v => v === opponent).length;
            
            if (emptyCount === 1 && opponentCount === 2) {
                return combo[values.indexOf('')];
            }
        }

        // Tenta pegar o centro se estiver vazio (50% de chance para parecer mais inteligente)
        if (board[4] === '' && Math.random() > 0.4) {
            return 4;
        }

        // Caso contrário, faz movimento aleatório
        return getRandomMove();
    }

    // 3. IA Impossível: Algoritmo Minimax
    function getImpossibleMove(ai, opponent) {
        let bestScore = -Infinity;
        let move;

        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = ai;
                let score = minimax(board, 0, false, ai, opponent);
                board[i] = ''; // Desfazer jogada
                
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    // Função Recursiva Minimax
    function minimax(tempBoard, depth, isMaximizing, ai, opponent) {
        // Avaliação de estados folha (fim de jogo simulado)
        if (checkSimulatedWin(tempBoard, ai)) return 10 - depth;
        if (checkSimulatedWin(tempBoard, opponent)) return depth - 10;
        if (!tempBoard.includes('')) return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === '') {
                    tempBoard[i] = ai;
                    let score = minimax(tempBoard, depth + 1, false, ai, opponent);
                    tempBoard[i] = '';
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (tempBoard[i] === '') {
                    tempBoard[i] = opponent;
                    let score = minimax(tempBoard, depth + 1, true, ai, opponent);
                    tempBoard[i] = '';
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    }

    function checkSimulatedWin(tempBoard, symbol) {
        for (let i = 0; i < WIN_COMBOS.length; i++) {
            const combo = WIN_COMBOS[i].combo;
            if (tempBoard[combo[0]] === symbol && tempBoard[combo[1]] === symbol && tempBoard[combo[2]] === symbol) {
                return true;
            }
        }
        return false;
    }

    /* ==========================================================================
       AÇÕES DO MENU E CONTROLES DE INTERFACE
       ========================================================================== */
    
    // Jogar novamente (fecha overlay e limpa tabuleiro)
    playAgainBtn.addEventListener('click', () => {
        audio.playClick();
        hideGameOverScreen();
        startNewRound();
    });

    // Configurações a partir do overlay
    overlaySetupBtn.addEventListener('click', () => {
        audio.playClick();
        hideGameOverScreen();
        gameScreen.classList.add('hidden');
        setupScreen.classList.remove('hidden');
        setupScreen.className = 'card fade-in';
    });

    // Reiniciar rodada
    resetBoardBtn.addEventListener('click', () => {
        audio.playClick();
        startNewRound();
    });

    // Resetar placar
    resetScoreBtn.addEventListener('click', () => {
        audio.playClick();
        resetScoreboard();
        startNewRound();
    });

    // Voltar para Configurações
    backToSetupBtn.addEventListener('click', () => {
        audio.playClick();
        gameScreen.classList.add('hidden');
        setupScreen.classList.remove('hidden');
        setupScreen.className = 'card fade-in';
    });
});
