# Redesign do JurisAdv — decisões da entrevista (grilling)

Registro de todas as perguntas e respostas da sessão de grilling sobre o
redesign do JurisAdv: um feed de dúvidas jurídicas com mecânica de feed
(áreas como comunidades, post → conversa), sem comentários e sem votos,
sob sigilo rígido por causa das regras da OAB e da LGPD.

Convenções deste registro:

- **Aceito** = o responsável respondeu `sim` à recomendação.
- **Corrigido** = o responsável respondeu com uma regra própria, que é a
  que vale (a recomendação original fica registrada para rastreabilidade).
- Nada aqui foi implementado ainda: o resumo só vira código depois da
  confirmação do responsável.

---

## Rodada 1 — Fundação

### Q1 — Assunto e natureza da conversa

Pergunta: o assunto é o JurisAdv (feed de dúvidas estilo Reddit)? E quando
se clica em "Iniciar conversa", o que nasce?

**Resposta (corrigido/esclarecido pelo responsável):** ao clicar em
"Iniciar conversa", cria-se um chat **somente entre o cliente e aquele
advogado**. Ninguém mais tem acesso a isso. Essa é a decisão-mãe de
privacidade do produto.

### Q2 — Para quem o feed existe primeiro

Pergunta: o feed é ferramenta do advogado (vê os resumos); o cliente só
publica e espera, sem ver posts de outros clientes?

**Resposta: aceito.** Feed é do advogado; cliente publica e vive em
`/conversas`.

### Q3 — Os 10 casos fictícios

Pergunta: os casos fictícios são apenas massa de teste local para desenho,
nunca confundíveis com demanda real, e saem antes de qualquer piloto?

**Resposta: aceito.** Fictício é ambiente de desenvolvimento, com autor
marcado (`casos-ficticios-demo`) e remoção em uma query.

### Q4 — Mecânica, não pele; sigilo

Pergunta: o que se aproveita do Reddit é a mecânica (feed denso, áreas como
comunidades, post → conversa), não a pele (laranja, votos, karma)?

**Resposta: aceito, com ênfase do responsável:** mecânica sim, mas tudo
**sigiloso** por causa das regras rígidas da OAB e da lei de proteção de
dados (LGPD). Sem votos e sem comentários públicos; a ação do post é
"Iniciar conversa".

### Q5 — Critério de sucesso desta fase

Pergunta: a fase termina com o feed usável para teste local; piloto com
caso real continua bloqueado pelo parecer jurídico do roadmap?

**Resposta: aceito.** Teste local agora; piloto real só depois do gate
jurídico.

---

## Rodada 2 — Conversa 1-a-1 e sigilo

### Q6 — Quem pode ler o chat

**Aceito.** Só os dois participantes. Nem outro advogado, nem a outra
conversa do mesmo post, nem a equipe da plataforma no dia a dia. Humano só
acessa se um dos dois denunciar aquela conversa ou por ordem judicial, e
esse acesso fica registrado.

### Q7 — O que o segundo advogado enxerga

**Aceito.** Só a contagem ("1 de 2 contatos disponíveis"). Nunca quem foi o
primeiro advogado, nem qualquer conteúdo do outro chat. O cliente vê as
duas conversas separadas, sem uma saber da outra.

### Q8 — Identidade e contato (corrigido na Rodada 2, detalhado na 3)

Recomendação original: advogado identificado (nome/OAB), cliente só com o
primeiro nome.

**Resposta (corrigido):** para estar na plataforma, **tanto o advogado
quanto a pessoa têm que ter todos os dados validados**. E **telefone/e-mail
só aparecem depois que a pessoa escolhe o advogado** (ver Q13).

### Q9 — Primeira mensagem e links

**Aceito, com reforço do responsável.** A primeira mensagem do advogado é
apresentação + o que entendeu do resumo + uma pergunta. Sem preço, sem
promessa de resultado — e **sem link nunca** (pode ser algo malicioso).
A plataforma mostra essa regra antes de enviar.

### Q10 — Prévia do post (corrigido)

Recomendação original: prévia obrigatória + bloqueio de identificadores
antes de publicar.

**Resposta (corrigido):** tem que ser somente uma **prévia limitada**,
para o advogado ter uma ideia do caso (detalhado na Q15).

### Q11 — Fim e apagamento do chat (corrigido)

Recomendação original: cliente pode encerrar e pedir apagamento.

**Resposta (corrigido):** as conversas **ficam no histórico para ambos
terem provas** caso o cliente ou o advogado acuse alguma parte. O prazo
desse guarda ficou para decidir (decidido na Q12: 5 anos).

---

## Rodada 3 — Escolha, prévia limitada e histórico-prova

### Q12 — Prazo do histórico

**Aceito: 5 anos** contados da última mensagem, acessíveis só aos dois
participantes. Depois, apagamento automático com aviso aos dois 30 dias
antes. Denúncia aberta ou ordem judicial trava o prazo até resolver.

### Q13 — O momento da escolha

**Aceito (o descarte foi desenhado na Q18).** Conversar não é escolher.
Só ao clicar em "Escolher este advogado" é que telefone/e-mail dos dois
lados aparecem um para o outro. Nesse momento a outra conversa é
encerrada sem expor o motivo real.

### Q14 — Validação dos dois lados (reforçado)

**Aceito, com reforço do responsável:** o cliente também **cria conta,
com CPF, número (telefone) válido etc.** Advogado só entra com OAB
(número + UF) conferida e dados validados. Validação é portão de entrada;
documento nenhum aparece no feed ou no chat.

### Q15 — Prévia limitada, na prática

**Aceito.** O advogado vê no feed apenas: área, cidade/UF e um resumo
curto escrito pela própria pessoa, **com limite de 300 caracteres** — o
suficiente para ter ideia do caso. Os detalhes só são contados dentro do
chat, pela pessoa.

### Q16 — Bloqueio e punição dentro do chat (corrigido — virou sanção)

Recomendação original: bloquear link/telefone/e-mail na mensagem até a
escolha.

**Resposta (corrigido):** a conversa vai ser bloqueada e:

- se for o **advogado** que tentar passar contato/link: ele **perde o
  crédito** e **fica fora da plataforma por 24 horas**;
- se for a **outra pessoa (cliente)**: ela **perde o acesso à conta por
  24 horas**.

(Detalhes da sanção fechados nas Q19–Q21 e Q23.)

### Q17 — Depois da escolha, o chat continua

**Aceito.** Escolher não expulsa ninguém: a conversa continua disponível
(é a prova dos dois, Q11/Q12), só ganha o cartão de contato. A contratação
acontece fora da plataforma, sem participação nem cobrança da plataforma
sobre ela.

---

## Rodada 4 — Descarte, sanção e validação prática

### Q18 — Como descartar o advogado (resposta à Q13)

**Aceito.** Ao escolher um advogado (ou tocar em "Encerrar"), a plataforma
oferece uma mensagem pronta e educada — "Obrigado pelo contato e pelas
orientações. Decidi encerrar esta conversa por aqui." — editável pela
pessoa (sem contato/link). Ao confirmar, a conversa vira **somente
leitura** para os dois: o advogado lê o histórico, não responde mais, não
é punido e nunca fica sabendo se houve outro escolhido. Se a pessoa sumir,
após **14 dias sem resposta** a conversa arquiva sozinha com o mesmo
aviso neutro.

### Q19 — Gatilho da punição

**Aceito.** Só dispara na detecção de tentativa de passar contato antes
da escolha (link, telefone ou e-mail no texto). A mensagem **não é
entregue**; quem enviou vê na hora "mensagem bloqueada: contato só após a
escolha"; a conversa fica travada (somente leitura) para os dois.

### Q20 — A pena, exatamente

**Aceito.** 1ª violação: **24 horas** fora da plataforma (advogado sem
acessar/iniciar; cliente com conta suspensa). 2ª violação: **7 dias**.
3ª: **remoção definitiva**. Sem multa e sem exposição pública: a outra
parte só vê "conversa encerrada".

### Q21 — Crédito do advogado inocente

**Aceito.** Crédito é a vaga/contato gasto para abrir a conversa. Se o
advogado violou, perde o crédito (sem reembolso). Se o cliente violou, o
crédito **volta** para o advogado, que pode usá-lo em outra publicação.

### Q22 — Como valida na prática

**Aceito.** Telefone por código (SMS ou WhatsApp); CPF conferido na
criação da conta; OAB conferida na base pública da OAB (número + UF).
Falha automática cai para revisão manual. Conta fica travada (não publica
nem conversa) enquanto estiver "em análise".

### Q23 — Contestação da punição

**Aceito.** Quem foi punido pode contestar em até **7 dias**. Só então um
humano pode ler **aquela mensagem sinalizada** (a exceção de leitura da
Q6) e manter ou cancelar a pena. Sem contestação, nenhum humano lê nada.

---

## Rodada 5 — Publicação, crédito e moderação

### Q24 — Vida da publicação (corrigido)

Recomendação original: sai do feed com 2 contatos, fechamento manual ou
30 dias; vaga nunca reabre.

**Resposta (corrigido):** mesmo com os 2 contatos usados, **a publicação
continua no feed**. Só fecha quando o cliente quiser remover dali
(complementado na Q31).

### Q25 — Quantas publicações (corrigido)

Recomendação original: 1 publicação ativa por cliente.

**Resposta (corrigido):** o cliente pode fazer **até duas por mês, mas
se forem de assuntos diferentes** (prática fechada na Q32).

### Q26 — Editar depois de publicar

**Aceito.** Editável enquanto ninguém iniciou conversa. Depois do
primeiro contato, não edita mais (o que o advogado leu é a prova) — só
pode encerrar a publicação.

### Q27 — Denúncia do post

**Aceito.** Advogado pode denunciar (identificador que escapou, conteúdo
indevido, golpe). Denunciada, a publicação **sai do feed na hora** até a
revisão. O autor é avisado genericamente ("sua publicação está em
revisão"), sem saber quem denunciou. A revisão lê só o resumo denunciado.

### Q28 — Crédito: quando gasta (dúvida devolvida, resolvida na Q33)

Recomendação original: gasta ao iniciar a conversa; sem resposta, não
devolve.

**Resposta (pergunta do responsável):** "Mas como vamos definir? Se a
pessoa levar 3 ou 4 dias para responder?" — resolvido na Q33 (janela de
7 dias para a primeira resposta).

### Q29 — Plano e cobrança nesta fase

**Aceito.** Advogado navega no feed de graça; crédito só para iniciar
conversa. Nesta fase os créditos são **de teste, gratuitos e marcados
como teste**. Cobrança real (planos 5/10/25 do roadmap) só depois do
parecer jurídico.

### Q30 — Ordem do feed

**Aceito.** **Cronológico, do mais novo ao mais antigo**, com filtros por
área e cidade — e só. Nada de destaque pago, impulsionamento ou advogado
preferencial no topo.

---

## Rodada 6 — Permanência, limites e dados

### Q31 — Publicação lotada fica no ar (confirma Q24)

**Aceito, com adendo do responsável:** com os 2 contatos usados, a
publicação continua visível mostrando "Limite de contatos atingido" —
e **não fica nem mais clicável para entrar na publicação** (não há página
de detalhe do post; o cartão do feed é tudo, e lotou, vira texto sem
ação). Só sai quando o cliente remover. Remover tira do feed, mas **não
toca nas conversas** já abertas.

### Q32 — Duas por mês, assuntos diferentes (prática da Q25)

**Aceito.** Limite de **2 publicações a cada 30 dias**, no máximo **2
ativas ao mesmo tempo**. "Assunto diferente" na prática: **não pode ter
duas ativas da mesma área** — outro caso da mesma área exige encerrar a
atual primeiro. Áreas diferentes podem coexistir.

### Q33 — A resposta que demora (resolve a Q28)

**Aceito.** "Contato" só conta quando vira conversa:

- o advogado inicia e a vaga fica **reservada**;
- a pessoa tem **7 dias** para responder (lembretes no 3º e no 6º dia —
  a janela de 3–4 dias fica folgada dentro disso);
- respondeu uma vez: contato confirmado, crédito gasto em definitivo;
- **não respondeu em 7 dias**: a conversa arquiva sozinha, a vaga da
  publicação é liberada para outro advogado tentar, e o crédito volta
  para quem iniciou.

Sem resposta, ninguém é queimado.

### Q34 — Conversa lenta depois que começou

**Aceito.** Depois da primeira resposta, sem relógio contra ninguém: a
conversa vive até a pessoa escolher, encerrar, ou ficarem **30 dias sem
nenhuma mensagem dos dois lados** — aí arquiva como somente leitura, sem
devolver crédito nem vaga (o contato já aconteceu).

### Q35 — Avisos fora da plataforma

**Aceito.** Nova conversa/mensagem gera e-mail **sem nenhum conteúdo do
caso** — só "você tem uma nova mensagem no JurisAdv" e o link para
entrar. Nada de resumo, nome ou trecho no e-mail. Nesta fase, nada de
WhatsApp.

### Q36 — Conta encerrada e dados de validação

**Aceito.** CPF, telefone e OAB ficam guardados só para validação e
segurança — nunca exibidos. Ao encerrar a conta, os dados de exibição
somem e as publicações são anonimizadas no feed; as conversas existentes
seguem guardadas pelos 5 anos da Q12, como prova dos dois lados.

---

## Rodada 7 — Como roda o teste local

### Q37 — Quem entra no teste

**Aceito.** Só convidados do responsável (ele operando, advogados e
clientes de teste). Nada de cadastro aberto ao público nesta fase.

### Q38 — Validação no teste é simulada

**Aceito.** CPF, telefone e OAB de verdade **não** são integrados agora.
No teste, "validado" = aprovado manualmente pelo responsável (ou marcado
no banco), e a tela nunca finge que houve conferência real. Integração
de verdade é gate posterior, junto com o parecer jurídico.

### Q39 — Crédito e punição já valem no teste

**Aceito.** As regras funcionam de verdade no código: crédito de teste
(5 por advogado) gasta, devolve e queima conforme Q21/Q28/Q33; link no
chat bloqueia e suspende por 24h conforme Q19/Q20. O operador pode
resetar crédito e suspensão manualmente para não travar o teste.

### Q40 — Administração (corrigido)

Recomendação original: sem painel de administração nesta fase; operação
manual no banco/script.

**Resposta (corrigido): "tem que ter tudo já."** Ou seja: **painel de
administração entra nesta fase**, cobrindo a operação que as demais
decisões exigem: aprovar validações manuais (Q38), revisar denúncias de
post (Q27) e de conversa (Q6), decidir contestações de punição (Q23),
resetar crédito e suspensão (Q39) e gerir os créditos de teste (Q29).
Os detalhes finos desse painel foram destrinchados na Rodada 8
(Q44–Q50).

### Q41 — Quando o teste "passou"

**Aceito.** O roteiro ponta a ponta, com pessoas de teste, sem erro:
publicar → aparecer no feed → 2 advogados iniciarem → escolher 1 (contato
revelado, outro descartado com a despedida) → violar uma vez e ver
bloqueio + suspensão → encerrar e ver o histórico guardado. Rodou isso,
a fase está cumprida.

### Q42 — Fora do escopo, explicitamente

**Aceito.** Não entram agora: cobrança/Stripe, verificação real de
OAB/CPF/telefone, WhatsApp, aplicativo, página de detalhe do post,
comentários e votos. Qualquer um que apareça no caminho é desvio.

### Q43 — Destino da massa de teste

**Aceito.** Teste cumprido, apagam-se os 10 casos fictícios e as contas
de teste (autor fictício + contas `@example.com`). O que sobra é o
sistema limpo para a próxima decisão (piloto ou integração de verdade).

---

## Rodada 8 — Painel de administração (fecha a Q40)

### Q44 — Quem é o admin (corrigido)

Recomendação original: um único admin (o responsável), conta separada.

**Resposta (corrigido): "crie duas senhas de admin e admincliente."**
Ou seja: **dois acessos de administração — `admin` e `admincliente`** —
ambos com poder de painel. As senhas em si **não ficam neste arquivo**
(documento vai para o repositório); elas são geradas na implementação e
entregues ao responsável fora do documento. Troca de senha e um terceiro
admin continuam fora desta fase.

### Q45 — Tela inicial do painel

**Aceito.** Home do painel é a **fila de pendências com contadores**:
validações aguardando aprovação, denúncias de post, contestações de
punição e suspensões ativas. Sem dashboard decorativo: zerou a fila,
acabou o trabalho.

### Q46 — Aprovar validação

**Aceito.** O admin vê o que a pessoa enviou (nome, CPF, telefone; do
advogado, número/UF da OAB) e **aprova ou reprova com motivo** (interno).
Para a pessoa, só aviso genérico ("não foi possível validar sua conta;
confira os dados e tente de novo"), sem dizer qual dado falhou.

### Q47 — Julgar denúncia e contestação

**Aceito.** Denúncia de post: admin lê só o resumo e o motivo.
Contestação de punição: admin lê só a **mensagem sinalizada**, nunca a
conversa inteira. Toda decisão (manter/cancelar) fica registrada com
data e motivo.

### Q48 — Créditos e suspensões na mão do admin

**Aceito.** O painel permite dar/tirar crédito de teste, levantar
suspensão antes do prazo e aplicar remoção definitiva — **toda ação
exige motivo escrito**; sem motivo, não salva.

### Q49 — O que o admin NÃO vê

**Aceito.** O painel é ferramenta de decisão, não de leitura: admin não
lê conversa fora de contestação, não navega por chats alheios. Busca de
usuário é por e-mail/ID para um caso concreto, e **todo acesso a dado
pessoal pelo painel fica logado**.

### Q50 — Onde o painel mora

**Aceito.** Rota separada **`/admin`**, protegida pelos acessos da Q44,
**sem nenhum link** na navegação pública. Quem não é admin nem sabe que
ele existe.

---

## Resumo das decisões que mudam o código

1. Chat estritamente 1-a-1 entre cliente e um advogado (Q1/Q6/Q7); a
   outra conversa do mesmo post é invisível em identidade e conteúdo.
2. Feed do advogado; cliente publica e acompanha conversas (Q2). Post é
   prévia limitada: área + cidade/UF + resumo de até 300 caracteres
   (Q10/Q15).
3. Os dois lados entram validados (cliente: conta com CPF e telefone
   válido; advogado: OAB) — no teste, validação manual/simulada rotulada
   (Q8/Q14/Q22/Q38).
4. Telefone/e-mail só aparecem após a escolha explícita "Escolher este
   advogado"; a escolha encerra a outra conversa com despedida pronta e
   editável, sem expor motivo (Q8/Q13/Q18).
5. Sem links em mensagem alguma; contato antes da escolha bloqueia a
   mensagem, trava a conversa e pune: 24h → 7 dias → remoção, invisível
   para a outra parte. Crédito: violou, perde; prejudicado, recupera.
   Contestação em 7 dias libera leitura só da mensagem sinalizada
   (Q9/Q16/Q19–Q21/Q23).
6. "Contato" só conta com a primeira resposta do cliente em até 7 dias
   (lembretes no 3º/6º dia); sem resposta, arquiva, libera a vaga e
   devolve o crédito. Depois, arquiva só com 30 dias de silêncio total
   (Q28/Q33/Q34).
7. Publicação lotada continua visível, sem ação e sem clique para detalhe;
   só sai quando o cliente remove (remoção não toca nas conversas).
   Limite: 2 publicações por 30 dias, máx. 2 ativas, nunca duas da mesma
   área ao mesmo tempo. Editável só até o primeiro contato (Q24–Q26/
   Q31/Q32).
8. Denúncia de post tira do feed na hora até revisão; autor avisado sem
   saber o denunciante (Q27).
9. Feed cronológico com filtros de área/cidade; ver é grátis, iniciar
   consome crédito de teste (5 por advogado); cobrança real só após o
   parecer (Q29/Q30/Q33).
10. Conversas guardadas por 5 anos como prova, só para os participantes;
    notificações por e-mail sem conteúdo; validação nunca é vitrine;
    encerrar a conta anonimiza o feed, mas preserva o histórico-prova
    (Q11/Q12/Q35/Q36).
11. Teste fechado com convidados e roteiro de saída definido; **painel
    de administração incluído nesta fase** (correção da Q40) em `/admin`,
    com dois acessos (`admin` e `admincliente`, Q44), home de filas com
    contadores, aprovação de validação, julgamento de denúncia e
    contestação com leitura mínima, gestão de crédito/suspensão sempre
    com motivo registrado e log de todo acesso a dado pessoal
    (Q45–Q50); fora de escopo: Stripe, verificações reais, WhatsApp,
    app, detalhe do post, comentários e votos. Ao final, massa fictícia
    e contas de teste são apagadas (Q37–Q43).

## Estado da árvore

**Árvore esvaziada.** As 8 rodadas (Q1–Q50) foram respondidas; o galho
da Q40 foi fechado na Rodada 8. Não resta decisão aberta conhecida nesta
entrevista.

## Estado

Entrevista concluída até a confirmação do responsável sobre este resumo.
Nenhuma decisão acima foi implementada em código nesta etapa — inclusive
as senhas da Q44, que serão geradas na implementação e entregues fora
deste documento.
