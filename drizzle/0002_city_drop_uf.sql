-- Idempotente: cobre bancos que aplicaram a 0001 com a coluna "uf" e os que não aplicaram.
ALTER TABLE "early_access_registrations" ADD COLUMN IF NOT EXISTS "city" text;--> statement-breakpoint
ALTER TABLE "early_access_registrations" DROP COLUMN IF EXISTS "uf";
