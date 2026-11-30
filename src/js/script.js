
/* ========================================
   MENU MOBILE
======================================== */

const menuButton = document.querySelector('#menu-mobile');
const nav = document.querySelector('#nav');

if (menuButton && nav) {

    menuButton.addEventListener('click', () => {

        nav.classList.toggle('active');

        const icon = menuButton.querySelector('i');

        if (icon) {

            if (nav.classList.contains('active')) {

                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');

            } else {

                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');

            }

        }

    });


    document.querySelectorAll('.nav a').forEach(link => {

        link.addEventListener('click', () => {

            nav.classList.remove('active');

        });

    });

}



/* ========================================
   CARROSSEL DE AVALIAÇÕES
======================================== */

const track = document.querySelector('#reviews-track');
const cards = document.querySelectorAll('.review-card');
const prevBtn = document.querySelector('#review-prev');
const nextBtn = document.querySelector('#review-next');
const dotsBox = document.querySelector('#review-dots');

let currentSlide = 0;


/*
   Só inicia o carrossel se estivermos
   em uma página que possui o carrossel.
*/

if (
    track &&
    cards.length &&
    prevBtn &&
    nextBtn &&
    dotsBox
) {


    /* Quantos cards aparecem na tela */

    function cardsPerView() {

        if (window.innerWidth <= 600) {
            return 1;
        }

        if (window.innerWidth <= 900) {
            return 2;
        }

        return 3;

    }


    /* Número máximo de movimentos */

    function maxSlide() {

        return Math.max(
            0,
            cards.length - cardsPerView()
        );

    }


    /* Move o carrossel */

    function moveCarousel() {

        const cardWidth =
            cards[0].getBoundingClientRect().width;

        const gap = 20;

        const distance =
            currentSlide * (cardWidth + gap);

        track.style.transform =
            `translateX(-${distance}px)`;

        updateDots();

    }


    /* Próximo */

    nextBtn.addEventListener('click', () => {

        if (currentSlide >= maxSlide()) {

            currentSlide = 0;

        } else {

            currentSlide++;

        }

        moveCarousel();

    });


    /* Anterior */

    prevBtn.addEventListener('click', () => {

        if (currentSlide <= 0) {

            currentSlide = maxSlide();

        } else {

            currentSlide--;

        }

        moveCarousel();

    });


    /* Criar dots */

    function createDots() {

        dotsBox.innerHTML = '';

        for (let i = 0; i <= maxSlide(); i++) {

            const dot =
                document.createElement('button');

            dot.classList.add('review-dot');

            dot.setAttribute(
                'aria-label',
                `Ir para avaliação ${i + 1}`
            );


            dot.addEventListener('click', () => {

                currentSlide = i;

                moveCarousel();

            });


            dotsBox.appendChild(dot);

        }

    }


    /* Atualizar dots */

    function updateDots() {

        const dots =
            dotsBox.querySelectorAll('.review-dot');


        dots.forEach((dot, index) => {

            dot.classList.toggle(
                'active',
                index === currentSlide
            );

        });

    }


    /* Redimensionamento */

    window.addEventListener('resize', () => {

        currentSlide = 0;

        createDots();

        moveCarousel();

    });


    /* Inicializa */

    createDots();
    moveCarousel();

}



/* ========================================
   ACCORDION - ÁREAS DE ATUAÇÃO
======================================== */

const areaHeaders =
    document.querySelectorAll('.area-item-header');


if (areaHeaders.length) {

    areaHeaders.forEach(header => {

        header.addEventListener('click', function () {

            const currentItem =
                this.closest('.area-item');


            if (!currentItem) {
                return;
            }


            const isActive =
                currentItem.classList.contains('active');


            /*
                Fecha todos os accordions
            */

            document
                .querySelectorAll('.area-item')
                .forEach(item => {

                    item.classList.remove('active');

                });


            /*
                Se o clicado estava fechado,
                abre ele.
            */

            if (!isActive) {

                currentItem.classList.add('active');

            }

        });

    });

}

/* =========================================
   FORMULÁRIO DE CONTATO -> WHATSAPP
========================================= */

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", function (event) {

        // Impede o formulário de recarregar a página
        event.preventDefault();

        // Pega os dados preenchidos
        const nome = document.getElementById("nome").value.trim();
        const telefone = document.getElementById("telefone").value.trim();
        const email = document.getElementById("email").value.trim();
        const assunto = document.getElementById("assunto").value;
        const mensagem = document.getElementById("mensagem").value.trim();

        // Número da Costa e Matos
        const numeroWhatsApp = "5561994092325";

        // Monta a mensagem
        const texto = `Olá, vim pelo site da Costa e Matos Advogados e gostaria de atendimento.

*Nome:* ${nome}
*Telefone:* ${telefone}
*E-mail:* ${email || "Não informado"}
*Assunto:* ${assunto}

*Mensagem:*
${mensagem}`;

        // Converte a mensagem para uma URL válida
        const urlWhatsApp =
            `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texto)}`;

        // Abre o WhatsApp
        window.open(urlWhatsApp, "_blank");

    });

}

/* =====================================
   TOP BAR - CONTROLE DE ROLAGEM
   ===================================== */

const topBar = document.getElementById("top-bar");

if (topBar) {
    let ultimaPosicao = window.scrollY;

    window.addEventListener("scroll", () => {
        const posicaoAtual = window.scrollY;
        const diferenca = posicaoAtual - ultimaPosicao;

        if (posicaoAtual <= 20) {
            document.body.classList.remove("topbar-hidden");
        } else if (diferenca > 5) {
            // Rolando para baixo
            document.body.classList.add("topbar-hidden");
        } else if (diferenca < -5) {
            // Rolando para cima
            document.body.classList.remove("topbar-hidden");
        }

        ultimaPosicao = posicaoAtual;
    }, { passive: true });
}
/* ==========================================
   CARROSSEL DE VÍDEOS - INSTAGRAM
   ========================================== */

(() => {

    const track = document.getElementById("reels-track");
    const prev = document.getElementById("reels-prev");
    const next = document.getElementById("reels-next");
    const pause = document.getElementById("reels-pause");
    const dots = document.getElementById("reels-dots");

    if (!track || !prev || !next || !pause || !dots) {
        return;
    }

    /* VÍDEOS CADASTRADOS */

    const reels = [
        {
            titulo: "Conteúdo jurídico",
            imagem: "assets/images/escritorio.jpeg",
            link: "https://www.instagram.com/reel/DfF4lIbhiz-/"
        },
        {
            titulo: "Informação jurídica",
            imagem: "assets/images/advogada.jpeg",
            link: "https://www.instagram.com/reel/DfEqOO9BqFA/"
        },
        {
            titulo: "Orientação jurídica",
            imagem: "assets/images/advogado.jpeg",
            link: "https://www.instagram.com/reel/DfDW6G6B6Qn/"
        },
        {
            titulo: "Conheça seus direitos",
            imagem: "assets/images/escritorio.jpeg",
            link: "https://www.instagram.com/reel/De83hDoBmnp/"
        },
        {
            titulo: "Direito e informação",
            imagem: "assets/images/advogada.jpeg",
            link: "https://www.instagram.com/reel/DdQ1PAAhIUm/"
        },
        {
            titulo: "Conteúdo do escritório",
            imagem: "assets/images/advogado.jpeg",
            link: "https://www.instagram.com/reel/Db6l_f2BgXL/"
        }
    ];

    if (!reels.length) return;

    let atual = 0;
    let timer = null;
    let pausado = false;

    const quantidadeVisivel = 3;
    const tempoRotacao = 7000;

    const reduzirMovimento = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    /* RENDERIZAR OS CARDS */

    function renderizarReels() {

        let html = "";

        for (
            let i = 0;
            i < Math.min(quantidadeVisivel, reels.length);
            i++
        ) {

            const reel = reels[(atual + i) % reels.length];

            html += `
                <article class="video-item">

                    <a href="${reel.link}"
                       class="video-thumbnail"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="Assistir ${reel.titulo}">

                        <img
                            src="${reel.imagem}"
                            alt="Costa Matos Advogados"
                            loading="lazy"
                            decoding="async">

                        <div class="video-play">
                            <i class="fa-solid fa-play"></i>
                        </div>

                    </a>

                    <div class="video-info">

                        <span>
                            INSTAGRAM
                        </span>

                        <h3>
                            ${reel.titulo}
                        </h3>

                        <a href="${reel.link}"
                           target="_blank"
                           rel="noopener noreferrer">

                            Assistir Reel
                            <i class="fa-solid fa-arrow-right"></i>

                        </a>

                    </div>

                </article>
            `;
        }

        track.innerHTML = html;

        atualizarDots();
    }

    /* NAVEGAÇÃO */

    function proximo() {
        atual = (atual + 1) % reels.length;
        renderizarReels();
    }

    function anterior() {
        atual = (atual - 1 + reels.length) % reels.length;
        renderizarReels();
    }

    /* INDICADORES */

    function criarDots() {

        reels.forEach((reel, index) => {

            const dot = document.createElement("button");

            dot.type = "button";
            dot.className = "reels-dot";

            dot.setAttribute(
                "aria-label",
                `Ir para Reel ${index + 1}`
            );

            dot.addEventListener("click", () => {
                atual = index;
                renderizarReels();
                iniciarRotacao();
            });

            dots.appendChild(dot);

        });

    }

    function atualizarDots() {

        dots.querySelectorAll(".reels-dot")
            .forEach((dot, index) => {

                dot.classList.toggle(
                    "active",
                    index === atual
                );

                dot.setAttribute(
                    "aria-current",
                    index === atual ? "true" : "false"
                );

            });

    }

    /* ROTAÇÃO AUTOMÁTICA */

    function pararRotacao() {
        clearInterval(timer);
        timer = null;
    }

    function iniciarRotacao() {

        pararRotacao();

        if (
            pausado ||
            reduzirMovimento.matches ||
            document.hidden ||
            track.matches(":hover") ||
            track.contains(document.activeElement)
        ) {
            return;
        }

        timer = setInterval(proximo, tempoRotacao);

    }

    /* BOTÕES */

    next.addEventListener("click", () => {
        proximo();
        iniciarRotacao();
    });

    prev.addEventListener("click", () => {
        anterior();
        iniciarRotacao();
    });

    pause.addEventListener("click", () => {

        pausado = !pausado;

        pause.innerHTML = pausado
            ? '<i class="fa-solid fa-play"></i>'
            : '<i class="fa-solid fa-pause"></i>';

        pause.setAttribute(
            "aria-label",
            pausado ? "Retomar rotação" : "Pausar rotação"
        );

        iniciarRotacao();

    });

    /* PAUSA AO INTERAGIR */

    track.addEventListener("mouseenter", pararRotacao);
    track.addEventListener("mouseleave", iniciarRotacao);

    track.addEventListener("focusin", pararRotacao);

    track.addEventListener("focusout", () => {
        requestAnimationFrame(iniciarRotacao);
    });

    document.addEventListener(
        "visibilitychange",
        iniciarRotacao
    );

    reduzirMovimento.addEventListener(
        "change",
        iniciarRotacao
    );

    /* INICIALIZAÇÃO */

    criarDots();
    renderizarReels();
    iniciarRotacao();

})();