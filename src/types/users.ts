import type { ISODateTimeString } from './common.js';

/** Permission flags shared by the User object and the Group object (0/1). */
export interface UserPermissions {
  createListing?: number | boolean;
  readListing?: number | boolean;
  updateListing?: number | boolean;
  deleteListing?: number | boolean;
  createReservation?: number | boolean;
  readReservation?: number | boolean;
  updateReservation?: number | boolean;
  deleteReservation?: number | boolean;
  readCalendar?: number | boolean;
  updateCalendar?: number | boolean;
  readBookingEngine?: number | boolean;
  updateBookingEngine?: number | boolean;
  readRevenueManagement?: number | boolean;
  readChannelManager?: number | boolean;
  updateChannelManager?: number | boolean;
  createTask?: number | boolean;
  readTask?: number | boolean;
  updateTask?: number | boolean;
  deleteTask?: number | boolean;
  createAutomation?: number | boolean;
  readAutomation?: number | boolean;
  updateAutomation?: number | boolean;
  deleteAutomation?: number | boolean;
  readMessage?: number | boolean;
  updateMessage?: number | boolean;
  updateIntegration?: number | boolean;
  createGuestInvoicing?: number | boolean;
  readGuestInvoicing?: number | boolean;
  updateGuestInvoicing?: number | boolean;
  deleteGuestInvoicing?: number | boolean;
  receiveReservationNotificationEmail?: number | boolean;
  hasAccessToNewListings?: number | boolean;
  createReview?: number | boolean;
  readReview?: number | boolean;
  updateReview?: number | boolean;
  deleteReview?: number | boolean;
  createOwnerStatement?: number | boolean;
  readOwnerStatement?: number | boolean;
  updateOwnerStatement?: number | boolean;
  deleteOwnerStatement?: number | boolean;
  createGuestbook?: number | boolean;
  readGuestbook?: number | boolean;
  updateGuestbook?: number | boolean;
  deleteGuestbook?: number | boolean;
  isAdmin?: number | boolean;
  accessFinancialData?: number | boolean;
  accessContactData?: number | boolean;
  readAnalytics?: number | boolean;
  readListingsFinancials?: number | boolean;
  readOccupancyReport?: number | boolean;
}

export interface User extends UserPermissions {
  id?: number;
  accountId?: number;
  userGroupId?: number | null;
  userGroupName?: string | null;
  email?: string;
  icalKey?: string | null;
  passwordUpdatedOn?: ISODateTimeString | null;
  verificationCode?: string | null;
  secondEmail?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  title?: string | null;
  country?: string | null;
  city?: string | null;
  phone?: string | null;
  emergencyPhone?: string | null;
  preferredContactMethod?: string | null;
  noteBeforeContact?: string | null;
  address?: string | null;
  postalCode?: string | null;
  profilePictureUrl?: string | null;
  timezone?: string | null;
  isDisabledByHostaway?: number | boolean;
  isDisabledByAccount?: number | boolean;
  accessGuestNotes?: number | boolean;
  accessTagManagement?: number | boolean;
  lastLoginOn?: ISODateTimeString | null;
  /** Only filled on Get User by ID with `includeResources=1`; otherwise null. */
  listingMapIds?: number[] | null;
  [key: string]: unknown;
}

export interface GetUserParams {
  /** `1` supplies the user with supplementary resources (`listingMapIds`). API default is 0. */
  includeResources?: boolean | number | string[];
}

export interface UserGroup extends UserPermissions {
  id?: number;
  accountId?: number;
  name?: string;
  description?: string | null;
  [key: string]: unknown;
}
