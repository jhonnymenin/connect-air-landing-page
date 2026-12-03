# 07 · Pedido de fotos — para mandar ao Márcio

> **Atendido quase por inteiro — 03/12/2026.** O Márcio mandou mais 61
> fotografias, de sete obras novas e de um treinamento de fabricante. Com elas,
> **o retrato dele entrou na seção "A empresa"** — ele de uniforme, capacete e
> cinturão de segurança sobre a cobertura da obra de Alphaville — e tirou dali a
> imagem de IA que ocupava o lugar desde 09/11. A página passou a ter **nove
> obras e 47 fotografias reais**, num índice com visualização sob demanda.
>
> **O que ainda falta:** uma **foto de equipe** (duas ou três pessoas de
> uniforme juntas, não um técnico sozinho de costas), uma cena forte o bastante
> para substituir a **abertura gerada por IA**, e os **originais das 16 fotos do
> perfil do Google**.
>
> *(Em 30/11/2026 tinham chegado as primeiras 11 fotos, da JTC e da agência
> bancária, que abriram a seção "Obras que já entregamos".)*

Desde 09/11/2026 a página usa **10 imagens geradas por IA**, entregues pelo
cliente e declaradas como ilustrativas no rodapé. Elas resolvem a aparência,
não a prova: **nenhuma mostra uma obra da Connect-Air**, e o retrato da seção
"A empresa" é uma pessoa que não existe. O pedido abaixo continua valendo —
e, com o rosto sintético na página, vale mais do que antes.

*(Até 08/11/2026 a página usava 6 fotografias de acervo público, creditadas no
rodapé. O texto a seguir foi escrito naquele contexto.)*
Elas mostram o mundo do ofício, nunca a obra da Connect-Air. Funcionam, mas
qualquer foto real do trabalho dele vale mais que todas as seis juntas.

**Duas coisas que facilitam o pedido:**

1. Já existem **16 fotos no perfil do Google** da Connect-Air. Não precisa de
   produção nova: basta ele mandar os **originais** dessas.
2. O contrato não inclui produção de fotos, então quem fotografa é ele. Quanto
   mais específico o pedido, melhor o resultado.

---

## Mensagem pronta

> Márcio, pra deixar o site com a cara da Connect-Air de verdade, preciso de
> umas fotos suas. Vi que você já tem 16 no perfil do Google — se puder me
> mandar os originais delas pelo WhatsApp (sem compactar, se der), já ajuda
> muito.
>
> Se puder tirar mais algumas, o que mais rende é:
>
> 1. **Equipamento instalado e acabado** — um VRF, chiller, splitão ou fancoil
>    que ficou bom. De longe, mostrando o conjunto.
> 2. **Serviço acontecendo** — técnico uniformizado trabalhando, com EPI.
>    Essa é a que mais passa confiança.
> 3. **Casa de máquinas organizada** — tubulação, quadro, o serviço bem feito.
> 4. **Ambiente pronto** — a loja, o restaurante, o galpão ou a sala já
>    climatizada. Não precisa aparecer o aparelho.
> 5. **A equipe** — vocês de uniforme, na frente da van ou numa obra.
> 6. **Você** — uma foto sua, pra assinar a parte "quem somos".
>
> Dicas rápidas: celular na **horizontal**, com **luz** (de dia ou com a área
> acesa), sem filtro, e manda **como documento** no WhatsApp pra não perder
> qualidade. Umas 8 a 12 já resolvem o site inteiro.

---

## O que cada foto destrava na página

| Foto | Onde entra | O que resolve |
|---|---|---|
| Equipamento acabado | **Abertura** | Troca a foto de acervo pela obra real. É a primeira coisa que o visitante vê |
| Serviço acontecendo | **Abertura** ou *Preciso manter* | A que mais passa confiança num serviço técnico |
| Casa de máquinas | *Preciso instalar* e lista de sistemas | Dá contexto técnico a cada sistema |
| Ambiente pronto | **A empresa** | Mostra o resultado, não o aparelho. É a estratégia da Trane (ver [`reference/REFERENCIAS.md`](../reference/REFERENCIAS.md)) |
| Equipe | **A empresa** | Cumpre a exigência de "foto real" do escopo § 03 |
| Márcio | **A empresa** | Assina a seção. Os depoimentos citam o nome dele o tempo todo |

## O que acontece quando elas chegarem

1. As 6 de acervo saem, e com elas os créditos do rodapé.
2. Abrem **cerca de 370 KB** no orçamento de imagens, que hoje está em
   490 de 500 KB.
3. Com folga de peso e imagens que valem a pena, **a abertura rotativa passa a
   fazer sentido** — hoje não faz, porque rotacionar acervo só chama atenção
   para o fato de ser acervo.
4. O tratamento duotone azul pode ser aliviado ou removido: ele existe hoje para
   unificar fotos de origens diferentes. Com um conjunto próprio, coerente, a
   foto pode aparecer na cor natural.

> Regra que continua valendo: nenhuma imagem entra em `src/` sem estar
> registrada em [`05-PIPELINE-DE-ASSETS.md`](05-PIPELINE-DE-ASSETS.md), e o
> script de build falha se passar de 25 arquivos ou 500 KB.
