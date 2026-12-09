/**
 * FoodBridge Food Request Filter Models
 *
 * Task: FE-005.06
 *
 * Defines request search, pagination
 * and sorting parameters.
 */

import type {

    EntityId,

    IsoDateString,

} from '../common';


import type {

    SearchPaginationParams,

} from '../api';


import type {

    FoodRequestStatus,

} from './request-status.model';


export const FOOD_REQUEST_SORT_FIELDS = {

    REQUESTED_AT: 'requestedAt',

    UPDATED_AT: 'updatedAt',

    EXPIRES_AT: 'expiresAt',

    STATUS: 'status',

} as const;


export type FoodRequestSortField =
    typeof FOOD_REQUEST_SORT_FIELDS[
    keyof typeof FOOD_REQUEST_SORT_FIELDS
    ];


/**
 * Shared food request filters.
 */
export interface FoodRequestFilterParams
    extends SearchPaginationParams {

    readonly status?: FoodRequestStatus;

    readonly donationId?: EntityId;

    readonly requestedFrom?: IsoDateString;

    readonly requestedTo?: IsoDateString;

    readonly sortBy?: FoodRequestSortField;

}


/**
 * Donor-side incoming request filters.
 */
export interface DonorFoodRequestFilterParams
    extends FoodRequestFilterParams {

    readonly ngoId?: EntityId;

}


/**
 * NGO-side outgoing request filters.
 */
export interface NgoFoodRequestFilterParams
    extends FoodRequestFilterParams {

    readonly donorId?: EntityId;

}


/**
 * Administrative food request filters.
 */
export interface AdminFoodRequestFilterParams
    extends FoodRequestFilterParams {

    readonly ngoId?: EntityId;

    readonly donorId?: EntityId;

    readonly city?: string;

    readonly state?: string;

}