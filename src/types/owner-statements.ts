import type { ISODateString, ISODateTimeString } from './common.js';
import type { FinancialReportTable } from './financial.js';

export interface OwnerStatementSummary {
  id?: number;
  statementName?: string;
  [key: string]: unknown;
}

/** Filter used to generate the statement's financial data. */
export interface OwnerStatementFilterParameters {
  listingMapIds?: number[];
  quickDate?: string | null;
  fromDate?: ISODateString | string | null;
  toDate?: ISODateString | string | null;
  statuses?: string[];
  dateType?: string | null;
  tags?: number[];
  channelIds?: number[];
  columns?: string[];
  summaryDataFormulaNames?: string[];
  [key: string]: unknown;
}

export interface OwnerStatementSummaryDataItem {
  formulaName?: string;
  totalValue?: number | null;
  [key: string]: unknown;
}

export interface OwnerStatementFormulaTotal {
  name?: string;
  amount?: number | null;
  [key: string]: unknown;
}

export interface OwnerStatementGrandTotal {
  expensesTotal?: number | null;
  grandTotalAmount?: number | null;
  formulasTotal?: OwnerStatementFormulaTotal[];
  [key: string]: unknown;
}

export interface OwnerStatementExpense {
  id?: number;
  listingMapId?: number | null;
  reservationId?: number | null;
  expenseDate?: ISODateString | string;
  concept?: string;
  amount?: number;
  [key: string]: unknown;
}

export interface OwnerStatement {
  id?: number;
  accountId?: string | number;
  statementName?: string;
  invoiceName?: string | number | null;
  filterParametersJson?: OwnerStatementFilterParameters | null;
  summaryDataJson?: OwnerStatementSummaryDataItem[] | null;
  /** Financial data with reservations, in the same shape as a JSON finance report. */
  financeDataJson?: FinancialReportTable | null;
  propertyManagerName?: string | null;
  propertyManagerEmail?: string | null;
  propertyManagerAddress?: string | null;
  propertyManagerPhone?: string | null;
  propertyOwnerName?: string | null;
  propertyOwnerEmail?: string | null;
  propertyOwnerAddress?: string | null;
  propertyOwnerPhone?: string | null;
  grandTotalJson?: OwnerStatementGrandTotal | null;
  notes?: string | null;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  expenses?: OwnerStatementExpense[];
  /** IDs of the users that have access to the statement. */
  accessByUsers?: number[];
  [key: string]: unknown;
}
