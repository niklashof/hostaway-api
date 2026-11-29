import type { ISODateTimeString } from './common.js';

export type TaxType =
  | 'salesTax'
  | 'hotelTax'
  | 'vat'
  | 'lodgingTax'
  | 'occupancyTax'
  | 'cityTax'
  | 'roomTax'
  | 'otherTaxes'
  | string;

export type TaxAppliedPer =
  | 'reservation'
  | 'person'
  | 'night'
  | 'person_per_night'
  | string;

export type TaxAmountType = 'percent' | 'flat' | string;

/**
 * Infant and child age brackets of a tax setting. Exactly one of
 * `accountTaxSettingsId` / `listingTaxSettingsId` is set.
 */
export interface TaxAgeCondition {
  id?: number;
  accountId?: number;
  accountTaxSettingsId?: number | null;
  listingTaxSettingsId?: number | null;
  /** Infant bracket: ages 0 up to and including this value. */
  infantTo?: number | null;
  infantValue?: number | null;
  /** Inclusive lower bound of the child bracket. */
  childFrom?: number | null;
  /** Inclusive upper bound of the child bracket. */
  childTo?: number | null;
  childValue?: number | null;
  /** How `infantValue` and `childValue` are interpreted. */
  valueType?: 'flat' | 'percent' | string;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  [key: string]: unknown;
}

export interface AccountTaxSetting {
  id?: number;
  accountId?: number;
  taxType?: TaxType;
  taxAppliedPer?: TaxAppliedPer;
  amount?: number;
  amountType?: TaxAmountType;
  /** JSON-encoded list of `baseRate` / `cleaningFee`, e.g. `'["baseRate","cleaningFee"]'`. */
  applyTo?: string;
  /** `null` when no age condition is configured. */
  ageCondition?: TaxAgeCondition | null;
  insertedOn?: ISODateTimeString | string;
  updatedOn?: ISODateTimeString | string;
  [key: string]: unknown;
}

export interface ListingTaxSetting extends AccountTaxSetting {
  listingMapId?: number;
}
