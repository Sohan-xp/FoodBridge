/**
 * FoodBridge Mock Database Schema
 *
 * Task: FE-005.08
 */

import type {
    EntityId,
    IsoDateTimeString,
    AuthenticatedUser,
    DonorProfile,
    NgoOrganization,
    NgoVerification,
    CollectorProfile,
    CollectorInvitation,
    Attachment,
    Donation,
    FoodRequest,
    FoodAllocation,
    Pickup,
    CollectorAssignment,
    FoodInspection,
    FoodHandover,
    PickupIncident,
    FoodReceipt,
    FoodReceiptInventory,
    Distribution,
    DonationEvent,
    FoodRequestEvent,
    AllocationEvent,
    PickupEvent,
    DistributionEvent,
    StatusTransition,
    DonationStatus,
    FoodRequestStatus,
    AllocationStatus,
    PickupStatus,
    DistributionStatus,
} from '../../core/models';


/**
 * Development-only authentication credentials.
 *
 * Never use real passwords in mock seed data.
 */
export interface MockCredential {

    readonly userId: EntityId;

    readonly email: string;

    readonly password: string;

}


/**
 * Mock database metadata.
 */
export interface MockDatabaseMetadata {

    readonly schemaVersion: number;

    readonly seedVersion: string;

    readonly createdAt: IsoDateTimeString;

}


/**
 * Central in-memory development database.
 *
 * Collections are mutable because future mock
 * services will create and replace records.
 */
export interface MockDatabase {

    readonly metadata: MockDatabaseMetadata;

    users: AuthenticatedUser[];

    credentials: MockCredential[];

    donors: DonorProfile[];

    ngos: NgoOrganization[];

    ngoVerifications: NgoVerification[];

    collectors: CollectorProfile[];

    collectorInvitations: CollectorInvitation[];

    attachments: Attachment[];

    donations: Donation[];

    requests: FoodRequest[];

    allocations: FoodAllocation[];

    pickups: Pickup[];

    assignments: CollectorAssignment[];

    inspections: FoodInspection[];

    handovers: FoodHandover[];

    incidents: PickupIncident[];

    receipts: FoodReceipt[];

    receiptInventories: FoodReceiptInventory[];

    distributions: Distribution[];

    donationEvents: DonationEvent[];

    requestEvents: FoodRequestEvent[];

    allocationEvents: AllocationEvent[];

    pickupEvents: PickupEvent[];

    distributionEvents: DistributionEvent[];

}


/**
 * Supported entity timeline transitions.
 */
export type MockStatusTransition =

    | StatusTransition<DonationStatus>

    | StatusTransition<FoodRequestStatus>

    | StatusTransition<AllocationStatus>

    | StatusTransition<PickupStatus>

    | StatusTransition<DistributionStatus>;
