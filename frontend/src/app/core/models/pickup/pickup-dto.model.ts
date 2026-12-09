/**
 * FoodBridge Pickup DTOs
 *
 * Task: FE-005.07
 */

import type {
    EntityId,
    Quantity,
    TimeWindow,
    GeoCoordinates,
} from '../common';

import type {
    TransportMode,
} from '../user/collector.model';

import type {
    PickupLocationDetails,
} from './pickup.model';


export interface CreatePickupRequest {

    readonly allocationId: EntityId;

    readonly allocationVersion: number;

    readonly plannedQuantity: Quantity;

    readonly deliveryLocation: PickupLocationDetails;

    readonly remarks?: string;

}


export interface SchedulePickupRequest {

    readonly version: number;

    readonly allocationVersion: number;

    readonly window: TimeWindow;

    readonly remarks?: string;

}


export interface ReschedulePickupRequest {

    readonly version: number;

    readonly allocationVersion: number;

    readonly window: TimeWindow;

    readonly reason: string;

}


export interface AssignCollectorRequest {

    readonly version: number;

    readonly collectorId: EntityId;

    readonly transportMode?: TransportMode;

    readonly remarks?: string;

}


export interface RevokeCollectorAssignmentRequest {

    readonly version: number;

    readonly assignmentId: EntityId;

    readonly assignmentVersion: number;

    readonly reason: string;

}


export interface ConfirmPickupArrivalRequest {

    readonly version: number;

    readonly coordinates?: GeoCoordinates;

    readonly remarks?: string;

}


export interface CancelPickupRequest {

    readonly version: number;

    readonly allocationVersion: number;

    readonly reason: string;

}


export interface StartTransportationRequest {

    readonly version: number;

    readonly transportMode: TransportMode;

    readonly vehicleReference?: string;

    readonly coordinates?: GeoCoordinates;

}


export interface ConfirmDeliveryRequest {

    readonly version: number;

    readonly coordinates?: GeoCoordinates;

    readonly remarks?: string;

    readonly evidenceIds?: readonly EntityId[];

}


/**
 * NGO independently confirms received quantity.
 *
 * Missing quantity is calculated by backend
 * from handed-over minus received quantity.
 */
export interface ConfirmFoodReceiptRequest {

    readonly pickupVersion: number;

    readonly receivedQuantity: Quantity;

    readonly usableQuantity: Quantity;

    readonly rejectedQuantity: Quantity;

    readonly remarks?: string;

    readonly rejectionReason?: string;

    readonly evidenceIds?: readonly EntityId[];

}


export interface PickupOperationResult {

    readonly pickupId: EntityId;

    readonly completed: boolean;

}