export interface StripePublishableKey {
  stripePublishableApiKey?: string;
  [key: string]: unknown;
}

export interface StripeSetupIntent {
  clientSecret?: string;
  [key: string]: unknown;
}
