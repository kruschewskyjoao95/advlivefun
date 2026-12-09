.PHONY: setup dev

# make        instala dependências e cria/configura .env.local (sem apagar o existente)
# make dev    sobe o Postgres, aplica o esquema e roda o app em http://localhost:3000
setup:
	@command -v bun >/dev/null || { echo "Erro: Bun não encontrado. Instale em https://bun.sh e rode 'make' de novo."; exit 1; }
	bun install
	@if [ ! -f .env.local ]; then \
		cp .env.example .env.local; \
		echo "Criado .env.local a partir de .env.example"; \
	fi
	@if grep -q 'gerar com: openssl' .env.local; then \
		secret=$$(openssl rand -base64 32 2>/dev/null || head -c 32 /dev/urandom | base64 | tr -d '\n'); \
		tmp=$$(mktemp); \
		awk -v s="$$secret" '/^BETTER_AUTH_SECRET=/{$$0="BETTER_AUTH_SECRET=" s} {print}' .env.local > $$tmp && mv $$tmp .env.local; \
		echo "Gerado BETTER_AUTH_SECRET em .env.local"; \
	fi
	@if grep -q 'troque-este-codigo' .env.local; then \
		code=$$(openssl rand -hex 4 2>/dev/null || head -c 16 /dev/urandom | od -An -tx1 | tr -d ' \n'); \
		tmp=$$(mktemp); \
		awk -v s="teste-$$code" '/^CONVITE_TESTE=/{$$0="CONVITE_TESTE=" s} {print}' .env.local > $$tmp && mv $$tmp .env.local; \
		echo "Gerado CONVITE_TESTE em .env.local: teste-$$code"; \
	fi

dev: setup
	@command -v docker >/dev/null || { echo "Erro: Docker não encontrado. Instale o Docker ou suba um PostgreSQL na porta 55432."; exit 1; }
	docker compose up -d postgres
	@for i in $$(seq 1 30); do \
		if docker compose exec -T postgres pg_isready -U jurisadv -d jurisadv >/dev/null 2>&1; then break; fi; \
		sleep 1; \
	done
	docker compose exec -T postgres pg_isready -U jurisadv -d jurisadv
	bun --env-file=.env.local run db:push
	@echo "Postgres em localhost:55432 | App em http://localhost:3000 (Ctrl+C para o app e derrubar o banco)"
	@trap 'docker compose down; exit 130' INT TERM; \
	bun run dev; \
	status=$$?; \
	docker compose down; \
	exit $$status
