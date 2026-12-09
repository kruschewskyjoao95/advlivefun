import {
  boolean,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const profileType = pgEnum("profile_type", ["client", "lawyer"]);

export const earlyAccessRegistrations = pgTable(
  "early_access_registrations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    profileType: profileType("profile_type").notNull(),
    // Opcional só para preservar cadastros anteriores a esses campos.
    city: text("city"),
    area: text("area"),
    privacyConsentVersion: text("privacy_consent_version").notNull(),
    consentedAt: timestamp("consented_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
);

// Tabelas do Better Auth (geradas pelo CLI, não editar à mão).
import { relations } from "drizzle-orm";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at")
    .$onUpdate(() => new Date())
    .notNull(),
  // client | lawyer | admin
  role: text("role"),
  // pending | approved | rejected — no teste, aprovação manual pelo admin.
  validationStatus: text("validation_status").default("pending").notNull(),
  validationNote: text("validation_note"),
  // Guardados só para validação e segurança; nunca exibidos fora do painel.
  // shortcut: CPF em claro porque o admin precisa lê-lo para aprovar (Q46);
  // trocar por HMAC/hash quando a verificação real entrar.
  cpf: text("cpf"),
  phone: text("phone"),
  oabNumber: text("oab_number"),
  oabUf: text("oab_uf"),
  credits: integer("credits").default(0).notNull(),
  violations: integer("violations").default(0).notNull(),
  suspendedUntil: timestamp("suspended_until", { withTimezone: true }),
  removedAt: timestamp("removed_at", { withTimezone: true }),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at").notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (table) => [index("session_userId_idx").on(table.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at"),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
  },
  (table) => [index("account_userId_idx").on(table.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text("id").primaryKey(),
    identifier: text("identifier").notNull(),
    value: text("value").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").notNull(),
    updatedAt: timestamp("updated_at").notNull(),
  },
  (table) => [index("verification_identifier_idx").on(table.identifier)],
);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

// Publicações, conversas e mensagens.
export const casePublications = pgTable(
  "case_publications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    authorId: text("author_id")
      .notNull()
      .references(() => user.id),
    area: text("area").notNull(),
    uf: text("uf").notNull(),
    city: text("city").notNull(),
    summary: text("summary").notNull(),
    consentVersion: text("consent_version").notNull(),
    // active | reported | removed
    status: text("status").default("active").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    removedAt: timestamp("removed_at", { withTimezone: true }),
  },
  (table) => [
    index("case_publications_status_idx").on(table.status, table.createdAt),
    index("case_publications_author_idx").on(table.authorId),
  ],
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    publicationId: uuid("publication_id")
      .notNull()
      .references(() => casePublications.id),
    lawyerId: text("lawyer_id")
      .notNull()
      .references(() => user.id),
    // pending (aguardando 1ª resposta) | open | ended
    status: text("status").default("pending").notNull(),
    endedReason: text("ended_reason"),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    // Preenchido quando a pessoa escolhe este advogado: libera o contato.
    chosenAt: timestamp("chosen_at", { withTimezone: true }),
    // reserved | spent | refunded | lost
    credit: text("credit").default("reserved").notNull(),
    frozenFrom: text("frozen_from"),
    creditBefore: text("credit_before"),
    legalHold: boolean("legal_hold").default(false).notNull(),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    lastSenderId: text("last_sender_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("conversations_publication_lawyer_unique").on(
      table.publicationId,
      table.lawyerId,
    ),
    index("conversations_lawyer_idx").on(table.lawyerId),
    index("conversations_status_idx").on(table.status, table.lastMessageAt),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("messages_conversation_idx").on(table.conversationId)],
);

// Mensagem que tentou passar contato antes da escolha: nunca entregue.
// Só é lida por humano se houver contestação da punição (Q23).
export const blockedMessages = pgTable("blocked_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => user.id),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sanctions = pgTable(
  "sanctions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    conversationId: uuid("conversation_id").references(() => conversations.id, {
      onDelete: "set null",
    }),
    blockedMessageId: uuid("blocked_message_id").references(
      () => blockedMessages.id,
      { onDelete: "set null" },
    ),
    level: integer("level").notNull(),
    // null quando é remoção definitiva.
    until: timestamp("until", { withTimezone: true }),
    // active | appealed | upheld | cancelled
    status: text("status").default("active").notNull(),
    appealText: text("appeal_text"),
    appealedAt: timestamp("appealed_at", { withTimezone: true }),
    decidedBy: text("decided_by"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decisionReason: text("decision_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("sanctions_user_idx").on(table.userId)],
);

export const postReports = pgTable(
  "post_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    publicationId: uuid("publication_id")
      .notNull()
      .references(() => casePublications.id, { onDelete: "cascade" }),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => user.id),
    reason: text("reason").notNull(),
    // pending | restored | removed
    status: text("status").default("pending").notNull(),
    decidedBy: text("decided_by"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decisionReason: text("decision_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("post_reports_status_idx").on(table.status)],
);

export const conversationReports = pgTable(
  "conversation_reports",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => user.id),
    reason: text("reason").notNull(),
    // pending | closed | dismissed
    status: text("status").default("pending").notNull(),
    decidedBy: text("decided_by"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    decisionReason: text("decision_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("conversation_reports_status_idx").on(table.status)],
);

// Avisos genéricos, sem conteúdo do caso. No teste, só registra e loga.
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    refId: text("ref_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    unique("notifications_unique").on(table.userId, table.kind, table.refId),
  ],
);

// Toda ação de admin e todo acesso a dado pessoal pelo painel.
export const auditEvents = pgTable(
  "audit_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorId: text("actor_id")
      .notNull()
      .references(() => user.id),
    action: text("action").notNull(),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("audit_events_created_idx").on(table.createdAt)],
);
