#!/usr/bin/env python3
"""Deriva as imagens da página a partir de assets/ (originais baixados, creditados).

Regra do projeto (docs/05-PIPELINE-DE-ASSETS.md):
  - cada original gera NO MÁXIMO as larguras listadas em PLAN
  - o destino é LIMPO antes de escrever: arquivo órfão é impossível
  - nomes determinísticos: <assunto>-<largura>.webp
Rodar:  python3 tools/build-assets.py
"""
import os, shutil, sys

try:
    from PIL import Image, ImageEnhance, ImageChops
except ImportError:
    sys.exit(
        "Pillow não encontrado em " + sys.executable + ".\n"
        "O python3 padrão da máquina pode ter mudado de versão. Rode com um que\n"
        "tenha Pillow, ou instale:  " + sys.executable + " -m pip install Pillow"
    )

SRC, OUT = "assets", "src/assets/img"
QUALITY = 46

# Teto próprio de peso das imagens. Subiu em 09/11/2026, quando as dez imagens
# entregues pelo cliente substituíram as fotografias de acervo: são dez cenas
# distintas em vez de seis, e oito delas servem a seção de sistemas, onde o
# navegador baixa UMA por vez (a troca é por JS). O teto abaixo soma o conjunto
# inteiro no disco, não o peso da página: a página carrega abertura + duas
# portas + uma foto de sistema + a institucional + os sete logos, bem abaixo do
# teto contratual de 1,5 MB. Os arquivos ficam em assets/ e NÃO estão no git
# (ver .gitignore); a procedência de cada um está em assets/credits.json.
MAX_FILES, MAX_KB = 50, 1700

# nome de saída -> (arquivo de origem, larguras, recorte opcional (l,t,r,b) em fração)
# O recorte existe porque o CSS corta no 4/5 com object-fit: cover. Sem ele, o
# corte automático pega o meio do quadro e perde o assunto.
PLAN = {
    # abertura e institucional
    "tecnico-casa-maquinas": ("01_Hero_Principal.png",        [420, 752], (0.44, 0.00, 0.90, 1.00)),
    "tecnico-cobertura":     ("02_Institucional_15_Anos.png", [520, 868], (0.08, 0.0, 0.68, 1.0)),

    # as duas portas sob a abertura: recorte largo de duas das cenas de sistema
    "porta-instalar":        ("03_Sistema_VRV.png",           [620, 1240], (0.0, 0.085, 1.0, 0.915)),
    "porta-manter":          ("07_Sistema_Chiller.png",        [620, 1240], (0.0, 0.085, 1.0, 0.915)),

    # as nove linhas da seção de sistemas (Split e Multi Split dividem a cena).
    # Todas saem em 4/5, o formato do slot no desktop: entregar 4/3 faria o
    # object-fit: cover ampliar a imagem 1,6x e borrar.
    "sis-vrv":      ("03_Sistema_VRV.png",                  [520, 868], (0.20, 0.0, 0.80, 1.0)),
    "sis-vrf":      ("04_Sistema_VRF.png",                  [520, 868], (0.20, 0.0, 0.80, 1.0)),
    "sis-minivrf":  ("05_Sistema_Mini_VRF.png",             [520, 868], (0.00, 0.0, 0.60, 1.0)),
    "sis-self":     ("06_Sistema_Self_Contained.png",       [520, 868], (0.10, 0.0, 0.70, 1.0)),
    "sis-chiller":  ("07_Sistema_Chiller.png",              [520, 868], (0.20, 0.0, 0.80, 1.0)),
    "sis-fancoil":  ("08_Sistema_Fancoil.png",              [520, 868], (0.20, 0.0, 0.80, 1.0)),
    "sis-splitao":  ("09_Sistema_Splitao.png",              [520, 868], (0.20, 0.0, 0.80, 1.0)),
    "sis-split":    ("10_Split_Inverter_e_Multi_Split.png", [520, 868], (0.20, 0.0, 0.80, 1.0)),

    # Obras realizadas (30/11/2026). Fotografias de celular das proprias obras
    # da Connect-Air, entregues pelo cliente na pasta "Servicos anteriormente
    # realizados". Chegaram em tres formatos diferentes (9/16, 3/4 e 4/3) e uma
    # delas veio com tarjas de story: cada recorte abaixo leva a imagem ao
    # formato EXATO do slot no CSS, para o object-fit nao ampliar nada.
    #   3/2  -> o par antes/depois da fachada
    #   3/4  -> os ladrilhos altos
    #   16/9 -> a faixa larga da garagem
    "obra-jtc-fachada-durante":  ("obra_jtc_fachada_durante.jpg",  [620, 1200], (0.0, 0.02, 1.0, 0.906)),
    "obra-jtc-fachada-entregue": ("obra_jtc_fachada_entregue.jpg", [620, 1200], (0.0, 0.0,  1.0, 0.886)),
    "obra-jtc-equipe":           ("obra_jtc_equipe.jpg",           [420, 840],  (0.0, 0.0,  0.9967, 1.0)),
    "obra-jtc-fancoil":          ("obra_jtc_fancoil.jpg",          [420, 840],  (0.0, 0.0,  0.9967, 1.0)),
    "obra-jtc-entregue":         ("obra_jtc_entregue.jpg",         [420, 840],  (0.0, 0.12, 1.0, 0.87)),
    # a foto da garagem veio como story 9/16 com tarja em cima e embaixo: o
    # conteudo real ocupa y 462..1137 de 1600. O recorte abaixo fica dentro
    # dessa faixa e entrega 16/9 limpo, sem tarja.
    "obra-banco-garagem":        ("obra_banco_garagem.jpg",        [450, 900], (0.0, 0.3125, 1.0, 0.629)),
    "obra-banco-condensadoras":  ("obra_banco_condensadoras.jpg",  [420, 840],  None),
    "obra-banco-casa-maquinas":  ("obra_banco_casa_maquinas.jpg",  [420, 840],  None),
    "obra-banco-quadro":         ("obra_banco_quadro.jpg",         [420, 840],  (0.42, 0.0, 0.9825, 1.0)),
}

def treat(im):
    """Cor original. O duotone azul existia para unir fotografias de origens
    diferentes numa página que não tinha nenhuma foto do cliente; ele custava a
    própria cor da imagem e deixava a página monocromática. Agora a foto entra
    como ela é, com um empurrão discreto de contraste e saturação para aguentar
    a compressão — nada que invente o que não estava lá."""
    im = ImageEnhance.Contrast(im).enhance(1.04)
    return ImageEnhance.Color(im).enhance(1.06)


# Logos de parceiros e credenciamento: cor original, altura normalizada,
# derivada única em WebP com transparência. Não passam pelo duotone.
LOGOS = {
    "1_logo_cacau_show.png":        "parceiro-cacau-show",
    "2_logo_jtc_distribuidora.png": "parceiro-jtc",
    "3_logo_oswaldo_cruz.png":      "parceiro-oswaldo-cruz",
    "4_logo_utc_engenharia.png":    "parceiro-utc",
    "5_logo_ykp.png":               "parceiro-ykp",
    # entregue pelo cliente em 05/11/2026, depois da primeira leva
    "logo_wolfmann_construtora.png": "parceiro-wolfmann",
}
LOGO_DIR = ("Connect-Air/CONNECT•AIR/02 - DOC SITE + ASSESTS/02 - LOGO PARCEIROS")
CRT_SRC  = ("Connect-Air/CONNECT•AIR/02 - DOC SITE + ASSESTS/"
            "03 - ASSETS AVALIAÇÃO DO GOOGLE/logo_sistema_cft_crt.png")
LOGO_H = 120   # 60px renderizado, 2x


def build_logos(out):
    n = total = 0
    for src, stem in LOGOS.items():
        path = os.path.join(LOGO_DIR, src)
        if not os.path.exists(path):
            sys.exit(f"logo ausente: {path}")
        im = Image.open(path).convert("RGBA")
        w = round(im.width * LOGO_H / im.height)
        im = im.resize((w, LOGO_H), Image.LANCZOS)
        dest = os.path.join(out, f"{stem}.webp")
        im.save(dest, "WEBP", quality=78, method=6)
        total += os.path.getsize(dest); n += 1
        print(f"  {stem}.webp  {w}x{LOGO_H}  {os.path.getsize(dest)//1024} KB")
    im = Image.open(CRT_SRC).convert("RGBA")
    im.thumbnail((320, 320), Image.LANCZOS)
    dest = os.path.join(out, "selo-cft-crt.webp")
    im.save(dest, "WEBP", quality=78, method=6)
    total += os.path.getsize(dest); n += 1
    print(f"  selo-cft-crt.webp  {im.width}x{im.height}  {os.path.getsize(dest)//1024} KB")
    return n, total


def main():
    if not os.path.isdir(SRC):
        sys.exit(f"falta {SRC}/")
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)          # limpeza destrutiva: sem órfãos
    os.makedirs(OUT)

    total = count = 0
    for stem, (src_name, widths, crop) in PLAN.items():
        path = os.path.join(SRC, src_name)
        if not os.path.exists(path):
            sys.exit(f"original ausente: {path}")
        im = treat(Image.open(path).convert("RGB"))
        if crop:
            w, h = im.size
            im = im.crop((int(crop[0]*w), int(crop[1]*h), int(crop[2]*w), int(crop[3]*h)))
        for w in widths:
            d = im.copy()
            d.thumbnail((w, w * 4), Image.LANCZOS)
            out = os.path.join(OUT, f"{stem}-{w}.webp")
            d.save(out, "WEBP", quality=QUALITY, method=6)
            n = os.path.getsize(out)
            total += n; count += 1
            print(f"  {stem}-{w}.webp  {d.width}x{d.height}  {n//1024} KB")

    ln, lt = build_logos(OUT)
    count += ln; total += lt

    print(f"\n{count} arquivos · {total//1024} KB")
    if count > MAX_FILES:
        sys.exit(f"ERRO: teto de {MAX_FILES} arquivos estourado ({count})")
    if total > MAX_KB * 1024:
        sys.exit(f"ERRO: teto de {MAX_KB} KB estourado ({total//1024} KB)")
    print(f"dentro do orçamento ({MAX_FILES} arquivos / {MAX_KB} KB)")

if __name__ == "__main__":
    main()
