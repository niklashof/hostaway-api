import type { HostawayClient } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type {
  SeasonalRule,
  SeasonalRuleInterval,
  SeasonalRuleIntervalsParams,
  SeasonalRulesListParams,
} from '../types/seasonal-rules.js';

export class SeasonalRulesResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(
    params?: SeasonalRulesListParams,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<SeasonalRule[]>> {
    return this.client.request('GET', '/seasonalRules', {
      query: params,
      signal: options?.signal,
    });
  }

  listIntervals(
    params: SeasonalRuleIntervalsParams,
    options?: { signal?: AbortSignal }
  ): Promise<ApiResponse<SeasonalRuleInterval[]>> {
    return this.client.request('GET', '/seasonalRules/intervals', {
      query: params,
      signal: options?.signal,
    });
  }
}
