/**
 * FoodBridge Mock Donation API Handler
 *
 * Task: FE-005.11
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    Donation,
    DonationDiscoveryItem,
    DonationDiscoveryDetails,
    DonationSummary,
    GeoCoordinates,
    AuthenticatedUser,
} from '../../core/models';

import {
    API_ERROR_CODES,
    PERMISSIONS,
    canDonationReceiveRequests,
    isValidCoordinates,
} from '../../core/models';

import {
    API_ENDPOINTS,
} from '../../core/constants';

import {
    MockAuthService,
    MockDatabaseService,
    MockDatabaseError,
    assertMockPermission,
    queryMockRecords,
} from '../services';

import type {
    MockApiRequestContext,
    MockApiHandlerResult,
} from './mock-api.types';

import {
    mockApiResult,
} from './mock-api.types';

import {
    readQuery,
    readNumericQuery,
    readPaginationQuery,
    decodeResourceId,
    methodNotAllowed,
    validationError,
} from './mock-request.utils';


@Injectable({
    providedIn: 'root',
})
export class MockDonationHandler {

    private readonly database =
        inject(MockDatabaseService);

    private readonly auth =
        inject(MockAuthService);


    handle(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const path = context.path;


        if (path === API_ENDPOINTS.NGO.DISCOVER) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.discover(context);

        }


        const discoveryMatch =
            /^\/ngo\/discover\/([^/]+)$/.exec(path);

        if (discoveryMatch?.[1]) {

            if (context.method !== 'GET') {

                return methodNotAllowed(['GET']);

            }

            return this.discoveryDetails(

                context,

                decodeResourceId(discoveryMatch[1]),

            );

        }


        if (

            path === API_ENDPOINTS.DONATIONS.LIST ||

            path === API_ENDPOINTS.DONOR.DONATIONS ||

            path === API_ENDPOINTS.ADMIN.DONATIONS

        ) {

            if (context.method !== 'GET') {

                return undefined;

            }

            return this.list(context);

        }


        const donationMatch =
            /^\/(?:admin\/)?donations\/([^/]+)$/
                .exec(path);

        if (donationMatch?.[1]) {

            if (context.method !== 'GET') {

                return undefined;

            }

            return this.getById(

                context,

                decodeResourceId(donationMatch[1]),

            );

        }

        return undefined;

    }


    private getActor(
        context: MockApiRequestContext,
    ): AuthenticatedUser {

        return this.auth
            .authenticateAuthorizationHeader(

                context.request.headers.get(
                    'Authorization',
                ),

            ).user;

    }


    private list(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        const pagination =
            readPaginationQuery(context);

        const status =
            readQuery(context, 'status');

        const category =
            readQuery(context, 'category');

        const dietaryType =
            readQuery(context, 'dietaryType');


        const donorOnly =
            context.path === API_ENDPOINTS.DONOR.DONATIONS;

        const adminOnly =
            context.path === API_ENDPOINTS.ADMIN.DONATIONS;


        if (

            (donorOnly && actor.role !== 'DONOR') ||

            (adminOnly && actor.role !== 'ADMIN')

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'Your role cannot access this endpoint.',

                403,

            );

        }


        if (actor.role === 'DONOR') {

            assertMockPermission(

                actor,

                PERMISSIONS.DONATION_VIEW_OWN,

            );

        } else if (actor.role === 'ADMIN') {

            assertMockPermission(

                actor,

                PERMISSIONS.PLATFORM_DONATIONS_VIEW,

            );

        } else {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'Use the authorized NGO discovery endpoint.',

                403,

            );

        }


        const records =
            this.database.findAll('donations')

                .filter(donation =>

                    actor.role === 'ADMIN' ||

                    donation.donorId ===
                    actor.donorProfileId,

                )

                .filter(donation =>

                    (!status ||
                        donation.status === status) &&

                    (!category ||
                        donation.food.category === category) &&

                    (!dietaryType ||
                        donation.food.dietaryType === dietaryType),

                )

                .map(donation =>
                    this.toDonationSummary(donation),
                );


        const result = queryMockRecords(

            records,

            {

                ...pagination,

                searchFields: [

                    item => item.title,

                    item => item.city,

                    item => item.category,

                    item => item.id,

                ],

                sortBy:
                    item => item.createdAt,

            },

        );

        return mockApiResult(

            result,

            'Donations retrieved successfully.',

        );

    }


    private getById(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        const donation =
            this.database.requireById(
                'donations',
                id,
            );


        if (

            context.path.startsWith('/admin/') &&

            actor.role !== 'ADMIN'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'Administrator access is required.',

                403,

            );

        }


        if (actor.role === 'ADMIN') {

            assertMockPermission(

                actor,

                PERMISSIONS.PLATFORM_DONATIONS_VIEW,

            );

        } else if (

            actor.role === 'DONOR' &&

            actor.donorProfileId === donation.donorId

        ) {

            assertMockPermission(

                actor,

                PERMISSIONS.DONATION_VIEW_OWN,

            );

        } else {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'You cannot access this donation record.',

                403,

            );

        }

        return mockApiResult(

            donation,

            'Donation retrieved successfully.',

        );

    }


    private discover(
        context: MockApiRequestContext,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        this.assertDiscoveryAccess(actor);


        const latitude =
            readNumericQuery(context, 'latitude');

        const longitude =
            readNumericQuery(context, 'longitude');

        const radiusKm =
            readNumericQuery(context, 'radiusKm', 10);

        const origin: GeoCoordinates = {

            latitude,

            longitude,

        };


        if (

            !isValidCoordinates(origin) ||

            radiusKm < 1 ||

            radiusKm > 50

        ) {

            return validationError(
                'Invalid coordinates or discovery radius.',
            );

        }


        const pagination =
            readPaginationQuery(context);

        const category =
            readQuery(context, 'category');

        const dietaryType =
            readQuery(context, 'dietaryType');

        const storageCondition =
            readQuery(context, 'storageCondition');

        const unit =
            readQuery(context, 'measurementUnit');

        const minimumQuantity =
            readNumericQuery(
                context,
                'minimumQuantity',
                0,
            );


        if (

            minimumQuantity < 0 ||

            (minimumQuantity > 0 && !unit)

        ) {

            return validationError(
                'Minimum quantity requires a valid measurement unit.',
            );

        }


        const now = Date.now();

        const records: DonationDiscoveryItem[] = [];


        for (const donation of this.database
            .findAll('donations')) {

            if (!canDonationReceiveRequests(
                donation,
                now,
            )) {

                continue;

            }

            if (

                (category &&
                    donation.food.category !== category) ||

                (dietaryType &&
                    donation.food.dietaryType !== dietaryType) ||

                (storageCondition &&
                    donation.foodSafety.storageCondition !==
                    storageCondition) ||

                (unit &&
                    donation.quantities.available.unit !== unit) ||

                donation.quantities.available.value <
                minimumQuantity

            ) {

                continue;

            }


            // Use the generalized discovery location
            // for the mock distance calculation.

            const approximate =
                this.approximateCoordinates(

                    donation.pickup.location.coordinates,

                );

            const distanceMeters =
                this.distanceMeters(
                    origin,
                    approximate,
                );

            if (distanceMeters > radiusKm * 1000) {

                continue;

            }

            records.push({

                ...this.toDiscoveryItem(donation),

                distance: {

                    distanceMeters:
                        Math.round(distanceMeters),

                },

            });

        }


        const result = queryMockRecords(

            records,

            {

                ...pagination,

                searchFields: [

                    item => item.title,

                    item => item.location.city,

                    item => item.location.locality,

                    item => item.donor.displayName,

                ],

                sortBy:

                    item =>
                        item.distance?.distanceMeters,

                sortDirection: 'asc',

            },

        );

        return mockApiResult(

            result,

            'Nearby donations retrieved successfully.',

        );

    }


    private discoveryDetails(
        context: MockApiRequestContext,
        id: string,
    ): MockApiHandlerResult {

        const actor = this.getActor(context);

        this.assertDiscoveryAccess(actor);

        const donation =
            this.database.requireById(
                'donations',
                id,
            );

        if (!canDonationReceiveRequests(
            donation,
            Date.now(),
        )) {

            throw new MockDatabaseError(

                API_ERROR_CODES.DONATION_UNAVAILABLE,

                'This donation is no longer available.',

                409,

            );

        }


        const details: DonationDiscoveryDetails = {

            ...this.toDiscoveryItem(donation),

            food: donation.food,

            images: [],

            ...(donation.description !== undefined
                ? {
                    description: donation.description,
                }
                : {}),

            ...(donation.foodSafety.preparedAt !== undefined
                ? {
                    preparedAt: donation.foodSafety.preparedAt,
                }
                : {}),

            ...(donation.foodSafety.storageInstructions !== undefined
                ? {
                    storageInstructions:
                        donation.foodSafety.storageInstructions,
                }
                : {}),

        };

        return mockApiResult(

            details,

            'Donation discovery details retrieved.',

        );

    }


    private assertDiscoveryAccess(
        actor: AuthenticatedUser,
    ): void {

        if (actor.role !== 'NGO') {

            throw new MockDatabaseError(

                API_ERROR_CODES.ROLE_NOT_ALLOWED,

                'NGO access is required.',

                403,

            );

        }

        assertMockPermission(

            actor,

            PERMISSIONS.DONATION_DISCOVER,

        );

    }


    private toDonationSummary(
        donation: Donation,
    ): DonationSummary {

        return {

            id: donation.id,

            title: donation.title,

            category:
                donation.food.category,

            dietaryType:
                donation.food.dietaryType,

            status:
                donation.status,

            totalQuantity:
                donation.quantities.total,

            allocatedQuantity:
                donation.quantities.allocated,

            availableQuantity:
                donation.quantities.available,

            pendingRequests:
                donation.activity.pendingRequests,

            pickupWindow:
                donation.pickup.window,

            consumeBy:
                donation.foodSafety.consumeBy,

            city:
                donation.pickup.location.address.city,

            createdAt:
                donation.createdAt,

            ...(donation.publishedAt !== undefined
                ? {
                    publishedAt: donation.publishedAt,
                }
                : {}),

        };

    }


    private toDiscoveryItem(
        donation: Donation,
    ): DonationDiscoveryItem {

        if (!donation.publishedAt) {

            throw new MockDatabaseError(

                API_ERROR_CODES.DONATION_UNAVAILABLE,

                'The donation is not published.',

                409,

            );

        }

        const address =
            donation.pickup.location.address;

        return {

            id: donation.id,

            title: donation.title,

            donor: donation.donor,

            category:
                donation.food.category,

            dietaryType:
                donation.food.dietaryType,

            availableQuantity:
                donation.quantities.available,

            storageCondition:
                donation.foodSafety.storageCondition,

            requiresTemperatureControl:
                donation.foodSafety.requiresTemperatureControl,

            pickupWindow:
                donation.pickup.window,

            consumeBy:
                donation.foodSafety.consumeBy,

            location: {

                city: address.city,

                state: address.state,

                ...(address.locality !== undefined
                    ? {
                        locality: address.locality,
                    }
                    : {}),

                approximateCoordinates:
                    this.approximateCoordinates(
                        donation.pickup.location.coordinates,
                    ),

            },

            publishedAt:
                donation.publishedAt,

        };

    }


    private approximateCoordinates(
        coordinates: GeoCoordinates,
    ): GeoCoordinates {

        return {

            latitude:
                Math.round(
                    coordinates.latitude * 100,
                ) / 100,

            longitude:
                Math.round(
                    coordinates.longitude * 100,
                ) / 100,

        };

    }


    /**
     * Straight-line geographical distance.
     * Not road distance or travel duration.
     */
    private distanceMeters(
        first: GeoCoordinates,
        second: GeoCoordinates,
    ): number {

        const radians = (value: number) =>
            value * Math.PI / 180;

        const latitudeDifference =
            radians(
                second.latitude - first.latitude,
            );

        const longitudeDifference =
            radians(
                second.longitude - first.longitude,
            );

        const a =

            Math.sin(
                latitudeDifference / 2,
            ) ** 2 +

            Math.cos(radians(first.latitude)) *

            Math.cos(radians(second.latitude)) *

            Math.sin(
                longitudeDifference / 2,
            ) ** 2;

        return 6371000 * 2 *

            Math.asin(
                Math.sqrt(
                    Math.min(1, Math.max(0, a)),
                ),
            );

    }

}