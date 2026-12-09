/**
 * FoodBridge Allocation DTOs
 *
 * Task: FE-005.06
 *
 * Defines authorized allocation management
 * request bodies and operation results.
 */

import type {

    EntityId,

    Quantity,

} from '../common';


/**
 * Cancels an eligible allocation
 * before food collection.
 */
export interface CancelAllocationRequest {

    readonly version: number;

    readonly donationVersion: number;

    readonly reason: string;

}


/**
 * Releases an outstanding reserved quantity.
 *
 * The backend determines whether the released
 * food can return to donation availability.
 */
export interface ReleaseAllocationQuantityRequest {

    readonly version: number;

    readonly donationVersion: number;

    readonly quantity: Quantity;

    readonly reason: string;

}


/**
 * Updates non-sensitive allocation remarks.
 *
 * Quantity and lifecycle status are deliberately
 * excluded from generic update requests.
 */
export interface UpdateAllocationRemarksRequest {

    readonly version: number;

    readonly remarks: string | null;

}


/**
 * Generic allocation operation result.
 */
export interface AllocationOperationResult {

    readonly allocationId: EntityId;

    readonly donationId: EntityId;

    readonly completed: boolean;

}