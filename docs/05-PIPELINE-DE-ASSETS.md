# 05 · Pipeline de assets — regra antiduplicação

## 1. O problema que esta regra existe para evitar

No projeto AutosFlow o build inchou com milhares de imagens derivadas e
duplicatas. O mecanismo é sempre o mesmo: cada tentativa de ajuste gera um
arquivo novo, nenhum arquivo velho é apagado, e ninguém sabe mais qual versão a
página realmente usa.

A correção não é "ter cuidado". É tornar a duplicação **impossível por
estrutura**.

## 2. As quatro regras

### Regra 1 — Original nunca se toca

`Connect-Air/` é somente leitura. Nenhum arquivo dela é renomeado, movido,
convertido ou sobrescrito. Nunca.

### Regra 2 — Um original gera no máximo três derivadas

Cada imagem de conteúdo gera exatamente três larguras, e só:

| Derivada | Largura | Uso |
|---|---|---|
| `-480` | 480 px | celular |
| `-960` | 960 px | tablet e notebook |
| `-1600` | 1600 px | desktop e telas densas |

Formato: **WebP, qualidade 72**. Sem AVIF (ganho pequeno, custo de suporte e
mais um arquivo por imagem). Sem fallback JPEG — todos os navegadores do escopo
suportam WebP há anos.

Logotipos e ícones: **SVG, derivada única**. Não geram as três larguras.

### Regra 3 — O nome do arquivo é determinístico

```
<assunto>-<variante>-<largura>.webp
```

`instalacao-vrf-equipe-960.webp` ✅
`instalacao-vrf-equipe-960-final-v2-NOVO.webp` ❌

Sufixos como `final`, `v2`, `novo`, `copy`, `(1)`, `teste`, `ok` são
**proibidos**. Se o nome precisa de uma versão, o arquivo anterior deveria ter
sido apagado.

### Regra 4 — Toda derivada é produzida por script, nunca à mão

A conversão sai de `tools/build-assets.mjs` (criado na fase de
desenvolvimento), que lê de uma pasta de fontes selecionadas e escreve em
`src/assets/`. Regenerar é **destrutivo**: o script limpa o destino antes de
escrever.

Consequência direta: não existe arquivo órfão, porque nada em `src/assets/`
sobrevive sem estar na lista de entrada.

## 3. Tetos

| Limite | Valor |
|---|---|
| Arquivos em `src/assets/` | **≤ 50** |
| Peso de `src/assets/` | **≤ 1.700 KB** |
| Derivadas por original | **3** (imagens) · **1** (SVG) |

Bater o teto é um sinal de que o layout pede imagens demais, não de que o teto
está errado.

## 4. Registro de assets

Toda imagem publicada tem uma linha aqui. Sem linha, não entra no `src/`.

Derivadas geradas por `tools/build-assets.py` (limpeza destrutiva do destino).
Originais fora do git, refazíveis com `tools/fetch-originals.py`.

| Arquivo final | Origem | Procedência | Onde aparece |
|---|---|---|---|
| `tecnico-casa-maquinas-{420,752}` | `01_Hero_Principal.png` | entrega do cliente, **gerada por IA** | abertura |
| `tecnico-cobertura-{520,868}` | `02_Institucional_15_Anos.png` | entrega do cliente, **gerada por IA** | A empresa |
| `porta-instalar-{620,1240}` | `03_Sistema_VRV.png` (recorte largo) | entrega do cliente, **gerada por IA** | porta "Preciso instalar" |
| `porta-manter-{620,1240}` | `07_Sistema_Chiller.png` (recorte largo) | entrega do cliente, **gerada por IA** | porta "Preciso manter" |
| `sis-vrv-{520,868}` | `03_Sistema_VRV.png` | entrega do cliente, **gerada por IA** | sistema VRV |
| `sis-vrf-{520,868}` | `04_Sistema_VRF.png` | entrega do cliente, **gerada por IA** | sistema VRF |
| `sis-minivrf-{520,868}` | `05_Sistema_Mini_VRF.png` | entrega do cliente, **gerada por IA** | Mini VRF |
| `sis-self-{520,868}` | `06_Sistema_Self_Contained.png` | entrega do cliente, **gerada por IA** | Self-contained |
| `sis-chiller-{520,868}` | `07_Sistema_Chiller.png` | entrega do cliente, **gerada por IA** | Chiller |
| `sis-fancoil-{520,868}` | `08_Sistema_Fancoil.png` | entrega do cliente, **gerada por IA** | Fancoil |
| `sis-splitao-{520,868}` | `09_Sistema_Splitao.png` | entrega do cliente, **gerada por IA** | Splitão |
| `sis-split-{520,868}` | `10_Split_Inverter_e_Multi_Split.png` | entrega do cliente, **gerada por IA** | Split Inverter e Multi Split |

Os dez originais em PNG estão na pasta de entrega
`04 - IMAGENS PARA O SITE/01 - IMAGENS` e são copiados para `assets/`. **Não
estão no git** (ver `.gitignore`) e **não são refazíveis** por
`tools/fetch-originals.py`, que só busca acervo público: se `assets/` for
limpo, é preciso copiar da pasta de entrega de novo.

### Logos, derivada única

| Arquivo final | Origem | Observação |
|---|---|---|
| `parceiro-cacau-show`, `parceiro-oswaldo-cruz`, `parceiro-jtc`, `parceiro-ykp`, `parceiro-utc` | os 5 PNG da entrega de 27/10 | altura normalizada em 120 px, cor original |
| `parceiro-wolfmann` | `logo_wolfmann_construtora.png`, **entrega de 05/11/2026** | o logotipo que faltava. Arquivado em `Connect-Air/`, junto dos outros |
| `selo-cft-crt` | `logo_sistema_cft_crt.png` | 320 px, **mantém a cor**: o brasão em escala de cinza descaracteriza |

### Obras realizadas, fotografia de verdade (30/11/2026)

Nove fotografias das próprias obras da Connect-Air, da pasta de entrega
`Serviços anteriormente realizados`. **Não são geradas por IA** — são JPEG de
WhatsApp tirados em obra, sem manifesto C2PA, sem EXIF de orientação e sem GPS.

| Arquivo final | Origem | Recorte | Onde aparece |
|---|---|---|---|
| `obra-jtc-fachada-durante-{620,1200}` | `obra_jtc_fachada_durante.jpg` | 3:2 | JTC, "Durante" |
| `obra-jtc-fachada-entregue-{620,1200}` | `obra_jtc_fachada_entregue.jpg` | 3:2 | JTC, "Depois" |
| `obra-jtc-equipe-{420,840}` | `obra_jtc_equipe.jpg` | 3:4 | JTC, equipe no forro |
| `obra-jtc-fancoil-{420,840}` | `obra_jtc_fancoil.jpg` | 3:4 | JTC, fancoil içado |
| `obra-jtc-entregue-{420,840}` | `obra_jtc_entregue.jpg` | 3:4 | JTC, escritório pronto |
| `obra-banco-garagem-{450,900}` | `obra_banco_garagem.jpg` | 16:9 | Agência, faixa do subsolo |
| `obra-banco-condensadoras-{420,840}` | `obra_banco_condensadoras.jpg` | 3:4 | Agência, unidades chegando |
| `obra-banco-casa-maquinas-{420,840}` | `obra_banco_casa_maquinas.jpg` | 3:4 | Agência, casa de máquinas |
| `obra-banco-quadro-{420,840}` | `obra_banco_quadro.jpg` | 3:4 | Agência, quadro energizado |

Três decisões ficaram registradas:

1. **A agência bancária não é nomeada.** A pasta diz qual banco é; a página diz
   só "Agência bancária, Av. Pires do Rio, São Paulo". Nomear um cliente que
   não está entre os seis logos autorizados depende de autorização escrita dele.
   A JTC, que já é logo publicado, é nomeada.
2. **Uma foto foi descartada por rosto de terceiro.** O salão cheio da JTC
   mostra funcionários identificáveis em primeiro plano. Ficou de fora.
3. **Três formatos de origem, três recortes.** As fotos vieram em 9:16 (uma
   delas com tarja de story, conteúdo real entre y 462 e 1137 de 1600), 3:4 e
   4:3. Cada recorte do `PLAN` leva o arquivo à proporção **exata** do slot,
   e as larguras foram escolhidas para que nenhuma imagem seja ampliada:
   medido no navegador, a maior escala de renderização é **1,00**.

**49 arquivos, 1.462 KB.** O script falha o build se passar de 50 arquivos ou
1.700 KB. A página inteira, rolada de ponta a ponta a 1440px, transfere
**457 KB** (334 KB de imagem em 22 arquivos) — contra 1,5 MB de teto contratual.
A seção de obras custa 128 KB disso em tela comum e 272 KB em tela densa.

### A seção virou tira horizontal (30/11/2026, mesmo dia)

O cliente da agência pediu um carrossel. O grid de ladrilhos saiu e as duas
obras viraram **tiras horizontais com scroll-snap** (`.rail`), sem biblioteca
e sem slider: a rolagem é a do navegador (dedo, trackpad, Shift+roda, setas
do teclado) e o JavaScript só acende as setas quando há o que rolar.

A forma resolve o problema dos três formatos sem recorte novo. **A altura é
única (392px) e a largura vem da proporção da foto**: a deitada mede 588px, a
vertical 294px e a faixa 697px. Nenhuma passa da largura nativa do arquivo, e
as duas fotos da fachada — 588 + 588 + vão — cabem inteiras na coluna de
texto, de modo que o *Durante/Depois* continua aparecendo **comparado**, que
era a única razão de ele existir.

Abaixo de 900px a altura fixa transformaria a foto vertical numa miniatura de
195px. Ali a tira troca de regra: **caixa igual para todo slide**, com a foto
encaixada inteira dentro dela (`object-fit: contain`, não `cover`). A sobra
fica no degrau de tom do fundo, como moldura, e as legendas de todos os
slides ficam na mesma linha. Nada é cortado.

Duas decisões de contenção que o navegador cobrou:

1. **A tira não vaza para fora da coluna de texto.** Vazou na primeira versão,
   e o inspetor acusou `edge-text`: a legenda da foto seguinte ficava rente à
   borda da tela. Ela termina onde o texto termina; o recorte da foto seguinte,
   ali, é o que avisa que a sequência continua.
2. **Até 1060px as setas andam junto do endereço**, não na outra ponta do
   cabeçalho: com o título curto, o vão virava buraco.

**Medido de novo:** maior escala de renderização **1,00** (1440, 768 e 390); as
nove fotos custam **106 KB** em tela comum, contra os 128 KB do grid, porque
os slots encolheram; a página inteira, com as duas tiras roladas até o fim,
transfere **456 KB**. Quem só desce a página sem tocar nas tiras carrega 99 KB
dessas fotos.

**Dois WARN novos do inspetor, assumidos:** `side-scroll` e `empty-middle`
apontam exatamente a tira horizontal. São a feição pedida, com seta, estado
desabilitado na ponta e foto cortada à direita avisando que há mais. Os 3 FAIL
que sobram são os de sempre: a manchete de 11 palavras do Márcio, a redação de
uma avaliação do Google e a ausência de vídeo, vetada em contrato.

### Mais 61 fotos: o índice de obras (03/12/2026)

O cliente mandou outro lote, maior que o primeiro: **61 fotografias**, de sete
obras novas e de um treinamento de fabricante. O recado do Tico veio junto com
elas: *"ele não para de mandar. Vamos ter que pensar em algo pra não ter 1 km
de página"*, e a carta branca: *"qualquer coisa abre uma página com a galeria
ou pop-up, confio em você"*.

Não abriu página nova (o contrato é de página única) nem virou pop-up com
JavaScript. Virou um **índice de capas onde cada obra é um `<details>`
fechado**.

A aposta toda está numa regra do navegador: **imagem com `loading="lazy"`
dentro de um elemento em `display:none` não é baixada**. As 42 fotografias do
índice estão no HTML desde o primeiro byte — são indexáveis, funcionam sem
JavaScript, e o `<details>` é do próprio HTML —, mas nenhuma sai do servidor
até alguém abrir a obra. **Medido no navegador: 42 no DOM, 0 baixadas.**

Aberta, a obra ocupa a linha inteira do índice e revela **a mesma tira da JTC**:
altura única, largura pela proporção da foto. Como todas vieram do mesmo
celular, em 4/3 ou 3/4, **não há um recorte sequer** nesta leva: a largura do
slot segue a proporção do arquivo e a foto entra inteira. O `grid-auto-flow:
dense` faz as capas seguintes subirem para o buraco que a obra aberta deixa,
senão a primeira fileira ficava com duas células vazias.

#### O que foi medido

| | |
|---|---|
| Página rolada de ponta a ponta, **sem abrir obra nenhuma** | **635 KB** |
| Abrindo **as oito obras** e rolando cada tira até o fim | **891 KB** |
| Uma obra típica (sete fotos, as cinco visíveis) | 51 KB |
| Escala máxima de renderização | **1,00** (1440, 768 e 390) |
| Conjunto no disco | 145 arquivos · 3.249 KB (teto 160 / 4.200) |

O pior caso concebível — alguém que abre as nove obras e arrasta todas as tiras
até o fim — custa **891 KB**, contra 1,5 MB de teto contratual. No plano free da
Vercel isso é ruído: a franquia de banda aguentaria mais de cem mil visitas
desse tipo por mês.

#### Curadoria: 61 chegaram, 41 entraram

- **Duas fotos de planta baixa saíram.** A da obra de Moema trazia o selo da
  projetista no canto; a de Vila Mariana, as plantas do pavimento pregadas na
  parede. São as duas únicas imagens do lote que podiam vazar documento de
  cliente, e visualmente eram foto de papel. Fora.
- **A melhor foto da Fatec saiu.** Um profissional lendo o projeto sobre o
  cavalete, de rosto plenamente identificável e sem uniforme que o ligue à
  Connect-Air. Fica pendente de autorização dele; é a única exclusão que vale a
  pena reverter.
- **Dois rostos de terceiros saíram** do lote do treinamento: há outras pessoas
  nas fotos de showroom, e elas não têm nada a ver com o site.
- **As 17 fotos do treinamento não entraram como obra**, porque não são obra:
  são showroom de fabricante. Duas delas, escolhidas por **não** exibirem
  parede de marca nenhuma, foram para a faixa de credenciamento, com a frase
  que descreve o que elas são: atualização técnica em Inverter e VRF. A página
  não sugere parceria com fabricante que não existe.
- As demais saíram por redundância ou por serem parede branca com um eletroduto.

#### Duas decisões de nome e de prova

1. **Os clientes passaram a ser nomeados, sem unidade nem endereço**, como o
   Tico pediu em 30/11: *"poderia colocar exemplo: Bradesco (fotos), JTC
   (fotos) sem colocar unidade ou endereço"*. A agência da Av. Pires do Rio
   virou **Bradesco**; entraram **Fatec** e **Óticas Gassi**. Os nomes vieram do
   próprio Márcio, nas legendas que ele mandou. **Fica o registro:** Bradesco,
   Fatec e Óticas Gassi não estão entre os seis logos com autorização escrita.
   Se algum deles reclamar, o nome sai em um commit de uma linha.
2. **A décima imagem de IA saiu da página.** A seção "A empresa" mostrava um
   retrato sintético desde 09/11. Agora mostra o Márcio de verdade, de uniforme,
   capacete e cinturão de segurança sobre a cobertura da obra de Alphaville —
   que por acaso é também a prova visual das NR35 e NR06 citadas logo abaixo,
   nos credenciamentos. `tecnico-cobertura` saiu do `PLAN`.

#### Os dois WARN do inspetor, de novo

`side-scroll` agora acusa nove tiras em vez de duas, e `empty-middle` acusa a
seção de obras. São os mesmos dois de 30/11, pela mesma razão: o detector lê
rolagem horizontal como conteúdo cortado. Continuam assumidos.

### Enxugada de 06/11/2026

A refatoração de UX tirou a foto que trocava na seção de sistemas e trocou a
fotografia da porta "Preciso instalar". Com isso **duto-1957**, **controles-1957**
e **chiller-1440** ficaram sem uso e saíram do plano — 159 KB e 5 arquivos a
menos, sem perder nada na página.

Efeito colateral bom: as duas chapas P&B de 1957 eram justamente essas. **As
quatro fotografias que sobraram são todas coloridas**, e a inconsistência
cinza-ao-lado-de-cor deixou de existir. O teto voltou de 560 para 450 KB.

### Tratamento: cor original (06/11/2026)

Até 06/11 toda fotografia passava por um **duotone** entre o azul da marca e o
papel da página. Ele servia para unir imagens de origens diferentes num conjunto
que não tinha nenhuma foto do cliente — e cobrava por isso a cor de todas elas,
deixando a página inteira monocromática.

O duotone saiu. A foto entra como ela é, com um empurrão discreto de contraste
(1,04) e saturação (1,06) só para aguentar a compressão.

> O teto subiu de 500 para 560 KB por um motivo declarado: cor custa mais bytes
> que uma rampa de um canal só, e espremer a qualidade até caber nos 500 deixava
> artefato visível. A página inteira fica em 664 KB, contra 1,5 MB de teto
> contratual. Quando as fotos do Márcio chegarem, as de acervo saem, abrem
> ~420 KB e o teto volta para 500.

> **Obsoleto a partir de 09/11/2026.** As fotografias de acervo saíram da
> página; o que está escrito acima vale como registro do que havia antes. Ver
> a seção seguinte.

### Troca de 09/11/2026: as dez imagens da entrega

O cliente entregou dez imagens na pasta `04 - IMAGENS PARA O SITE`, com um
documento de apoio mapeando cada uma a uma seção. **As dez são sintéticas**:
todas carregam um manifesto C2PA (Content Credentials) assinado pela OpenAI,
legível com `grep -a -i c2pa` no próprio arquivo. Nenhuma é fotografia, e
nenhuma retrata obra, equipamento ou equipe da Connect-Air.

A procedência foi apontada antes do uso e o uso foi autorizado por João Victor
Menin (EBSS Mídia) em 09/11/2026. Três consequências ficaram registradas no
código:

1. **O rodapé não credita mais o Wikimedia** — seria falso. Entre 09/11 e
   19/11/2026 havia no lugar a frase *"Imagens ilustrativas geradas por IA. Não
   retratam obras, instalações ou equipe da Connect-Air."* **O cliente pediu a
   remoção em 19/11/2026 e ela saiu.** O rodapé hoje não diz nada sobre a
   origem das imagens: nada na página avisa o visitante de que o retrato da
   seção "A empresa" é uma pessoa que não existe. A decisão é do cliente e está
   registrada aqui para que ninguém a tome por descuido.
2. **Os textos alternativos não afirmam identidade.** Descrevem a cena
   ("Técnico em cobertura de edifício, com bateria de condensadoras ao fundo"),
   nunca a pessoa.
3. **`assets/credits.json` guarda a nota C2PA** de cada arquivo, com a data e o
   nome de quem autorizou.

As seis fotografias de acervo saíram junto. O pedido das fotos reais do Márcio
([`07-PEDIDO-DE-FOTOS.md`](07-PEDIDO-DE-FOTOS.md)) **continua de pé**: imagem
gerada é melhor do que chapa de 1957 em preto e branco, mas segue não sendo a
obra dele.

> **Parcialmente atendido em 30/11/2026.** Chegaram nove fotografias de obra de
> verdade, e elas ganharam seção própria ("Obras que já entregamos"). As dez
> imagens de IA continuam onde estavam — abertura, portas, sistemas e
> institucional —, porque nenhuma das nove cobre esses papeis. Ver a seção
> "Obras realizadas, fotografia de verdade" acima.

#### Recortes

O CSS corta com `object-fit: cover`. Entregar o quadro 4:3 original faria o
navegador ampliar a imagem 1,6× no slot 4:5 da seção de sistemas e borrar. Por
isso o `PLAN` recorta cada imagem **já na proporção do slot** — e o recorte é
escolhido por imagem, não centralizado: em `05_Sistema_Mini_VRF` o centro cai no
caixilho da janela e perde tanto a condensadora quanto a recepção.

### Descartadas na curadoria

| Imagem | Motivo |
|---|---|
| “UTC Engenharia” como rótulo | **Erro meu, corrigido.** O logo enviado é da **UTC Óleo e Gás** e eu o havia rotulado como UTC Engenharia e linkado para o Instagram da Wölfmann Construtora, que é outra empresa. Hoje o logo aparece com o nome correto, sem link. ⚠️ **O arquivo da entrega de 05/11 continua se chamando `4_logo_utc_engenharia.png` e continua sendo a marca da UTC Óleo e Gás** — byte a byte o mesmo de 27/10. A divergência entre nome e marca segue aberta com o cliente. |
| Grafia “Wolfmann” | O documento do cliente escreve **Wolfmann**; o logotipo entregue escreve **Wölfmann**, com trema. A página segue o logotipo, que é a marca. |
| Técnicos de HVAC (USAF, domínio público) | São militares americanos identificáveis. Um visitante poderia tomá-los pela equipe da Connect-Air. |
| `chiller-plant-scada-system` | Monitores de supervisório: outro mundo visual, não senta na sala escura. |
| `industrial-water-cooling-tower`, `air-conditioning-plant-science` | Céu azul e gramado: claras demais para uma página escura. |
| `double-radial-fan` | Cotas em vermelho e carimbo de data: parece catálogo de oficina. |

## 5. Estado atual dos materiais de marca

### Já disponível e limpo

| Arquivo | Origem | Observação |
|---|---|---|
| `favicon_connect_air.svg` | cliente | **1,2 KB, 4 paths, vetor limpo.** É o símbolo da marca em estado ideal. Usar como favicon **e** como símbolo na página. Copiado para `brand/simbolo-connect-air.svg`. |
| `brand/logo-horizontal.svg` | reconstruído do `.ai` | ✅ **7,6 KB**, dentro do alvo. Ver `brand/README.md`. |

### Precisa de trabalho

| Item | Situação | Encaminhamento |
|---|---|---|
| ~~Lockup horizontal~~ | ✅ **resolvido em 27/10** — reconstruído em **7,6 KB** contra os 62 KB da exportação automática | — |
| `1_logotipo_connect_air.png` | 15478 × 3866 px | Não vai para a web em hipótese alguma. É arquivo de arte. |
| `2_logotipo_connect_air.png` | 8434 × 7085 px | Idem. |
| `img_perfil_connect_air.png` | 4436 × 4437 px | Possível fonte para a imagem Open Graph (1200 × 630). |
| Logos de parceiros (5 PNG) | 720–2000 px, fundo transparente | Derivada única em WebP com **altura normalizada em 80 px**, escala de cinza aplicada por CSS (`filter: grayscale(1)`), não por arquivo. 5 arquivos, ~15 KB somados. |
| `logo_sistema_cft_crt.png` | 1536 × 1536 px, brasão colorido | Derivada única, 160 px. **Mantém cor** — brasão em escala de cinza descaracteriza. |

### Fora do build, em definitivo

| Item | Peso | Decisão |
|---|---|---|
| `saveweb2zip-com-www-waveofunboxing-com-br.zip` | **49 MB** — 209 arquivos, 118 WebP, 25 `woff2`, 6 MP4, HTML de 1 MB | Captura de um site feito em Framer, guardada como **referência visual**. Fica em `Connect-Air/`, ignorada pelo git, **nunca descompactada dentro do projeto**. Serve de exemplo de direção; é também o exemplo exato do peso que este projeto não pode ter. |

## 6. Imagem Open Graph

Um arquivo, 1200 × 630, **≤ 80 KB**, gerado a partir do lockup vertical sobre
fundo `#021D64`. Não entra no teto de 25 porque não é carregado pela página.
