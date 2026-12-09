/**
 * FoodBridge Donation Filter Models
 *
 * Task: FE-005.05
 *
 * Defines donation search, filtering,
 * sorting and nearby discovery parameters.
 */

import type {

    EntityId,

    IsoDateString,

    MeasurementUnit,

    NearbySearchParams,

} from '../common';


import type {

    SearchPaginationParams,

} from '../api';


import type {

    FoodCategory,

    DietaryType,

} from './food-category.model';


import type {

    StorageCondition,

} from './food-safety.model';


import type {

    DonationStatus,

} from './donation-status.model';


/**
 * Supported donation sorting fields.
 */
export const DONATION_SORT_FIELDS = {

    CREATED_AT:
        'createdAt',

    UPDATED_AT:
        'updatedAt',

    PUBLISHED_AT:
        'publishedAt',

    CONSUME_BY:
        'consumeBy',

    AVAILABLE_QUANTITY:
        'availableQuantity',

    PICKUP_START:
        'pickupStart',

} as const;


export type DonationSortField =
    typeof DONATION_SORT_FIELDS[
    keyof typeof DONATION_SORT_FIELDS
    ];


/**
 * Donor-side donation listing filters.
 */
export interface DonationFilterParams
    extends SearchPaginationParams {

    readonly status?: DonationStatus;

    readonly category?: FoodCategory;

    readonly dietaryType?: DietaryType;

    readonly createdFrom?: IsoDateString;

    readonly createdTo?: IsoDateString;

    readonly sortBy?: DonationSortField;

}


/**
 * Administrative donation monitoring filters.
 */
export interface AdminDonationFilterParams
    extends DonationFilterParams {

    readonly donorId?: EntityId;

    readonly city?: string;

    readonly state?: string;

    readonly hasPendingRequests?: boolean;

    readonly requiresTemperatureControl?: boolean;

}


/**
 * Supported nearby food discovery sorting.
 */
export const DISCOVERY_SORT_FIELDS = {

    DISTANCE:
        'distance',

    PUBLISHED_AT:
        'publishedAt',

    CONSUME_BY:
        'consumeBy',

    PICKUP_START:
        'pickupStart',

} as const;


export type DiscoverySortField =
    typeof DISCOVERY_SORT_FIELDS[
    keyof typeof DISCOVERY_SORT_FIELDS
    ];


/**
 * Nearby food discovery request parameters.
 *
 * Only eligible, published donations should
 * be returned by the backend.
 */
export interface DonationDiscoveryParams
    extends SearchPaginationParams,
    NearbySearchParams {

    readonly category?: FoodCategory;

    readonly dietaryType?: DietaryType;

    readonly storageCondition?:
    StorageCondition;

    readonly minimumQuantity?: number;

    readonly measurementUnit?:
    MeasurementUnit;

    readonly requiresTemperatureControl?: boolean;

    readonly pickupDate?: IsoDateString;

    readonly sortBy?:
    DiscoverySortField;

}


/**
 * Common donation discovery defaults.
 */
export const DONATION_DISCOVERY_DEFAULTS = {

    PAGE: 0,

    SIZE: 20,

    RADIUS_KM: 10,

    SORT_BY:
        DISCOVERY_SORT_FIELDS.DISTANCE,

    SORT_DIRECTION: 'asc',

} as const;


/**
 * Supported donation discovery view modes.
 */
export type DonationDiscoveryViewMode =

    | 'LIST'

    | 'MAP';


/**
 * Lightweight discovery interface state.
 */
export interface DonationDiscoveryState {

    readonly filters:
    DonationDiscoveryParams;

    readonly viewMode:
    DonationDiscoveryViewMode;

    readonly selectedDonationId?:
    EntityId;

}