/**
 * FoodBridge Mock Data
 *
 * Task: FE-005.08
 *
 * Public entry point for development
 * database creation.
 */

export type {
    MockDatabase,
    MockDatabaseMetadata,
    MockCredential,
} from './mock-database.model';

export {
    createMockDatabase,
    validateMockDatabase,
} from './mock-database.factory';