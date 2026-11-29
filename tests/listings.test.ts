import { describe, expect, it, vi } from 'vitest';
import { HostawayClient } from '../src/client.js';
import { ListingsResource } from '../src/resources/listings.js';
import { SeasonalRulesResource } from '../src/resources/seasonal-rules.js';
import type { ISODateString } from '../src/types/common.js';

function jsonResponse(body: Record<string, unknown>, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }
  return new Response(JSON.stringify(body), { ...init, headers });
}

function setup(clientOptions: { includeResources?: boolean } = {}) {
  const fetchMock = vi
    .fn()
    .mockImplementation(() => jsonResponse({ status: 'success' }, { status: 200 }));
  const client = new HostawayClient({
    baseUrl: 'https://api.test',
    fetch: fetchMock,
    accessToken: 'token-1',
    timeoutMs: 0,
    ...clientOptions,
  });
  const lastCall = () => {
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
    return {
      url: new URL(url as string),
      method: init?.method as string,
      body: init?.body ? JSON.parse(init.body as string) : undefined,
    };
  };
  return {
    fetchMock,
    listings: new ListingsResource(client),
    seasonalRules: new SeasonalRulesResource(client),
    lastCall,
  };
}

describe('ListingsResource', () => {
  it('lists listings with every documented filter', async () => {
    const { listings, lastCall } = setup();

    await listings.list({
      limit: 5,
      offset: 10,
      sortOrder: 'latestActivityDesc',
      city: 'Lisbon',
      match: 'cozy',
      country: 'Portugal',
      contactName: 'Ana',
      propertyTypeId: 9,
      includeResources: true,
      attachObjects: ['bookingEngineUrls'],
      availabilityDateStart: '2026-12-01' as ISODateString,
      availabilityDateEnd: '2026-12-05' as ISODateString,
      availabilityGuestNumber: 4,
      userId: 77,
      latestActivityStart: '2026-11-01',
      latestActivityEnd: '2026-11-30',
      isBookingEngineActive: 1,
      specialStatus: ['active', 'archived'],
    });

    const { url, method } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listings');
    const q = url.searchParams;
    expect(q.get('limit')).toBe('5');
    expect(q.get('offset')).toBe('10');
    expect(q.get('sortOrder')).toBe('latestActivityDesc');
    expect(q.get('city')).toBe('Lisbon');
    expect(q.get('match')).toBe('cozy');
    expect(q.get('country')).toBe('Portugal');
    expect(q.get('contactName')).toBe('Ana');
    expect(q.get('propertyTypeId')).toBe('9');
    expect(['1', 'true']).toContain(q.get('includeResources'));
    expect(q.getAll('attachObjects[]')).toEqual(['bookingEngineUrls']);
    expect(q.has('attachObjects')).toBe(false);
    expect(q.get('availabilityDateStart')).toBe('2026-12-01');
    expect(q.get('availabilityDateEnd')).toBe('2026-12-05');
    expect(q.get('availabilityGuestNumber')).toBe('4');
    expect(q.get('userId')).toBe('77');
    expect(q.get('latestActivityStart')).toBe('2026-11-01');
    expect(q.get('latestActivityEnd')).toBe('2026-11-30');
    expect(q.get('isBookingEngineActive')).toBe('1');
    expect(q.getAll('specialStatus[]')).toEqual(['active', 'archived']);
    expect(q.has('specialStatus')).toBe(false);
  });

  it('sends no bracket keys when the array filters are absent', async () => {
    const { listings, lastCall } = setup();

    await listings.list({ limit: 1 });
    let { url } = lastCall();
    expect(url.search).toBe('?limit=1');

    await listings.list();
    ({ url } = lastCall());
    expect(url.search).toBe('');
  });

  it('keeps the client-level includeResources default on list and get', async () => {
    const { listings, lastCall } = setup({ includeResources: true });

    await listings.list({ specialStatus: ['active'] });
    let { url } = lastCall();
    expect(['1', 'true']).toContain(url.searchParams.get('includeResources'));
    expect(url.searchParams.getAll('specialStatus[]')).toEqual(['active']);

    await listings.get(7, { includeResources: false });
    ({ url } = lastCall());
    expect(['0', 'false']).toContain(url.searchParams.get('includeResources'));
  });

  it('gets a listing with includeResources and attachObjects[]', async () => {
    const { listings, lastCall } = setup();

    await listings.get('listing/alpha');
    let { url, method } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listings/listing%2Falpha');
    expect(url.search).toBe('');

    await listings.get(40160, {
      includeResources: true,
      attachObjects: ['bookingEngineUrls'],
    });
    ({ url, method } = lastCall());
    expect(url.pathname).toBe('/listings/40160');
    expect(['1', 'true']).toContain(url.searchParams.get('includeResources'));
    expect(url.searchParams.getAll('attachObjects[]')).toEqual(['bookingEngineUrls']);
  });

  it('creates, updates and deletes a listing', async () => {
    const { listings, lastCall } = setup();

    await listings.create({
      name: 'Flat',
      externalListingName: 'Flat',
      propertyTypeId: 1,
      countryCode: 'DE',
      cancellationPolicy: 'no_refund',
      applyPropertyRentTaxToFees: 1,
      listingSettings: { someKey: 1 },
      listingAmenities: [{ amenityId: 2 }],
      listingBedTypes: [{ bedTypeId: 2, quantity: 1 }],
      listingImages: [{ url: 'https://example.com/a.jpg', caption: 'A', sortOrder: 1 }],
      customFieldValues: [{ customFieldId: 167, value: 'one' }],
    });
    let { url, method, body } = lastCall();
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listings');
    expect(body).toMatchObject({
      name: 'Flat',
      cancellationPolicy: 'no_refund',
      applyPropertyRentTaxToFees: 1,
      listingSettings: { someKey: 1 },
      listingAmenities: [{ amenityId: 2 }],
    });

    await listings.update(40214, {
      cancellationPolicy: 'firm',
      listingAgreementText: '',
      marriottListingName: 'Flat M',
    });
    ({ url, method, body } = lastCall());
    expect(method).toBe('PUT');
    expect(url.pathname).toBe('/listings/40214');
    expect(body).toEqual({
      cancellationPolicy: 'firm',
      listingAgreementText: '',
      marriottListingName: 'Flat M',
    });

    await listings.delete(12);
    ({ url, method, body } = lastCall());
    expect(method).toBe('DELETE');
    expect(url.pathname).toBe('/listings/12');
    expect(body).toBeUndefined();
  });

  it('adds listing images and exports to Airbnb', async () => {
    const { listings, lastCall } = setup();

    const images = [
      {
        url: 'https://example.com/images/living-room.jpg',
        caption: 'Spacious living room',
        bookingEngineCaption: 'Living room with ocean view',
        airbnbCaption: 'Bright living area',
        vrboCaption: 'Main living space',
        sortOrder: 1,
      },
      { url: 'https://example.com/images/bedroom.jpg' },
    ];
    await listings.addImages(12345, { images });
    let { url, method, body } = lastCall();
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listings/12345/images');
    expect(body).toEqual({ images });

    await listings.exportToAirbnb(22);
    ({ url, method, body } = lastCall());
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listings/22/export/airbnb');
    expect(body).toBeUndefined();
  });

  it('builds the fee settings endpoints', async () => {
    const { listings, lastCall } = setup();
    const fee = {
      feeType: 'parkingFee',
      feeTitle: null,
      feeAppliedPer: 'reservation',
      amount: 1000,
      amountType: 'flat',
      isMandatory: 0,
      isQuantitySelectable: 1,
    };

    await listings.listFeeSettings(40270);
    let { url, method, body } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listingFeeSettings/40270');

    await listings.addFeeSetting(40270, fee);
    ({ url, method, body } = lastCall());
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listingFeeSettings/40270');
    expect(body).toEqual(fee);

    await listings.updateFeeSetting(40270, 1, { amount: 500 });
    ({ url, method, body } = lastCall());
    expect(method).toBe('PUT');
    expect(url.pathname).toBe('/listingFeeSettings/40270/1');
    expect(body).toEqual({ amount: 500 });

    await listings.deleteFeeSetting(4);
    ({ url, method, body } = lastCall());
    expect(method).toBe('DELETE');
    expect(url.pathname).toBe('/listingFeeSettings/4');
    expect(body).toBeUndefined();
  });

  it('keeps the deprecated fee settings methods on their old requests', async () => {
    const { listings, lastCall } = setup();

    await listings.getFeeSettings(14);
    let { url, method, body } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listingFeeSettings/14');

    await listings.updateFeeSettings(22, { cleaningFee: 120 });
    ({ url, method, body } = lastCall());
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listingFeeSettings/22');
    expect(body).toEqual({ cleaningFee: 120 });
  });

  it('builds the listing agreement endpoints', async () => {
    const { listings, lastCall } = setup();

    await listings.getAgreement(40270);
    let { url, method, body } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listingAgreement/40270');

    await listings.addAgreement(40270, { text: 'text with {{template_var}}' });
    ({ url, method, body } = lastCall());
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listingAgreement/40270');
    expect(body).toEqual({ text: 'text with {{template_var}}' });

    await listings.updateAgreement(40270, { text: 'another text with {{address}}' });
    ({ url, method, body } = lastCall());
    expect(method).toBe('PUT');
    expect(url.pathname).toBe('/listingAgreement/40270');
    expect(body).toEqual({ text: 'another text with {{address}}' });

    await listings.deleteAgreement(40270);
    ({ url, method, body } = lastCall());
    expect(method).toBe('DELETE');
    expect(url.pathname).toBe('/listingAgreement/40270');
    expect(body).toBeUndefined();

    await listings.duplicateAgreement({ listingId: 40270, listingIds: [40271, 40272] });
    ({ url, method, body } = lastCall());
    expect(method).toBe('POST');
    expect(url.pathname).toBe('/listingAgreement/duplicate');
    expect(body).toEqual({ listingId: 40270, listingIds: [40271, 40272] });
  });

  it('builds the pricing settings endpoints', async () => {
    const { listings, lastCall } = setup();

    await listings.getPricingSettings(40270);
    let { url, method, body } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listing/pricingSettings/40270');

    const settings = {
      isAirbnbLOSActive: 1,
      isBookingLOSActive: 0,
      isVrboLOSActive: 1,
      isExpediaLOSActive: 0,
    };
    await listings.updatePricingSettings(40270, settings);
    ({ url, method, body } = lastCall());
    expect(method).toBe('PUT');
    expect(url.pathname).toBe('/listing/pricingSettings/40270');
    expect(body).toEqual(settings);
  });

  it('lists listing units and keeps the deprecated getter', async () => {
    const { listings, lastCall } = setup();

    await listings.listUnits(1);
    let { url, method } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listingUnits/1');

    await listings.getListingUnit('unit/42');
    ({ url, method } = lastCall());
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/listingUnits/unit%2F42');
  });

  it('forwards the abort signal', async () => {
    const { listings, fetchMock } = setup();
    const controller = new AbortController();
    controller.abort();

    await expect(
      listings.list({ limit: 1 }, { signal: controller.signal })
    ).rejects.toBeDefined();
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(1);
  });
});

describe('SeasonalRulesResource', () => {
  it('lists seasonal rules', async () => {
    const { seasonalRules, lastCall } = setup();

    await seasonalRules.list();
    let { url, method } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/seasonalRules');
    expect(url.search).toBe('');

    await seasonalRules.list({ limit: 10, offset: 20, channelId: 2020 });
    ({ url, method } = lastCall());
    expect(url.pathname).toBe('/seasonalRules');
    expect(url.searchParams.get('limit')).toBe('10');
    expect(url.searchParams.get('offset')).toBe('20');
    expect(url.searchParams.get('channelId')).toBe('2020');
  });

  it('lists seasonal rule intervals', async () => {
    const { seasonalRules, lastCall } = setup();

    await seasonalRules.listIntervals({
      listingMapId: 40160,
      startDate: '2022-04-01' as ISODateString,
      endDate: '2022-04-22' as ISODateString,
      channelId: 2020,
    });
    const { url, method } = lastCall();
    expect(method).toBe('GET');
    expect(url.pathname).toBe('/seasonalRules/intervals');
    expect(url.searchParams.get('listingMapId')).toBe('40160');
    expect(url.searchParams.get('startDate')).toBe('2022-04-01');
    expect(url.searchParams.get('endDate')).toBe('2022-04-22');
    expect(url.searchParams.get('channelId')).toBe('2020');
  });
});
