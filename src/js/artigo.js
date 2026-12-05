
// ==========================================
// COSTA E MATOS ADVOGADOS
// PÁGINA INDIVIDUAL DO ARTIGO
// ==========================================

(() => {

    const parametros = new URLSearchParams(
        window.location.search
    );

    const slug = parametros.get("slug");

    const loading = document.getElementById(
        "artigo-loading"
    );

    const erro = document.getElementById(
        "artigo-erro"
    );

    const publicacao = document.getElementById(
        "artigo-publicacao"
    );

    const imagemPadrao =
        "assets/images/escritorio.jpeg";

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


    // PROTEGER TEXTOS

    function escapar(texto) {

        const elemento = document.createElement("div");

        elemento.textContent = String(texto ?? "");

        return elemento.innerHTML

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");

    }


    // VALIDAR IMAGEM

    function obterImagem(imagem) {

        if (!imagem) return imagemPadrao;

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

        return imagemPadrao;

    }


    // COMPARTILHAMENTO

    function configurarCompartilhamento(artigo) {

        const url = new URL(
            "artigo.html",
            window.location.href
        );

        url.searchParams.set("slug", artigo.slug);

        const texto = `${artigo.titulo}\n\n${url.href}`;

        document.getElementById(
            "compartilhar-whatsapp"
        ).href =

            `https://wa.me/?text=${encodeURIComponent(texto)}`;


        document.getElementById(
            "copiar-link"
        ).addEventListener("click", async () => {

            const feedback = document.getElementById(
                "compartilhar-feedback"
            );

            try {

                await navigator.clipboard.writeText(
                    url.href
                );

                feedback.textContent =
                    "Link copiado com sucesso!";

            } catch (erro) {

                feedback.textContent =
                    "Não foi possível copiar o link.";

            }

        });

    }


    // EXIBIR ARTIGO

    function exibirArtigo(artigo) {

        document.title =

            `${artigo.titulo} | Costa e Matos Advogados`;


        document.getElementById(
            "artigo-titulo"
        ).textContent = artigo.titulo;


        document.getElementById(
            "artigo-categoria"
        ).textContent =

            categorias[artigo.categoria] ||

            "Artigo jurídico";


        document.getElementById(
            "artigo-resumo"
        ).textContent = artigo.resumo || "";


        const data = document.getElementById(
            "artigo-data"
        );

        data.textContent = formatarData(
            artigo.publicado_em
        );

        if (artigo.publicado_em) {

            data.dateTime = artigo.publicado_em;

        }


        // IMAGEM DE CAPA

        const imagem = document.getElementById(
            "artigo-imagem"
        );

        imagem.addEventListener("error", () => {

            imagem.src = imagemPadrao;

        }, { once: true });

        imagem.src = obterImagem(
            artigo.imagem_capa
        );


        // CONTEÚDO HTML SANITIZADO

        document.getElementById(
            "artigo-conteudo"
        ).innerHTML = DOMPurify.sanitize(

            artigo.conteudo || "",

            {

                ALLOWED_TAGS: [

                    "p", "br", "h2", "h3",

                    "strong", "b", "em", "i",

                    "u", "s", "ol", "ul", "li",

                    "blockquote", "a"

                ],

                ALLOWED_ATTR: ["href"]

            }

        );


        // DESCRIÇÃO DA PÁGINA

        let descricao = document.querySelector(
            'meta[name="description"]'
        );

        if (!descricao) {

            descricao = document.createElement("meta");

            descricao.name = "description";

            document.head.appendChild(descricao);

        }

        descricao.content = artigo.resumo || "";


        configurarCompartilhamento(artigo);

        loading.hidden = true;

        publicacao.hidden = false;

    }


    // CRIAR CARD RELACIONADO

    function criarCard(artigo) {

        const link = escapar(

            `artigo.html?slug=${encodeURIComponent(artigo.slug)}`

        );

        const titulo = escapar(artigo.titulo);

        const resumo = escapar(artigo.resumo);

        const imagem = escapar(
            obterImagem(artigo.imagem_capa)
        );

        const categoria = escapar(

            categorias[artigo.categoria] ||

            "Artigo jurídico"

        );

        const data = escapar(

            formatarData(artigo.publicado_em)

        );

        return `

            <article class="artigo-card">

                <a href="${link}"
                   class="artigo-card-image">

                    <img src="${imagem}"
                         alt="Capa ilustrativa do artigo"
                         loading="lazy">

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


    // ARTIGOS RELACIONADOS

    async function carregarRelacionados(artigo) {

        try {

            const { data, error } = await supabaseClient

                .from("artigos")

                .select(`
                    titulo,
                    slug,
                    categoria,
                    resumo,
                    imagem_capa,
                    publicado_em
                `)

                .eq("status", "publicado")

                .eq("categoria", artigo.categoria)

                .neq("slug", artigo.slug)

                .order("publicado_em", {

                    ascending: false

                })

                .limit(3);

            if (error) throw error;

            if (!data || !data.length) return;

            document.getElementById(
                "relacionados-grid"
            ).innerHTML = data

                .map(criarCard)

                .join("");

            document.getElementById(
                "artigos-relacionados"
            ).hidden = false;

        } catch (erro) {

            console.error(

                "Erro ao carregar relacionados:",

                erro

            );

        }

    }


    // BUSCAR ARTIGO

    async function carregarArtigo() {

        try {

            if (!slug) {

                throw new Error("Slug não informado.");

            }

            const { data, error } = await supabaseClient

                .from("artigos")

                .select(`
                    titulo,
                    slug,
                    categoria,
                    resumo,
                    conteudo,
                    imagem_capa,
                    publicado_em
                `)

                .eq("slug", slug)

                .eq("status", "publicado")

                .maybeSingle();

            if (error) throw error;

            if (!data) {

                throw new Error("Artigo não encontrado.");

            }

            exibirArtigo(data);

            await carregarRelacionados(data);

        } catch (falha) {

            console.error(

                "Erro ao carregar artigo:",

                falha

            );

            loading.hidden = true;

            publicacao.hidden = true;

            erro.hidden = false;

        }

    }


    // INICIALIZAR

    carregarArtigo();

})();
