// Acessando as perguntas do arquivo questions.js (Variável global definida no HTML)
// const questions

// --- REFERÊNCIAS DO DOM ---
const homePopup = document.querySelector(".home-popup"); 
const configPopup = document.querySelector(".config-popup");
const quizPopup = document.querySelector(".quiz-popup");
const resultPopup = document.querySelector(".result-popup");

const quizContainer = document.querySelector(".quiz-container");
const timerDisplay = document.querySelector(".timer-duration");
const questionStatus = document.querySelector(".question-status");
const nextQuestionBtn = document.querySelector(".next-question-btn");
const answerOptions = document.querySelector(".answer-options");
const configContainer = document.querySelector(".config-container");
const resultMessage = document.querySelector(".result-message");

const playQuizBtn = document.querySelector(".play-quiz-btn");
const navLinks = document.querySelectorAll(".main-header .nav-link");
const categoryButtons = document.querySelectorAll(".category-option");
const startQuizBtn = document.querySelector(".start-quiz-btn");
const tryAgainBtn = document.querySelector(".try-again-btn");

const studyPopup = document.querySelector(".study-popup");
const studyTitle = document.getElementById("study-category-title");
const studyContentText = document.getElementById("study-content-text");
const studySubcategories = document.getElementById("study-subcategories");
const startQuizFromStudyBtn = document.querySelector(".start-quiz-from-study-btn");

// --- VARIÁVEIS GLOBAIS DE ESTADO ---
let quizCategory = "";
let questionsIndexHistory = [];
let currentQuestionIndex = 0;
let correctAnswers = 0;
let incorrectAnswers = 0;
let numberOfQuestions = 10;
let quizTimer = null;
let timeLeft = 15;

// --- DADOS E CONTEÚDO DE ESTUDO (KEYS PADRONIZADAS SEM ACENTO) ---
const studyContents = {
    programacao: {
        title: "Programação",
        text: `
             <main>
                <h2>💻 Introdução à Programação</h2>
                <hr>
                <p>A programação é a arte de dar instruções a um computador. Nesta seção, você aprenderá sobre fundamentos de lógica, sintaxe de linguagens como JavaScript e Python, e estruturas de dados essenciais.</p>
             </main>
        `,
        subcategories: [
            { name: "HTML & CSS", description: "Estrutura e Estilo da Web" },
            { name: "JavaScript", description: "Lógica e Comportamento" },
            { name: "Estrutura de Dados", description: "Arrays, Listas e Pilhas" },
        ],
    },
    quimica: {
        title: "Química",
        text: `
             <main>
                <h2>🧪 Introdução à Química</h2>
                <hr>
                <p>A Química é a ciência que estuda a composição, a estrutura, as propriedades da matéria e as transformações que ela sofre. Prepare-se para questões sobre tabela periódica, reações e pH.</p>
             </main>
        `,
        subcategories: [
            { name: "Tabela Periódica", description: "Elementos e suas propriedades" },
            { name: "Reações Químicas", description: "Redox, Combustão e Estequiometria" },
            { name: "Química Orgânica", description: "Carbono e Moléculas da Vida" },
        ],
    },
    historia: {
        title: "História",
        text: `
             <main>
                <h2>📜 Introdução à História</h2>
                <hr>
                <p>A História é a ciência que estuda o passado, a fim de compreender o presente. Nesta seção, você será testado sobre eventos mundiais, civilizações antigas e história do Brasil.</p>
             </main>
        `,
        subcategories: [
            { name: "Brasil Colônia", description: "Descobrimento e Ciclos Econômicos" },
            { name: "Grandes Guerras", description: "Século XX e Conflitos Mundiais" },
            { name: "Civilizações Antigas", description: "Egito, Roma e Grécia" },
        ],
    },
    // NOVAS CATEGORIAS ADICIONADAS
    geografia: {
        title: "Geografia",
        text: `
             <main>
                <h2>🗺️ Introdução à Geografia</h2>
                <hr>
                <p>A Geografia estuda a superfície terrestre, suas paisagens e as relações entre o ambiente e a sociedade. Prepare-se para perguntas sobre capitais, rios, relevo e demografia.</p>
             </main>
        `,
        subcategories: [
            { name: "Geografia Física", description: "Relevo, Clima e Hidrografia" },
            { name: "Geografia Humana", description: "População, Economia e Cidades" },
            { name: "Geopolítica", description: "Conflitos e Organizações Mundiais" },
        ],
    },
    matematica: {
        title: "Matemática",
        text: `
             <main>
                <h2>➕ Introdução à Matemática</h2>
                <hr>
                <p>Nesta seção, você será desafiado com perguntas sobre aritmética, álgebra, geometria, porcentagem e raciocínio lógico. Prepare-se para calcular!</p>
             </main>
        `,
        subcategories: [
            { name: "Aritmética Básica", description: "Operações e Porcentagem" },
            { name: "Álgebra", description: "Equações e Expressões" },
            { name: "Geometria", description: "Área, Perímetro e Volume" },
        ],
    },
    entretenimento: {
        title: "Entretenimento",
        text: `
             <main>
                <h2>🎬 Introdução ao Entretenimento</h2>
                <hr>
                <p>Teste seus conhecimentos sobre a cultura pop mundial! De filmes premiados a séries de sucesso, músicas icônicas e celebridades, se prepare para a diversão.</p>
             </main>
        `,
        subcategories: [
            { name: "Cinema", description: "Oscars, Franquias e Diretores" },
            { name: "Música", description: "Pop, Rock e Lançamentos" },
            { name: "Séries e TV", description: "Clássicos e Sucessos Atuais" },
        ],
    },
};

// --- FUNÇÕES DE UTILIDADE ---

/**
 * Remove acentos e caracteres especiais de uma string para padronização.
 * Ex: "Química" -> "quimica"
 * @param {string} text O texto a ser normalizado.
 * @returns {string} O texto normalizado.
 */
function normalizeText(text) {
    if (!text) return "";
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/**
 * Esconde todas as telas e mostra apenas a tela desejada.
 * @param {string} targetScreen Classe CSS da tela a ser exibida (ex: 'home-popup').
 */
function showScreen(targetScreen) {
    document.querySelectorAll(".popup-container").forEach((popup) => {
        popup.classList.remove("active");
    });
    document.querySelector(`.${targetScreen}`).classList.add("active");

    // Desativa todos os links de navegação e reativa o ativo (exceto se for home)
    navLinks.forEach((link) => link.classList.remove("active"));
    const activeLink = document.querySelector(`.nav-link[data-target="${targetScreen}"]`);
    if (activeLink) {
        activeLink.classList.add("active");
    }
}

/**
 * Encontra um array de perguntas aleatórias e não repetidas da categoria.
 * @param {string} categoryName O nome da categoria normalizado (ex: "programacao").
 * @returns {Array<number>} Uma lista de índices de perguntas selecionadas.
 */
function selectRandomQuestions(categoryName) {
    const category = questions.find((q) => normalizeText(q.category) === categoryName);

    if (!category) {
        console.error(`Categoria '${categoryName}' não encontrada.`);
        return [];
    }

    const allIndices = Array.from({ length: category.questions.length }, (_, i) => i);
    const numToSelect = Math.min(numberOfQuestions, category.questions.length);

    // Algoritmo de Fisher-Yates (Shuffle) para selecionar aleatoriamente sem repetição
    for (let i = allIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allIndices[i], allIndices[j]] = [allIndices[j], allIndices[i]];
    }

    return allIndices.slice(0, numToSelect);
}

// --- FUNÇÕES DE NAVEGAÇÃO E LÓGICA DO QUIZ ---

/**
 * Inicia a tela de configuração, definindo a categoria pré-selecionada.
 * @param {string} categoryName Nome da categoria (com acentos, para exibição).
 */
function startConfig(categoryName) {
    showScreen("config-popup");
    
    const normalizedName = normalizeText(categoryName); // Normaliza para comparação

    // Encontra e ativa o botão de categoria correto
    categoryButtons.forEach((btn) => {
        btn.classList.remove("active");
        if (normalizeText(btn.textContent) === normalizedName) {
            btn.classList.add("active");
        }
    });

    // Certifica-se de que o botão 'Iniciar Quiz' está limpo de categoria
    startQuizBtn.removeAttribute('data-category');
}

/**
 * Inicia a tela de Estudo com o conteúdo correto.
 * @param {string} categoryName Chave da categoria (sem acento)
 */
function startStudy(categoryName) {
    const content = studyContents[categoryName];
    if (!content) {
        console.error("Conteúdo de estudo não encontrado para:", categoryName);
        return;
    }

    studyTitle.textContent = content.title;
    studyContentText.innerHTML = content.text;

    // Gera os botões de subcategoria
    studySubcategories.innerHTML = "";
    content.subcategories.forEach((sub) => {
        const button = document.createElement("button");
        button.innerHTML = `<b>${sub.name}</b><br><small>${sub.description}</small>`;
        studySubcategories.appendChild(button);
    });

    // Associa a categoria ao botão "Começar Quiz"
    startQuizFromStudyBtn.setAttribute('data-category', categoryName);

    showScreen("study-popup");
}

/**
 * Prepara o quiz, inicializa variáveis e inicia a primeira questão.
 */
function startQuiz() {
    // 1. Zera o placar e reseta o histórico
    correctAnswers = 0;
    incorrectAnswers = 0;
    questionsIndexHistory = [];
    currentQuestionIndex = 0;

    // 2. Define o número de questões
    const selectedNumBtn = document.querySelector(".num-questions-option.active");
    numberOfQuestions = parseInt(selectedNumBtn.getAttribute("data-num"), 10);

    // 3. Define a categoria do quiz (usa o nome normalizado)
    const selectedCategoryDisplay = document.querySelector(".category-option.active").textContent;
    quizCategory = normalizeText(selectedCategoryDisplay); // Usa a função de NORMALIZAÇÃO
    
    // 4. Seleciona os índices das perguntas
    questionsIndexHistory = selectRandomQuestions(quizCategory);

    // 5. Verifica se há perguntas e inicia o Quiz
    if (questionsIndexHistory.length === 0) {
        alert("Não foi possível carregar as perguntas para esta categoria.");
        showScreen("home-popup");
        return;
    }
    
    // 6. Configura o timer e inicia o Quiz
    timeLeft = 15;
    renderQuestion();
    showScreen("quiz-popup");
    startTimer();
}

/**
 * Inicia a contagem regressiva do quiz.
 */
function startTimer() {
    // Limpa qualquer timer anterior
    if (quizTimer) {
        clearInterval(quizTimer);
    }
    
    timerDisplay.textContent = timeLeft;

    quizTimer = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(quizTimer);
            handleAnswer(null); // Trata como resposta errada por tempo
        }
    }, 1000);
}


/**
 * Renderiza a pergunta atual na tela.
 */
function renderQuestion() {
    // Para o timer enquanto a questão anterior é processada
    clearInterval(quizTimer);

    // Reinicia o timer para a próxima questão
    timeLeft = 15;
    timerDisplay.textContent = timeLeft;
    startTimer();

    // Obtém a pergunta atual usando o índice do histórico
    const index = questionsIndexHistory[currentQuestionIndex];
    const category = questions.find((q) => normalizeText(q.category) === quizCategory);
    
    if (!category || index === undefined) {
        // Isso não deve acontecer, mas é uma proteção
        endQuiz();
        return;
    }

    const currentQuestion = category.questions[index];

    // Atualiza o status da questão
    questionStatus.querySelector("b:first-child").textContent = currentQuestionIndex + 1;
    questionStatus.querySelector("b:last-child").textContent = questionsIndexHistory.length;

    // Atualiza o texto da pergunta
    document.querySelector(".question-text").textContent = currentQuestion.question;

    // Gera as opções de resposta
    answerOptions.innerHTML = "";
    currentQuestion.options.forEach((option, i) => {
        const li = document.createElement("li");
        li.textContent = option;
        li.setAttribute("data-index", i);
        li.addEventListener("click", () => handleAnswer(i, currentQuestion.correctAnswer));
        answerOptions.appendChild(li);
    });

    // Desativa o botão "Próximo" até que uma resposta seja dada
    nextQuestionBtn.disabled = true;
    nextQuestionBtn.style.pointerEvents = "none";
}

/**
 * Processa a resposta do usuário.
 * @param {number|null} selectedIndex O índice da opção selecionada (ou null se o tempo esgotou).
 * @param {number} correctAnswerIndex O índice da resposta correta.
 */
function handleAnswer(selectedIndex, correctAnswerIndex) {
    // Para o timer
    clearInterval(quizTimer);

    // Desabilita os cliques nas opções de resposta
    answerOptions.querySelectorAll("li").forEach(li => {
        li.style.pointerEvents = "none";
        li.removeEventListener("click", li._eventListener); // Remove o listener original
    });

    let isCorrect = false;

    if (selectedIndex !== null) {
        // O usuário respondeu
        const selectedOption = answerOptions.querySelector(`li[data-index="${selectedIndex}"]`);
        
        // Verifica a resposta
        if (selectedIndex === correctAnswerIndex) {
            selectedOption.classList.add("correct");
            correctAnswers++;
            isCorrect = true;
        } else {
            selectedOption.classList.add("incorrect");
            incorrectAnswers++;
            isCorrect = false;
        }
        
        // Sempre mostra a resposta correta
        answerOptions.querySelector(`li[data-index="${correctAnswerIndex}"]`).classList.add("correct");

    } else {
        // Tempo esgotado (tratado como incorreta)
        incorrectAnswers++;
        alert("Tempo esgotado!");
        // Mostra apenas a resposta correta
        answerOptions.querySelector(`li[data-index="${correctAnswerIndex}"]`).classList.add("correct");
    }

    // Habilita o botão "Próximo"
    nextQuestionBtn.disabled = false;
    nextQuestionBtn.style.pointerEvents = "auto";
}

/**
 * Finaliza o quiz e exibe os resultados.
 */
function endQuiz() {
    clearInterval(quizTimer);

    const percentage = Math.round((correctAnswers / questionsIndexHistory.length) * 100);

    let message = "";
    if (percentage >= 80) {
        message = `Parabéns! Você é um expert! Sua pontuação foi de ${percentage}%.`;
    } else if (percentage >= 50) {
        message = `Muito bem! Você acertou a maioria das questões. Sua pontuação foi de ${percentage}%.`;
    } else {
        message = `Tente novamente! Você precisa estudar um pouco mais. Sua pontuação foi de ${percentage}%.`;
    }

    resultMessage.textContent = message;
    document.querySelector(".correct-score").textContent = correctAnswers;
    document.querySelector(".incorrect-score").textContent = incorrectAnswers;
    document.querySelector(".total-questions").textContent = questionsIndexHistory.length;
    
    showScreen("result-popup");
}

// --- LISTENERS DE EVENTOS ---

// 1. Listener: Botão "Jogar" na tela Home
playQuizBtn.addEventListener("click", () => {
    // Por padrão, ativa a primeira categoria ('Programação')
    categoryButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelector('.category-option[data-category="programacao"]').classList.add('active');
    
    // Transiciona para a tela de Configuração
    showScreen("config-popup");
});

// 2. Listener: Links de Navegação (para telas de Estudo)
navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        const target = e.currentTarget.getAttribute("data-target");
        const category = e.currentTarget.getAttribute("data-category");

        // Transiciona para a tela
        showScreen(target);
        
        // Se for uma tela de Estudo, carrega o conteúdo correto
        if (target === "study-popup" && category) {
            startStudy(category);
        }
    });
});

// 3. Listener: Botão "Iniciar Quiz" na tela de Configuração
startQuizBtn.addEventListener("click", startQuiz);

// 4. Listener: Botão "Tentar Novamente" na tela de resultados
tryAgainBtn.addEventListener("click", () => {
    // Volta para a tela Home e ativa o link "Início"
    showScreen("home-popup");
    document.querySelector('.nav-link[data-target="home-popup"]').classList.add("active");
});

// 5. Listener: Botão "Começar Quiz" na tela de Estudo
startQuizFromStudyBtn.addEventListener("click", (e) => {
    const categoryName = e.currentTarget.getAttribute('data-category'); // Ex: 'programacao'

    // Ativa o botão correspondente na tela de Configuração (com o nome de exibição)
    categoryButtons.forEach((btn) => {
        btn.classList.remove("active");
        if (normalizeText(btn.getAttribute("data-category")) === categoryName) {
            btn.classList.add("active");
        }
    });
    
    // Garante que o número de questões padrão (10) esteja ativo
    document.querySelectorAll(".num-questions-option").forEach((btn) => btn.classList.remove("active"));
    document.querySelector('.num-questions-option[data-num="10"]').classList.add("active");

    startQuiz(); // Inicia o quiz diretamente
});

// 6. Listener: Botão "Próximo" dentro do Quiz
nextQuestionBtn.addEventListener("click", () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questionsIndexHistory.length) {
        renderQuestion();
    } else {
        endQuiz();
    }
});


// 7. Listeners para a seleção de Categoria e N. de Questões
categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoryButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.querySelectorAll(".num-questions-option").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".num-questions-option").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// --- INICIALIZAÇÃO ---
// Garante que apenas a tela Home esteja ativa ao carregar
document.addEventListener("DOMContentLoaded", () => {
    showScreen("home-popup");
});