/**
 * FoodBridge Mock Database Smoke Tests
 *
 * Task: FE-005.09
 */

import {
    TestBed,
} from '@angular/core/testing';

import {
    describe,
    it,
    expect,
    beforeEach,
} from 'vitest';

import {
    MockDatabaseService,
} from './mock-database.service';

import {
    MockRequestService,
} from './mock-request.service';

import {
    MockAllocationService,
} from './mock-allocation.service';


describe('Mock Database Infrastructure', () => {

    let database: MockDatabaseService;

    let requests: MockRequestService;

    let allocations: MockAllocationService;


    beforeEach(() => {

        TestBed.configureTestingModule({});

        database = TestBed.inject(
            MockDatabaseService,
        );

        requests = TestBed.inject(
            MockRequestService,
        );

        allocations = TestBed.inject(
            MockAllocationService,
        );

        database.reset();

    });


    it('should initialize consistent seed data', () => {

        expect(
            database.getSummary().users,
        ).toBe(8);

        expect(
            database.getSummary().donations,
        ).toBe(5);

        expect(
            database.getSummary().allocations,
        ).toBe(2);

        expect(() =>
            database.validate(),
        ).not.toThrow();

    });


    it('should approve a request atomically', () => {

        const request = database.requireById(

            'requests',

            'REQ-002',

        );

        const donation = database.requireById(

            'donations',

            request.donationId,

        );

        const result = requests.approve(

            'USR-002',

            request.id,

            {

                version:
                    request.version,

                donationVersion:
                    donation.version,

                approvedQuantity: {

                    value: 40,

                    unit: 'PORTION',

                },

            },

        );

        expect(
            result.request.status,
        ).toBe('APPROVED');

        expect(
            result.allocation.quantities.reserved.value,
        ).toBe(40);

        expect(
            result.donation.quantities.available.value,
        ).toBe(0);

        expect(
            result.donation.quantities.reserved.value,
        ).toBe(100);

        expect(
            result.donation.status,
        ).toBe('FULLY_ALLOCATED');

        expect(
            database.getSummary().allocations,
        ).toBe(3);

    });


    it('should reject a stale approval without changing records', () => {

        const request = database.requireById(

            'requests',

            'REQ-002',

        );

        const donation = database.requireById(

            'donations',

            request.donationId,

        );

        expect(() =>

            requests.approve(

                'USR-002',

                request.id,

                {

                    version:
                        request.version,

                    donationVersion:
                        donation.version + 1,

                    approvedQuantity: {

                        value: 40,

                        unit: 'PORTION',

                    },

                },

            ),

        ).toThrow();


        expect(

            database.requireById(

                'donations',

                donation.id,

            ).quantities.available.value,

        ).toBe(40);


        expect(
            database.getSummary().allocations,
        ).toBe(2);

    });


    it('should calculate pickup capacity correctly', () => {

        const capacity =
            allocations.getPickupCapacity(

                'USR-004',

                'ALC-001',

            );

        expect(
            capacity.reservedQuantity.value,
        ).toBe(60);

        expect(
            capacity.plannedOutstandingQuantity.value,
        ).toBe(60);

        expect(
            capacity.remainingPlannableQuantity.value,
        ).toBe(0);

    });


    it('should roll back mutations when a transaction fails', () => {

        expect(() =>

            database.transaction(db => {

                db.donations.length = 0;

                throw new Error(
                    'Simulated transaction failure.',
                );

            }),

        ).toThrow();


        expect(
            database.count('donations'),
        ).toBe(5);

    });

});