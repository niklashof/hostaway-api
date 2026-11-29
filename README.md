# hostaway-api

A fully-typed TypeScript wrapper for the [Hostaway API](https://api.hostaway.com/documentation).

Aligned with the public API reference including its changelog entry of 2026-11-03.
See [Reference status](#reference-status) for the points that still need a check against the live API.

## Features

- **OAuth 2.0 Authentication** - Automatic token management with caching and refresh
- **Complete API Coverage** - Every section of the public reference: listings, reservations, calendar, conversations and message templates, webhooks, tasks, coupons, finance, reviews, guest payments, users and more
- **Full TypeScript Support** - Comprehensive type definitions for all requests and responses
- **Error Handling** - Structured error objects with status codes, request IDs, and details
- **Automatic Retries** - Rate limits (429) follow Hostaway's `X-RateLimit-Retry-After`, doubling with jitter inside a wait budget; server errors (5xx) use a short backoff. Both on GET requests only
- **Configurable** - Custom timeouts, fetch implementations, and logging

## Installation

This package is not yet published to npm. To use it locally:

```bash
# Clone the repository
git clone <repository-url>
cd hostaway-api

# Install dependencies
npm install

# Build the package
npm run build
```

To use in another project, you can link it:

```bash
# In hostaway-api directory
npm link

# In your project directory
npm link hostaway-api
```

## Quick Start

```typescript
import { HostawayClient } from 'hostaway-api';

const client = new HostawayClient({
  clientId: 'YOUR_ACCOUNT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
});

// List all listings
const { result: listings } = await client.listings.list();
console.log(listings);

// Get a specific reservation
const { result: reservation } = await client.reservations.get(12345);
console.log(reservation);
```

## Authentication

The client supports multiple authentication methods:

### Client Credentials (Recommended)

```typescript
const client = new HostawayClient({
  clientId: 'YOUR_ACCOUNT_ID',      // Hostaway account ID
  clientSecret: 'YOUR_CLIENT_SECRET',
});
```

The client automatically handles token acquisition, caching, and refresh.

Hostaway tokens are valid for 24 months and the API asks clients not to request a
new one per process or per call. The client therefore:

- reads the expiry from the token (a JWT) and replaces it shortly before it runs out;
- waits one second before the first use of a newly issued token, as the API requires
  (`tokenActivationDelayMs`, default `1000`);
- treats a `403` as a possibly expired or revoked token: it keeps the current token,
  requests a replacement at most once every five minutes and repeats the request once
  if a different token came back. Any other `403` is reported unchanged.

For long-running or multi-process deployments, store the token and hand it in through
a [custom token provider](#custom-token-provider).

### Pre-existing Access Token

```typescript
const client = new HostawayClient({
  accessToken: 'YOUR_ACCESS_TOKEN',
});
```

### Custom Token Provider

For advanced use cases (e.g., external token management):

```typescript
const client = new HostawayClient({
  tokenProvider: {
    getToken: async () => ({
      accessToken: 'token-from-external-source',
      expiresAt: Date.now() + 3600 * 1000,
    }),
    revokeToken: async (token) => {
      // Optional: handle token revocation
    },
  },
});
```

### Token Revocation

```typescript
// Revoke the current token
await client.revokeToken();

// Revoke a specific token
await client.revokeToken('specific-token');
```

## API Resources

### Listings

Manage property listings.

```typescript
// List all listings
const { result } = await client.listings.list();

// List with filters
const { result } = await client.listings.list({
  limit: 10,
  offset: 0,
  city: 'Miami',
  country: 'US',
});

// Get a single listing
const { result } = await client.listings.get(12345);

// Create a listing
const { result } = await client.listings.create({
  name: 'Beach House',
  propertyTypeId: 1,
  // ... other fields
});

// Update a listing
const { result } = await client.listings.update(12345, {
  name: 'Updated Beach House',
});

// Delete a listing
await client.listings.delete(12345);

// Get fee settings
const { result } = await client.listings.getFeeSettings(12345);

// Update fee settings
const { result } = await client.listings.updateFeeSettings(12345, {
  cleaningFee: 100,
});

// Get listing unit
const { result } = await client.listings.getListingUnit(12345);

// Export to Airbnb
await client.listings.exportToAirbnb(12345);
```

### Reservations

Manage bookings and reservations.

```typescript
// List reservations
const { result } = await client.reservations.list();

// List with filters
const { result } = await client.reservations.list({
  limit: 20,
  listingId: 12345,
  arrivalStartDate: '2025-01-01',
  arrivalEndDate: '2025-12-31',
  sortOrder: 'arrivalDate',
});

// Get a reservation
const { result } = await client.reservations.get(12345);

// Create a reservation
const { result } = await client.reservations.create({
  listingMapId: 12345,
  channelId: 2000,
  guestName: 'John Doe',
  arrivalDate: '2025-06-01',
  departureDate: '2025-06-07',
  // ... other fields
});

// Create with options
const { result } = await client.reservations.create(
  reservationData,
  { forceOverbooking: true, validatePaymentMethod: true }
);

// Update a reservation
const { result } = await client.reservations.update(12345, {
  guestName: 'Jane Doe',
});

// Update reservation status
const { result } = await client.reservations.updateStatus(12345, 'cancelled');

// Delete a reservation
await client.reservations.delete(12345);
```

### Calendar

Manage availability and pricing.

```typescript
// Get calendar for a listing
const { result } = await client.calendar.get(12345, {
  startDate: '2025-01-01',
  endDate: '2025-01-31',
});

// Update calendar
const { result } = await client.calendar.update(12345, {
  startDate: '2025-01-15',
  endDate: '2025-01-20',
  price: 150,
  isAvailable: 1,
});

// Batch update calendar intervals
const { result } = await client.calendar.updateIntervals(12345, [
  { startDate: '2025-02-01', endDate: '2025-02-07', price: 200 },
  { startDate: '2025-02-08', endDate: '2025-02-14', price: 180 },
]);

// Get price details
const { result } = await client.calendar.priceDetails(12345, {
  startDate: '2025-03-01',
  endDate: '2025-03-07',
  numberOfGuests: 4,
});
```

### Conversations

Manage guest communications.

```typescript
// List conversations
const { result } = await client.conversations.list();

// List with filters
const { result } = await client.conversations.list({
  reservationId: 12345,
  limit: 10,
});

// Conversations of one reservation
const { result } = await client.conversations.listForReservation(12345);

// Get a conversation
const { result } = await client.conversations.get(12345);

// List messages in a conversation (only sent messages by default)
const { result } = await client.conversations.listMessages(12345, {
  limit: 50,
  offset: 0,
  includeScheduledMessages: true,
});

// Get a specific message
const { result } = await client.conversations.getMessage(12345, 67890);

// Send a message (own rate limit: 30 per minute per account)
const { result } = await client.conversations.createMessage(12345, {
  body: 'Welcome to your stay!',
  communicationType: 'channel',
});

// Message templates, plain or with the placeholders of a reservation filled in
const { result } = await client.messageTemplates.list({ listingMapId: 40160 });
const { result } = await client.messageTemplates.listForReservation(12345);
```

A message carries `body`, `isIncoming` (0/1), `communicationType`
(`email` / `channel` / `sms` / `whatsapp`), `status`, `date`, `sentChannelDate`,
`sentUsingHostaway` and `attachments`. URLs of private attachments expire after 7 days.

### Common

Access reference data for amenities, property types, bed types, and cancellation policies.

```typescript
// List amenities
const { result } = await client.common.listAmenities();

// List property types
const { result } = await client.common.listPropertyTypes();

// List bed types
const { result } = await client.common.listBedTypes();

// List all cancellation policies
const { result } = await client.common.listCancellationPolicies();

// Get a specific cancellation policy
const { result } = await client.common.getCancellationPolicy(1);

// List channel-specific cancellation policies
const { result } = await client.common.listAirbnbCancellationPolicies();
const { result } = await client.common.listBookingCancellationPolicies();
const { result } = await client.common.listVrboCancellationPolicies();
const { result } = await client.common.listMarriottCancellationPolicies();
```

### Webhooks

Configure webhook endpoints for real-time notifications.

```typescript
// List available event types
const eventTypes = client.webhooks.listEventTypes();

// Reservation webhooks
const { result } = await client.webhooks.listReservationWebhooks();
const { result } = await client.webhooks.getReservationWebhook(123);
const { result } = await client.webhooks.createReservationWebhook({
  url: 'https://example.com/webhook',
  isEnabled: 1,
});
const { result } = await client.webhooks.updateReservationWebhook(123, {
  isEnabled: 0,
});
await client.webhooks.deleteReservationWebhook(123);

// Conversation message webhooks
const { result } = await client.webhooks.listConversationMessageWebhooks();
const { result } = await client.webhooks.createConversationMessageWebhook({
  url: 'https://example.com/messages',
  isEnabled: 1,
});

// Unified webhooks (multiple event types)
const { result } = await client.webhooks.listUnifiedWebhooks();
const { result } = await client.webhooks.createUnifiedWebhook({
  url: 'https://example.com/unified',
  isEnabled: 1,
  eventTypes: ['reservation created', 'reservation updated'],
});
```

### Logs

Access webhook delivery logs.

```typescript
// Reservation webhook logs
const { result } = await client.logs.listReservationWebhookLogs({
  limit: 50,
  webhookId: 123,
});

// Conversation message webhook logs
const { result } = await client.logs.listConversationMessageWebhookLogs({
  limit: 50,
});

// Unified webhook logs
const { result } = await client.logs.listUnifiedWebhookLogs({
  limit: 50,
});
```

### Tasks

Manage housekeeping and maintenance tasks.

```typescript
// List tasks
const { result } = await client.tasks.list();

// List with filters
const { result } = await client.tasks.list({
  reservationId: 12345,
  status: 'pending',
});

// Get a task
const { result } = await client.tasks.get(12345);

// Create a task
const { result } = await client.tasks.create({
  listingMapId: 12345,
  title: 'Deep cleaning',
  description: 'Full property deep clean',
  // ... other fields
});

// Update a task
const { result } = await client.tasks.update(12345, {
  status: 'completed',
});

// Delete a task
await client.tasks.delete(12345);
```

### Coupons

Manage discount coupons.

```typescript
// List all coupons
const { result } = await client.coupons.list();

// List reservation coupons
const { result } = await client.coupons.listReservationCoupons();

// Apply coupon to reservation
const { result } = await client.coupons.createReservationCoupon({
  couponName: 'SUMMER25',
  listingMapId: 12345,
  startingDate: '2025-06-01',
  endingDate: '2025-06-07',
});
```

### Financial

Generate financial reports.

```typescript
// Get finance standard field for a reservation
const { result } = await client.financial.getStandardField(12345);

// Generate standard report
// Reports return CSV text when format is "csv".
const report = await client.financial.standardReport({
  listingMapIds: [12345],
  fromDate: '2025-01-01',
  toDate: '2025-12-31',
  format: 'csv',
});

// Generate consolidated report
const consolidatedReport = await client.financial.consolidatedReport({
  listingMapIds: [12345],
  fromDate: '2025-01-01',
  toDate: '2025-12-31',
  format: 'csv',
});

// Generate calculated report
const calculatedReport = await client.financial.calculatedReport({
  listingMapIds: [12345],
  fromDate: '2025-01-01',
  toDate: '2025-12-31',
  format: 'csv',
});

// Generate listing financials report
const listingFinancialsReport = await client.financial.listingFinancialsReport({
  listingMapIds: [12345],
  fromDate: '2025-01-01',
  toDate: '2025-12-31',
  format: 'csv',
});
```

### Further resources

Each of these follows the same pattern; the method names mirror the reference.

| Property | Covers |
| --- | --- |
| `client.messageTemplates` | Message templates, also with filled placeholders per reservation |
| `client.seasonalRules` | Seasonal rules and their intervals |
| `client.customFields` | Custom fields (and the deprecated reservation custom fields) |
| `client.paymentCards` | Reservation payment cards |
| `client.ownerStatements` | Owner statements |
| `client.expenses` | Expenses and extras |
| `client.reviews` | Reviews, including responding to a review |
| `client.guestPayments` | Guest charges, offline charges and refunds, auto-payment rules |
| `client.users`, `client.userGroups` | Users and groups |
| `client.taxSettings` | Account and listing tax settings |
| `client.stripe` | Stripe publishable key and setup intent |

Existing resources gained the endpoints added to the reference since early 2026, for
example `reservations.listLogs`, `reservations.cancel`, `reservations.reportNoShow`,
`listings.addImages`, the listing fee-setting, agreement and pricing-setting methods,
`financial.calculateReservationPrice` and the cancellation policy write methods on
`client.common`.

## Reference status

The wrapper follows the written reference. These points could not be settled from the
reference alone and have not been confirmed against the live API:

- Boolean query parameters are sent as `1`/`0`. The reference documents this for
  `includeResources`; for parameters it types as `bool` (`hasHostReply`, `preview`,
  `isStarred`, `isArchived`, `isPinned`, `hasUnreadConversationMessages`,
  `isBookingEngineActive`) the wire format is not stated.
- Finance reports are sent as form data with `key[]` arrays, as the parameter tables say;
  the reference's own examples are not consistent about it.
- `users.get` is typed as returning one user; the reference's example shows an array.
- `listings.updateFeeSetting` uses `/listingFeeSettings/{listingId}/{feeSettingId}` and
  `listings.deleteAgreement` uses `/listingAgreement/{listingId}`, as the examples show;
  the reference's method lines for both differ.

Confirmed with read-only calls against the live API on 2026-11-29:

- Webhook log paths are `/reservationWebhooklogs`, `/conversationMessageWebhooklogs` and
  `/unifiedWebhookLogs`; the other casings answer 404. Unified log rows carry
  `unifiedWebhookId` and a string `responseStatus`, newest first.
- `customFields.list` on `/customFields` works with `limit`, `offset` and `objectType`.
- `reservations.listLogs`: newest first, `limit` capped at 500, `count` and `offset` in the
  envelope. Every entry had the source `reservation`, price fields included. An unknown
  reservation id is answered with 403, not 404.
- Access tokens are issued with `expires_in` of 24 months.

## Error Handling

All API errors are thrown as `HostawayError` instances:

```typescript
import { HostawayClient, HostawayError } from 'hostaway-api';

try {
  const { result } = await client.reservations.get(99999);
} catch (error) {
  if (error instanceof HostawayError) {
    console.error('Status:', error.status);       // HTTP status code (e.g., 404)
    console.error('Code:', error.code);           // API error code
    console.error('Message:', error.message);     // Error message
    console.error('Details:', error.details);     // Additional error details
    console.error('Request ID:', error.requestId); // For support requests
    console.error('URL:', error.url);             // Request URL
    console.error('Method:', error.method);       // HTTP method
  }
}
```

### Error Codes

- `TIMEOUT` - Request exceeded the configured timeout
- `ABORTED` - Request was aborted via signal
- `FETCH_ERROR` - Network or fetch error
- `RETRY_BUDGET_EXHAUSTED` - A rate-limit wait would have run past the request deadline

## TypeScript Support

This library is written in TypeScript and exports comprehensive type definitions:

```typescript
import type {
  Listing,
  Reservation,
  CalendarDay,
  Conversation,
  ApiResponse,
  ListingsListParams,
} from 'hostaway-api';

// All methods are fully typed
const response: ApiResponse<Listing[]> = await client.listings.list();
const listings: Listing[] = response.result;
```

## Client Configuration

```typescript
const client = new HostawayClient({
  // Authentication (choose one)
  clientId: 'YOUR_ACCOUNT_ID',
  clientSecret: 'YOUR_CLIENT_SECRET',
  // OR
  accessToken: 'YOUR_ACCESS_TOKEN',
  // OR
  tokenProvider: customTokenProvider,

  // Optional configuration
  baseUrl: 'https://api.hostaway.com/v1',  // API base URL
  timeoutMs: 30000,                         // Request timeout (default: 30s)
  maxRetries: 2,                            // Max retry attempts (default: 2)
  tokenActivationDelayMs: 1000,             // Wait before using a new token (default: 1s)
  userAgent: 'MyApp/1.0',                   // Custom User-Agent header
  includeResources: true,                   // Include related resources
  fetch: customFetch,                       // Custom fetch implementation
  logger: {
    debug: console.debug,
    warn: console.warn,
  },
});
```

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npx vitest
```

## Development

```bash
# Install dependencies
npm install

# Run type checking
npm run typecheck

# Build the project
npm run build

# Run tests
npm test
```

## License

MIT
