# 🕹️ Tic-Tac-Toe Premium (Jogo da Velha)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

![Jogo da Velha Premium](preview.png)

Um Jogo da Velha (Tic-Tac-Toe) ultra-moderno e altamente personalizado, desenvolvido com foco em estética minimalista e tecnologias nativas do navegador. O projeto apresenta um visual futurista com temática escura, neon brilhante e efeitos de transparência (*glassmorphism*).

Além do apelo estético, o projeto conta com inteligência artificial imbatível (Minimax), efeitos sonoros gerados dinamicamente via sintetizador web e animações físicas de partículas.

---

## ✨ Funcionalidades Principais

### 🎨 Design & Visual Premium
- **Tema Neon-Dark**: Fundo escuro profundo combinado com cores neon contrastantes (Ciano brilhante para a peça **X** e Rosa Vibrante para a peça **O**).
- **Glassmorphism**: Painéis e tabuleiros com bordas translúcidas finas e desfoque de fundo (`backdrop-filter: blur(16px)`).
- **Responsividade Total**: Layout adaptável a qualquer tamanho de tela, desde smartphones pequenos até monitores 4K.
- **Animações Fluidas**: Micro-transições interativas ao passar o mouse nas células e botões, além de um indicador visual de turno animado.

### 🧠 Inteligência Artificial Inteligente
Você pode jogar contra um amigo localmente ou desafiar o computador em três níveis de dificuldade:
- 🟢 **Fácil**: A IA faz movimentos aleatórios, ideal para iniciantes ou testes rápidos.
- 🟡 **Média**: A IA joga de forma tática. Ela tentará vencer quando tiver oportunidade ou bloquear suas jogadas iminentes.
- 🔴 **Impossível (Minimax)**: Implementação do algoritmo matemático clássico de árvore de decisão **Minimax**. A IA analisa recursivamente todas as jogadas possíveis da partida, tornando-se **completamente imbatível** (o jogo resultará em vitória da IA ou empate perfeito).

### 🔊 Efeitos Sonoros Sintetizados (Web Audio API)
- **Áudio Nativo**: Em vez de carregar arquivos pesados de áudio `.mp3` ou `.wav` da rede, o jogo utiliza a **Web Audio API** nativa do navegador para criar frequências e sintetizar efeitos sonoros retro-futuristas em tempo real.
- Sons dedicados para cliques nas células, movimentos da IA, vitória, derrota e empate.
- Botão de controle de volume rápido na interface para mutar/desmutar o áudio instantaneamente.

### 🎆 Explosão de Partículas (Canvas)
- Ao fim de cada rodada, um motor gráfico em **HTML5 Canvas** simula uma comemoração com física de partículas (gravidade, aceleração e decaimento gradual de opacidade) com as cores do jogador vencedor.

---

## 📂 Estrutura do Projeto

O projeto é mantido de forma extremamente limpa e modular com apenas 3 arquivos principais:

```
├── index.html       # Estrutura semântica, acessibilidade e SEO básico
├── style.css        # Variáveis neon, animações CSS e estilização em camadas
├── script.js        # Lógica do tabuleiro, IA minimax, sintetizador de áudio e partículas
└── README.md        # Apresentação do projeto (este arquivo)
```

---

## 🚀 Como Executar o Projeto

Você não precisa instalar dependências pesadas, compiladores ou gerenciadores de pacotes. O projeto utiliza tecnologias nativas e roda diretamente no navegador.

### Opção 1: Execução Direta
1. Baixe os arquivos do repositório.
2. Dê dois cliques no arquivo `index.html`.
3. O jogo abrirá imediatamente em seu navegador padrão.

### Opção 2: Servidor Local (Python)
Para experimentar o funcionamento ideal (inclusive com resoluções dinâmicas de áudio), inicie um servidor simples na pasta do projeto:
```bash
# Se tiver Python instalado
python -m http.server 3000
```
Depois, acesse no navegador: `http://localhost:3000`

---

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica e acessibilidade de tags.
- **CSS3**: Variáveis customizadas (custom properties), Flexbox, CSS Grid, filtros gráficos de desfoque (`backdrop-filter`) e animações de transformação (`@keyframes`).
- **JavaScript (ES6+)**: Manipulação do DOM, controle assíncrono de eventos, Canvas API (desenho 2D de partículas) e Web Audio API.

---

## 🧑‍💻 Autor

Desenvolvido com 💖 por **Fabio de Souza Lima**.  
Sinta-se à vontade para fazer um fork, sugerir melhorias ou relatar problemas na aba de *Issues*.
