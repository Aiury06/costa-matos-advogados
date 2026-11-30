
/* ==========================================
   BLOG - NOTÍCIAS JURÍDICAS
   ========================================== */

(() => {

    const grid = document.getElementById("blog-grid");
    const filtros = document.querySelectorAll(".blog-filter");

    if (!grid) return;

    let noticias = [];
    let categoriaAtual = "todas";

    const paginaCompleta = grid.dataset.mode === "full";

const pesquisa = document.getElementById("blog-search");
const paginacao = document.getElementById("blog-pagination");
const resultados = document.getElementById("blog-results");

let termoPesquisa = "";
let paginaAtual = 1;

const noticiasPorPagina = 9;

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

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

    /* PROTEGER TEXTOS EXTERNOS */

    function escapar(texto) {

        const elemento = document.createElement("div");

        elemento.textContent = String(texto ?? "");

        return elemento.innerHTML
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");

    }

    /* VALIDAR LINKS */

    function validarLink(link) {

        try {

            const url = new URL(link);

            return url.protocol === "https:"
                ? url.href
                : null;

        } catch {
            return null;
        }

    }

    /* FORMATAR DATA */

    function formatarData(data) {

        if (!data) return "";

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return "";
        }

        return dataFormatada.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            timeZone: "America/Sao_Paulo"
        });

    }

    /* CARREGAR NOTÍCIAS */

    async function carregarNoticias() {

        try {

            const resposta = await fetch(
                "data/noticias.json",
                { cache: "no-cache" }
            );

            if (!resposta.ok) {
                throw new Error("Erro ao carregar notícias");
            }

            const dados = await resposta.json();

            noticias = dados.noticias.filter(
                noticia => validarLink(noticia.link)
            );

            renderizarNoticias();

        } catch (erro) {

            console.error(erro);

            grid.innerHTML = `
                <p class="blog-loading">
                    Não foi possível carregar as notícias.
                    Tente novamente mais tarde.
                </p>
            `;

        }

    }

    /* CRIAR CARD */

    function criarCard(noticia, destaque = false) {

        const categoria = escapar(
            categorias[noticia.categoria] || "Notícias jurídicas"
        );

        const titulo = escapar(noticia.titulo);
        const fonte = escapar(noticia.fonte);
        const data = escapar(formatarData(noticia.data));
        const link = escapar(validarLink(noticia.link));

        /* IMAGENS POR CATEGORIA */

const imagensCategorias = {
    familia: "assets/images/blog/familia.jpg",
    sucessoes: "assets/images/blog/sucessoes.jpg",
    patrimonial: "assets/images/blog/patrimonial.jpg",
    imobiliario: "assets/images/blog/imobiliario.jpg",
    tributario: "assets/images/blog/tributario.jpg",
    previdenciario: "assets/images/blog/previdenciario.jpg",
    criminal: "assets/images/blog/criminal.jpg",
    empresarial: "assets/images/blog/empresarial.jpg",
    extrajudicial: "assets/images/blog/extrajudicial.jpg"
};

const imagem =
    imagensCategorias[noticia.categoria] ||
    "assets/images/escritorio.jpeg";

        return `
            <article class="${destaque ? "blog-featured" : "blog-card"}">

                <a href="${link}"
                   class="${destaque ? "blog-image" : "blog-card-image"}"
                   target="_blank"
                   rel="noopener noreferrer">

                    <img src="${imagem}"
     alt="Imagem ilustrativa de ${categoria}"
     loading="lazy"
     decoding="async"
     onerror="this.onerror=null;this.src='assets/images/escritorio.jpeg';">

                    <span class="blog-category">
                        ${categoria}
                    </span>

                </a>

                <div class="${destaque ? "blog-featured-content" : "blog-card-content"}">

                    <div class="blog-date">

                        <i class="fa-regular fa-calendar"></i>

                        ${data}

                    </div>

                    <div class="blog-source">

                        <i class="fa-solid fa-newspaper"></i>

                        Fonte: ${fonte}

                    </div>

                    <h3>
                        <a href="${link}"
                           target="_blank"
                           rel="noopener noreferrer">

                            ${titulo}

                        </a>
                    </h3>

                    <a href="${link}"
                       class="read-more"
                       target="_blank"
                       rel="noopener noreferrer">

                        Ler notícia completa

                        <i class="fa-solid fa-arrow-right"></i>

                    </a>

                </div>

            </article>
        `;

    }

    /* EXIBIR NOTÍCIAS */

    
function renderizarNoticias() {

    const filtradas = noticias.filter(noticia => {

        const categoriaCorreta =
            categoriaAtual === "todas" ||
            noticia.categoria === categoriaAtual;

        const texto = normalizarTexto(
            noticia.titulo + " " +
            noticia.fonte + " " +
            (categorias[noticia.categoria] || "")
        );

        const pesquisaCorreta = texto.includes(
            normalizarTexto(termoPesquisa)
        );

        return categoriaCorreta && pesquisaCorreta;

    });

    if (resultados) {
        resultados.textContent =
            `${filtradas.length} notícia(s) encontrada(s)`;
    }

    if (!filtradas.length) {

        grid.innerHTML = `
            <p class="blog-loading">
                Nenhuma notícia encontrada.
            </p>
        `;

        if (paginacao) {
            paginacao.innerHTML = "";
        }

        return;

    }


function renderizarPaginacao(totalPaginas) {

    if (!paginacao) return;

    paginacao.innerHTML = "";

    if (totalPaginas <= 1) return;

    function criarBotao(texto, pagina, desativado = false) {

        const botao = document.createElement("button");

        botao.type = "button";
        botao.textContent = texto;
        botao.disabled = desativado;

        if (pagina === paginaAtual &&
            typeof texto === "number") {

            botao.classList.add("active");
            botao.setAttribute("aria-current", "page");

        }

        botao.addEventListener("click", () => {

            paginaAtual = pagina;

            renderizarNoticias();

            grid.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

        paginacao.appendChild(botao);

    }

    criarBotao(
        "Anterior",
        paginaAtual - 1,
        paginaAtual === 1
    );

    for (let i = 1; i <= totalPaginas; i++) {

        criarBotao(i, i);

    }

    criarBotao(
        "Próxima",
        paginaAtual + 1,
        paginaAtual === totalPaginas
    );

}


    /* PÁGINA COMPLETA */

    if (paginaCompleta) {

        const totalPaginas = Math.ceil(
            filtradas.length / noticiasPorPagina
        );

        paginaAtual = Math.min(paginaAtual, totalPaginas);

        const inicio =
            (paginaAtual - 1) * noticiasPorPagina;

        const fim = inicio + noticiasPorPagina;

        grid.innerHTML = filtradas
            .slice(inicio, fim)
            .map(noticia => criarCard(noticia))
            .join("");

        renderizarPaginacao(totalPaginas);

        return;

    }

    /* PÁGINA INICIAL */

    
/* PÁGINA INICIAL - DIVERSIFICAR NOTÍCIAS */

const destaque = filtradas[0];
const selecionadas = [destaque];

const categoriasUtilizadas = new Set([
    destaque.categoria
]);

/* Priorizar categorias diferentes */

for (const noticia of filtradas.slice(1)) {

    if (selecionadas.length >= 3) break;

    if (!categoriasUtilizadas.has(noticia.categoria)) {

        selecionadas.push(noticia);

        categoriasUtilizadas.add(noticia.categoria);

    }

}

/* Completar os espaços, se necessário */

for (const noticia of filtradas) {

    if (selecionadas.length >= 3) break;

    if (!selecionadas.includes(noticia)) {

        selecionadas.push(noticia);

    }

}

const laterais = selecionadas
    .slice(1)
    .map(noticia => criarCard(noticia))
    .join("");


    grid.innerHTML = `
        ${criarCard(destaque, true)}

        <div class="blog-side">
            ${laterais}
        </div>
    `;

}


    /* FILTROS */

    filtros.forEach(botao => {

        botao.setAttribute(
            "aria-pressed",
            String(botao.classList.contains("active"))
        );

        botao.addEventListener("click", () => {

            filtros.forEach(item => {

                item.classList.remove("active");
                item.setAttribute("aria-pressed", "false");

            });

            botao.classList.add("active");
            botao.setAttribute("aria-pressed", "true");

           categoriaAtual = botao.dataset.category;

paginaAtual = 1;

renderizarNoticias();

        });

    });
/* PESQUISA DE NOTÍCIAS */

if (pesquisa) {

    pesquisa.addEventListener("input", () => {

        termoPesquisa = pesquisa.value.trim();

        paginaAtual = 1;

        renderizarNoticias();

    });

}
    carregarNoticias();

})();
