/**
 * FoodBridge Mock Database Factory
 *
 * Task: FE-005.08
 */

import type {
    MockDatabase,
} from './mock-database.model';

import {
    createSeedContext,
    seedTime,
    requireSeed,
} from './seed-utils';

import {
    createUserSeeds,
    createCredentialSeeds,
} from './users.seed';

import {
    createDonorSeeds,
    createNgoSeeds,
    createNgoVerificationSeeds,
    createVerificationAttachmentSeeds,
    createCollectorSeeds,
    createCollectorInvitationSeeds,
} from './organizations.seed';

import {
    createDonationSeeds,
} from './donations.seed';

import {
    createRequestSeeds,
} from './requests.seed';

import {
    createAllocationSeeds,
} from './allocations.seed';

import {
    createPickupSeeds,
} from './pickups.seed';

import {
    createReceiptSeeds,
} from './receipts.seed';

import {
    createDistributionSeeds,
    createDistributionAttachmentSeeds,
} from './distributions.seed';

import {
    createTimelineSeeds,
} from './timelines.seed';

import {
    hasValidDonationQuantities,
    hasValidDonationPickupWindow,
} from '../../core/models/donation/donation.model';

import {
    hasValidAllocationQuantities,
} from '../../core/models/allocation/allocation.model';

import {
    hasValidPickupQuantities,
    hasValidPickupSchedule,
} from '../../core/models/pickup/pickup.model';

import {
    hasValidInspectionQuantities,
} from '../../core/models/pickup/inspection.model';

import {
    hasValidReceiptQuantities,
    hasValidReceiptInventory,
} from '../../core/models/pickup/transportation.model';

import {
    hasValidDistributionQuantities,
} from '../../core/models/distribution/distribution.model';


function assertSeed(
    condition: boolean,
    message: string,
): void {

    if (!condition) {

        throw new Error(
            `[FoodBridge Mock Database] ${message}`,
        );

    }

}


/**
 * Development seed consistency validation.
 *
 * This checks the initial fixture records.
 * It does not replace transactional validation.
 */
export function validateMockDatabase(
    database: MockDatabase,
): void {

    const collections = {

        users: database.users,

        donors: database.donors,

        ngos: database.ngos,

        collectors: database.collectors,

        invitations: database.collectorInvitations,

        verifications: database.ngoVerifications,

        attachments: database.attachments,

        donations: database.donations,

        requests: database.requests,

        allocations: database.allocations,

        pickups: database.pickups,

        assignments: database.assignments,

        inspections: database.inspections,

        handovers: database.handovers,

        incidents: database.incidents,

        receipts: database.receipts,

        receiptInventories: database.receiptInventories,

        distributions: database.distributions,

    };


    // Unique IDs within each collection.

    for (const [name, records] of Object.entries(
        collections,
    )) {

        const ids = records.map(
            record => record.id,
        );

        assertSeed(

            new Set(ids).size === ids.length,

            `Duplicate resource IDs in ${name}.`,

        );

    }


    // User and organization relationships.

    for (const donor of database.donors) {

        const user = requireSeed(
            database.users,
            donor.userId,
        );

        assertSeed(

            user.role === 'DONOR' &&
            user.donorProfileId === donor.id,

            `Invalid donor relationship: ${donor.id}`,

        );

    }


    for (const ngo of database.ngos) {

        const user = requireSeed(
            database.users,
            ngo.ownerUserId,
        );

        assertSeed(

            user.role === 'NGO' &&
            user.ngoId === ngo.id,

            `Invalid NGO relationship: ${ngo.id}`,

        );

    }


    for (const collector of database.collectors) {

        const user = requireSeed(
            database.users,
            collector.userId,
        );

        requireSeed(
            database.ngos,
            collector.ngoId,
        );

        assertSeed(

            user.role === 'COLLECTOR' &&

            user.collectorProfileId === collector.id &&

            user.ngoId === collector.ngoId,

            `Invalid collector relationship: ${collector.id}`,

        );

    }


    // Donation quantity accounting.

    for (const donation of database.donations) {

        requireSeed(
            database.donors,
            donation.donorId,
        );

        assertSeed(

            hasValidDonationQuantities(
                donation.quantities,
            ),

            `Invalid donation quantities: ${donation.id}`,

        );

        assertSeed(

            hasValidDonationPickupWindow(donation),

            `Invalid donation window: ${donation.id}`,

        );

        const allocations = database.allocations.filter(
            item => item.donationId === donation.id,
        );

        const reserved = allocations.reduce(

            (total, item) =>
                total + item.quantities.reserved.value,

            0,

        );

        const collected = allocations.reduce(

            (total, item) =>
                total + item.quantities.collected.value,

            0,

        );

        assertSeed(

            Math.abs(
                reserved -
                donation.quantities.reserved.value,
            ) < 0.000001 &&

            Math.abs(
                collected -
                donation.quantities.collected.value,
            ) < 0.000001,

            `Donation allocation mismatch: ${donation.id}`,

        );

    }


    // Request and allocation relationships.

    for (const request of database.requests) {

        const donation = requireSeed(
            database.donations,
            request.donationId,
        );

        requireSeed(
            database.ngos,
            request.ngoId,
        );

        assertSeed(

            request.donorId === donation.donorId,

            `Request donor mismatch: ${request.id}`,

        );

        const matchingAllocations =
            database.allocations.filter(
                allocation =>
                    allocation.requestId === request.id,
            );

        const approved =
            request.status === 'APPROVED' ||

            request.status === 'PARTIALLY_APPROVED';

        assertSeed(

            matchingAllocations.length ===
            (approved ? 1 : 0),

            `Invalid allocation count: ${request.id}`,

        );

        if (approved) {

            const allocation = matchingAllocations[0];

            assertSeed(

                Boolean(
                    request.approvedQuantity &&
                    allocation &&
                    request.allocationId === allocation.id,
                ),

                `Missing approval relationship: ${request.id}`,

            );

        }

    }


    for (const allocation of database.allocations) {

        const request = requireSeed(
            database.requests,
            allocation.requestId,
        );

        assertSeed(

            hasValidAllocationQuantities(
                allocation.quantities,
            ),

            `Invalid allocation quantities: ${allocation.id}`,

        );

        assertSeed(

            allocation.donationId === request.donationId &&

            allocation.ngoId === request.ngoId &&

            allocation.donorId === request.donorId &&

            allocation.quantities.approved.value ===
            request.approvedQuantity?.value &&

            allocation.quantities.approved.unit ===
            request.approvedQuantity?.unit,

            `Allocation approval mismatch: ${allocation.id}`,

        );

        const pickups = database.pickups.filter(
            item => item.allocationId === allocation.id,
        );

        const collected = pickups.reduce(

            (total, pickup) =>
                total +
                pickup.quantities.handedOver.value,

            0,

        );

        assertSeed(

            Math.abs(
                collected -
                allocation.quantities.collected.value,
            ) < 0.000001,

            `Allocation collection mismatch: ${allocation.id}`,

        );

        const plannedOutstanding = pickups
            .filter(pickup =>
                [
                    'PENDING_SCHEDULING',
                    'SCHEDULED',
                    'ASSIGNED',
                    'ACCEPTED',
                    'ARRIVED',
                    'INSPECTED',
                ].includes(pickup.status),
            )
            .reduce(
                (total, pickup) =>
                    total + pickup.quantities.planned.value,
                0,
            );

        assertSeed(

            plannedOutstanding <=
            allocation.quantities.reserved.value,

            `Overplanned allocation: ${allocation.id}`,

        );

    }


    // Pickup quantities and schedules.

    for (const pickup of database.pickups) {

        const allocation = requireSeed(
            database.allocations,
            pickup.allocationId,
        );

        assertSeed(

            pickup.donationId === allocation.donationId &&

            pickup.ngoId === allocation.ngoId,

            `Pickup ownership mismatch: ${pickup.id}`,

        );

        assertSeed(

            hasValidPickupQuantities(
                pickup.quantities,
            ),

            `Invalid pickup quantities: ${pickup.id}`,

        );

        if (pickup.schedule) {

            assertSeed(

                hasValidPickupSchedule(pickup),

                `Invalid pickup schedule: ${pickup.id}`,

            );

        }

        if (pickup.status === 'COMPLETED') {

            assertSeed(

                Boolean(
                    pickup.handover &&
                    pickup.receipt &&
                    pickup.completedAt,
                ),

                `Incomplete historical pickup: ${pickup.id}`,

            );

        }

    }


    // Assignment relationships.

    for (const assignment of database.assignments) {

        const pickup = requireSeed(
            database.pickups,
            assignment.pickupId,
        );

        const collector = requireSeed(
            database.collectors,
            assignment.collectorId,
        );

        assertSeed(

            collector.ngoId === pickup.ngoId &&

            assignment.ngoId === pickup.ngoId,

            `Invalid collector assignment: ${assignment.id}`,

        );

    }


    // Inspection records.

    for (const inspection of database.inspections) {

        requireSeed(
            database.pickups,
            inspection.pickupId,
        );

        requireSeed(
            database.assignments,
            inspection.assignmentId,
        );

        assertSeed(

            hasValidInspectionQuantities(
                inspection.quantities,
            ),

            `Invalid inspection: ${inspection.id}`,

        );

    }


    // Receipt accounting.

    for (const receipt of database.receipts) {

        const pickup = requireSeed(
            database.pickups,
            receipt.pickupId,
        );

        assertSeed(

            hasValidReceiptQuantities(
                receipt.quantities,
            ),

            `Invalid receipt: ${receipt.id}`,

        );

        assertSeed(

            receipt.quantities.handedOver.value ===
            pickup.quantities.handedOver.value &&

            receipt.quantities.received.value ===
            pickup.quantities.received.value &&

            receipt.quantities.usable.value ===
            pickup.quantities.usableReceived.value,

            `Pickup receipt mismatch: ${receipt.id}`,

        );

    }


    // Receipt inventory reconciliation.

    for (const inventory of database.receiptInventories) {

        const receipt = requireSeed(
            database.receipts,
            inventory.receiptId,
        );

        assertSeed(

            hasValidReceiptInventory(
                inventory.quantities,
            ),

            `Invalid receipt inventory: ${inventory.id}`,

        );

        assertSeed(

            inventory.quantities.usable.value ===
            receipt.quantities.usable.value &&

            inventory.quantities.usable.unit ===
            receipt.quantities.usable.unit,

            `Receipt inventory mismatch: ${inventory.id}`,

        );

        const distributions =
            database.distributions.filter(
                item =>
                    item.receiptInventoryId === inventory.id,
            );

        const distributed = distributions.reduce(

            (total, item) =>
                total +
                item.quantities.distributed.value,

            0,

        );

        assertSeed(

            Math.abs(
                distributed -
                inventory.quantities.distributed.value,
            ) < 0.000001,

            `Distribution inventory mismatch: ${inventory.id}`,

        );

    }


    // Distribution accounting.

    for (const distribution of database.distributions) {

        const inventory = requireSeed(
            database.receiptInventories,
            distribution.receiptInventoryId,
        );

        assertSeed(

            hasValidDistributionQuantities(
                distribution.quantities,
            ),

            `Invalid distribution: ${distribution.id}`,

        );

        assertSeed(

            distribution.receiptId ===
            inventory.receiptId &&

            distribution.ngoId === inventory.ngoId &&

            distribution.quantities.planned.unit ===
            inventory.quantities.usable.unit,

            `Distribution ownership mismatch: ${distribution.id}`,

        );

    }

}


/**
 * Creates a fresh interconnected mock database.
 *
 * Calling this function again produces
 * a new independent database instance.
 */
export function createMockDatabase(
    referenceTime: number = Date.now(),
): MockDatabase {

    const context = createSeedContext(
        referenceTime,
    );


    // Users and organizations.

    const users = createUserSeeds(context);

    const credentials = createCredentialSeeds(
        users,
    );

    const donors = createDonorSeeds(context);

    const ngos = createNgoSeeds(context);

    const collectors = createCollectorSeeds(
        context,
    );

    const collectorInvitations =
        createCollectorInvitationSeeds(context);


    // Verification records.

    const verificationAttachments =
        createVerificationAttachmentSeeds(context);

    const ngoVerifications =
        createNgoVerificationSeeds(

            context,

            ngos,

            verificationAttachments,

        );


    // Donations, requests and allocations.

    const donations = createDonationSeeds(
        context,
        donors,
    );

    const requests = createRequestSeeds(
        context,
        donations,
        ngos,
    );

    const allocations = createAllocationSeeds(
        context,
        requests,
    );


    // Pickup workflow.

    const pickupData = createPickupSeeds(

        context,

        allocations,

        donations,

        ngos,

        collectors,

    );


    // NGO receipt and inventory.

    const receiptData = createReceiptSeeds(

        context,

        pickupData.pickups,

    );


    // Attach confirmed receipts to pickups.

    const pickups = pickupData.pickups.map(
        pickup => {

            const receipt = receiptData.receipts.find(
                item => item.pickupId === pickup.id,
            );

            return receipt

                ? {

                    ...pickup,

                    receipt,

                }

                : pickup;

        },
    );


    // Distribution records.

    const distributionAttachments =
        createDistributionAttachmentSeeds(context);

    const attachments = [

        ...verificationAttachments,

        ...distributionAttachments,

    ];

    const distributions = createDistributionSeeds(

        context,

        receiptData.receipts,

        receiptData.receiptInventories,

        ngos,

        attachments,

    );


    // Initial database instance.

    const database: MockDatabase = {

        metadata: {

            schemaVersion: 1,

            seedVersion: '1.0.0',

            createdAt: seedTime(context),

        },

        users,

        credentials,

        donors,

        ngos,

        ngoVerifications,

        collectors,

        collectorInvitations,

        attachments,

        donations,

        requests,

        allocations,

        pickups,

        assignments: pickupData.assignments,

        inspections: pickupData.inspections,

        handovers: pickupData.handovers,

        incidents: pickupData.incidents,

        receipts: receiptData.receipts,

        receiptInventories:
            receiptData.receiptInventories,

        distributions,

        donationEvents: [],

        requestEvents: [],

        allocationEvents: [],

        pickupEvents: [],

        distributionEvents: [],

    };


    // Generate historical activity.

    const timelines = createTimelineSeeds(
        context,
        database,
    );

    database.donationEvents =
        timelines.donationEvents;

    database.requestEvents =
        timelines.requestEvents;

    database.allocationEvents =
        timelines.allocationEvents;

    database.pickupEvents =
        timelines.pickupEvents;

    database.distributionEvents =
        timelines.distributionEvents;


    // Fail early if initial data is inconsistent.

    validateMockDatabase(database);


    // Remove shared nested references between
    // persisted records and embedded summaries.

    // return structuredClone(database);
    return JSON.parse(
        JSON.stringify(database),
    ) as MockDatabase;

}