/**
 * FoodBridge Donation Request DTOs
 *
 * Task: FE-005.05
 *
 * Defines request bodies for donor-side
 * donation management operations.
 */

import type {

    EntityId,

    Quantity,

} from '../common';


import type {

    FoodInformation,

} from './food-category.model';


import type {

    FoodSafetyInformation,

} from './food-safety.model';


import type {

    DonationPickupDetails,

} from './donation.model';


/**
 * Creates a donation draft.
 *
 * The backend determines donor identity,
 * initial status and quantity counters.
 */
export interface CreateDonationRequest {

    readonly title: string;

    readonly description?: string;

    readonly food:
    FoodInformation;

    readonly foodSafety:
    FoodSafetyInformation;

    readonly quantity:
    Quantity;

    readonly pickup:
    DonationPickupDetails;

    readonly attachmentIds?:
    readonly EntityId[];

}


/**
 * Updates an existing donation.
 *
 * The backend determines which properties
 * may be modified for its current status.
 */
export interface UpdateDonationRequest {

    readonly version: number;

    readonly title?: string;

    readonly description?: string | null;

    readonly food?:
    FoodInformation;

    readonly foodSafety?:
    FoodSafetyInformation;

    readonly quantity?:
    Quantity;

    readonly pickup?:
    DonationPickupDetails;

    readonly attachmentIds?:
    readonly EntityId[];

}


/**
 * Publishes an eligible donation.
 */
export interface PublishDonationRequest {

    readonly version: number;

    readonly confirmSafetyDeclaration: true;

}


/**
 * Cancels an eligible donation.
 */
export interface CancelDonationRequest {

    readonly version: number;

    readonly reason: string;

}


/**
 * Closes donation availability.
 *
 * Existing valid allocations must be
 * handled according to backend policy.
 */
export interface CloseDonationRequest {

    readonly version: number;

    readonly reason?: string;

}


/**
 * Associates an uploaded file
 * with an existing donation.
 */
export interface AddDonationAttachmentRequest {

    readonly version: number;

    readonly attachmentId: EntityId;

}


/**
 * Donation management operation result.
 */
export interface DonationOperationResult {

    readonly donationId: EntityId;

    readonly completed: boolean;

}