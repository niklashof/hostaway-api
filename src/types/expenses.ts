import type { ISODateString, ISODateTimeString } from './common.js';

/** Set by the API from the sign of `amount`: positive is an extra, negative an expense. */
export type ExpenseType = 'extra' | 'expense' | string;

export interface Expense {
  id?: number;
  accountId?: number;
  ownerStatementId?: number | null;
  listingMapId?: number | null;
  reservationId?: number | null;
  expenseDate?: ISODateString | string;
  /** Reason of the expense, max 255 characters. */
  concept?: string;
  amount?: number;
  type?: ExpenseType;
  /** 1 = marked as deleted and not considered in owner statements. */
  isDeleted?: number | boolean;
  ownerUserId?: number | null;
  ownerUserEmail?: string | null;
  ownerUserFirstName?: string | null;
  ownerUserLastName?: string | null;
  ownerUserName?: string | null;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  ownerStatementIds?: number[];
  categories?: number[];
  categoriesNames?: string[];
  attachments?: unknown[];
  listingName?: string | null;
  /** Guest name of the related reservation. */
  guestName?: string | null;
  /** Names of the owner statements that contain the expense. */
  ownerStatementNames?: string[];
  /** Copy of `id`. */
  ownerStatementExpenseId?: number;
  [key: string]: unknown;
}

export type ExpenseListFormat = 'json' | 'csv' | string;

export interface ExpenseListParams {
  /** Default 100, max 500. */
  limit?: number;
  offset?: number;
  /** Default json. With csv the response is CSV text. */
  format?: ExpenseListFormat;
}

/**
 * A positive `amount` creates an extra, a negative one an expense; `type` is
 * ignored by the API. `categoriesNames` may name categories that do not exist
 * yet: they are created.
 */
export interface ExpenseCreateRequest {
  ownerStatementId?: number | null;
  listingMapId?: number | null;
  reservationId?: number | null;
  expenseDate: ISODateString | string;
  concept: string;
  amount: number;
  isDeleted?: number | boolean;
  ownerUserId?: number | null;
  ownerStatementIds?: number[];
  categories?: number[];
  categoriesNames?: string[];
  attachments?: unknown[];
  [key: string]: unknown;
}

export type ExpenseUpdateRequest = Partial<ExpenseCreateRequest>;
