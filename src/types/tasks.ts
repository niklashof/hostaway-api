import type { ISODateTimeString, ListParams } from './common.js';

export type TaskStatus =
  | 'pending'
  | 'confirmed'
  | 'inProgress'
  | 'completed'
  | 'cancelled'
  | string;

/** Reservation event an auto-task is anchored to. */
export type TaskEvent =
  | 'arrival'
  | 'departure'
  | 'previousArrival'
  | 'previousDeparture'
  | string;

/**
 * Task category id: 1 cleaning, 2 maintenance, 3 check-in, 4 check-out,
 * 5 back office, 6 other.
 */
export type TaskCategoryId = number;

export interface TasksListParams extends Pick<ListParams, 'limit' | 'offset'> {
  channelId?: number | string;
  canStartFromEvent?: TaskEvent;
  shouldEndByEvent?: TaskEvent;
  reservationId?: number | string;
  match?: string;
  status?: TaskStatus;
  canStartFromStart?: ISODateTimeString | string;
  canStartFromEnd?: ISODateTimeString | string;
  shouldEndByStart?: ISODateTimeString | string;
  shouldEndByEnd?: ISODateTimeString | string;
}

export interface Task {
  id?: number;
  listingMapId?: number | null;
  channelId?: number | null;
  reservationId?: number | null;
  autoTaskId?: number | null;
  assigneeUserId?: number | null;
  canBePickedByGroupId?: number | null;
  supervisorUserId?: number | null;
  createdByUserId?: number | null;
  /** Whether the task was updated manually from the dashboard. */
  isUpdatedManually?: number | boolean;
  checklistTemplateId?: number | null;
  reservationUnitId?: number | null;
  title?: string;
  description?: string | null;
  canStartFrom?: ISODateTimeString | string | null;
  /** Start time in the listing time zone. */
  canStartFromListingTime?: ISODateTimeString | string | null;
  canStartFromEvent?: TaskEvent | null;
  /** Event delta in hours. */
  canStartFromEventDelta?: number | null;
  shouldEndBy?: ISODateTimeString | string | null;
  /** End time in the listing time zone. */
  shouldEndByListingTime?: ISODateTimeString | string | null;
  shouldEndByEvent?: TaskEvent | null;
  /** Event delta in hours. */
  shouldEndByEventDelta?: number | null;
  status?: TaskStatus;
  resolutionNote?: string | null;
  feedbackScore?: number | null;
  feedbackNote?: string | null;
  startedAt?: ISODateTimeString | string | null;
  confirmedAt?: ISODateTimeString | string | null;
  /** Only in the object example, not in the property table. */
  completedAt?: ISODateTimeString | string | null;
  priority?: number | null;
  cost?: number | null;
  costCurrency?: string | null;
  costDescription?: string | null;
  /** Hex colour, e.g. `#000000`. */
  color?: string | null;
  expense?: unknown[] | null;
  rank?: number | null;
  checklistItems?: unknown[] | null;
  customFieldValue?: unknown[] | null;
  categoriesMap?: TaskCategoryId[] | null;
  [key: string]: unknown;
}

export interface CreateTaskRequest {
  title: string;
  listingMapId?: number | string | null;
  channelId?: number | string | null;
  reservationId?: number | string | null;
  autoTaskId?: number | string | null;
  assigneeUserId?: number | string | null;
  canBePickedByGroupId?: number | string | null;
  supervisorUserId?: number | string | null;
  checklistTemplateId?: number | string | null;
  reservationUnitId?: number | string | null;
  description?: string | null;
  canStartFrom?: ISODateTimeString | string | null;
  canStartFromListingTime?: ISODateTimeString | string | null;
  canStartFromEvent?: TaskEvent | null;
  canStartFromEventDelta?: number | null;
  shouldEndBy?: ISODateTimeString | string | null;
  shouldEndByListingTime?: ISODateTimeString | string | null;
  shouldEndByEvent?: TaskEvent | null;
  shouldEndByEventDelta?: number | null;
  status?: TaskStatus;
  resolutionNote?: string | null;
  feedbackScore?: number | null;
  feedbackNote?: string | null;
  priority?: number | null;
  cost?: number | null;
  costCurrency?: string | null;
  costDescription?: string | null;
  color?: string | null;
  expense?: unknown[] | null;
  rank?: number | null;
  checklistItems?: unknown[] | null;
  customFieldValue?: unknown[] | null;
  /** Array of category ids, e.g. `[1]` for cleaning. */
  categoriesMap?: unknown;
  [key: string]: unknown;
}

export type UpdateTaskRequest = Partial<CreateTaskRequest>;
