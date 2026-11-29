export type CustomFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'dropdown'
  | string;

export type CustomFieldObjectType = 'reservation' | 'task' | 'listing' | string;

export interface CustomFieldPossibleValue {
  value: string;
  label: string;
  [key: string]: unknown;
}

export interface CustomField {
  id?: number;
  accountId?: number;
  name?: string;
  varName?: string;
  /**
   * Options of a dropdown field. Documented as a JSON string on the custom
   * field object and as an array on the deprecated reservation custom field
   * object.
   */
  possibleValues?: string | CustomFieldPossibleValue[] | unknown[] | null;
  type?: CustomFieldType;
  objectType?: CustomFieldObjectType;
  /** 0 marks a hidden field. */
  isPublic?: number | boolean;
  sortOrder?: number | null;
  [key: string]: unknown;
}

/**
 * @deprecated Object of the deprecated `GET /reservations/customFields`
 * endpoint; same shape as {@link CustomField}.
 */
export type CustomReservationField = CustomField;

export interface CustomFieldListParams {
  /** Default 100, max 500. */
  limit?: number;
  offset?: number;
  /** Without it custom fields of all object types are returned. */
  objectType?: 'reservation' | 'listing' | 'task' | string;
}

export interface CustomFieldCreateRequest {
  name: string;
  varName?: string;
  /** For a dropdown field: `[{ value, label }]`. */
  possibleValues?: CustomFieldPossibleValue[] | string | null;
  type: CustomFieldType;
  objectType: CustomFieldObjectType;
  isPublic?: number | boolean;
  sortOrder?: number | null;
  [key: string]: unknown;
}

/**
 * Hostaway advises against editing a dropdown field or changing a dropdown
 * field to another type.
 */
export interface CustomFieldUpdateRequest {
  name?: string;
  varName?: string;
  possibleValues?: CustomFieldPossibleValue[] | string | null;
  type?: CustomFieldType;
  objectType?: CustomFieldObjectType;
  isPublic?: number | boolean;
  sortOrder?: number | null;
  [key: string]: unknown;
}
