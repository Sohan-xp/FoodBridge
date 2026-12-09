/**
 * FoodBridge Allocation Filter Models
 *
 * Task: FE-005.06
 *
 * Defines allocation search, sorting
 * and pagination parameters.
 */

import type {

    EntityId,

    IsoDateString,

} from '../common';


import type {

    SearchPaginationParams,

} from '../api';


import type {

    AllocationStatus,

} from './allocation-status.model';


export const ALLOCATION_SORT_FIELDS = {

    APPROVED_AT: 'approvedAt',

    UPDATED_AT: 'updatedAt',

    RESERVATION_EXPIRES_AT:
        'reservationExpiresAt',

    PICKUP_START: 'pickupStart',

    STATUS: 'status',

} as const;


export type AllocationSortField =
    typeof ALLOCATION_SORT_FIELDS[
    keyof typeof ALLOCATION_SORT_FIELDS
    ];


/**
 * Common allocation filters.
 */
export interface AllocationFilterParams
    extends SearchPaginationParams {

    readonly status?: AllocationStatus;

    readonly donationId?: EntityId;

    readonly requestId?: EntityId;

    readonly approvedFrom?: IsoDateString;

    readonly approvedTo?: IsoDateString;

    readonly hasRemainingReservation?: boolean;

    readonly sortBy?: AllocationSortField;

}


/**
 * Donor allocation filters.
 */
export interface DonorAllocationFilterParams
    extends AllocationFilterParams {

    readonly ngoId?: EntityId;

}


/**
 * NGO allocation filters.
 */
export interface NgoAllocationFilterParams
    extends AllocationFilterParams {

    readonly donorId?: EntityId;

}


/**
 * Administrative allocation filters.
 */
export interface AdminAllocationFilterParams
    extends AllocationFilterParams {

    readonly donorId?: EntityId;

    readonly ngoId?: EntityId;

    readonly city?: string;

    readonly state?: string;

}