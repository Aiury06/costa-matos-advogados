
import feedparser
import json
import re
import unicodedata

from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse
from calendar import timegm
from urllib.request import Request, urlopen


# CAMINHO DO ARQUIVO JSON

RAIZ = Path(__file__).resolve().parent.parent
ARQUIVO = RAIZ / "data" / "noticias.json"



# FONTES DE NOTÍCIAS JURÍDICAS

FONTES = [

    # SUPERIOR TRIBUNAL DE JUSTIÇA

    {
        "nome": "STJ Notícias",
        "url": "https://res.stj.jus.br/hrestp-c-portalp/RSS.xml"
    },
    {
        "nome": "STJ Pesquisa Pronta",
        "url": "https://scon.stj.jus.br/SCON/PesquisaProntaFeed"
    },
    {
        "nome": "STJ Jurisprudência em Teses",
        "url": "https://scon.stj.jus.br/SCON/JurisprudenciaEmTesesFeed"
    },

    # AGÊNCIA SENADO

    {
        "nome": "Agência Senado",
        "url": "https://www12.senado.leg.br/noticias/feed/todasnoticias/RSS"
    },

    # AGÊNCIA CÂMARA

    {
        "nome": "Agência Câmara",
        "url": "https://www.camara.leg.br/noticias/rss/dinamico/DIREITO-E-JUSTICA"
    },
    {
        "nome": "Agência Câmara",
        "url": "https://www.camara.leg.br/noticias/rss/dinamico/ECONOMIA"
    },
    {
        "nome": "Agência Câmara",
        "url": "https://www.camara.leg.br/noticias/rss/dinamico/TRABALHO-E-PREVIDENCIA"
    }

]



# PALAVRAS-CHAVE POR ÁREA

CATEGORIAS = {
    "patrimonial": [
        "holding familiar",
        "planejamento patrimonial",
        "planejamento sucessorio",
        "protecao patrimonial"
    ],

    "sucessoes": [
        "heranca",
        "inventario",
        "testamento",
        "herdeiro",
        "sucessao",
        "espólio"
    ],

    "familia": [
        "divorcio",
        "pensao alimenticia",
        "alimentos",
        "guarda compartilhada",
        "uniao estavel",
        "casamento",
        "adocao",
        "paternidade",
        "direito de familia",
        "conjuge"
    ],

    "imobiliario": [
        "imovel",
        "imoveis",
        "condominio",
        "locacao",
        "usucapiao",
        "aluguel",
        "direito imobiliario"
    ],

    "tributario": [
        "tributario",
        "tributo",
        "imposto",
        "icms",
        "receita federal",
        "reforma tributaria",
        "execucao fiscal"
    ],

    "previdenciario": [
        "inss",
        "aposentadoria",
        "previdencia",
        "previdenciario",
        "beneficio previdenciario",
        "auxilio-doenca"
    ],

    "criminal": [
        "criminal",
        "crime",
        "penal",
        "habeas corpus",
        "prisao",
        "processo penal"
    ],

    "empresarial": [
        "empresa",
        "empresarial",
        "societario",
        "sociedade empresaria",
        "recuperacao judicial",
        "falencia"
    ],

    "extrajudicial": [
        "extrajudicial",
        "cartorio",
        "escritura publica",
        "registro civil",
        "tabelionato"
    ]
}


# NORMALIZAR TEXTOS

def normalizar(texto):

    texto = unicodedata.normalize(
        "NFKD", str(texto)
    )

    texto = "".join(
        caractere for caractere in texto
        if not unicodedata.combining(caractere)
    )

    return texto.lower()


# CLASSIFICAR NOTÍCIA

def classificar(titulo):

    texto = normalizar(titulo)

    for categoria, palavras in CATEGORIAS.items():

        for palavra in palavras:

            padrao = (
                r"\b" +
                re.escape(normalizar(palavra)) +
                r"\b"
            )

            if re.search(padrao, texto):
                return categoria

    return None


# COLETAR NOTÍCIAS

def coletar():

    noticias = []
    links_utilizados = set()
    fontes_ok = 0

    for fonte in FONTES:

        print(f"Consultando: {fonte['nome']}")

        try:

            requisicao = Request(
                fonte["url"],
                headers={
                    "User-Agent":
                    "CostaMatos-Noticias/1.0"
                }
            )

            with urlopen(
                requisicao, timeout=30
            ) as resposta:

                feed = feedparser.parse(
                    resposta.read()
                )

            if not feed.entries:
                print("Feed sem notícias.")
                continue

            fontes_ok += 1

            print(f"Feed recebido: {len(feed.entries)} publicações.")

            quantidade_antes = len(noticias)

            for item in feed.entries:

                titulo = item.get("title", "").strip()
                link = item.get("link", "").strip()

                url = urlparse(link)

                if (
                    not titulo
                    or url.scheme != "https"
                    or not url.netloc
                    or link in links_utilizados
                ):
                    continue

                descricao = item.get("summary", "")

                categoria = classificar(titulo)

                if not categoria:
                    categoria = classificar(descricao)

                if not categoria:
                    continue

                data_publicacao = (
                    item.get("published_parsed")
                    or item.get("updated_parsed")
                )

                if not data_publicacao:
                    continue

                data = datetime.fromtimestamp(
                    timegm(data_publicacao),
                    tz=timezone.utc
                )

                noticias.append({
                    "titulo": titulo,
                    "link": link,
                    "fonte": fonte["nome"],
                    "categoria": categoria,
                    "data": data.isoformat()
                })

                links_utilizados.add(link)

            quantidade_coletada = len(noticias) - quantidade_antes

            print(
                f"Notícias aproveitadas: {quantidade_coletada}"
            )

        except Exception as erro:

            print(
                f"Erro em {fonte['nome']}: {erro}"
            )

    if fontes_ok == 0:

        raise RuntimeError(
            "Nenhuma fonte respondeu corretamente."
        )

    return noticias


# SALVAR NOTÍCIAS

def salvar(novas_noticias):

    ARQUIVO.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    anteriores = []

    if ARQUIVO.exists():

        with open(
            ARQUIVO,
            "r",
            encoding="utf-8"
        ) as arquivo:

            anteriores = json.load(
                arquivo
            ).get("noticias", [])

    unicas = {
        noticia["link"]: noticia
        for noticia in anteriores + novas_noticias
    }

    noticias = sorted(
        unicas.values(),
        key=lambda noticia: noticia["data"],
        reverse=True
    )

    noticias = noticias[:100]

    dados = {
        "atualizado_em": datetime.now(
            timezone.utc
        ).isoformat(),

        "noticias": noticias
    }

    temporario = ARQUIVO.with_suffix(".tmp")

    with open(
        temporario,
        "w",
        encoding="utf-8"
    ) as arquivo:

        json.dump(
            dados,
            arquivo,
            ensure_ascii=False,
            indent=4
        )

    temporario.replace(ARQUIVO)

    print(
        f"{len(noticias)} notícias armazenadas."
    )


# EXECUTAR

if __name__ == "__main__":

    noticias = coletar()

    salvar(noticias)
