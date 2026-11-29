import type {
  ISODateString,
  ISODateTimeString,
  IncludeResourcesParams,
  ListParams,
} from './common.js';

/**
 * Values accepted by create and update since 2026-09-10. Any other value is
 * rejected and the listing is not created/updated.
 */
export type ListingCancellationPolicy =
  | 'flexible'
  | 'moderate'
  | 'firm'
  | 'strict'
  | 'no_refund';

export type ListingRoomType = 'entire_home' | 'private_room' | 'shared_room';

export type ListingBathroomType = 'private' | 'shared';

export type ListingSpecialStatus = 'archived';

export type ListingSpecialStatusFilter = 'active' | 'archived';

export type ListingsSortOrder =
  | 'name'
  | 'nameReversed'
  | 'order'
  | 'orderReversed'
  | 'contactName'
  | 'contactNameReversed'
  | 'latestActivity'
  | 'latestActivityDesc';

export interface ListingsListParams extends ListParams, IncludeResourcesParams {
  /** One of {@link ListingsSortOrder}. */
  sortOrder?: ListingsSortOrder | (string & {});
  city?: string;
  /** Searches by listing name. */
  match?: string;
  country?: string;
  contactName?: string;
  propertyTypeId?: number | string;
  /**
   * Sent as `attachObjects[]`. `bookingEngineUrls` returns the actual value of
   * `bookingEngineUrls` instead of the empty array default.
   */
  attachObjects?: Array<'bookingEngineUrls' | (string & {})>;
  availabilityDateStart?: ISODateString;
  availabilityDateEnd?: ISODateString;
  availabilityGuestNumber?: number;
  /** Limits the list to listings this user has access to. */
  userId?: number;
  latestActivityStart?: string;
  latestActivityEnd?: string;
  isBookingEngineActive?: boolean | number;
  /**
   * Sent as `specialStatus[]`. When omitted, both active and archived listings
   * are returned.
   */
  specialStatus?: ListingSpecialStatusFilter[];
}

export interface ListingGetParams extends IncludeResourcesParams {
  /** Sent as `attachObjects[]`. */
  attachObjects?: Array<'bookingEngineUrls' | (string & {})>;
}

export interface ListingAmenity {
  id?: number;
  amenityId?: number;
  [key: string]: unknown;
}

export interface ListingBedType {
  id?: number;
  bedTypeId?: number;
  quantity?: number;
  [key: string]: unknown;
}

export interface ListingImage {
  id?: number;
  caption?: string | null;
  vrboCaption?: string | null;
  airbnbCaption?: string | null;
  url?: string;
  sortOrder?: number | null;
  [key: string]: unknown;
}

export interface ListingCustomFieldValue {
  customFieldId?: number;
  value?: unknown;
  [key: string]: unknown;
}

/**
 * The reference does not document the keys. Create and update replace the
 * object as a whole: keys left out are reset to their defaults.
 */
export type ListingSettings = Record<string, unknown>;

/**
 * Fields that are returned by the API and can be set with create and update.
 * On update, `null` (or leaving a field out) keeps its current value, so a
 * field cannot be cleared by sending `null`.
 */
export interface ListingWritableFields {
  propertyTypeId?: number | null;
  name?: string;
  /** The same as `name`. */
  externalListingName?: string;
  internalListingName?: string | null;
  description?: string | null;
  /** Was marked deprecated in 2023-07-27; still accepted by create and update. */
  thumbnailUrl?: string | null;
  houseRules?: string | null;
  keyPickup?: string | null;
  specialInstruction?: string | null;
  doorSecurityCode?: string | null;
  countryCode?: string | null;
  state?: string | null;
  city?: string | null;
  street?: string | null;
  /** Required to change the listing status to complete. */
  address?: string | null;
  publicAddress?: string | null;
  zipcode?: string | null;
  /** Required to change the listing status to complete. */
  price?: number | null;
  /** 0-5. */
  starRating?: number | null;
  weeklyDiscount?: number | null;
  monthlyDiscount?: number | null;
  propertyRentTax?: number | null;
  guestPerPersonPerNightTax?: number | null;
  guestStayTax?: number | null;
  guestNightlyTax?: number | null;
  guestBathroomsNumber?: number | null;
  refundableDamageDeposit?: number | null;
  personCapacity?: number | null;
  maxChildrenAllowed?: number | null;
  maxInfantsAllowed?: number | null;
  maxPetsAllowed?: number | null;
  lat?: number | null;
  lng?: number | null;
  /** 0-23, listing's local time zone. */
  checkInTimeStart?: number | null;
  /** 0-23, listing's local time zone. */
  checkInTimeEnd?: number | null;
  /** 0-23, listing's local time zone. */
  checkOutTime?: number | null;
  /** Applies to OTA bookings. */
  cancellationPolicyId?: number | null;
  airbnbCancellationPolicyId?: number | null;
  squareMeters?: number | null;
  roomType?: ListingRoomType | (string & {}) | null;
  bathroomType?: ListingBathroomType | (string & {}) | null;
  bedroomsNumber?: number | null;
  bedsNumber?: number | null;
  bathroomsNumber?: number | null;
  minNights?: number | null;
  maxNights?: number | null;
  /** Required to change the listing status to complete. */
  guestsIncluded?: number | null;
  cleaningFee?: number | null;
  /** Required to change the listing status to complete. */
  priceForExtraPerson?: number | null;
  instantBookable?: boolean | number | null;
  instantBookableLeadTime?: number | null;
  airbnbBookingLeadTime?: number | null;
  airbnbBookingLeadTimeAllowRequestToBook?: number | null;
  allowSameDayBooking?: number | null;
  sameDayBookingLeadTime?: number | null;
  contactName?: string | null;
  contactSurName?: string | null;
  contactPhone1?: string | null;
  contactPhone2?: string | null;
  contactLanguage?: string | null;
  contactEmail?: string | null;
  contactAddress?: string | null;
  language?: string | null;
  /** Required to change the listing status to complete. */
  currencyCode?: string | null;
  /**
   * When `lat` or `lng` changes on update, the time zone is recomputed from
   * the coordinates and the value sent is ignored. On create, an invalid value
   * is replaced the same way.
   */
  timeZoneName?: string | null;
  wifiUsername?: string | null;
  wifiPassword?: string | null;
  cleannessStatus?: string | null;
  cleaningInstruction?: string | null;
  cleannessStatusUpdatedOn?: ISODateTimeString | null;
  homeawayPropertyName?: string | null;
  homeawayPropertyHeadline?: string | null;
  homeawayPropertyDescription?: string | null;
  bookingcomPropertyName?: string | null;
  /** Not validated by the API; use one of the names offered in the dashboard. */
  bookingcomPropertyRoomName?: string | null;
  bookingcomPropertyDescription?: string | null;
  invoicingContactName?: string | null;
  invoicingContactSurName?: string | null;
  invoicingContactPhone1?: string | null;
  invoicingContactPhone2?: string | null;
  invoicingContactLanguage?: string | null;
  invoicingContactEmail?: string | null;
  invoicingContactAddress?: string | null;
  invoicingContactCity?: string | null;
  invoicingContactZipcode?: string | null;
  invoicingContactCountry?: string | null;
  propertyLicenseNumber?: string | null;
  propertyLicenseType?: string | null;
  propertyLicenseIssueDate?: ISODateString | null;
  propertyLicenseExpirationDate?: ISODateString | null;
  /**
   * `Retrieve a listing` without `includeResources=1` returns this as an empty
   * array whatever the listing has. Sending an empty array on update deletes
   * all rows (even when the same request is rejected for another reason).
   */
  listingAmenities?: ListingAmenity[];
  /** Same empty-array behaviour as `listingAmenities`. */
  listingBedTypes?: ListingBedType[];
  /** Same empty-array behaviour as `listingAmenities`. */
  listingImages?: ListingImage[];
  /**
   * Replaced as a whole on create/update: send every key. Returned by
   * `Retrieve a listing` only with `includeResources=1`, otherwise `null`.
   */
  listingSettings?: ListingSettings | null;
  /** Custom fields must be created in the dashboard beforehand. */
  customFieldValues?: ListingCustomFieldValue[];
  bookingcomPropertyRegisteredInVcs?: boolean | number | null;
  bookingcomPropertyHasVat?: boolean | number | null;
  bookingcomPropertyDeclaresRevenue?: boolean | number | null;
  airbnbName?: string | null;
  airbnbSummary?: string | null;
  airbnbSpace?: string | null;
  airbnbAccess?: string | null;
  airbnbInteraction?: string | null;
  airbnbNeighborhoodOverview?: string | null;
  airbnbTransit?: string | null;
  airbnbNotes?: string | null;
  airbnbPetFeeAmount?: number | null;
  marriottListingName?: string | null;
}

/**
 * Fields that can be set on create and update but are not returned, or always
 * come back `null`.
 */
export interface ListingWriteOnlyFields {
  /** 1 applies `propertyRentTax` to fees as well, 0 does not. */
  applyPropertyRentTaxToFees?: number | boolean | null;
  isRentalAgreementActive?: boolean | number | null;
  /** An empty string deletes the rental agreement, `null` keeps it. */
  listingAgreementText?: string | null;
}

export interface Listing extends ListingWritableFields {
  /** Read-only. */
  id?: number;
  /** Read-only. Derived from `countryCode`. */
  country?: string;
  /** Read-only. 0-10. */
  averageReviewRating?: number | null;
  /**
   * Values stored before 2026-09-10 may be outside
   * {@link ListingCancellationPolicy}.
   */
  cancellationPolicy?: ListingCancellationPolicy | (string & {}) | null;
  /** Read-only. */
  bookingCancellationPolicyId?: number | null;
  /** Read-only. */
  marriottCancellationPolicyId?: number | null;
  /** Read-only. */
  vrboCancellationPolicyId?: number | null;
  /** Read-only. `archived` or `null`. */
  specialStatus?: ListingSpecialStatus | null;
  /** Read-only. */
  partnersListingMarkup?: number | null;
  /** Read-only. */
  airbnbOfficialListingMarkup?: number | null;
  /** Read-only. */
  bookingEngineMarkup?: number | null;
  /** Read-only. */
  homeawayApiMarkup?: number | null;
  /** Read-only. */
  marriottListingMarkup?: number | null;
  /** Write-only: always comes back `null`. */
  isRentalAgreementActive?: boolean | number | null;
  /** Read-only. */
  latestActivityOn?: string | null;
  /** Read-only. */
  googleVrListingUrl?: string | null;
  /** Read-only. */
  vrboListingUrl?: string | null;
  /** Read-only. */
  airbnbListingUrl?: string | null;
  /**
   * Read-only. Empty array unless `attachObjects: ['bookingEngineUrls']` is
   * requested.
   */
  bookingEngineUrls?: unknown[];
  /** Read-only. */
  insuranceEligibilityStatus?: boolean | number | null;

  /** Read-only. Returned but not documented further by the reference. */
  checkinFee?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  isDepositStayCollected?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  bookingEngineLeadTime?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  averageNightlyPrice?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  insertedOn?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  attachment?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  listingUnits?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  listingFeeSetting?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  listingTags?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  expediaListingUrl?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  airbnbExportStatus?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  vrboExportStatus?: unknown;
  /** Read-only. Spelled with one t by the API. */
  marriotExportStatus?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  bookingcomExportStatus?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  expediaExportStatus?: unknown;
  /** Read-only. Returned but not documented further by the reference. */
  googleExportStatus?: unknown;

  /** @deprecated Not a documented Listing field; use `id`. */
  listingId?: number;
  /** @deprecated Not a documented Listing field. */
  status?: string;
  /** @deprecated Not a documented Listing field; the API returns `insertedOn`. */
  createdAt?: ISODateTimeString;
  /** @deprecated Not a documented Listing field. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

/**
 * Body of `Create a listing`. Read-only Listing fields are ignored without an
 * error as long as the value converts to the field's type; a value that does
 * not fails the request with HTTP 403.
 *
 * The reference marks `name` and `externalListingName` (same as `name`) as
 * required; `address`, `price`, `guestsIncluded`, `priceForExtraPerson` and
 * `currencyCode` are required to change the listing status to complete.
 */
export interface CreateListingRequest
  extends ListingWritableFields,
    ListingWriteOnlyFields {
  name: string;
  /** Any value outside {@link ListingCancellationPolicy} is rejected. */
  cancellationPolicy?: ListingCancellationPolicy | null;
  /** @deprecated Read-only, ignored by the API. Send `countryCode`. */
  country?: string;
  /** @deprecated Not a documented Listing field. */
  units?: number;
  [key: string]: unknown;
}

/**
 * Body of `Update a listing`. Only the fields sent are changed; `null` keeps
 * the current value. `listingSettings` is replaced as a whole. Do not send
 * back `listingAmenities`, `listingBedTypes` or `listingImages` from a listing
 * read without `includeResources=1`: they come back empty and an empty array
 * deletes all rows.
 */
export type UpdateListingRequest = Partial<CreateListingRequest> & {
  /** @deprecated Not a documented Listing field. */
  status?: string;
  [key: string]: unknown;
};

export interface AddListingImage {
  /** Public, accessible URL of the image to upload. */
  url: string;
  caption?: string;
  bookingEngineCaption?: string;
  airbnbCaption?: string;
  vrboCaption?: string;
  /** Defaults to 0. */
  sortOrder?: number;
}

export interface AddListingImagesRequest {
  /** Must be a non-empty array. */
  images: AddListingImage[];
}

/** Images are processed asynchronously after the endpoint returns. */
export interface AddListingImagesResult {
  message?: string;
  imagesCount?: number;
  [key: string]: unknown;
}

export interface ListingUnit {
  id?: number;
  name?: string;
  ground?: string | null;
  /** E.g. a room number. */
  unitNumber?: string | null;
  /**
   * Related listing map, only if this unit is connected to one. Documented as
   * int; the reference example returns it as a string.
   */
  listingMapIdUnit?: number | string | null;
  /** @deprecated Not a documented ListingUnit field. */
  listingId?: number;
  /** @deprecated Not a documented ListingUnit field; see `listingMapIdUnit`. */
  listingMapId?: number;
  /** @deprecated Not a documented ListingUnit field. */
  status?: string;
  /** @deprecated Not a documented ListingUnit field. */
  maxGuests?: number;
  /** @deprecated Not a documented ListingUnit field. */
  bedroomCount?: number;
  /** @deprecated Not a documented ListingUnit field. */
  bathroomCount?: number;
  /** @deprecated Not a documented ListingUnit field. */
  createdAt?: ISODateTimeString;
  /** @deprecated Not a documented ListingUnit field. */
  updatedAt?: ISODateTimeString;
  [key: string]: unknown;
}

export type ListingFeeType =
  | 'additionalCleaningFee'
  | 'parkingFee'
  | 'towelChangeFee'
  | 'midstayCleaningFee'
  | 'roomRequestFee'
  | 'reservationChangeFee'
  | 'lateCheckoutFee'
  | 'otherFees'
  | 'creditCardFee'
  | 'kitchenLinenFee'
  | 'linenPackageFee'
  | 'transferFee'
  | 'wristbandFee'
  | 'extraBedsFee'
  | 'serviceFee'
  | 'bedLinenFee'
  | 'bookingFee'
  | 'petFee'
  | 'skiPassFee'
  | 'tourismFee'
  | 'childrenExtraFee'
  | 'resortFee';

/**
 * Documented values. The reference examples also use `base_rate`, which is not
 * in the documented list.
 */
export type ListingFeeAppliedPer =
  | 'reservation'
  | 'person'
  | 'night'
  | 'person_per_night';

export type ListingFeeAmountType = 'percent' | 'flat';

export interface ListingFeeSetting {
  id?: number;
  accountId?: number;
  listingMapId?: number;
  feeType?: ListingFeeType | (string & {});
  feeTitle?: string | null;
  feeAppliedPer?: ListingFeeAppliedPer | (string & {});
  amount?: number;
  amountType?: ListingFeeAmountType | (string & {});
  /** 1 = always included in the total price, 0/null = not included by default. */
  isMandatory?: number | boolean | null;
  /** 1 = quantity can be selected and multiplies the value, 0 = always 1. */
  isQuantitySelectable?: number | boolean;
  insertedOn?: ISODateTimeString;
  updatedOn?: ISODateTimeString;
  [key: string]: unknown;
}

export interface CreateListingFeeSettingRequest {
  feeType: ListingFeeType | (string & {});
  feeTitle?: string | null;
  feeAppliedPer: ListingFeeAppliedPer | (string & {});
  amount: number;
  amountType: ListingFeeAmountType | (string & {});
  isMandatory?: number | boolean | null;
  isQuantitySelectable: number | boolean;
  [key: string]: unknown;
}

export type UpdateListingFeeSettingRequest =
  Partial<CreateListingFeeSettingRequest>;

/**
 * @deprecated The fee settings endpoint returns a list of
 * {@link ListingFeeSetting} objects, not one object with a field per fee. The
 * fields declared here beyond `ListingFeeSetting` are not returned by the API.
 */
export interface ListingFeeSettings extends ListingFeeSetting {
  /** @deprecated Not returned by the API; see `listingMapId`. */
  listingId?: number;
  /** @deprecated Not returned by the API. */
  currency?: string;
  /** @deprecated Not returned by the API. */
  cleaningFee?: number;
  /** @deprecated Not returned by the API. */
  petFee?: number;
  /** @deprecated Not returned by the API. */
  extraGuestFee?: number;
  /** @deprecated Not returned by the API. */
  securityDeposit?: number;
  /** @deprecated Not returned by the API. */
  weekendPrice?: number;
}

/**
 * @deprecated Use {@link CreateListingFeeSettingRequest}. The API expects one
 * fee setting (`feeType`, `feeAppliedPer`, `amount`, `amountType`, ...) per
 * request; the per-fee fields below are not part of the reference.
 */
export interface ListingFeeSettingsRequest
  extends UpdateListingFeeSettingRequest {
  /** @deprecated Not a documented field. */
  cleaningFee?: number;
  /** @deprecated Not a documented field. */
  petFee?: number;
  /** @deprecated Not a documented field. */
  extraGuestFee?: number;
  /** @deprecated Not a documented field. */
  securityDeposit?: number;
  /** @deprecated Not a documented field. */
  weekendPrice?: number;
  [key: string]: unknown;
}

export interface ListingAgreement {
  id?: number;
  listingMapId?: number;
  /** Agreement text with `{{template}}` variables. */
  text?: string;
  [key: string]: unknown;
}

export interface ListingAgreementRequest {
  text: string;
  [key: string]: unknown;
}

export interface DuplicateListingAgreementRequest {
  /** Parent listing id. */
  listingId: number;
  /** Child listing ids. */
  listingIds: number[];
}

export interface ListingPricingSettings {
  id?: number;
  listingMapId?: number;
  isAirbnbLOSActive?: boolean | number;
  isBookingLOSActive?: boolean | number;
  isVrboLOSActive?: boolean | number;
  isExpediaLOSActive?: boolean | number;
  [key: string]: unknown;
}

export interface UpdateListingPricingSettingsRequest {
  isAirbnbLOSActive?: boolean | number;
  isBookingLOSActive?: boolean | number;
  isVrboLOSActive?: boolean | number;
  isExpediaLOSActive?: boolean | number;
  [key: string]: unknown;
}
