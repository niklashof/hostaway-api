import type { HostawayClient, RequestOptions } from '../client.js';
import type { ApiResponse } from '../types/common.js';
import type { GetUserParams, User, UserGroup } from '../types/users.js';

type CallOptions = Pick<RequestOptions, 'signal'>;

const encodePathParam = (value: number | string): string =>
  encodeURIComponent(String(value));

export class UsersResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(options?: CallOptions): Promise<ApiResponse<User[]>> {
    return this.client.request('GET', '/users', { signal: options?.signal });
  }

  /** The single-user path is singular: `GET /user/{userId}`. */
  get(
    userId: number | string,
    params?: GetUserParams,
    options?: CallOptions
  ): Promise<ApiResponse<User>> {
    return this.client.request('GET', `/user/${encodePathParam(userId)}`, {
      query: params,
      signal: options?.signal,
    });
  }
}

export class UserGroupsResource {
  private client: HostawayClient;

  constructor(client: HostawayClient) {
    this.client = client;
  }

  list(options?: CallOptions): Promise<ApiResponse<UserGroup[]>> {
    return this.client.request('GET', '/userGroups', {
      signal: options?.signal,
    });
  }
}
