
// ==========================================
// COSTA E MATOS ADVOGADOS
// EDITOR DE ARTIGOS
// ==========================================

let usuarioAtual = null;
let perfilAtual = null;
let imagemSelecionada = null;
let imagemLocal = null;
let salvando = false;
let alterado = false;

// GERENCIAMENTO DE ARTIGOS EXISTENTES

const parametros = new URLSearchParams(
    window.location.search
);

const artigoId = parametros.get("id");

const modoVisualizar =
    parametros.get("modo") === "visualizar";

let artigoAtual = null;

let imagemExistente = null;

let removerImagemExistente = false;

const BUCKET = "artigos";

const formulario = document.getElementById("artigo-form");

const titulo = document.getElementById("titulo");
const categoria = document.getElementById("categoria");
const resumo = document.getElementById("resumo");

const imagemInput = document.getElementById("imagem-capa");

const mensagem = document.getElementById("editor-message");

const botaoPublicar = document.getElementById("publicar-artigo");

const botaoRascunho = document.getElementById("salvar-rascunho");


// ==========================================
// INICIALIZAR QUILL
// ==========================================

const quill = new Quill("#quill-editor", {

    theme: "snow",

    placeholder: "Comece a escrever seu artigo jurídico aqui...",

    formats: [
        "header",
        "bold",
        "italic",
        "underline",
        "strike",
        "list",
        "blockquote",
        "link"
    ],

    modules: {

        toolbar: [

            [{ header: [2, 3, false] }],

            ["bold", "italic", "underline", "strike"],

            [{ list: "ordered" }, { list: "bullet" }],

            ["blockquote", "link"],

            ["clean"]

        ],

        history: {

            delay: 1000,
            maxStack: 100,
            userOnly: true

        }

    }

});

quill.root.setAttribute(
    "aria-labelledby",
    "conteudo-label"
);

quill.root.setAttribute(
    "aria-multiline",
    "true"
);


// ==========================================
// MENSAGENS
// ==========================================

function mostrarMensagem(texto, tipo) {

    mensagem.hidden = false;

    mensagem.className = `login-message ${tipo}`;

    mensagem.textContent = texto;

}


// ==========================================
// PROTEGER EDITOR
// ==========================================

async function protegerEditor() {

    const loading = document.getElementById(
        "editor-loading"
    );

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
    "autor"
).value = perfil.nome;

if (artigoId) {

    await carregarArtigoExistente();

}

loading.hidden = true;

        document.getElementById(
            "editor-content"
        ).hidden = false;

    } catch (erro) {

        console.error(erro);

        loading.textContent =
            "Não foi possível verificar sua autorização.";

    }

}


// ==========================================
// CARREGAR ARTIGO EXISTENTE
// ==========================================

async function carregarArtigoExistente() {

    if (!artigoId) return;

    let consulta = supabaseClient

        .from("artigos")

        .select("*")

        .eq("id", artigoId);

    if (perfilAtual.permissao !== "admin") {

        consulta = consulta.eq(
            "autor_id",
            usuarioAtual.id
        );

    }

    const { data, error } = await consulta.maybeSingle();

    if (error) throw error;

    if (!data) {

        throw new Error(
            "Artigo não encontrado ou acesso não autorizado."
        );

    }

    artigoAtual = data;

    titulo.value = data.titulo || "";

    categoria.value = data.categoria || "";

    resumo.value = data.resumo || "";


    // CARREGAR CONTEÚDO COM SEGURANÇA

    const conteudoSeguro = DOMPurify.sanitize(
        data.conteudo || "",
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

    quill.clipboard.dangerouslyPasteHTML(
        conteudoSeguro,
        "silent"
    );


    // CARREGAR IMAGEM EXISTENTE

    if (data.imagem_capa) {

        try {

            const url = new URL(data.imagem_capa);

            const origem = new URL(SUPABASE_URL).origin;

            if (
                url.origin === origem &&
                url.pathname.startsWith(
                    "/storage/v1/object/public/artigos/"
                )
            ) {

                imagemExistente = url.href;

                document.getElementById(
                    "imagem-preview"
                ).src = imagemExistente;

                document.getElementById(
                    "imagem-preview-box"
                ).hidden = false;

            }

        } catch (erro) {

            console.warn("Imagem inválida:", erro);

        }

    }


    // ATUALIZAR INFORMAÇÕES

    document.querySelector(
        ".editor-heading h1"
    ).textContent = "Editar artigo.";

    document.title =
        "Editar artigo | Costa e Matos Advogados";

    document.getElementById(
        "slug-preview"
    ).textContent = `Endereço atual: ${data.slug}`;

    document.getElementById(
        "resumo-contador"
    ).textContent =
        `${resumo.value.length}/300 caracteres`;

    const texto = quill.getText().trim();

    document.getElementById(
        "palavras-contador"
    ).textContent =
        `${texto ? texto.split(/\s+/).length : 0} palavras`;


    // ARTIGO JÁ PUBLICADO

    if (data.status === "publicado") {

        botaoPublicar.innerHTML = `
            <i class="fa-regular fa-floppy-disk"></i>
            Atualizar publicação
        `;

        botaoRascunho.innerHTML = `
            <i class="fa-solid fa-file-pen"></i>
            Mover para rascunho
        `;

    }

    // MODO VISUALIZAÇÃO

    if (modoVisualizar) {

        document.querySelector(
            ".editor-heading h1"
        ).textContent = "Visualizar artigo.";

        titulo.readOnly = true;

        resumo.readOnly = true;

        categoria.disabled = true;

        imagemInput.disabled = true;

        quill.enable(false);

        document.querySelector(
            ".ql-toolbar"
        ).hidden = true;

        document.querySelector(
            ".upload-area"
        ).hidden = true;

        document.getElementById(
            "remover-imagem"
        ).hidden = true;

        botaoPublicar.hidden = true;

        botaoRascunho.hidden = true;

    }

    alterado = false;

}

// ==========================================
// GERAR SLUG
// ==========================================

function gerarSlug(texto) {

    return texto

        .normalize("NFD")

        .replace(/[\u0300-\u036f]/g, "")

        .toLowerCase()

        .replace(/[^a-z0-9]+/g, "-")

        .replace(/^-+|-+$/g, "")

        .slice(0, 140)

        .replace(/-+$/g, "");

}

titulo.addEventListener("input", () => {

    const slug = gerarSlug(titulo.value);

    document.getElementById(
        "slug-preview"
    ).textContent = slug
        ? `Endereço sugerido: ${slug}`
        : "Endereço gerado automaticamente.";

});


// ==========================================
// CONTADORES
// ==========================================

resumo.addEventListener("input", () => {

    document.getElementById(
        "resumo-contador"
    ).textContent =
        `${resumo.value.length}/300 caracteres`;

});

quill.on("text-change", () => {

    const texto = quill.getText().trim();

    const palavras = texto
        ? texto.split(/\s+/).length
        : 0;

    document.getElementById(
        "palavras-contador"
    ).textContent = `${palavras} palavras`;

    alterado = true;

});

formulario.addEventListener("input", () => {

    alterado = true;

});


// ==========================================
// SELECIONAR IMAGEM
// ==========================================

imagemInput.addEventListener("change", () => {

    const arquivo = imagemInput.files[0];

    if (!arquivo) return;

    const tiposPermitidos = [

        "image/jpeg",
        "image/png",
        "image/webp"

    ];

    if (!tiposPermitidos.includes(arquivo.type)) {

        mostrarMensagem(
            "Selecione uma imagem JPG, PNG ou WEBP.",
            "error"
        );

        imagemInput.value = "";

        return;

    }

    if (arquivo.size > 5 * 1024 * 1024) {

        mostrarMensagem(
            "A imagem deve possuir no máximo 5 MB.",
            "error"
        );

        imagemInput.value = "";

        return;

    }

    if (imagemLocal) {

        URL.revokeObjectURL(imagemLocal);

    }

    imagemSelecionada = arquivo;

    imagemLocal = URL.createObjectURL(arquivo);

    document.getElementById(
        "imagem-preview"
    ).src = imagemLocal;

    document.getElementById(
        "imagem-preview-box"
    ).hidden = false;

    mensagem.hidden = true;

    alterado = true;

});


// ==========================================
// REMOVER IMAGEM SELECIONADA
// ==========================================

document.getElementById("remover-imagem")
    .addEventListener("click", () => {

        if (imagemLocal) {

            URL.revokeObjectURL(imagemLocal);

        }

        imagemSelecionada = null;

        imagemLocal = null;

        removerImagemExistente = true;

        imagemInput.value = "";

        document.getElementById(
            "imagem-preview"
        ).removeAttribute("src");

        document.getElementById(
            "imagem-preview-box"
        ).hidden = true;

        alterado = true;

    });


// ==========================================
// SANITIZAR CONTEÚDO HTML
// ==========================================

function obterConteudoSeguro() {

    return DOMPurify.sanitize(

        quill.getSemanticHTML(),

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

}


// ==========================================
// PRÉVIA DA PUBLICAÇÃO
// ==========================================

const modal = document.getElementById(
    "preview-modal"
);

document.getElementById("visualizar-artigo")
    .addEventListener("click", () => {

        document.getElementById(
            "preview-titulo"
        ).textContent =
            titulo.value.trim() || "Título do artigo";

        document.getElementById(
            "preview-categoria"
        ).textContent = categoria.value
            ? categoria.options[categoria.selectedIndex].text
            : "Artigo jurídico";

        document.getElementById(
            "preview-autor"
        ).textContent = `Por ${perfilAtual.nome}`;

        document.getElementById(
            "preview-resumo"
        ).textContent = resumo.value.trim();

        document.getElementById(
            "preview-conteudo"
        ).innerHTML = obterConteudoSeguro();

        const capa = document.getElementById(
            "preview-capa"
        );

        const imagemPreview = imagemLocal ||
    (
        removerImagemExistente
            ? null
            : imagemExistente
    );

if (imagemPreview) {

    capa.src = imagemPreview;

            capa.hidden = false;

        } else {

            capa.removeAttribute("src");

            capa.hidden = true;

        }

        modal.showModal();

    });

document.getElementById("fechar-preview")
    .addEventListener("click", () => {

        modal.close();

    });


// ==========================================
// ENVIAR IMAGEM AO SUPABASE STORAGE
// ==========================================

async function enviarImagem() {

    if (!imagemSelecionada) return null;

    const extensoes = {

        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"

    };

    const extensao = extensoes[
        imagemSelecionada.type
    ];

    const caminho =
        `${usuarioAtual.id}/${crypto.randomUUID()}.${extensao}`;

    const { error } = await supabaseClient
        .storage
        .from(BUCKET)
        .upload(caminho, imagemSelecionada, {

            contentType: imagemSelecionada.type,

            cacheControl: "3600",

            upsert: false

        });

    if (error) throw error;

    const { data } = supabaseClient
        .storage
        .from(BUCKET)
        .getPublicUrl(caminho);

    return {

        caminho: caminho,

        url: data.publicUrl

    };

}


// ==========================================
// CONTROLAR BOTÕES DURANTE SALVAMENTO
// ==========================================

function controlarSalvamento(estado) {

    salvando = estado;

    botaoPublicar.disabled = estado;

    botaoRascunho.disabled = estado;

    document.getElementById(
        "visualizar-artigo"
    ).disabled = estado;

    titulo.readOnly = estado;

    resumo.readOnly = estado;

    categoria.disabled = estado;

    imagemInput.disabled = estado;

    document.getElementById(
        "remover-imagem"
    ).disabled = estado;

    quill.enable(!estado);

}



// ==========================================
// SALVAR OU ATUALIZAR ARTIGO
// ==========================================

async function salvarArtigo(status) {

    if (
        salvando ||
        !usuarioAtual ||
        !perfilAtual ||
        modoVisualizar
    ) {

        return;

    }

    mensagem.hidden = true;

    const tituloArtigo = titulo.value.trim();

    const categoriaArtigo = categoria.value;

    const resumoArtigo = resumo.value.trim();

    const textoArtigo = quill.getText().trim();

    const conteudoArtigo = obterConteudoSeguro();

    const slugBase = gerarSlug(tituloArtigo);


    // VALIDAÇÕES

    if (!tituloArtigo || !slugBase) {

        mostrarMensagem(
            "Informe um título válido para o artigo.",
            "error"
        );

        titulo.focus();

        return;

    }

    if (!categoriaArtigo) {

        mostrarMensagem(
            "Selecione uma categoria.",
            "error"
        );

        categoria.focus();

        return;

    }

    if (status === "publicado") {

        if (!resumoArtigo || !textoArtigo) {

            mostrarMensagem(
                "Preencha o resumo e o conteúdo antes de publicar.",
                "error"
            );

            return;

        }

        const confirmar = window.confirm(

            artigoAtual?.status === "publicado"

                ? "Deseja atualizar esta publicação?"

                : "Deseja publicar este artigo?"

        );

        if (!confirmar) return;

    }

    if (
        artigoAtual?.status === "publicado" &&
        status === "rascunho"
    ) {

        const confirmar = window.confirm(
            "Deseja retirar esta publicação do ar e movê-la para rascunho?"
        );

        if (!confirmar) return;

    }


    // INICIAR SALVAMENTO

    controlarSalvamento(true);

    let imagemEnviada = null;

    let artigoSalvo = false;

    const botaoAtual = status === "publicado"
        ? botaoPublicar
        : botaoRascunho;

    const textoOriginal = botaoAtual.innerHTML;

    botaoAtual.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Salvando...
    `;

    try {

        imagemEnviada = await enviarImagem();

        const agora = new Date().toISOString();


        // PRESERVAR ENDEREÇO DO ARTIGO

        const slug = artigoAtual

            ? artigoAtual.slug

            : `${slugBase}-${crypto.randomUUID().slice(0, 8)}`;


        // DEFINIR IMAGEM DE CAPA

        let imagemCapa = removerImagemExistente

            ? null

            : imagemExistente;

        if (imagemEnviada) {

            imagemCapa = imagemEnviada.url;

        }


        // DATA DE PUBLICAÇÃO

        let dataPublicacao = null;

        if (status === "publicado") {

            dataPublicacao =
                artigoAtual?.publicado_em || agora;

        }


        // INFORMAÇÕES DO ARTIGO

        const dadosArtigo = {

            titulo: tituloArtigo,

            slug: slug,

            categoria: categoriaArtigo,

            resumo: resumoArtigo,

            conteudo: conteudoArtigo,

            imagem_capa: imagemCapa,

            status: status,

            atualizado_em: agora,

            publicado_em: dataPublicacao

        };

        let resultado;


        // ATUALIZAR ARTIGO EXISTENTE

        if (artigoAtual) {

            resultado = await supabaseClient

                .from("artigos")

                .update(dadosArtigo)

                .eq("id", artigoAtual.id)

                .select("id")

                .maybeSingle();

        } else {


            // CRIAR NOVO ARTIGO

            dadosArtigo.autor_id = usuarioAtual.id;

            resultado = await supabaseClient

                .from("artigos")

                .insert(dadosArtigo)

                .select("id")

                .single();

        }

        if (resultado.error) {

            throw resultado.error;

        }

        if (!resultado.data) {

            throw new Error(
                "Operação não autorizada ou artigo não encontrado."
            );

        }

        artigoSalvo = true;

        alterado = false;

        mostrarMensagem(

            status === "publicado"

                ? "Publicação salva com sucesso!"

                : "Rascunho salvo com sucesso!",

            "success"

        );

        window.location.replace("painel.html");

    } catch (erro) {

        console.error(
            "Erro ao salvar artigo:",
            erro
        );

        mostrarMensagem(

            "Não foi possível salvar o artigo: " +
            (erro.message || "Erro inesperado."),

            "error"

        );

        // A imagem enviada é preservada em caso
        // de falha para evitar remover um arquivo
        // associado a uma gravação não confirmada.

    } finally {

        if (!artigoSalvo) {

            controlarSalvamento(false);

            botaoAtual.innerHTML = textoOriginal;

        }

    }

}



// ==========================================
// EVENTOS DOS BOTÕES
// ==========================================

botaoRascunho.addEventListener("click", () => {

    salvarArtigo("rascunho");

});

formulario.addEventListener("submit", evento => {

    evento.preventDefault();

    salvarArtigo("publicado");

});


// ==========================================
// EVITAR PERDA DE ALTERAÇÕES
// ==========================================

window.addEventListener("beforeunload", evento => {

    if (alterado) {

        evento.preventDefault();

        evento.returnValue = "";

    }

});


// ==========================================
// INICIALIZAR
// ==========================================

protegerEditor();
