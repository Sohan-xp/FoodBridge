/**
 * FoodBridge Mock Database Service
 *
 * Task: FE-005.09
 */

import {
    Injectable,
} from '@angular/core';

import type {
    EntityId,
    PaginatedData,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models/api/api-error.model';

import type {
    MockDatabase,
    MockCredential,
} from '../data/mock-database.model';

import {
    createMockDatabase,
    validateMockDatabase,
} from '../data/mock-database.factory';

import type {
    MockCollectionName,
    MockCollectionEntity,
    MockQueryOptions,
    MockTransaction,
    MockDatabaseSummary,
    MockIdentifiable,
} from './mock-database.types';

import {
    MockDatabaseError,
} from './mock-database-error';

import {
    cloneMockData,
    requireMockEntity,
    createMockResourceId,
} from './mock-entity.utils';

import {
    queryMockRecords,
} from './mock-query.utils';


@Injectable({
    providedIn: 'root',
})
export class MockDatabaseService {

    private database: MockDatabase =
        createMockDatabase();

    private transactionActive = false;


    /**
     * Resets the development database.
     *
     * Optional reference time supports
     * deterministic development tests.
     */
    reset(
        referenceTime: number = Date.now(),
    ): void {

        this.assertNoActiveTransaction();

        const freshDatabase =
            createMockDatabase(referenceTime);

        this.database = freshDatabase;

    }


    /**
     * Returns an isolated collection snapshot.
     *
     * Intended for trusted mock services,
     * not direct component consumption.
     */
    findAll<K extends MockCollectionName>(
        collection: K,
    ): MockCollectionEntity<K>[] {

        return cloneMockData(
            this.database[collection],
        ) as MockCollectionEntity<K>[];

    }


    /**
     * Finds a resource by its identifier.
     */
    findById<K extends MockCollectionName>(
        collection: K,
        id: EntityId,
    ): MockCollectionEntity<K> | undefined {

        const records =
            this.findAll(collection);

        return records.find(record =>

            (record as MockIdentifiable).id === id,

        );

    }


    /**
     * Retrieves a required resource.
     */
    requireById<K extends MockCollectionName>(
        collection: K,
        id: EntityId,
    ): MockCollectionEntity<K> {

        const records = this.findAll(
            collection,
        ) as (
            MockCollectionEntity<K> &
            MockIdentifiable
        )[];

        return requireMockEntity(

            records,

            id,

            collection,

        );

    }


    /**
     * Checks whether a resource exists.
     */
    exists<K extends MockCollectionName>(
        collection: K,
        id: EntityId,
    ): boolean {

        return this.findById(
            collection,
            id,
        ) !== undefined;

    }


    /**
     * Counts records matching an optional filter.
     */
    count<K extends MockCollectionName>(
        collection: K,
        filter?: (
            record: MockCollectionEntity<K>,
        ) => boolean,
    ): number {

        const records = this.findAll(
            collection,
        );

        return filter

            ? records.filter(filter).length

            : records.length;

    }


    /**
     * Executes filtering, searching,
     * sorting and pagination.
     */
    query<K extends MockCollectionName>(
        collection: K,
        options: MockQueryOptions<
            MockCollectionEntity<K>
        > = {},
    ): PaginatedData<MockCollectionEntity<K>> {

        return queryMockRecords(

            this.findAll(collection),

            options,

        );

    }


    /**
     * Credential lookup for the future
     * Mock Authentication Service.
     *
     * Never return this data through
     * a normal API response.
     */
    findMockCredential(
        email: string,
    ): MockCredential | undefined {

        const normalizedEmail =
            email.trim().toLowerCase();

        const credential =
            this.database.credentials.find(
                item =>
                    item.email.toLowerCase() ===
                    normalizedEmail,
            );

        return credential

            ? cloneMockData(credential)

            : undefined;

    }


    /**
     * Generates a new resource identifier.
     */
    generateId(
        prefix: string,
    ): EntityId {

        return createMockResourceId(prefix);

    }


    /**
     * Executes an atomic synchronous transaction.
     *
     * All mutations occur against a temporary
     * isolated working database.
     */
    transaction<T>(
        operation: MockTransaction<T>,
    ): T {

        this.assertNoActiveTransaction();

        this.transactionActive = true;

        try {

            const workingDatabase =
                cloneMockData(this.database);

            const result =
                operation(workingDatabase);

            if (

                result !== null &&

                typeof result === 'object' &&

                'then' in result &&

                typeof result.then === 'function'

            ) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.INVALID_REQUEST,

                    'Asynchronous database transactions are not supported.',

                    400,

                );

            }


            // Validate before committing.

            validateMockDatabase(
                workingDatabase,
            );


            // Prepare isolated snapshots before
            // replacing the committed database.

            const committedDatabase =
                cloneMockData(workingDatabase);

            const response =
                cloneMockData(result);


            // Commit only after all previous
            // operations completed successfully.

            this.database = committedDatabase;

            return response;

        } finally {

            this.transactionActive = false;

        }

    }


    /**
     * Verifies the currently committed database.
     */
    validate(): void {

        validateMockDatabase(
            this.database,
        );

    }


    /**
     * Safe aggregate diagnostic information.
     *
     * Does not expose authentication credentials.
     */
    getSummary(): MockDatabaseSummary {

        const db = this.database;

        return {

            schemaVersion:
                db.metadata.schemaVersion,

            seedVersion:
                db.metadata.seedVersion,

            createdAt:
                db.metadata.createdAt,

            users: db.users.length,

            donors: db.donors.length,

            ngos: db.ngos.length,

            collectors:
                db.collectors.length,

            donations:
                db.donations.length,

            requests:
                db.requests.length,

            allocations:
                db.allocations.length,

            pickups:
                db.pickups.length,

            receipts:
                db.receipts.length,

            receiptInventories:
                db.receiptInventories.length,

            distributions:
                db.distributions.length,

            timelineEvents:

                db.donationEvents.length +

                db.requestEvents.length +

                db.allocationEvents.length +

                db.pickupEvents.length +

                db.distributionEvents.length,

        };

    }


    private assertNoActiveTransaction(): void {

        if (this.transactionActive) {

            throw new MockDatabaseError(

                API_ERROR_CODES.CONFLICT,

                'A database transaction is already active.',

                409,

            );

        }

    }

}