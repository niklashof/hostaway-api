import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  FinanceCalculatedField,
  FinanceCustomFormula,
  FinanceField,
  FinanceFieldUpdateRequest,
  FinanceStandardField,
  FinancialReportJsonResponse,
  FinancialReportRequest,
  FinancialReportResult,
  PriceDetails,
  PriceDetailsRequest,
} from '../types/financial.js';

type CallOptions = Pick<
  RequestOptions,
  'signal' | 'deadlineAtMs' | 'maxRateLimitRetries'
>;

type CsvReportRequest = FinancialReportRequest & { format: 'csv' };
type JsonReportRequest = FinancialReportRequest & { format: 'json' };

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

/** The report endpoints take POST form data with bracket keys for arrays. */
function toReportForm(payload: FinancialReportRequest): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null) {
          form.append(`${key}[]`, String(item));
        }
      }
      continue;
    }
    form.append(key, String(value));
  }
  return form;
}

export class FinancialResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  getStandardField(
    reservationId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<FinanceStandardField>> {
    return this.client.request(
      'GET',
      `/financeStandardField/reservation/${encodePathParam(reservationId)}`,
      { ...options }
    );
  }

  getCalculatedFields(
    reservationId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<FinanceCalculatedField[]>> {
    return this.client.request(
      'GET',
      `/financeCalculatedField/reservation/${encodePathParam(reservationId)}`,
      { ...options }
    );
  }

  listCustomFormulas(
    options?: CallOptions
  ): Promise<ApiResponse<FinanceCustomFormula[]>> {
    return this.client.request('GET', '/financeCustomFormula', { ...options });
  }

  /** CSV only. */
  standardReport(
    payload: CsvReportRequest,
    options?: CallOptions
  ): Promise<string>;
  standardReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult>;
  standardReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult> {
    return this.report('standard', payload, options);
  }

  /** `format` is required: csv or json. */
  consolidatedReport(
    payload: CsvReportRequest,
    options?: CallOptions
  ): Promise<string>;
  consolidatedReport(
    payload: JsonReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportJsonResponse>;
  consolidatedReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult>;
  consolidatedReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult> {
    return this.report('consolidated', payload, options);
  }

  /** `format` is required; only csv is documented. */
  calculatedReport(
    payload: CsvReportRequest,
    options?: CallOptions
  ): Promise<string>;
  calculatedReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult>;
  calculatedReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult> {
    return this.report('calculated', payload, options);
  }

  /** `format` is required: csv or json. */
  listingFinancialsReport(
    payload: CsvReportRequest,
    options?: CallOptions
  ): Promise<string>;
  listingFinancialsReport(
    payload: JsonReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportJsonResponse>;
  listingFinancialsReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult>;
  listingFinancialsReport(
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult> {
    return this.report('listingFinancials', payload, options);
  }

  listFinanceFields(
    reservationId: number | string,
    options?: CallOptions
  ): Promise<ApiResponse<FinanceField[]>> {
    return this.client.request(
      'GET',
      `/financeField/${encodePathParam(reservationId)}`,
      { ...options }
    );
  }

  updateFinanceField(
    reservationId: number | string,
    financeFieldId: number | string,
    payload: FinanceFieldUpdateRequest,
    options?: CallOptions
  ): Promise<ApiResponse<FinanceField>> {
    return this.client.request(
      'PUT',
      `/financeField/${encodePathParam(reservationId)}/${encodePathParam(financeFieldId)}`,
      { ...options, body: payload }
    );
  }

  /**
   * Price calculator (version 2). Own rate limit: 400 requests per 10 seconds
   * per account. The returned `components` are what a reservation takes as
   * `financeField` when it is created with a price breakdown.
   */
  calculateReservationPrice(
    listingId: number | string,
    payload: PriceDetailsRequest,
    options?: CallOptions
  ): Promise<ApiResponse<PriceDetails>> {
    return this.client.request(
      'POST',
      `/listings/${encodePathParam(listingId)}/calendar/priceDetails`,
      { ...options, body: { ...payload, version: payload.version ?? 2 } }
    );
  }

  private report(
    name: string,
    payload: FinancialReportRequest,
    options?: CallOptions
  ): Promise<FinancialReportResult> {
    return this.client.request('POST', `/finance/report/${name}`, {
      ...options,
      body: toReportForm(payload),
    });
  }
}
