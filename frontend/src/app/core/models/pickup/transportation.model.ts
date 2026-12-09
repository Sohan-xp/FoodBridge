/**
 * FoodBridge Transportation Models
 *
 * Task: FE-005.07
 *
 * Defines transportation, delivery
 * and NGO receipt information.
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
    GeocodedLocation,
    GeoCoordinates,
    Attachment,
} from '../common';

import {
    isValidQuantity,
    isPositiveQuantity,
    hasSameMeasurementUnit,
} from '../common/quantity.model';

import type {
    TransportMode,
} from '../user/collector.model';


export const TRANSPORTATION_STATUSES = {

    NOT_STARTED: 'NOT_STARTED',

    IN_TRANSIT: 'IN_TRANSIT',

    DELIVERED: 'DELIVERED',

    FAILED: 'FAILED',

} as const;


export type TransportationStatus =
    typeof TRANSPORTATION_STATUSES[
    keyof typeof TRANSPORTATION_STATUSES
    ];


export interface TransportationDetails {

    readonly status: TransportationStatus;

    readonly transportMode?: TransportMode;

    readonly vehicleReference?: string;

    readonly destination: GeocodedLocation;

    readonly startedAt?: IsoDateTimeString;

    readonly estimatedArrivalAt?: IsoDateTimeString;

    readonly deliveredAt?: IsoDateTimeString;

    readonly departureCoordinates?: GeoCoordinates;

    readonly deliveryCoordinates?: GeoCoordinates;

    readonly deliveryRemarks?: string;

    readonly deliveryEvidence?: readonly Attachment[];

}


export interface ReceiptQuantities {

    readonly handedOver: Quantity;

    readonly received: Quantity;

    readonly usable: Quantity;

    readonly rejected: Quantity;

    readonly missing: Quantity;

}


export const RECEIPT_STATUSES = {

    ACCEPTED: 'ACCEPTED',

    PARTIALLY_ACCEPTED: 'PARTIALLY_ACCEPTED',

    REJECTED: 'REJECTED',

} as const;


export type ReceiptStatus =
    typeof RECEIPT_STATUSES[
    keyof typeof RECEIPT_STATUSES
    ];


/**
 * Confirmed NGO receipt.
 *
 * Created by an authorized NGO user.
 */
export interface FoodReceipt
    extends VersionedBaseEntity {

    readonly pickupId: EntityId;

    readonly allocationId: EntityId;

    readonly donationId: EntityId;

    readonly ngoId: EntityId;

    readonly receivedBy: EntityId;

    readonly receivedAt: IsoDateTimeString;

    readonly consumeBy: IsoDateTimeString;

    readonly status: ReceiptStatus;

    readonly quantities: ReceiptQuantities;

    readonly remarks?: string;

    readonly rejectionReason?: string;

    readonly evidence: readonly Attachment[];

}


/**
 * Available receipt stock for distribution.
 *
 * usable = available + reserved
 *        + distributed + unavailable
 */
export interface ReceiptInventoryQuantities {

    readonly usable: Quantity;

    readonly available: Quantity;

    readonly reserved: Quantity;

    readonly distributed: Quantity;

    readonly unavailable: Quantity;

}


export interface FoodReceiptInventory
    extends VersionedBaseEntity {

    readonly receiptId: EntityId;

    readonly ngoId: EntityId;

    readonly consumeBy: IsoDateTimeString;

    readonly quantities: ReceiptInventoryQuantities;

}


export function hasValidReceiptQuantities(
    quantities: ReceiptQuantities,
): boolean {

    const values = [

        quantities.handedOver,
        quantities.received,
        quantities.usable,
        quantities.rejected,
        quantities.missing,

    ];

    if (!isPositiveQuantity(quantities.handedOver)) {

        return false;

    }

    if (!values.every(quantity =>
        isValidQuantity(quantity) &&
        hasSameMeasurementUnit(
            quantities.handedOver,
            quantity,
        )
    )) {

        return false;

    }

    const receivedTotal =
        quantities.usable.value +
        quantities.rejected.value;

    const handoverTotal =
        quantities.received.value +
        quantities.missing.value;

    if (
        !Number.isFinite(receivedTotal) ||
        !Number.isFinite(handoverTotal)
    ) {

        return false;

    }

    const tolerance =
        Number.EPSILON *
        Math.max(
            1,
            quantities.handedOver.value,
            handoverTotal,
        ) * 8;

    return (

        Math.abs(
            quantities.received.value -
            receivedTotal,
        ) <= tolerance &&

        Math.abs(
            quantities.handedOver.value -
            handoverTotal,
        ) <= tolerance

    );

}


export function hasValidReceiptInventory(
    quantities: ReceiptInventoryQuantities,
): boolean {

    const values = [

        quantities.usable,
        quantities.available,
        quantities.reserved,
        quantities.distributed,
        quantities.unavailable,

    ];

    if (!values.every(quantity =>
        isValidQuantity(quantity) &&
        hasSameMeasurementUnit(
            quantities.usable,
            quantity,
        )
    )) {

        return false;

    }

    const expectedUsable =

        quantities.available.value +

        quantities.reserved.value +

        quantities.distributed.value +

        quantities.unavailable.value;

    if (!Number.isFinite(expectedUsable)) {

        return false;

    }

    const tolerance =

        Number.EPSILON *

        Math.max(
            1,
            quantities.usable.value,
            expectedUsable,
        ) * 8;

    return Math.abs(

        quantities.usable.value -
        expectedUsable,

    ) <= tolerance;

}