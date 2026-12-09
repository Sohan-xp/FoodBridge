/**
 * FoodBridge Distribution DTOs
 *
 * Task: FE-005.07
 */

import type {
    EntityId,
    Quantity,
    Location,
    TimeWindow,
    IsoDateTimeString,
} from '../common';

import type {
    DistributionMethod,
} from './distribution.model';

import type {
    BeneficiaryStatistics,
} from './distribution-evidence.model';


/**
 * Creates a distribution draft.
 *
 * Does not reserve receipt inventory.
 */
export interface CreateDistributionRequest {

    readonly receiptInventoryId: EntityId;

    readonly title: string;

    readonly description?: string;

    readonly method: DistributionMethod;

    readonly location: Location;

    readonly plannedQuantity: Quantity;

    readonly scheduledWindow?: TimeWindow;

    readonly remarks?: string;

}


export interface UpdateDistributionRequest {

    readonly version: number;

    readonly title?: string;

    readonly description?: string | null;

    readonly method?: DistributionMethod;

    readonly location?: Location;

    readonly plannedQuantity?: Quantity;

    readonly scheduledWindow?: TimeWindow;

    readonly remarks?: string | null;

}


/**
 * Plans distribution and reserves stock.
 */
export interface PlanDistributionRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly scheduledWindow: TimeWindow;

}


export interface StartDistributionRequest {

    readonly version: number;

    readonly inventoryVersion: number;

}


/**
 * Records actual distribution progress.
 *
 * operationId supports retry deduplication.
 */
export interface RecordDistributionProgressRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly operationId: EntityId;

    readonly distributedQuantity: Quantity;

    readonly occurredAt?: IsoDateTimeString;

    readonly remarks?: string;

}


/**
 * Resolves outstanding food that
 * could not be distributed.
 */
export interface ResolveDistributionQuantityRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly quantity: Quantity;

    readonly disposition:
    | 'RELEASE'
    | 'UNAVAILABLE';

    readonly reason: string;

}


export interface CompleteDistributionRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly beneficiaries: BeneficiaryStatistics;

    readonly remarks?: string;

}


/**
 * Closes an interrupted or partial distribution.
 *
 * Outstanding stock must already be reconciled.
 */
export interface CloseDistributionRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly reason: string;

    readonly beneficiaries?: BeneficiaryStatistics;

}


export interface CancelDistributionRequest {

    readonly version: number;

    readonly inventoryVersion: number;

    readonly reason: string;

}


/**
 * Marks available receipt inventory unusable.
 *
 * Intended for authorized NGO operations.
 */
export interface MarkReceiptInventoryUnavailableRequest {

    readonly version: number;

    readonly quantity: Quantity;

    readonly reason: string;

}


export interface DistributionOperationResult {

    readonly distributionId: EntityId;

    readonly completed: boolean;

}