// Arquivo principal do site: login, cadastro, tema, menu, biblioteca e leitor.
// Tudo fica guardado só na memória (um array), então ao recarregar a página os dados voltam ao início.

function $(selector) {
    return document.querySelector(selector);
}

function $$(selector) {
    return document.querySelectorAll(selector);
}

// alguns livros de exemplo, só pra biblioteca não começar vazia
let books = [
    { id: "1", title: "A Revolução dos Bichos", author: "George Orwell", format: "EPUB", pages: 152, progress: 42, favorite: true, color: "violet", description: "Uma fábula política sobre uma fazenda que vira ditadura." },
    { id: "2", title: "Dom Casmurro", author: "Machado de Assis", format: "PDF", pages: 256, progress: 0, favorite: false, color: "sand", description: "As memórias e dúvidas de Bentinho sobre Capitu." },
    { id: "3", title: "O Pequeno Príncipe", author: "Antoine de Saint-Exupéry", format: "TXT", pages: 96, progress: 100, favorite: true, color: "blue", description: "Um piloto perdido no deserto encontra um pequeno príncipe de outro planeta." },
    { id: "4", title: "Capitães da Areia", author: "Jorge Amado", format: "EPUB", pages: 288, progress: 15, favorite: false, color: "rose", description: "A vida de um grupo de meninos de rua em Salvador." }
];

let livroAberto = null; // guarda o livro que está aberto na tela de detalhes
let view = "home"; // qual aba da biblioteca está ativa: home, favoritos ou recente
let fontSize = 17;
let toastTimer;

/* Funções gerais */

// mostra uma mensaginha que desaparece sozinha depois de um tempo
function toast(mensagem) {
    $("#toast").textContent = mensagem;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        $("#toast").classList.remove("show");
    }, 3000);
}

// esconde todas as telas (section direto dentro da main) e só mostra a que foi pedida
function showScreen(id) {
    const telas = ["login-screen", "register-screen", "forgot-screen", "tela-biblioteca", "detail-screen"];
    telas.forEach(function (telaId) {
        document.getElementById(telaId).classList.toggle("hidden", telaId !== id);
    });
}

// escreve a mensagem de erro embaixo do campo (os ids dos erros seguem o padrão "id-do-campo-error")
function showError(input, mensagem) {
    const erro = $("#" + input.id + "-error");
    if (erro) erro.textContent = mensagem;
    if (mensagem) {
        input.setAttribute("aria-invalid", "true");
    } else {
        input.removeAttribute("aria-invalid");
    }
}

function checkEmail(input) {
    if (input.validity.valid) {
        showError(input, "");
        return true;
    }
    showError(input, "Informe um e-mail válido.");
    return false;
}

function checkPassword(input) {
    if (input.value.length >= 4) {
        showError(input, "");
        return true;
    }
    showError(input, "A senha precisa ter pelo menos 4 caracteres.");
    return false;
}

/* Login, cadastro e recuperar senha */

// limpa os formulários de login e abre a tela pedida com o foco no primeiro campo
function openForm(idDaTela, seletorDoCampo) {
    $$(".login form").forEach(function (form) { form.reset(); });
    $$(".login input").forEach(function (input) { showError(input, ""); });
    $("#forgot-message").textContent = "";
    $("#password").type = "password";
    $("#password-toggle").textContent = "Mostrar Senha";
    showScreen(idDaTela);
    $(seletorDoCampo).focus();
}

// coloca o nome do usuário no cabeçalho e abre a biblioteca
function entrarNaBiblioteca(nome, email) {
    $$(".nome-usuario").forEach(function (span) { span.textContent = nome; });
    $("#user-email").textContent = email;
    showScreen("tela-biblioteca");
    render();
    $("#library-heading").focus();
}

$("#login-form").onsubmit = function (e) {
    e.preventDefault();
    const email = $("#email");
    const senha = $("#password");
    const emailOk = checkEmail(email);
    const senhaOk = checkPassword(senha);
    if (!emailOk) return email.focus();
    if (!senhaOk) return senha.focus();

    // não tem backend de verdade ainda, então o "login" só usa o que vem antes do @ como nome
    const nome = email.value.split("@")[0];
    const nomeComMaiuscula = nome.charAt(0).toUpperCase() + nome.slice(1);
    senha.value = "";
    $("#login-status").textContent = "Login realizado.";
    entrarNaBiblioteca(nomeComMaiuscula, email.value);
    toast("Que bom te ver por aqui!");
};

$("#register-form").onsubmit = function (e) {
    e.preventDefault();
    const nome = $("#register-name");
    const email = $("#register-email");
    const senha = $("#register-password");
    const confirmar = $("#register-confirm");

    let nomeOk = true;
    if (nome.value.trim() === "") {
        showError(nome, "Digite seu nome.");
        nomeOk = false;
    } else {
        showError(nome, "");
    }

    const emailOk = checkEmail(email);
    const senhaOk = checkPassword(senha);

    let confirmarOk = true;
    if (confirmar.value !== senha.value) {
        showError(confirmar, "As senhas não são iguais.");
        confirmarOk = false;
    } else {
        showError(confirmar, "");
    }

    if (!nomeOk) return nome.focus();
    if (!emailOk) return email.focus();
    if (!senhaOk) return senha.focus();
    if (!confirmarOk) return confirmar.focus();

    entrarNaBiblioteca(nome.value.trim(), email.value);
    toast("Conta criada!");
};

$("#forgot-form").onsubmit = function (e) {
    e.preventDefault();
    const email = $("#forgot-email");
    if (!checkEmail(email)) return email.focus();
    $("#forgot-message").textContent = "Se esse e-mail tiver uma conta, você vai receber o link.";
};

// some com a mensagem de erro assim que o usuário começa a digitar de novo
$$(".login input").forEach(function (input) {
    input.oninput = function () { showError(input, ""); };
});

$("#password-toggle").onclick = function () {
    const estaVisivel = $("#password").type === "text";
    $("#password").type = estaVisivel ? "password" : "text";
    $("#password-toggle").textContent = estaVisivel ? "Mostrar Senha" : "Ocultar senha";
};

$("#demo-register").onclick = function (e) {
    e.preventDefault();
    openForm("register-screen", "#register-name");
};

$("#go-forgot").onclick = function (e) {
    e.preventDefault();
    openForm("forgot-screen", "#forgot-email");
};

// os dois links de "Entrar" (cadastro e recuperar senha) voltam pro login
$$(".voltar-login").forEach(function (link) {
    link.onclick = function (e) {
        e.preventDefault();
        openForm("login-screen", "#email");
    };
});

/* Biblioteca */

// monta o HTML de um livro pra colocar dentro da lista (ul.estante)
function card(livro) {
    const coracao = livro.favorite ? "♥ Favorito" : "♡ Favoritar";
    return `
    <li class="livro">
      <button type="button" class="capa cover-${livro.color}" data-open="${livro.id}" aria-label="Ver detalhes de ${livro.title}">
        <span class="capa-titulo">${livro.title}</span>
        <small>${livro.format}</small>
      </button>
      <p class="livro-titulo">${livro.title}</p>
      <p class="livro-autor">${livro.author}</p>
      <div class="progresso" role="progressbar" aria-label="Progresso de ${livro.title}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${livro.progress}">
        <span style="width: ${livro.progress}%"></span>
      </div>
      <div class="livro-rodape">
        ${livro.progress}% lido ·
        <button type="button" class="botao-link" data-favorite="${livro.id}" aria-pressed="${livro.favorite}">${coracao}</button>
      </div>
    </li>`;
}

// redesenha a biblioteca inteira: título, lista de livros, "continue lendo" e estado vazio
function render() {
    const busca = $("#search-input").value.toLowerCase().trim();
    const formato = $("#category-filter").value;
    const filtrando = busca !== "" || formato !== "all";
    const lendo = books.filter(function (b) { return b.progress > 0 && b.progress < 100; });
    const favoritos = books.filter(function (b) { return b.favorite; });

    const lista = books.filter(function (b) {
        if (view === "favoritos" && !b.favorite) return false;
        if (view === "recente" && b.progress === 0) return false;
        if (formato !== "all" && b.format !== formato) return false;
        return (b.title + " " + b.author).toLowerCase().includes(busca);
    });

    let titulo = "Todos os livros";
    let mensagemVazia = "Sua estante está vazia. Use o botão Adicionar livro.";
    if (view === "favoritos") {
        titulo = "Seus favoritos";
        mensagemVazia = "Você ainda não tem favoritos. Toque no coração de um livro para guardar aqui.";
    } else if (view === "recente") {
        titulo = "Lendo agora";
        mensagemVazia = "Você ainda não começou nenhuma leitura.";
    }
    if (filtrando) mensagemVazia = "Nenhum livro encontrado com essa busca.";

    $("#library-heading").textContent = titulo;
    $("#book-grid").innerHTML = lista.map(card).join("");
    $("#continue-grid").innerHTML = lendo.slice(0, 4).map(card).join("");
    $("#continue-secao").classList.toggle("hidden", view !== "home" || lendo.length === 0);
    $("#empty-state").classList.toggle("hidden", lista.length > 0);
    $("#empty-message").textContent = lista.length > 0 ? "" : mensagemVazia;
    $("#clear-filters").classList.toggle("hidden", !filtrando);
    $("#sumario").textContent = "Você tem " + books.length + " livros, " + lendo.length + " em leitura e " + favoritos.length + " favoritos.";
}

function changeView(novaView) {
    view = novaView;
    $$("[data-view]").forEach(function (botao) {
        const ativo = botao.dataset.view === view;
        botao.classList.toggle("ativa", ativo);
        if (ativo) {
            botao.setAttribute("aria-current", "page");
        } else {
            botao.removeAttribute("aria-current");
        }
    });
    render();
}

function clearFilters() {
    $("#search-input").value = "";
    $("#category-filter").value = "all";
    render();
}

$("#search-input").oninput = render;
$("#category-filter").onchange = render;
$$("[data-view]").forEach(function (botao) {
    botao.onclick = function () { changeView(botao.dataset.view); };
});

$("#see-all").onclick = function () {
    clearFilters();
    changeView("home");
    $("#library-heading").focus();
};

$("#clear-filters").onclick = function () {
    clearFilters();
    $("#search-input").focus();
};

$("#import-button").onclick = function () {
    $("#file-input").click();
};

// adiciona os arquivos escolhidos como "livros novos" (sem leitor de PDF/EPUB de verdade ainda)
const coresDisponiveis = ["violet", "sand", "blue", "rose", "green"];

$("#file-input").onchange = function (e) {
    let adicionados = 0;
    for (const arquivo of e.target.files) {
        const extensao = arquivo.name.split(".").pop().toUpperCase();
        if (extensao !== "PDF" && extensao !== "EPUB" && extensao !== "TXT") {
            toast("Formato não suportado: " + arquivo.name);
            continue;
        }
        const corAleatoria = coresDisponiveis[Math.floor(Math.random() * coresDisponiveis.length)];
        books.push({
            id: Date.now() + "-" + adicionados,
            title: arquivo.name.replace(/\.[^.]+$/, ""),
            author: "Você",
            format: extensao,
            pages: null,
            progress: 0,
            favorite: false,
            color: corAleatoria,
            description: "Documento importado."
        });
        adicionados++;
    }
    if (adicionados > 0) {
        render();
        toast("Livro adicionado.");
    }
    e.target.value = "";
};

/* Tela de detalhes e leitor */

function updateFavorite() {
    $("#detail-favorite").textContent = livroAberto.favorite ? "♥ Favorito" : "♡ Favoritar";
    $("#detail-favorite").setAttribute("aria-pressed", livroAberto.favorite);
}

function openDetail(livro) {
    livroAberto = livro;
    $("#detail-title").textContent = livro.title;
    $("#detail-author").textContent = livro.author;
    $("#detail-format").textContent = livro.format;
    $("#detail-pages").textContent = livro.pages ? livro.pages + " páginas" : "Documento importado";
    $("#detail-description").textContent = livro.description || "Sem descrição.";
    $("#detail-progress-label").textContent = "Você já leu " + livro.progress + "%";
    $("#detail-progress").style.width = livro.progress + "%";
    $("#detail-cover").textContent = livro.title;
    $("#detail-cover").className = "capa capa-grande cover-" + livro.color;
    updateFavorite();
    $("#reader-preview").classList.add("hidden"); // leitor sempre começa fechado quando abre um livro
    showScreen("detail-screen");
    $("#detail-title").focus();
}

function openReader() {
    $("#reader-preview").classList.remove("hidden");
    $("#reader-preview").scrollIntoView({ behavior: "smooth" });
}

function changeFont(diferenca) {
    fontSize = Math.min(25, Math.max(13, fontSize + diferenca));
    $("#reader-text").style.fontSize = fontSize + "px";
}

$("#back-to-library").onclick = function () {
    showScreen("tela-biblioteca");
    render();
    $("#library-heading").focus();
};

$("#detail-favorite").onclick = function () {
    livroAberto.favorite = !livroAberto.favorite;
    updateFavorite();
};

$("#open-reader").onclick = openReader;

$("#closer-reader").onclick = function () {
    $("#reader-preview").classList.add("hidden");
    $("#open-reader").focus();
};

$("#reading-settings").onclick = function () {
    openReader();
    $("#font-larger").focus();
};

$("#font-larger").onclick = function () { changeFont(1); };
$("#font-smaller").onclick = function () { changeFont(-1); };

$("#bookmark-button").onclick = function () {
    toast("Página marcada (ainda é só demonstração).");
};

$("#note-button").onclick = function () {
    $("#note-dialog").showModal();
};

// o form da anotação usa method="dialog", então ele já fecha sozinho.
// só precisamos saber se foi "salvar" ou "cancelar" quando ele fechar.
$("#note-dialog").addEventListener("close", function () {
    if ($("#note-dialog").returnValue === "save") {
        toast("Anotação salva.");
    }
    $("#note-text").value = "";
});

/*  Menu do perfil e tema escuro */

function setMenu(abrir) {
    $("#profile-popover").classList.toggle("hidden", !abrir);
    $("#profile-button").setAttribute("aria-expanded", abrir);
}

function setTheme(escuro) {
    document.body.classList.toggle("dark", escuro);
    $$("#botao-tema, .botao-tema").forEach(function (botao) {
        botao.textContent = escuro ? "Tema claro" : "Tema escuro";
    });
}

$$("#botao-tema, .botao-tema").forEach(function (botao) {
    botao.onclick = function () {
        const escuro = !document.body.classList.contains("dark");
        setTheme(escuro);
        localStorage.setItem("myebook-tema", escuro ? "dark" : "light");
    };
});

$("#profile-button").onclick = function () {
    setMenu($("#profile-popover").classList.contains("hidden"));
};

$("#profile-details").onclick = function () {
    toast("A página de perfil ainda não está pronta.");
};

$("#botao-ajuda").onclick = function () {
    toast("A página de ajuda ainda não está pronta.");
};

$("#logout-button").onclick = function () {
    setMenu(false);
    openForm("login-screen", "#email");
};

// clique em qualquer lugar da página: fecha o menu se for fora dele,
// abre detalhes se clicou na capa de um livro, e favorita se clicou no botão de favorito
document.addEventListener("click", function (e) {
    if (!e.target.closest("#profile-popover, #profile-button")) {
        setMenu(false);
    }

    const capaClicada = e.target.closest("[data-open]");
    if (capaClicada) {
        const livro = books.find(function (b) { return b.id === capaClicada.dataset.open; });
        openDetail(livro);
    }

    const botaoFavorito = e.target.closest("[data-favorite]");
    if (botaoFavorito) {
        const livro = books.find(function (b) { return b.id === botaoFavorito.dataset.favorite; });
        livro.favorite = !livro.favorite;
        render();
    }
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("#profile-popover").classList.contains("hidden")) {
        setMenu(false);
        $("#profile-button").focus();
    }
});

/* Início */

setTheme(localStorage.getItem("myebook-tema") === "dark");
$("#today").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
