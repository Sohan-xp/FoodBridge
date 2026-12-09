/**
 * FoodBridge Distribution Domain Models
 *
 * Task: FE-005.07
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
    Location,
    TimeWindow,
} from '../common';

import {
    isValidQuantity,
    isPositiveQuantity,
    hasSameMeasurementUnit,
} from '../common/quantity.model';

import type {
    NgoSummary,
} from '../user/ngo.model';

import type {
    FoodReceiptInventory,
} from '../pickup/transportation.model';

import {
    hasValidReceiptInventory,
} from '../pickup/transportation.model';

import {
    getFoodTimeEligibility,
} from '../donation/food-safety.model';

import type {
    DistributionStatus,
} from './distribution-status.model';

import type {
    DistributionEvidence,
    BeneficiaryStatistics,
} from './distribution-evidence.model';


export const DISTRIBUTION_METHODS = {

    COMMUNITY_KITCHEN: 'COMMUNITY_KITCHEN',

    DIRECT_DISTRIBUTION: 'DIRECT_DISTRIBUTION',

    SHELTER_DISTRIBUTION: 'SHELTER_DISTRIBUTION',

    FOOD_PACKETS: 'FOOD_PACKETS',

    AUTHORIZED_FACILITY: 'AUTHORIZED_FACILITY',

    OTHER: 'OTHER',

} as const;


export type DistributionMethod =
    typeof DISTRIBUTION_METHODS[
    keyof typeof DISTRIBUTION_METHODS
    ];


export const DISTRIBUTION_METHOD_LABELS:
    Readonly<Record<DistributionMethod, string>> = {

    COMMUNITY_KITCHEN:
        'Community Kitchen',

    DIRECT_DISTRIBUTION:
        'Direct Distribution',

    SHELTER_DISTRIBUTION:
        'Shelter Distribution',

    FOOD_PACKETS:
        'Food Packets',

    AUTHORIZED_FACILITY:
        'Authorized Facility',

    OTHER:
        'Other',

};


/**
 * Distribution-level quantity accounting.
 *
 * For planned operations:
 *
 * planned = outstanding + distributed
 *         + released + unavailable
 *
 * Draft quantities are proposed,
 * not actual inventory reservations.
 */
export interface DistributionQuantities {

    readonly planned: Quantity;

    readonly outstanding: Quantity;

    readonly distributed: Quantity;

    readonly released: Quantity;

    readonly unavailable: Quantity;

}


export interface Distribution
    extends VersionedBaseEntity {

    readonly receiptId: EntityId;

    readonly receiptInventoryId: EntityId;

    readonly pickupId: EntityId;

    readonly allocationId: EntityId;

    readonly donationId: EntityId;

    readonly ngoId: EntityId;

    readonly ngo: NgoSummary;

    readonly title: string;

    readonly description?: string;

    readonly method: DistributionMethod;

    readonly location: Location;

    readonly scheduledWindow?: TimeWindow;

    readonly consumeBy: IsoDateTimeString;

    readonly quantities: DistributionQuantities;

    readonly status: DistributionStatus;

    readonly beneficiaries?: BeneficiaryStatistics;

    readonly evidence:
    readonly DistributionEvidence[];

    readonly organizedBy: EntityId;

    readonly startedAt?: IsoDateTimeString;

    readonly completedAt?: IsoDateTimeString;

    readonly closedAt?: IsoDateTimeString;

    readonly cancelledAt?: IsoDateTimeString;

    readonly closureReason?: string;

    readonly cancellationReason?: string;

    readonly remarks?: string;

}


export interface DistributionSummary {

    readonly id: EntityId;

    readonly receiptId: EntityId;

    readonly pickupId: EntityId;

    readonly donationId: EntityId;

    readonly title: string;

    readonly status: DistributionStatus;

    readonly method: DistributionMethod;

    readonly plannedQuantity: Quantity;

    readonly distributedQuantity: Quantity;

    readonly city: string;

    readonly scheduledWindow?: TimeWindow;

    readonly peopleServed?: number;

    readonly completedAt?: IsoDateTimeString;

    readonly createdAt: IsoDateTimeString;

    readonly version: number;

}


export interface DistributionStatistics {

    readonly totalDistributions: number;

    readonly plannedDistributions: number;

    readonly activeDistributions: number;

    readonly completedDistributions: number;

    readonly closedDistributions: number;

    readonly totalPeopleServed?: number;

    readonly totalMealsServed?: number;

    readonly distributedQuantities:
    readonly Quantity[];

    readonly unavailableQuantities:
    readonly Quantity[];

    readonly lastUpdatedAt: IsoDateTimeString;

}


export function hasValidDistributionQuantities(
    quantities: DistributionQuantities,
): boolean {

    if (!isPositiveQuantity(quantities.planned)) {

        return false;

    }

    const values = [

        quantities.planned,

        quantities.outstanding,

        quantities.distributed,

        quantities.released,

        quantities.unavailable,

    ];

    if (!values.every(quantity =>

        isValidQuantity(quantity) &&

        hasSameMeasurementUnit(
            quantities.planned,
            quantity,
        )

    )) {

        return false;

    }

    const expectedPlanned =

        quantities.outstanding.value +

        quantities.distributed.value +

        quantities.released.value +

        quantities.unavailable.value;

    if (!Number.isFinite(expectedPlanned)) {

        return false;

    }

    const tolerance =

        Number.EPSILON *

        Math.max(
            1,
            quantities.planned.value,
            expectedPlanned,
        ) * 8;

    return Math.abs(

        quantities.planned.value -

        expectedPlanned,

    ) <= tolerance;

}


/**
 * Basic distribution inventory eligibility.
 *
 * Does not independently certify food safety.
 */
export function canReserveDistributionQuantity(
    inventory: FoodReceiptInventory,
    quantity: Quantity,
    referenceTime: number = Date.now(),
): boolean {

    return (

        hasValidReceiptInventory(
            inventory.quantities,
        ) &&

        isPositiveQuantity(quantity) &&

        hasSameMeasurementUnit(
            inventory.quantities.available,
            quantity,
        ) &&

        quantity.value <=
        inventory.quantities.available.value &&

        getFoodTimeEligibility(
            inventory.consumeBy,
            referenceTime,
        ) === 'WITHIN_DECLARED_DEADLINE'

    );

}


export function canCompleteDistribution(
    distribution: Distribution,
): boolean {

    return (

        distribution.status === 'IN_PROGRESS' &&

        hasValidDistributionQuantities(
            distribution.quantities,
        ) &&

        distribution.quantities.outstanding.value === 0 &&

        distribution.quantities.distributed.value ===
        distribution.quantities.planned.value

    );

}