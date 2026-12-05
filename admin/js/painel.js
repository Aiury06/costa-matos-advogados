
// ==========================================
// COSTA E MATOS ADVOGADOS
// DASHBOARD ADMINISTRATIVO
// ==========================================

let usuarioAtual = null;
let perfilAtual = null;
let artigos = [];

const categorias = {

    familia: "Direito de Família",
    sucessoes: "Sucessões",
    patrimonial: "Planejamento Patrimonial",
    imobiliario: "Direito Imobiliário",
    tributario: "Direito Tributário",
    previdenciario: "Direito Previdenciário",
    criminal: "Direito Criminal",
    empresarial: "Direito Empresarial",
    extrajudicial: "Extrajudicial"

};

const loading = document.getElementById("painel-loading");

const painel = document.getElementById("painel-content");

const lista = document.getElementById("artigos-lista");

const busca = document.getElementById("buscar-artigo");

const filtroStatus = document.getElementById("filtrar-status");


// ==========================================
// PROTEGER PAINEL
// ==========================================

async function protegerPainel() {

    try {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) {

            window.location.replace("index.html");

            return;

        }

        usuarioAtual = data.user;

        const { data: perfil, error: erroPerfil } =
            await supabaseClient
                .from("perfis")
                .select("id, nome, permissao")
                .eq("id", usuarioAtual.id)
                .maybeSingle();

        if (
            erroPerfil ||
            !perfil ||
            !["admin", "editor"].includes(perfil.permissao)
        ) {

            await supabaseClient.auth.signOut({
                scope: "local"
            });

            window.location.replace("index.html");

            return;

        }

        perfilAtual = perfil;

        document.getElementById(
            "usuario-nome"
        ).textContent = `Bem-vindo, ${perfil.nome}!`;

        document.getElementById(
            "topbar-nome"
        ).textContent = perfil.nome;

        document.getElementById(
            "usuario-permissao"
        ).textContent = perfil.permissao === "admin"
            ? "Administrador"
            : "Editor";

        loading.hidden = true;

        painel.hidden = false;

        await carregarArtigos();

    } catch (erro) {

        console.error(erro);

        loading.textContent =
            "Não foi possível verificar seu acesso. Atualize a página.";

    }

}


// ==========================================
// CARREGAR ARTIGOS DO SUPABASE
// ==========================================

async function carregarArtigos() {

    try {

        let consulta = supabaseClient
            .from("artigos")
            .select(`
                id,
                titulo,
                slug,
                categoria,
                status,
                autor_id,
                criado_em,
                atualizado_em,
                publicado_em
            `)
            .order("atualizado_em", {
                ascending: false
            });

        // Editores visualizam apenas seus artigos
        // no painel administrativo.

        if (perfilAtual.permissao !== "admin") {

            consulta = consulta.eq(
                "autor_id",
                usuarioAtual.id
            );

        }

        const { data, error } = await consulta;

        if (error) throw error;

        artigos = data || [];

        atualizarIndicadores();

        renderizarArtigos();

    } catch (erro) {

        console.error(
            "Erro ao carregar artigos:",
            erro
        );

        [
            "total-artigos",
            "total-publicados",
            "total-rascunhos"
        ].forEach(id => {

            document.getElementById(id)
                .textContent = "—";

        });

        lista.innerHTML = `
            <div class="empty-state">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <h3>Erro ao carregar publicações</h3>

                <p>
                    Atualize a página para tentar novamente.
                </p>

            </div>
        `;

    }

}


// ==========================================
// ATUALIZAR INDICADORES
// ==========================================

function atualizarIndicadores() {

    const publicados = artigos.filter(
        artigo => artigo.status === "publicado"
    ).length;

    const rascunhos = artigos.filter(
        artigo => artigo.status === "rascunho"
    ).length;

    document.getElementById(
        "total-artigos"
    ).textContent = artigos.length;

    document.getElementById(
        "total-publicados"
    ).textContent = publicados;

    document.getElementById(
        "total-rascunhos"
    ).textContent = rascunhos;

}


// ==========================================
// FORMATAR DATA
// ==========================================

function formatarData(data) {

    if (!data) return "Data não disponível";

    const dataFormatada = new Date(data);

    if (Number.isNaN(dataFormatada.getTime())) {

        return "Data não disponível";

    }

    return dataFormatada.toLocaleDateString(
        "pt-BR",
        {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "America/Sao_Paulo"
        }
    );

}


// ==========================================
// NORMALIZAR BUSCA
// ==========================================

function normalizar(texto) {

    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

}


// ==========================================
// CRIAR ELEMENTO DE ARTIGO
// ==========================================


function criarArtigo(artigo) {

    const elemento = document.createElement("article");

    elemento.className = "admin-article";

    // INFORMAÇÕES DO ARTIGO

    const info = document.createElement("div");

    info.className = "article-admin-info";

    const categoria = document.createElement("span");

    categoria.className = "article-admin-category";

    categoria.textContent =
        categorias[artigo.categoria] || "Artigo jurídico";

    const titulo = document.createElement("h3");

    titulo.textContent = artigo.titulo;

    const data = document.createElement("span");

    data.className = "article-admin-date";

    data.textContent =
        `Atualizado em ${formatarData(artigo.atualizado_em)}`;

    info.append(categoria, titulo, data);


    // STATUS DO ARTIGO

    const status = document.createElement("span");

    const publicado = artigo.status === "publicado";

    status.className = publicado
        ? "article-status publicado"
        : "article-status rascunho";

    status.textContent = publicado
        ? "Publicado"
        : "Rascunho";


    // ÁREA DE GERENCIAMENTO

    const gerenciamento = document.createElement("div");

    gerenciamento.className = "article-management";

    const acoes = document.createElement("div");

    acoes.className = "article-actions";


    // BOTÃO VISUALIZAR

    const visualizar = document.createElement("button");

    visualizar.type = "button";

    visualizar.className = "article-action";

    visualizar.innerHTML = `
        <i class="fa-regular fa-eye"></i>
        Visualizar
    `;

    visualizar.addEventListener("click", () => {

        window.location.href =
            `editor.html?id=${encodeURIComponent(artigo.id)}&modo=visualizar`;

    });


    // BOTÃO EDITAR

    const editar = document.createElement("button");

    editar.type = "button";

    editar.className = "article-action";

    editar.innerHTML = `
        <i class="fa-solid fa-pen"></i>
        Editar
    `;

    editar.addEventListener("click", () => {

        window.location.href =
            `editor.html?id=${encodeURIComponent(artigo.id)}`;

    });


    // BOTÃO EXCLUIR

    const excluir = document.createElement("button");

    excluir.type = "button";

    excluir.className = "article-action delete-action";

    excluir.innerHTML = `
        <i class="fa-regular fa-trash-can"></i>
        Excluir
    `;

    excluir.addEventListener("click", () => {

        excluirArtigo(artigo, excluir);

    });


    // MONTAR ELEMENTOS

    acoes.append(visualizar, editar, excluir);

    gerenciamento.append(status, acoes);

    elemento.append(info, gerenciamento);

    return elemento;

}



// ==========================================
// RENDERIZAR PUBLICAÇÕES
// ==========================================

function renderizarArtigos() {

    const termo = normalizar(busca.value.trim());

    const statusSelecionado = filtroStatus.value;

    const filtrados = artigos.filter(artigo => {

        const correspondeBusca =
            normalizar(artigo.titulo).includes(termo)
            ||
            normalizar(
                categorias[artigo.categoria]
            ).includes(termo);

        const correspondeStatus =
            statusSelecionado === "todos"
            ||
            artigo.status === statusSelecionado;

        return correspondeBusca && correspondeStatus;

    });

    lista.replaceChildren();

    if (!filtrados.length) {

        lista.innerHTML = `
            <div class="empty-state">

                <i class="fa-regular fa-folder-open"></i>

                <h3>
                    ${artigos.length === 0
                        ? "Nenhuma publicação ainda"
                        : "Nenhuma publicação encontrada"}
                </h3>

                <p>
                    ${artigos.length === 0
                        ? "Seus artigos jurídicos serão exibidos aqui."
                        : "Tente alterar os filtros da pesquisa."}
                </p>

            </div>
        `;

        return;

    }

    filtrados.forEach(artigo => {

        lista.appendChild(criarArtigo(artigo));

    });

}


// ==========================================
// FILTROS
// ==========================================

busca.addEventListener(
    "input",
    renderizarArtigos
);

filtroStatus.addEventListener(
    "change",
    renderizarArtigos
);


// ==========================================
// NAVEGAÇÃO DO MENU LATERAL
// ==========================================

const linksMenu = document.querySelectorAll(
    ".sidebar-link[data-view]"
);

linksMenu.forEach(botao => {

    botao.addEventListener("click", () => {

        linksMenu.forEach(item => {

            item.classList.remove("active");

        });

        botao.classList.add("active");

        const view = botao.dataset.view;

        const welcome = document.getElementById(
            "dashboard-welcome"
        );

        const stats = document.getElementById(
            "dashboard-stats"
        );

        const titulo = document.getElementById(
            "publicacoes-titulo"
        );

        welcome.hidden = view !== "geral";

        stats.hidden = view !== "geral";

        busca.value = "";

        if (view === "rascunhos") {

            filtroStatus.value = "rascunho";

            titulo.textContent = "Rascunhos";

        } else {

            filtroStatus.value = "todos";

            titulo.textContent = "Publicações";

        }

        renderizarArtigos();

        fecharMenu();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});


// ==========================================
// MENU MOBILE
// ==========================================

const sidebar = document.getElementById(
    "admin-sidebar"
);

const overlay = document.getElementById(
    "sidebar-overlay"
);

const menuToggle = document.getElementById(
    "menu-toggle"
);

function fecharMenu() {

    sidebar.classList.remove("open");

    overlay.hidden = true;

    menuToggle.setAttribute(
        "aria-expanded",
        "false"
    );

}

menuToggle.addEventListener("click", () => {

    const aberto = sidebar.classList.toggle("open");

    overlay.hidden = !aberto;

    menuToggle.setAttribute(
        "aria-expanded",
        String(aberto)
    );

});

overlay.addEventListener(
    "click",
    fecharMenu
);

document.addEventListener("keydown", evento => {

    if (evento.key === "Escape") {

        fecharMenu();

    }

});


// ==========================================
// NOVO ARTIGO
// ==========================================

document.getElementById("novo-artigo")
    .addEventListener("click", () => {

        window.location.href = "editor.html";

    });


// ==========================================
// ENCERRAR SESSÃO
// ==========================================

document.getElementById("logout")
    .addEventListener("click", async () => {

        const { error } =
            await supabaseClient.auth.signOut({
                scope: "local"
            });

        if (error) {

            alert("Não foi possível encerrar a sessão.");

            return;

        }

        window.location.replace("index.html");

    });


// ==========================================
// EXCLUIR ARTIGO
// ==========================================

async function excluirArtigo(artigo, botao) {

    if (!usuarioAtual || !perfilAtual) return;

    const autorizado =
        perfilAtual.permissao === "admin" ||
        artigo.autor_id === usuarioAtual.id;

    if (!autorizado) {

        alert("Você não possui permissão para excluir este artigo.");

        return;

    }

    const confirmar = window.confirm(
        `Deseja realmente excluir o artigo "${artigo.titulo}"?\n\nEsta ação não poderá ser desfeita.`
    );

    if (!confirmar) return;

    botao.disabled = true;

    try {

        const { data, error } = await supabaseClient

            .from("artigos")

            .delete()

            .eq("id", artigo.id)

            .select("id")

            .maybeSingle();

        if (error) throw error;

        if (!data) {

            throw new Error(
                "Artigo não encontrado ou exclusão não autorizada."
            );

        }

        await carregarArtigos();

    } catch (erro) {

        console.error("Erro ao excluir artigo:", erro);

        alert(
            "Não foi possível excluir o artigo: " +
            erro.message
        );

    } finally {

        botao.disabled = false;

    }

}


// ==========================================
// INICIALIZAR
// ==========================================

protegerPainel();
