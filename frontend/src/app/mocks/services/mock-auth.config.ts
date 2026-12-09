/**
 * FoodBridge Mock Authentication Configuration
 *
 * Task: FE-005.10
 *
 * Development-only authentication settings.
 */

export const MOCK_AUTH_CONFIG = {

    ACCESS_TOKEN_PREFIX: 'mock-at',

    REFRESH_TOKEN_PREFIX: 'mock-rt',

    SESSION_ID_PREFIX: 'SES',

    TOKEN_TYPE: 'Bearer',

    ACCESS_TOKEN_TTL_MS:
        15 * 60 * 1000,

    REFRESH_TOKEN_TTL_MS:
        7 * 24 * 60 * 60 * 1000,

    REFRESH_TOKEN_ROTATION: true,

    MAX_SESSIONS_PER_USER: 5,

} as const;