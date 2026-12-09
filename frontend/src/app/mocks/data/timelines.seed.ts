/**
 * FoodBridge Workflow Timeline Seed Data
 *
 * Task: FE-005.08
 */

import type {
    DonationEvent,
    FoodRequestEvent,
    AllocationEvent,
    PickupEvent,
    DistributionEvent,
} from '../../core/models';

import type {
    MockDatabase,
} from './mock-database.model';

import {
    seedTime,
    seedUserActor,
    SEED_SYSTEM_ACTOR,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';


export type TimelineSeedResult = Pick<
    MockDatabase,
    | 'donationEvents'
    | 'requestEvents'
    | 'allocationEvents'
    | 'pickupEvents'
    | 'distributionEvents'
>;


export function createTimelineSeeds(
    context: SeedContext,
    database: MockDatabase,
): TimelineSeedResult {

    const donationEvents: DonationEvent[] = [];

    const requestEvents: FoodRequestEvent[] = [];

    const allocationEvents: AllocationEvent[] = [];

    const pickupEvents: PickupEvent[] = [];

    const distributionEvents: DistributionEvent[] = [];


    function actorFor(userId: string) {

        const user = database.users.find(
            item => item.id === userId,
        );

        if (!user) {

            throw new Error(
                `Missing timeline actor: ${userId}`,
            );

        }

        return seedUserActor(
            user.id,
            user.fullName,
        );

    }


    // ==========================================
    // DONATION EVENTS
    // ==========================================

    for (const donation of database.donations) {

        const donor = database.donors.find(
            item => item.id === donation.donorId,
        );

        if (!donor) {

            throw new Error(
                'Missing donation owner.',
            );

        }

        donationEvents.push({

            id: `EVT-${donation.id}-CREATED`,

            donationId: donation.id,

            type: 'CREATED',

            occurredAt: donation.createdAt,

            actor: actorFor(donor.userId),

            description: 'Donation draft created.',

            newStatus: 'DRAFT',

        });

        if (donation.publishedAt) {

            donationEvents.push({

                id: `EVT-${donation.id}-PUBLISHED`,

                donationId: donation.id,

                type: 'PUBLISHED',

                occurredAt: donation.publishedAt,

                actor: actorFor(donor.userId),

                description: 'Donation published.',

                previousStatus: 'DRAFT',

                newStatus: 'AVAILABLE',

            });

        }

        if (donation.status === 'EXPIRED') {

            donationEvents.push({

                id: `EVT-${donation.id}-EXPIRED`,

                donationId: donation.id,

                type: 'EXPIRED',

                occurredAt: donation.updatedAt,

                actor: SEED_SYSTEM_ACTOR,

                description:
                    'Donation availability expired.',

                previousStatus: 'AVAILABLE',

                newStatus: 'EXPIRED',

            });

        }

        if (donation.closedAt) {

            donationEvents.push({

                id: `EVT-${donation.id}-CLOSED`,

                donationId: donation.id,

                type: 'CLOSED',

                occurredAt: donation.closedAt,

                actor: SEED_SYSTEM_ACTOR,

                description: 'Donation closed.',

                previousStatus: 'FULLY_ALLOCATED',

                newStatus: 'CLOSED',

            });

        }

    }


    // ==========================================
    // REQUEST EVENTS
    // ==========================================

    for (const request of database.requests) {

        requestEvents.push({

            id: `EVT-${request.id}-CREATED`,

            requestId: request.id,

            donationId: request.donationId,

            type: 'REQUEST_CREATED',

            occurredAt: request.requestedAt,

            actor: actorFor(request.requestedBy),

            description: 'NGO submitted a food request.',

            quantity: request.requestedQuantity,

            newStatus: 'PENDING',

        });

        donationEvents.push({

            id: `EVT-${request.id}-RECEIVED`,

            donationId: request.donationId,

            type: 'REQUEST_RECEIVED',

            occurredAt: request.requestedAt,

            actor: actorFor(request.requestedBy),

            description: 'New NGO request received.',

            quantityChange: {
                quantity: request.requestedQuantity,
            },

            references: {
                requestId: request.id,
            },

        });


        if (!request.decision) {

            continue;

        }

        const decision = request.decision;

        const eventType =
            decision.type === 'APPROVED'
                ? 'REQUEST_APPROVED'
                : decision.type === 'PARTIALLY_APPROVED'
                    ? 'REQUEST_PARTIALLY_APPROVED'
                    : 'REQUEST_REJECTED';

        requestEvents.push({

            id: `EVT-${request.id}-DECISION`,

            requestId: request.id,

            donationId: request.donationId,

            type: eventType,

            occurredAt: decision.decidedAt,

            actor: decision.decidedBy,

            description:
                `Food request ${decision.type.toLowerCase()}.`,

            previousStatus: 'PENDING',

            newStatus: decision.type,

            ...(decision.type === 'REJECTED'
                ? {
                    remarks: decision.reason,
                }
                : {
                    quantity: decision.approvedQuantity,
                }),

            ...(request.allocationId
                ? {
                    allocationId: request.allocationId,
                }
                : {}),

        });

        donationEvents.push({

            id: `EVT-${request.id}-DONATION-DECISION`,

            donationId: request.donationId,

            type:
                decision.type === 'REJECTED'
                    ? 'REQUEST_REJECTED'
                    : 'REQUEST_APPROVED',

            occurredAt: decision.decidedAt,

            actor: decision.decidedBy,

            description:
                'Donor decision recorded.',

            references: {
                requestId: request.id,
            },

        });

    }


    // ==========================================
    // ALLOCATION EVENTS
    // ==========================================

    for (const allocation of database.allocations) {

        allocationEvents.push({

            id: `EVT-${allocation.id}-CREATED`,

            donationId: allocation.donationId,

            allocationId: allocation.id,

            requestId: allocation.requestId,

            type: 'ALLOCATION_CREATED',

            occurredAt: allocation.approvedAt,

            actor: SEED_SYSTEM_ACTOR,

            description: 'Approved food allocation created.',

            quantity: allocation.quantities.approved,

            newStatus: 'RESERVED',

        });

        donationEvents.push({

            id: `EVT-${allocation.id}-RESERVED`,

            donationId: allocation.donationId,

            type: 'QUANTITY_RESERVED',

            occurredAt: allocation.approvedAt,

            actor: SEED_SYSTEM_ACTOR,

            description: 'Food reserved for approved NGO.',

            previousStatus: 'AVAILABLE',

            newStatus:
                allocation.donationId === 'DON-003'
                    ? 'FULLY_ALLOCATED'
                    : 'PARTIALLY_ALLOCATED',

            quantityChange: {

                quantity:
                    allocation.quantities.approved,

            },

            references: {

                allocationId: allocation.id,

                requestId: allocation.requestId,

            },

        });

        if (allocation.collectedAt) {

            allocationEvents.push({

                id: `EVT-${allocation.id}-COLLECTED`,

                donationId: allocation.donationId,

                allocationId: allocation.id,

                requestId: allocation.requestId,

                type: 'ALLOCATION_COLLECTED',

                occurredAt: allocation.collectedAt,

                actor: SEED_SYSTEM_ACTOR,

                description: 'Allocated food collected.',

                quantity: allocation.quantities.collected,

                previousStatus: 'RESERVED',

                newStatus: 'COLLECTED',

            });

            donationEvents.push({

                id: `EVT-${allocation.id}-DONATION-COLLECTED`,

                donationId: allocation.donationId,

                type: 'QUANTITY_COLLECTED',

                occurredAt: allocation.collectedAt,

                actor: SEED_SYSTEM_ACTOR,

                description: 'Food handover recorded.',

                quantityChange: {
                    quantity: allocation.quantities.collected,
                },

                references: {
                    allocationId: allocation.id,
                },

            });

        }

    }


    // ==========================================
    // PICKUP EVENTS
    // ==========================================

    for (const pickup of database.pickups) {

        const ngo = database.ngos.find(
            item => item.id === pickup.ngoId,
        );

        if (!ngo) {

            throw new Error(
                'Missing pickup organization.',
            );

        }

        const ngoActor = actorFor(ngo.ownerUserId);

        const common = {

            donationId: pickup.donationId,

            allocationId: pickup.allocationId,

            pickupId: pickup.id,

        };

        pickupEvents.push({

            ...common,

            id: `EVT-${pickup.id}-CREATED`,

            type: 'CREATED',

            occurredAt: pickup.createdAt,

            actor: ngoActor,

            description: 'Pickup plan created.',

            quantity: pickup.quantities.planned,

            newStatus: 'PENDING_SCHEDULING',

        });


        if (pickup.schedule) {

            pickupEvents.push({

                ...common,

                id: `EVT-${pickup.id}-SCHEDULED`,

                type: 'SCHEDULED',

                occurredAt:
                    pickup.schedule.scheduledAt,

                actor: ngoActor,

                description: 'Pickup scheduled.',

                previousStatus: 'PENDING_SCHEDULING',

                newStatus: 'SCHEDULED',

            });

        }


        const assignment =
            database.assignments.find(
                item => item.pickupId === pickup.id,
            );

        if (assignment) {

            pickupEvents.push({

                ...common,

                id: `EVT-${pickup.id}-ASSIGNED`,

                type: 'COLLECTOR_ASSIGNED',

                occurredAt: assignment.assignedAt,

                actor: ngoActor,

                description: 'Collector assigned.',

                assignmentId: assignment.id,

                previousStatus: 'SCHEDULED',

                newStatus: 'ASSIGNED',

            });

            const collector = database.collectors.find(
                item => item.id === assignment.collectorId,
            );

            if (!collector) {

                throw new Error(
                    'Missing assignment collector.',
                );

            }

            const collectorActor =
                actorFor(collector.userId);

            if (assignment.acceptedAt) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-ACCEPTED`,

                    type: 'ASSIGNMENT_ACCEPTED',

                    occurredAt: assignment.acceptedAt,

                    actor: collectorActor,

                    description:
                        'Collector accepted assignment.',

                    assignmentId: assignment.id,

                    previousStatus: 'ASSIGNED',

                    newStatus: 'ACCEPTED',

                });

            }

            if (pickup.arrival) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-ARRIVED`,

                    type: 'COLLECTOR_ARRIVED',

                    occurredAt: pickup.arrival.arrivedAt,

                    actor: collectorActor,

                    description:
                        'Collector arrived at pickup location.',

                    previousStatus: 'ACCEPTED',

                    newStatus: 'ARRIVED',

                });

            }

            if (pickup.inspection) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-INSPECTED`,

                    type: 'INSPECTION_SUBMITTED',

                    occurredAt:
                        pickup.inspection.inspectedAt,

                    actor: collectorActor,

                    description: 'Inspection completed.',

                    inspectionId: pickup.inspection.id,

                    previousStatus: 'ARRIVED',

                    newStatus: 'INSPECTED',

                });

            }

            if (pickup.handover) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-HANDOVER`,

                    type: 'HANDOVER_COMPLETED',

                    occurredAt:
                        pickup.handover.handedOverAt,

                    actor: collectorActor,

                    description:
                        'Simulated OTP handover completed.',

                    handoverId: pickup.handover.id,

                    quantity:
                        pickup.handover.handedOverQuantity,

                    previousStatus: 'INSPECTED',

                    newStatus: 'HANDOVER_COMPLETED',

                });

            }

            if (pickup.transportation?.startedAt) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-TRANSPORT`,

                    type: 'TRANSPORT_STARTED',

                    occurredAt:
                        pickup.transportation.startedAt,

                    actor: collectorActor,

                    description: 'Transportation started.',

                    previousStatus: 'HANDOVER_COMPLETED',

                    newStatus: 'IN_TRANSIT',

                });

            }

            if (pickup.transportation?.deliveredAt) {

                pickupEvents.push({

                    ...common,

                    id: `EVT-${pickup.id}-DELIVERED`,

                    type: 'DELIVERY_REPORTED',

                    occurredAt:
                        pickup.transportation.deliveredAt,

                    actor: collectorActor,

                    description: 'Food delivered to NGO.',

                    previousStatus: 'IN_TRANSIT',

                    newStatus: 'DELIVERED',

                });

            }

        }


        if (pickup.receipt) {

            pickupEvents.push({

                ...common,

                id: `EVT-${pickup.id}-RECEIPT`,

                type: 'RECEIPT_CONFIRMED',

                occurredAt: pickup.receipt.receivedAt,

                actor: ngoActor,

                description: 'NGO confirmed food receipt.',

                receiptId: pickup.receipt.id,

                quantity: pickup.receipt.quantities.usable,

                previousStatus: 'DELIVERED',

                newStatus: 'COMPLETED',

            });

        }

    }


    for (const incident of database.incidents) {

        const pickup = database.pickups.find(
            item => item.id === incident.pickupId,
        );

        if (!pickup) {

            throw new Error(
                'Missing incident pickup.',
            );

        }

        pickupEvents.push({

            id: `EVT-${incident.id}-REPORTED`,

            donationId: pickup.donationId,

            allocationId: pickup.allocationId,

            pickupId: pickup.id,

            incidentId: incident.id,

            type: 'INCIDENT_REPORTED',

            occurredAt: incident.reportedAt,

            actor: actorFor(
                incident.reportedBy.id,
            ),

            description: incident.description,

        });

        if (incident.resolution) {

            pickupEvents.push({

                id: `EVT-${incident.id}-RESOLVED`,

                donationId: pickup.donationId,

                allocationId: pickup.allocationId,

                pickupId: pickup.id,

                incidentId: incident.id,

                type: 'INCIDENT_RESOLVED',

                occurredAt:
                    incident.resolution.resolvedAt,

                actor: actorFor(
                    incident.resolution.resolvedBy,
                ),

                description:
                    incident.resolution.remarks,

            });

        }

    }


    // ==========================================
    // DISTRIBUTION EVENTS
    // ==========================================

    for (const distribution of database.distributions) {

        const actor = actorFor(
            distribution.organizedBy,
        );

        const common = {

            donationId: distribution.donationId,

            allocationId: distribution.allocationId,

            distributionId: distribution.id,

            receiptId: distribution.receiptId,

            actor,

        };

        distributionEvents.push({

            ...common,

            id: `EVT-${distribution.id}-CREATED`,

            type: 'CREATED',

            occurredAt: distribution.createdAt,

            description: 'Distribution draft created.',

            newStatus: 'DRAFT',

        });

        if (distribution.startedAt) {

            distributionEvents.push({

                ...common,

                id: `EVT-${distribution.id}-PLANNED`,

                type: 'PLANNED',

                occurredAt: distribution.createdAt,

                description:
                    'Receipt inventory reserved.',

                quantity: distribution.quantities.planned,

                previousStatus: 'DRAFT',

                newStatus: 'PLANNED',

            });

            distributionEvents.push({

                ...common,

                id: `EVT-${distribution.id}-STARTED`,

                type: 'STARTED',

                occurredAt: distribution.startedAt,

                description: 'Distribution started.',

                previousStatus: 'PLANNED',

                newStatus: 'IN_PROGRESS',

            });

        }

        for (const evidence of distribution.evidence) {

            distributionEvents.push({

                ...common,

                id: `EVT-${evidence.id}-ADDED`,

                type: 'EVIDENCE_ADDED',

                occurredAt: evidence.createdAt,

                description: 'Evidence metadata added.',

                evidenceId: evidence.id,

            });

        }

        if (distribution.completedAt) {

            distributionEvents.push({

                ...common,

                id: `EVT-${distribution.id}-QUANTITY`,

                type: 'QUANTITY_DISTRIBUTED',

                occurredAt: distribution.completedAt,

                description:
                    'Actual distributed quantity recorded.',

                quantity:
                    distribution.quantities.distributed,

            });

            distributionEvents.push({

                ...common,

                id: `EVT-${distribution.id}-COMPLETED`,

                type: 'COMPLETED',

                occurredAt: distribution.completedAt,

                description: 'Distribution completed.',

                previousStatus: 'IN_PROGRESS',

                newStatus: 'COMPLETED',

            });

        }

    }


    function chronological<T extends {
        readonly occurredAt: string;
    }>(
        events: T[],
    ): T[] {

        return events.sort(
            (first, second) =>
                Date.parse(first.occurredAt) -
                Date.parse(second.occurredAt),
        );

    }


    return {

        donationEvents:
            chronological(donationEvents),

        requestEvents:
            chronological(requestEvents),

        allocationEvents:
            chronological(allocationEvents),

        pickupEvents:
            chronological(pickupEvents),

        distributionEvents:
            chronological(distributionEvents),

    };

}