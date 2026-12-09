/**
 * FoodBridge Pickup Seed Data
 *
 * Task: FE-005.08
 */

import type {
    Pickup,
    CollectorAssignment,
    CollectorProfile,
    FoodInspection,
    FoodHandover,
    PickupIncident,
    FoodAllocation,
    Donation,
    NgoOrganization,
} from '../../core/models';

import {
    DEFAULT_INSPECTION_CHECKLIST,
} from '../../core/models/pickup/inspection.model';

import {
    seedEntity,
    seedQuantity,
    seedTime,
    seedWindow,
    requireSeed,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';

import {
    toSeedCollectorSummary,
} from './organizations.seed';


export interface PickupSeedResult {

    pickups: Pickup[];

    assignments: CollectorAssignment[];

    inspections: FoodInspection[];

    handovers: FoodHandover[];

    incidents: PickupIncident[];

}


export function createPickupSeeds(
    context: SeedContext,
    allocations: readonly FoodAllocation[],
    donations: readonly Donation[],
    ngos: readonly NgoOrganization[],
    collectors: readonly CollectorProfile[],
): PickupSeedResult {

    const activeAllocation = requireSeed(
        allocations,
        'ALC-001',
    );

    const completedAllocation = requireSeed(
        allocations,
        'ALC-002',
    );

    const collectorOne = requireSeed(
        collectors,
        'COL-001',
    );

    const collectorTwo = requireSeed(
        collectors,
        'COL-002',
    );

    const activeAssignment: CollectorAssignment = {

        ...seedEntity(
            context,
            'ASN-001',
            -20,
            -20,
        ),

        pickupId: 'PKP-001',

        allocationId: activeAllocation.id,

        ngoId: activeAllocation.ngoId,

        collectorId: collectorOne.id,

        collector: toSeedCollectorSummary(
            collectorOne,
        ),

        assignedBy: 'USR-004',

        assignedAt: seedTime(context, -20),

        acceptanceExpiresAt:
            seedTime(context, 10),

        status: 'PENDING',

        transportMode: 'MOTORCYCLE',

    };


    const completedAssignment: CollectorAssignment = {

        ...seedEntity(
            context,
            'ASN-002',
            -1720,
            -1500,
            3,
        ),

        pickupId: 'PKP-002',

        allocationId: completedAllocation.id,

        ngoId: completedAllocation.ngoId,

        collectorId: collectorTwo.id,

        collector: toSeedCollectorSummary(
            collectorTwo,
        ),

        assignedBy: 'USR-004',

        assignedAt: seedTime(context, -1720),

        acceptanceExpiresAt:
            seedTime(context, -1680),

        status: 'COMPLETED',

        transportMode: 'VAN',

        acceptedAt: seedTime(context, -1710),

        completedAt: seedTime(context, -1500),

    };


    const breadQuantity = seedQuantity(
        50,
        'PACKET',
    );

    const zeroPackets = () =>
        seedQuantity(0, 'PACKET');


    const completedInspection: FoodInspection = {

        ...seedEntity(
            context,
            'INS-001',
            -1600,
        ),

        pickupId: 'PKP-002',

        collectorId: collectorTwo.id,

        assignmentId: completedAssignment.id,

        status: 'PASSED',

        checklistTemplateId:
            'CHECKLIST-DEFAULT',

        checklistTemplateVersion: 1,

        checklist: DEFAULT_INSPECTION_CHECKLIST.map(
            item => ({

                code: item.code,

                result:
                    item.code === 'TEMPERATURE_CONTROL'
                        ? 'NOT_APPLICABLE'
                        : 'PASS',

            }),
        ),

        quantities: {

            planned: breadQuantity,

            presented: breadQuantity,

            accepted: breadQuantity,

            rejected: zeroPackets(),

            missing: zeroPackets(),

        },

        temperatureReadings: [],

        inspectedAt: seedTime(
            context,
            -1600,
        ),

        remarks:
            'Simulated historical inspection.',

        evidence: [],

    };


    const completedHandover: FoodHandover = {

        ...seedEntity(
            context,
            'HND-001',
            -1590,
        ),

        pickupId: 'PKP-002',

        allocationId: completedAllocation.id,

        inspectionId: completedInspection.id,

        assignmentId: completedAssignment.id,

        donorId: completedAllocation.donorId,

        collectorId: collectorTwo.id,

        handedOverQuantity: breadQuantity,

        status: 'COMPLETED',

        verifiedAt: seedTime(
            context,
            -1590,
        ),

        handedOverAt: seedTime(
            context,
            -1590,
        ),

    };


    function createPickup(
        id: string,
        allocation: FoodAllocation,
        assignment: CollectorAssignment,
        completed: boolean,
    ): Pickup {

        const donation = requireSeed(
            donations,
            allocation.donationId,
        );

        const ngo = requireSeed(
            ngos,
            allocation.ngoId,
        );

        const destination =
            ngo.defaultDeliveryLocation;

        if (!destination?.coordinates) {

            throw new Error(
                'Seed NGO requires a delivery location.',
            );

        }

        const deliveryLocation = {

            ...destination,

            coordinates: destination.coordinates,

        };

        const planned =
            allocation.quantities.approved;

        const zero = () =>
            seedQuantity(0, planned.unit);

        return {

            ...seedEntity(
                context,
                id,
                completed ? -1740 : -50,
                completed ? -1500 : -20,
                completed ? 10 : 3,
            ),

            allocationId: allocation.id,

            requestId: allocation.requestId,

            donationId: allocation.donationId,

            donation: allocation.donation,

            donorId: allocation.donorId,

            donor: allocation.donor,

            ngoId: allocation.ngoId,

            ngo: allocation.ngo,

            status:
                completed ? 'COMPLETED' : 'ASSIGNED',

            quantities: {

                planned,

                accepted:
                    completed ? planned : zero(),

                handedOver:
                    completed ? planned : zero(),

                received:
                    completed ? planned : zero(),

                usableReceived:
                    completed
                        ? seedQuantity(45, planned.unit)
                        : zero(),

            },

            pickupLocation: {

                location: donation.pickup.location,

                contactPerson:
                    donation.pickup.contactPerson,

            },

            deliveryLocation: {

                location: deliveryLocation,

                contactPerson: ngo.primaryContact,

            },

            schedule: {

                window: completed
                    ? seedWindow(
                        context,
                        -1650,
                        -1500,
                    )
                    : seedWindow(
                        context,
                        15,
                        60,
                    ),

                scheduledBy: ngo.ownerUserId,

                scheduledAt: seedTime(
                    context,
                    completed ? -1730 : -40,
                ),

            },

            otpState: completed
                ? {

                    status: 'VERIFIED',

                    verifiedAt:
                        seedTime(context, -1590),

                }
                : {

                    status: 'NOT_GENERATED',

                },

            incidentCount: completed ? 1 : 0,

            openIncidentCount: 0,

            ...(completed ? {

                arrival: {

                    arrivedAt:
                        seedTime(context, -1610),

                },

                inspection: completedInspection,

                handover: completedHandover,

                transportation: {

                    status: 'DELIVERED' as const,

                    transportMode: 'VAN' as const,

                    destination: deliveryLocation,

                    startedAt:
                        seedTime(context, -1580),

                    deliveredAt:
                        seedTime(context, -1510),

                },

                completedAt:
                    seedTime(context, -1500),

            } : {

                activeAssignment: {

                    id: assignment.id,

                    collectorId:
                        assignment.collectorId,

                    collectorName:
                        assignment.collector.fullName,

                    status: assignment.status,

                    assignedAt:
                        assignment.assignedAt,

                },

            }),

        };

    }


    const historicalIncident: PickupIncident = {

        ...seedEntity(
            context,
            'INC-001',
            -1500,
            -1490,
            2,
        ),

        pickupId: 'PKP-002',

        allocationId: 'ALC-002',

        type: 'PACKAGING_DAMAGE',

        severity: 'MEDIUM',

        status: 'RESOLVED',

        reportedBy: {

            id: 'USR-004',

            fullName:
                'Hope Foundation Coordinator',

            role: 'NGO',

        },

        reportedAt: seedTime(
            context,
            -1500,
        ),

        description:
            'Five packets rejected due to damaged packaging.',

        affectedQuantity:
            seedQuantity(5, 'PACKET'),

        evidence: [],

        resolution: {

            resolvedBy: 'USR-004',

            resolvedAt:
                seedTime(context, -1490),

            remarks:
                'Rejected packets excluded from usable inventory.',

            foodDisposition:
                'DISPOSED_AS_UNSAFE',

            affectedQuantity:
                seedQuantity(5, 'PACKET'),

        },

    };


    return {

        pickups: [

            createPickup(
                'PKP-001',
                activeAllocation,
                activeAssignment,
                false,
            ),

            createPickup(
                'PKP-002',
                completedAllocation,
                completedAssignment,
                true,
            ),

        ],

        assignments: [

            activeAssignment,

            completedAssignment,

        ],

        inspections: [

            completedInspection,

        ],

        handovers: [

            completedHandover,

        ],

        incidents: [

            historicalIncident,

        ],

    };

}