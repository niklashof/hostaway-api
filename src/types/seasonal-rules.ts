import type { ISODateString } from './common.js';

export interface SeasonalRule {
  id?: number;
  title?: string;
  /** See the Channels section of the reference for valid values. */
  channelId?: number;
  /** A string such as `"['Monday']"`. */
  closedForCheckin?: string | null;
  /** A string such as `"['Friday']"`. */
  closedForCheckout?: string | null;
  /** Documented as int; the reference example returns a string. */
  color?: number | string | null;
  minNightsSunday?: number | null;
  minNightsMonday?: number | null;
  minNightsTuesday?: number | null;
  minNightsWednesday?: number | null;
  minNightsThursday?: number | null;
  minNightsFriday?: number | null;
  minNightsSaturday?: number | null;
  maxNightsSunday?: number | null;
  maxNightsMonday?: number | null;
  maxNightsTuesday?: number | null;
  maxNightsWednesday?: number | null;
  maxNightsThursday?: number | null;
  maxNightsFriday?: number | null;
  maxNightsSaturday?: number | null;
  minNightsUnspecified?: number | null;
  maxNightsUnspecified?: number | null;
  pricingRules?: string | null;
  [key: string]: unknown;
}

export interface SeasonalRulesListParams {
  limit?: number;
  offset?: number;
  channelId?: number;
}

export interface SeasonalRuleIntervalsParams {
  listingMapId: number;
  startDate: ISODateString;
  endDate: ISODateString;
  channelId?: number;
}

export interface SeasonalRuleInterval {
  from?: ISODateString;
  to?: ISODateString;
  seasonalRule?: SeasonalRule;
  [key: string]: unknown;
}
