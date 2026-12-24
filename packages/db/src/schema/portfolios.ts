import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { user } from './auth.js';

export const portfolioVisibility = pgEnum('portfolio_visibility', ['private', 'public']);
export const portfolioRole = pgEnum('portfolio_role', ['admin', 'editor', 'viewer']);

export const portfolios = pgTable(
  'portfolio',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    ownerUserId: text('owner_user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    visibility: portfolioVisibility('visibility').default('private').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    check('portfolio_name_not_blank', sql`${table.name} ~ '[^[:space:]]'`),
    index('portfolio_owner_idx').on(table.ownerUserId),
  ],
);

export const portfolioMembers = pgTable(
  'portfolio_member',
  {
    portfolioId: uuid('portfolio_id')
      .notNull()
      .references(() => portfolios.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    role: portfolioRole('role').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.portfolioId] }),
    index('portfolio_member_portfolio_idx').on(table.portfolioId),
    uniqueIndex('portfolio_single_admin_idx')
      .on(table.portfolioId)
      .where(sql`${table.role} = 'admin'`),
  ],
);
