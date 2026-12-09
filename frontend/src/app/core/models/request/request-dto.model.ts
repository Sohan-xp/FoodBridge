/**
 * FoodBridge Food Request DTOs
 *
 * Task: FE-005.06
 *
 * Defines request bodies for creating,
 * approving, rejecting and cancelling requests.
 */

import type {

    EntityId,

    Quantity,

    TimeWindow,

} from '../common';


/**
 * Creates a new food request.
 *
 * The NGO identity must be determined
 * from the authenticated session.
 */
export interface CreateFoodRequestRequest {

    readonly donationId: EntityId;

    readonly requestedQuantity: Quantity;

    readonly message?: string;

    readonly intendedUse?: string;

    readonly preferredPickupWindow?: TimeWindow;

}


/**
 * Approves a pending food request.
 *
 * Both full and partial approvals
 * use this same request body.
 */
export interface ApproveFoodRequestRequest {

    readonly version: number;

    readonly donationVersion: number;

    readonly approvedQuantity: Quantity;

    readonly remarks?: string;

}


/**
 * Rejects a pending food request.
 */
export interface RejectFoodRequestRequest {

    readonly version: number;

    readonly reason: string;

}


/**
 * Withdraws a pending food request.
 */
export interface CancelFoodRequestRequest {

    readonly version: number;

    readonly reason?: string;

}


/**
 * Generic food request operation result.
 */
export interface FoodRequestOperationResult {

    readonly requestId: EntityId;

    readonly completed: boolean;

}
