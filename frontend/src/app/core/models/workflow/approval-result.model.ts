/**
 * FoodBridge Workflow Operation Results
 *
 * Task: FE-005.06
 *
 * Defines composite API responses for
 * transactional food rescue operations.
 */

import type {

    EntityId,

    IsoDateTimeString,

} from '../common';


import type {

    FoodRequest,

} from '../request/food-request.model';


import type {

    FoodAllocation,

} from '../allocation/allocation.model';


import type {

    Donation,

} from '../donation/donation.model';


/**
 * Successful food request approval result.
 *
 * Intended for the authorized donor
 * who performed the approval.
 */
export interface ApproveFoodRequestResult {

    readonly request: FoodRequest;

    readonly allocation: FoodAllocation;

    readonly donation: Donation;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Successful food request rejection result.
 */
export interface RejectFoodRequestResult {

    readonly request: FoodRequest;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Successful request withdrawal result.
 */
export interface CancelFoodRequestResult {

    readonly request: FoodRequest;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Restricted donation state returned
 * after allocation quantity changes.
 *
 * Does not expose private pickup addresses
 * or donor contact information.
 */
export interface DonationQuantityState {

    readonly donationId: EntityId;

    readonly status: Donation['status'];

    readonly quantities: Donation['quantities'];

    readonly version: number;

    readonly updatedAt: IsoDateTimeString;

}


/**
 * Result of a successful authorized
 * allocation cancellation or release.
 */
export interface AllocationChangeResult {

    readonly allocation: FoodAllocation;

    readonly donationState:
    DonationQuantityState;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Resource version conflict information.
 *
 * Used only when the caller is authorized
 * to know the affected resource.
 */
export interface ResourceVersionConflict {

    readonly resourceType:

    | 'DONATION'

    | 'FOOD_REQUEST'

    | 'ALLOCATION';

    readonly resourceId: EntityId;

    readonly expectedVersion: number;

    readonly currentVersion: number;

}