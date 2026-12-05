
// ==========================================
// COSTA E MATOS ADVOGADOS
// ARTIGOS AUTORAIS DO ESCRITÓRIO
// ==========================================

(() => {

    const grid = document.getElementById("artigos-grid");

    if (!grid) return;


    // ELEMENTOS DA INTERFACE

    const pesquisa = document.getElementById(
        "artigos-pesquisa"
    );

    const filtros = document.querySelectorAll(
        ".artigos-filtro"
    );

    const resultados = document.getElementById(
        "artigos-resultados"
    );

    const paginacao = document.getElementById(
        "artigos-paginacao"
    );


    // CONFIGURAÇÕES

    const limite = Number(grid.dataset.limite) || 3;

    const paginaCompleta = Boolean(paginacao);

    let paginaAtual = 1;

    let totalPaginas = 1;

    let categoriaAtual = "todas";

    let termoPesquisa = "";

    let temporizador;

    let consultaAtual = 0;


    // CATEGORIAS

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


    // PROTEGER TEXTOS

    function escapar(texto) {

        const elemento = document.createElement("div");

        elemento.textContent = String(texto ?? "");

        return elemento.innerHTML

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");

    }


    // FORMATAR DATA

    function formatarData(data) {

        if (!data) return "";

        const valor = new Date(data);

        if (Number.isNaN(valor.getTime())) {

            return "";

        }

        return valor.toLocaleDateString("pt-BR", {

            day: "2-digit",

            month: "long",

            year: "numeric",

            timeZone: "America/Sao_Paulo"

        });

    }


    // VALIDAR IMAGEM

    function obterImagem(imagem) {

        const padrao = "assets/images/escritorio.jpeg";

        if (!imagem) return padrao;

        try {

            const url = new URL(imagem);

            const origem = new URL(SUPABASE_URL).origin;

            if (

                url.protocol === "https:" &&

                url.origin === origem &&

                url.pathname.startsWith(
                    "/storage/v1/object/public/artigos/"
                )

            ) {

                return url.href;

            }

        } catch (erro) {

            console.warn("Imagem inválida:", erro);

        }

        return padrao;

    }


    // CRIAR CARD

    function criarCard(artigo) {

        const titulo = escapar(artigo.titulo);

        const resumo = escapar(artigo.resumo);

        const categoria = escapar(

            categorias[artigo.categoria] ||

            "Artigo jurídico"

        );

        const data = escapar(

            formatarData(artigo.publicado_em)

        );

        const imagem = escapar(

            obterImagem(artigo.imagem_capa)

        );

        const link = escapar(

            `artigo.html?slug=${encodeURIComponent(artigo.slug)}`

        );

        return `

            <article class="artigo-card">

                <a href="${link}"
                   class="artigo-card-image">

                    <img src="${imagem}"
                         alt="Capa ilustrativa do artigo"
                         loading="lazy"
                         decoding="async">

                    <span class="artigo-card-category">

                        ${categoria}

                    </span>

                </a>

                <div class="artigo-card-content">

                    <div class="artigo-card-date">

                        <i class="fa-regular fa-calendar"></i>

                        ${data}

                    </div>

                    <h3>

                        <a href="${link}">

                            ${titulo}

                        </a>

                    </h3>

                    <p>${resumo}</p>

                    <a href="${link}"
                       class="artigo-card-link">

                        Ler artigo completo

                        <i class="fa-solid fa-arrow-right"></i>

                    </a>

                </div>

            </article>

        `;

    }


    // ATUALIZAR CONTADOR

    function atualizarContador(total) {

        if (!resultados) return;

        resultados.textContent = total === 1

            ? "1 artigo encontrado"

            : `${total} artigos encontrados`;

    }


    // CRIAR BOTÃO DA PAGINAÇÃO

    function criarBotaoPagina(
        conteudo,
        pagina,
        descricao,
        desabilitado = false,
        ativo = false
    ) {

        const botao = document.createElement("button");

        botao.type = "button";

        botao.innerHTML = conteudo;

        botao.setAttribute("aria-label", descricao);

        botao.disabled = desabilitado;

        if (ativo) {

            botao.classList.add("active");

            botao.setAttribute("aria-current", "page");

        }

        botao.addEventListener("click", () => {

            if (pagina === paginaAtual) return;

            paginaAtual = pagina;

            carregarArtigos(true);

        });

        return botao;

    }


    // RENDERIZAR PAGINAÇÃO

    function renderizarPaginacao() {

        if (!paginacao) return;

        paginacao.innerHTML = "";

        paginacao.hidden = totalPaginas <= 1;

        if (totalPaginas <= 1) return;


        // PÁGINA ANTERIOR

        paginacao.appendChild(

            criarBotaoPagina(

                '<i class="fa-solid fa-chevron-left"></i>',

                paginaAtual - 1,

                "Página anterior",

                paginaAtual === 1

            )

        );


        // NÚMEROS DAS PÁGINAS

        const paginas = new Set([

            1,

            totalPaginas,

            paginaAtual - 1,

            paginaAtual,

            paginaAtual + 1

        ]);

        const ordenadas = [...paginas]

            .filter(pagina =>

                pagina >= 1 && pagina <= totalPaginas

            )

            .sort((a, b) => a - b);

        let anterior = 0;

        for (const pagina of ordenadas) {

            if (anterior && pagina - anterior > 1) {

                const intervalo = document.createElement("span");

                intervalo.textContent = "...";

                paginacao.appendChild(intervalo);

            }

            paginacao.appendChild(

                criarBotaoPagina(

                    String(pagina),

                    pagina,

                    `Página ${pagina}`,

                    false,

                    pagina === paginaAtual

                )

            );

            anterior = pagina;

        }


        // PRÓXIMA PÁGINA

        paginacao.appendChild(

            criarBotaoPagina(

                '<i class="fa-solid fa-chevron-right"></i>',

                paginaAtual + 1,

                "Próxima página",

                paginaAtual === totalPaginas

            )

        );

    }


    // PREPARAR TERMO DE PESQUISA

    function prepararPesquisa(texto) {

        return texto

            .replace(/[^\p{L}\p{N}\s-]/gu, " ")

            .replace(/\s+/g, " ")

            .trim()

            .slice(0, 100);

    }


    // CARREGAR ARTIGOS

    async function carregarArtigos(rolar = false) {

        const identificador = ++consultaAtual;

        grid.setAttribute("aria-busy", "true");

        grid.innerHTML = `

            <p class="artigos-loading" role="status">

                Carregando artigos...

            </p>

        `;

        if (paginacao) {

            paginacao.hidden = true;

        }

        if (resultados) {

            resultados.textContent = "Buscando artigos...";

        }

        try {

            let consulta = supabaseClient

                .from("artigos")

                .select(

                    `titulo,
                     slug,
                     categoria,
                     resumo,
                     imagem_capa,
                     publicado_em`,

                    paginaCompleta

                        ? { count: "exact" }

                        : {}

                )

                .eq("status", "publicado");


            // FILTRAR CATEGORIA

            if (

                paginaCompleta &&

                categoriaAtual !== "todas"

            ) {

                consulta = consulta.eq(

                    "categoria",

                    categoriaAtual

                );

            }


            // PESQUISAR TÍTULO E RESUMO

            if (paginaCompleta && termoPesquisa) {

                const palavras = termoPesquisa

                    .split(/\s+/)

                    .filter(Boolean);

                for (const palavra of palavras) {

                    consulta = consulta.or(

                        `titulo.ilike.%${palavra}%,resumo.ilike.%${palavra}%`

                    );

                }

            }


            // ORDENAR PUBLICAÇÕES

            consulta = consulta

                .order("publicado_em", {

                    ascending: false,

                    nullsFirst: false

                })

                .order("slug", {

                    ascending: true

                });


            // DEFINIR INTERVALO DA PÁGINA

            const inicio = (paginaAtual - 1) * limite;

            const fim = inicio + limite - 1;

            consulta = consulta.range(inicio, fim);


            // EXECUTAR CONSULTA

            const { data, error, count } = await consulta;

            // Ignorar respostas de pesquisas antigas.

            if (identificador !== consultaAtual) return;

            if (error) throw error;


            // CALCULAR TOTAL DE PÁGINAS

            const total = count ?? data?.length ?? 0;

            totalPaginas = Math.max(

                1,

                Math.ceil(total / limite)

            );


            // CORRIGIR PÁGINA FORA DO INTERVALO

            if (paginaAtual > totalPaginas) {

                paginaAtual = totalPaginas;

                return carregarArtigos(rolar);

            }

            atualizarContador(total);


            // NENHUM RESULTADO

            if (!data || !data.length) {

                grid.innerHTML = `

                    <p class="artigos-loading">

                        ${paginaCompleta &&

                          (termoPesquisa ||

                           categoriaAtual !== "todas")

                            ? "Nenhum artigo encontrado para os filtros selecionados."

                            : "Em breve, novos artigos jurídicos produzidos por nossos especialistas."

                        }

                    </p>

                `;

                renderizarPaginacao();

                return;

            }


            // EXIBIR ARTIGOS

            grid.innerHTML = data

                .map(criarCard)

                .join("");


            // IMAGEM ALTERNATIVA

            grid.querySelectorAll("img").forEach(imagem => {

                imagem.addEventListener("error", () => {

                    imagem.src = "assets/images/escritorio.jpeg";

                }, { once: true });

            });


            // ATUALIZAR PAGINAÇÃO

            renderizarPaginacao();


            // ROLAR ATÉ A LISTAGEM

            if (rolar) {

                grid.scrollIntoView({

                    behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)"
                    ).matches ? "instant" : "smooth",

                    block: "start"

                });

            }

        } catch (erro) {

            if (identificador !== consultaAtual) return;

            console.error(

                "Erro ao carregar artigos:",

                erro

            );

            grid.innerHTML = `

                <p class="artigos-loading">

                    Não foi possível carregar os artigos.

                    Tente novamente mais tarde.

                </p>

            `;

            if (resultados) {

                resultados.textContent = "";

            }

            if (paginacao) {

                paginacao.hidden = true;

            }

        } finally {

            if (identificador === consultaAtual) {

                grid.setAttribute("aria-busy", "false");

            }

        }

    }


    // EVENTOS DOS FILTROS

    filtros.forEach(botao => {

        botao.setAttribute(

            "aria-pressed",

            String(botao.classList.contains("active"))

        );

        botao.addEventListener("click", () => {

            clearTimeout(temporizador);

            filtros.forEach(item => {

                item.classList.remove("active");

                item.setAttribute("aria-pressed", "false");

            });

            botao.classList.add("active");

            botao.setAttribute("aria-pressed", "true");

            categoriaAtual = botao.dataset.category;

            termoPesquisa = prepararPesquisa(

                pesquisa?.value || ""

            );

            paginaAtual = 1;

            carregarArtigos();

        });

    });


    // EVENTO DE PESQUISA

    if (pesquisa) {

        pesquisa.addEventListener("input", () => {

            clearTimeout(temporizador);

            // Invalidar uma consulta anterior.

            consultaAtual++;

            temporizador = setTimeout(() => {

                termoPesquisa = prepararPesquisa(

                    pesquisa.value

                );

                paginaAtual = 1;

                carregarArtigos();

            }, 400);

        });

    }


    // INICIALIZAR

    carregarArtigos();

})();
