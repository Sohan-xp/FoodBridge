/**
 * FoodBridge Organization Seed Data
 *
 * Task: FE-005.08
 */

import type {
    Attachment,
    DonorProfile,
    DonorSummary,
    NgoOrganization,
    NgoSummary,
    NgoVerification,
    CollectorProfile,
    CollectorSummary,
    CollectorInvitation,
} from '../../core/models';

import {
    seedEntity,
    seedTime,
    seedAddress,
    seedLocation,
    seedUserActor,
} from './seed-utils';

import type {
    SeedContext,
} from './seed-utils';


export function createDonorSeeds(
    context: SeedContext,
): DonorProfile[] {

    return [

        {
            ...seedEntity(
                context,
                'DNR-001',
                -43200,
            ),

            userId: 'USR-002',

            donorType: 'FOOD_BUSINESS',

            displayName: 'Demo Community Kitchen',

            organizationName:
                'Demo Community Kitchen',

            description:
                'Fictional community food preparation facility.',

            address: seedAddress(
                'Central Kolkata',
            ),

            contact: {
                email: 'donor@foodbridge.example',
            },

            primaryContact: {
                fullName: 'Kitchen Manager',
                designation: 'Operations Manager',
                email: 'donor@foodbridge.example',
            },

            defaultPickupLocation: seedLocation(
                'Demo Community Kitchen',
                'Central Kolkata',
                22.5726,
                88.3639,
            ),

        },

        {
            ...seedEntity(
                context,
                'DNR-002',
                -43200,
            ),

            userId: 'USR-003',

            donorType: 'INDIVIDUAL',

            displayName: 'Demo Individual Donor',

            address: seedAddress(
                'Ballygunge',
                '700019',
            ),

            contact: {
                email: 'individual@foodbridge.example',
            },

            defaultPickupLocation: seedLocation(
                'Demo Individual Pickup',
                'Ballygunge',
                22.5270,
                88.3650,
                '700019',
            ),

        },

    ];

}


export function createNgoSeeds(
    context: SeedContext,
): NgoOrganization[] {

    return [

        {
            ...seedEntity(
                context,
                'NGO-001',
                -43200,
                -20000,
                3,
            ),

            ownerUserId: 'USR-004',

            organizationName:
                'Demo Hope Foundation',

            ngoType: 'CHARITABLE_TRUST',

            registrationNumber: 'MOCK-NGO-001',

            address: seedAddress(
                'Park Street',
                '700016',
            ),

            contact: {
                email: 'ngo@foodbridge.example',
            },

            primaryContact: {
                fullName: 'Hope Foundation Coordinator',
                email: 'ngo@foodbridge.example',
            },

            operationalDetails: {

                serviceAreas: [
                    'Central Kolkata',
                    'Park Street',
                    'Ballygunge',
                ],

                maximumPickupRadiusKm: 15,

                approximateDailyMealCapacity: 200,

                hasFoodStorageFacility: true,

                hasRefrigerationFacility: true,

                hasTransportFacility: true,

                acceptsCookedFood: true,

                acceptsPackagedFood: true,

                acceptsRawFood: true,

            },

            defaultDeliveryLocation: seedLocation(
                'Demo Hope Foundation Centre',
                'Park Street',
                22.5530,
                88.3530,
                '700016',
            ),

            verificationStatus: 'APPROVED',

            status: 'ACTIVE',

        },

        {
            ...seedEntity(
                context,
                'NGO-002',
                -43200,
                -20000,
                3,
            ),

            ownerUserId: 'USR-005',

            organizationName:
                'Demo Community Relief Society',

            ngoType: 'SOCIETY',

            registrationNumber: 'MOCK-NGO-002',

            address: seedAddress(
                'Salt Lake',
                '700064',
            ),

            contact: {
                email: 'ngo2@foodbridge.example',
            },

            primaryContact: {
                fullName: 'Community Relief Coordinator',
                email: 'ngo2@foodbridge.example',
            },

            operationalDetails: {

                serviceAreas: [
                    'Salt Lake',
                    'Central Kolkata',
                ],

                maximumPickupRadiusKm: 20,

                approximateDailyMealCapacity: 150,

                hasFoodStorageFacility: true,

                hasRefrigerationFacility: false,

                hasTransportFacility: true,

                acceptsCookedFood: true,

                acceptsPackagedFood: true,

                acceptsRawFood: true,

            },

            defaultDeliveryLocation: seedLocation(
                'Demo Relief Centre',
                'Salt Lake',
                22.5860,
                88.4140,
                '700064',
            ),

            verificationStatus: 'APPROVED',

            status: 'ACTIVE',

        },

        {
            ...seedEntity(
                context,
                'NGO-003',
                -2880,
                -1440,
                2,
            ),

            ownerUserId: 'USR-006',

            organizationName:
                'Demo New Horizons Foundation',

            ngoType: 'NON_PROFIT_ORGANIZATION',

            address: seedAddress('Central Kolkata'),

            contact: {
                email: 'pending.ngo@foodbridge.example',
            },

            primaryContact: {
                fullName: 'New NGO Coordinator',
                email: 'pending.ngo@foodbridge.example',
            },

            verificationStatus: 'PENDING',

            status: 'ACTIVE',

        },

    ];

}


export function createVerificationAttachmentSeeds(
    context: SeedContext,
): Attachment[] {

    return ['001', '002', '003'].map(
        (suffix, index) => ({

            id: `ATT-VER-${suffix}`,

            fileName:
                `demo-registration-${suffix}.pdf`,

            mimeType: 'application/pdf',

            sizeBytes: 2048,

            category:
                'NGO_VERIFICATION_DOCUMENT',

            status: 'AVAILABLE',

            uploadedAt: seedTime(
                context,
                index === 2 ? -1500 : -30000,
            ),

            uploadedBy:
                `USR-00${index + 4}`,

            description:
                'Fictional document metadata; no real file.',

        }),
    );

}


export function createNgoVerificationSeeds(
    context: SeedContext,
    ngos: readonly NgoOrganization[],
    attachments: readonly Attachment[],
): NgoVerification[] {

    return ngos.map((ngo, index) => {

        const approved =
            ngo.verificationStatus === 'APPROVED';

        const suffix =
            String(index + 1).padStart(3, '0');

        const submittedOffset =
            approved ? -29000 : -1440;

        const attachment = attachments.find(
            item => item.id === `ATT-VER-${suffix}`,
        );

        if (!attachment) {

            throw new Error(
                `Missing verification attachment ${suffix}`,
            );

        }

        return {

            ...seedEntity(
                context,
                `VER-${suffix}`,
                submittedOffset,
                approved ? -20000 : submittedOffset,
                approved ? 3 : 1,
            ),

            ngoId: ngo.id,

            status: ngo.verificationStatus,

            documents: [

                {
                    id: `DOC-${suffix}`,

                    documentType:
                        'REGISTRATION_CERTIFICATE',

                    attachment,

                    status:
                        approved ? 'ACCEPTED' : 'PENDING',

                    uploadedAt: attachment.uploadedAt,

                    ...(approved ? {

                        reviewedAt:
                            seedTime(context, -20000),

                        reviewedBy: 'USR-001',

                    } : {}),

                },

            ],

            submittedAt: seedTime(
                context,
                submittedOffset,
            ),

            submittedBy: ngo.ownerUserId,

            ...(approved ? {

                reviewStartedAt:
                    seedTime(context, -21000),

                reviewedAt:
                    seedTime(context, -20000),

                reviewedBy: 'USR-001',

                approvedAt:
                    seedTime(context, -20000),

            } : {}),

            timeline: [

                {
                    previousStatus: null,

                    newStatus: 'PENDING',

                    changedAt: seedTime(
                        context,
                        submittedOffset,
                    ),

                    changedBy: seedUserActor(
                        ngo.ownerUserId,
                        ngo.primaryContact.fullName,
                    ),
                },

                ...(approved ? [

                    {
                        previousStatus: 'PENDING' as const,

                        newStatus: 'UNDER_REVIEW' as const,

                        changedAt:
                            seedTime(context, -21000),

                        changedBy: seedUserActor(
                            'USR-001',
                            'Demo Administrator',
                        ),
                    },

                    {
                        previousStatus: 'UNDER_REVIEW' as const,

                        newStatus: 'APPROVED' as const,

                        changedAt:
                            seedTime(context, -20000),

                        changedBy: seedUserActor(
                            'USR-001',
                            'Demo Administrator',
                        ),
                    },

                ] : []),

            ],

        };

    });

}


export function createCollectorSeeds(
    context: SeedContext,
): CollectorProfile[] {

    return [

        {
            ...seedEntity(
                context,
                'COL-001',
                -10080,
                -20,
            ),

            userId: 'USR-007',

            ngoId: 'NGO-001',

            fullName: 'Demo Collector One',

            contact: {
                email: 'collector@foodbridge.example',
            },

            status: 'ACTIVE',

            availability: 'AVAILABLE',

            transportMode: 'MOTORCYCLE',

            serviceAreas: [
                'Central Kolkata',
                'Park Street',
            ],

            maximumPickupRadiusKm: 15,

            joinedAt: seedTime(context, -10080),

        },

        {
            ...seedEntity(
                context,
                'COL-002',
                -10080,
            ),

            userId: 'USR-008',

            ngoId: 'NGO-001',

            fullName: 'Demo Collector Two',

            contact: {
                email: 'collector2@foodbridge.example',
            },

            status: 'ACTIVE',

            availability: 'AVAILABLE',

            transportMode: 'VAN',

            serviceAreas: [
                'Central Kolkata',
                'Ballygunge',
            ],

            maximumPickupRadiusKm: 20,

            joinedAt: seedTime(context, -10080),

        },

    ];

}


export function createCollectorInvitationSeeds(
    context: SeedContext,
): CollectorInvitation[] {

    return [

        {
            ...seedEntity(
                context,
                'INV-001',
                -60,
            ),

            ngoId: 'NGO-001',

            invitedBy: 'USR-004',

            fullName: 'Invited Demo Collector',

            email: 'invited@foodbridge.example',

            status: 'PENDING',

            expiresAt: seedTime(
                context,
                4320,
            ),

        },

    ];

}


export function toSeedDonorSummary(
    donor: DonorProfile,
): DonorSummary {

    return {

        id: donor.id,

        displayName: donor.displayName,

        donorType: donor.donorType,

        ...(donor.address ? {
            city: donor.address.city,
        } : {}),

    };

}


export function toSeedNgoSummary(
    ngo: NgoOrganization,
): NgoSummary {

    return {

        id: ngo.id,

        organizationName: ngo.organizationName,

        city: ngo.address.city,

        verificationStatus:
            ngo.verificationStatus,

    };

}


export function toSeedCollectorSummary(
    collector: CollectorProfile,
): CollectorSummary {

    return {

        id: collector.id,

        fullName: collector.fullName,

        ngoId: collector.ngoId,

        status: collector.status,

        availability: collector.availability,

        ...(collector.transportMode ? {
            transportMode: collector.transportMode,
        } : {}),

    };

}