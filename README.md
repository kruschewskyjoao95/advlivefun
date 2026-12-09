# JurisAdv

Marketplace jurídico bilateral em validação, com uma camada de compliance
desde a especificação. Uma pessoa publica um resumo minimizado e pode receber
contatos de até dois advogados verificados, em conversas privadas e
independentes.

**Etapa 0 · Especificação — concluída.** A fonte única de produto e arquitetura
está em [`ROADMAP.md`](ROADMAP.md); as decisões detalhadas estão em
[`docs/adr`](docs/adr). As invariantes de conformidade estão em
[`COMPLIANCE.md`](COMPLIANCE.md).

## Estado do projeto

O repositório contém a mecânica de teste local revisada para conformidade
OAB/LGPD (partindo de [`docs/redesignwithmatt.md`](docs/redesignwithmatt.md),
com remoção dos excessos éticos e de sigilo): landing page, lista de interesse,
cadastro por convite com validação manual, feed cronológico do advogado (com
filtro de área, UF e cidade e aviso de inscrição suplementar para outra UF),
publicação minimizada (até 300 caracteres), conversas de um para um apenas para
contato inicial (com nome completo e OAB/UF do advogado visíveis, trava completa
do Provimento 205/2021 na primeira abordagem e bloqueio de promessa/desconto/urgência
nas respostas, sem botão de escolha nem punição por troca de contato), créditos
de teste consumidos ao iniciar conversa (sem devolução automática por falta de
resposta), retenção curta de 90 dias, moderação que nunca lê o histórico completo
e painel `/admin`.
Não existe checkout ou cobrança real; tampouco verificação real de OAB, CPF ou
telefone, envio de e-mail, comentários, votos ou página de detalhe do post.

A conta Stripe ainda não foi criada. Integração futura depende da conta,
produtos/preços, portal e webhook, além da aprovação jurídica e de privacidade.

## Stack

- Bun
- Next.js e TypeScript
- PostgreSQL e Drizzle ORM
- Stripe como adapter externo futuro
- Zod

## Desenvolvimento local

Instale as dependências:

```bash
bun install
```

Defina `DATABASE_URL` para o PostgreSQL local, aplique as migrações e inicie o
servidor:

```bash
cp .env.example .env.local
docker compose up -d postgres   # opcional: PostgreSQL na porta 55432
bun run db:push
bun dev
```

## Operação do teste

```bash
# dois acessos de administração (admin e admincliente); as senhas aparecem uma vez
bun --env-file=.env.local scripts/seed-admin.ts

# 10 casos fictícios para desenhar o feed; --limpar remove tudo
bun --env-file=.env.local scripts/seed-casos-ficticios.ts
bun --env-file=.env.local scripts/seed-casos-ficticios.ts --limpar

# roteiro ponta a ponta contra o banco local; apaga o que criou
bun --env-file=.env.local scripts/roteiro-teste.ts
```

O cadastro exige `CONVITE_TESTE` no ambiente (veja `.env.example`). Sem a
variável, o cadastro fica fechado.

## Verificações

```bash
bun test
bun run typecheck
bun run lint
bun run build
```

## Próximas etapas

1. validação assistida, parecer jurídico, privacidade e segurança;
2. identidade com Better Auth, papéis e verificação OAB;
3. publicação minimizada, consentimento, mural e RLS;
4. assinatura, saldo e integração Stripe;
5. contato concorrente, conversas e piloto assistido.

Nenhum caso real pode ser recebido nem a primeira cobrança executada antes dos
gates jurídicos, de privacidade, segurança, concorrência e observabilidade
descritos no roadmap.
