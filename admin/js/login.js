
// ==========================================
// CMS - AUTENTICAÇÃO
// ==========================================

const formulario = document.getElementById("login-form");

const emailInput = document.getElementById("email");
const senhaInput = document.getElementById("senha");

const botaoLogin = document.getElementById("login-button");

const mensagem = document.getElementById("login-message");

const togglePassword = document.getElementById(
    "toggle-password"
);


// MOSTRAR MENSAGENS

function mostrarMensagem(texto, tipo) {

    mensagem.hidden = false;

    mensagem.textContent = texto;

    mensagem.className = `login-message ${tipo}`;

}


// MOSTRAR OU OCULTAR SENHA

togglePassword.addEventListener("click", () => {

    const mostrar = senhaInput.type === "password";

    senhaInput.type = mostrar ? "text" : "password";

    togglePassword.innerHTML = mostrar
        ? '<i class="fa-regular fa-eye-slash"></i>'
        : '<i class="fa-regular fa-eye"></i>';

    togglePassword.setAttribute(
        "aria-label",
        mostrar ? "Ocultar senha" : "Mostrar senha"
    );

    togglePassword.setAttribute(
        "aria-pressed",
        String(mostrar)
    );

});


// VERIFICAR PERMISSÃO DO USUÁRIO

async function verificarPerfil(usuarioId) {

    const { data, error } = await supabaseClient
        .from("perfis")
        .select("id, nome, permissao")
        .eq("id", usuarioId)
        .maybeSingle();

    if (error) {

        throw new Error(
            "Não foi possível verificar suas permissões."
        );

    }

    if (!data) return null;

    if (!["admin", "editor"].includes(data.permissao)) {
        return null;
    }

    return data;

}


// REALIZAR LOGIN

formulario.addEventListener("submit", async (evento) => {

    evento.preventDefault();

    mensagem.hidden = true;

    const email = emailInput.value.trim();
    const senha = senhaInput.value;

    botaoLogin.disabled = true;

    botaoLogin.innerHTML = `
        <i class="fa-solid fa-spinner fa-spin"></i>
        Verificando acesso...
    `;

    let autenticado = false;

    try {

        const { data, error } =
            await supabaseClient.auth.signInWithPassword({

                email: email,
                password: senha

            });

        if (error || !data.user) {

    console.error("Erro de autenticação:", error);

    throw new Error(
        error?.message || "Usuário não encontrado."
    );

}

        autenticado = true;

        const perfil = await verificarPerfil(
            data.user.id
        );

        if (!perfil) {

            throw new Error(
                "Você não possui autorização para acessar este painel."
            );

        }

        mostrarMensagem(
            "Login realizado com sucesso!",
            "success"
        );

        window.location.replace("painel.html");

    } catch (erro) {

        if (autenticado) {

            await supabaseClient.auth.signOut({
                scope: "local"
            });

        }

        mostrarMensagem(
            erro.message || "Não foi possível realizar o login.",
            "error"
        );

    } finally {

        botaoLogin.disabled = false;

        botaoLogin.innerHTML = `
            Acessar painel
            <i class="fa-solid fa-arrow-right"></i>
        `;

    }

});


// VERIFICAR SE JÁ EXISTE UMA SESSÃO

async function verificarSessao() {

    try {

        const { data, error } =
            await supabaseClient.auth.getUser();

        if (error || !data.user) return;

        const perfil = await verificarPerfil(
            data.user.id
        );

        if (perfil) {

            window.location.replace("painel.html");

        } else {

            await supabaseClient.auth.signOut({
                scope: "local"
            });

        }

    } catch (erro) {

        console.error(
            "Erro ao verificar sessão:",
            erro
        );

    }

}

verificarSessao();
