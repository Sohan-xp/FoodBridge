/**
 * FoodBridge Operational Workflow Results
 *
 * Task: FE-005.07
 */

import type {
    EntityId,
    IsoDateTimeString,
} from '../common';

import type {
    FoodAllocation,
} from '../allocation/allocation.model';

import type {
    Pickup,
    AllocationPickupCapacity,
} from '../pickup/pickup.model';

import type {
    CollectorAssignment,
} from '../pickup/assignment.model';

import type {
    FoodInspection,
} from '../pickup/inspection.model';

import type {
    FoodHandover,
} from '../pickup/handover.model';

import type {
    FoodReceipt,
    FoodReceiptInventory,
} from '../pickup/transportation.model';

import type {
    PickupIncident,
} from '../pickup/pickup-incident.model';

import type {
    Distribution,
} from '../distribution/distribution.model';

import type {
    DonationQuantityState,
} from './approval-result.model';


/**
 * Pickup planning response for authorized NGO.
 */
export interface PickupPlanningResult {

    readonly pickup: Pickup;

    readonly allocation: FoodAllocation;

    readonly capacity: AllocationPickupCapacity;

    readonly processedAt: IsoDateTimeString;

}


export interface CollectorAssignmentResult {

    readonly pickup: Pickup;

    readonly assignment: CollectorAssignment;

    readonly processedAt: IsoDateTimeString;

}


export interface FoodInspectionResult {

    readonly pickup: Pickup;

    readonly inspection: FoodInspection;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Restricted quantity result for participants.
 *
 * Does not expose the full private donation.
 */
export interface AllocationCollectionState {

    readonly allocationId: EntityId;

    readonly status: FoodAllocation['status'];

    readonly quantities: FoodAllocation['quantities'];

    readonly version: number;

    readonly updatedAt: IsoDateTimeString;

}


/**
 * Atomic handover verification result.
 */
export interface HandoverVerificationResult {

    readonly pickup: Pickup;

    readonly handover: FoodHandover;

    readonly allocationState: AllocationCollectionState;

    readonly donationState: DonationQuantityState;

    readonly processedAt: IsoDateTimeString;

}


export interface PickupIncidentResult {

    readonly incident: PickupIncident;

    readonly pickupId: EntityId;

    readonly openIncidentCount: number;

    readonly processedAt: IsoDateTimeString;

}


/**
 * NGO receipt confirmation creates
 * corresponding distribution inventory.
 */
export interface ConfirmFoodReceiptResult {

    readonly pickup: Pickup;

    readonly receipt: FoodReceipt;

    readonly inventory: FoodReceiptInventory;

    readonly processedAt: IsoDateTimeString;

}


/**
 * Transactional distribution result.
 */
export interface DistributionChangeResult {

    readonly distribution: Distribution;

    readonly inventory: FoodReceiptInventory;

    readonly processedAt: IsoDateTimeString;

}


export interface ReceiptInventoryChangeResult {

    readonly inventory: FoodReceiptInventory;

    readonly processedAt: IsoDateTimeString;

}