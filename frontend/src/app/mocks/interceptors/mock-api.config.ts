/**
 * FoodBridge Mock API Configuration
 *
 * Task: FE-005.11
 */

export const MOCK_API_CONFIG = {

    NETWORK_LATENCY_MS: 250,

    MAX_SEARCH_LENGTH: 200,

    MAX_REQUEST_BODY_TEXT_LENGTH: 2000,

    REQUEST_ID_HEADER: 'X-Request-ID',

    CACHE_CONTROL: 'no-store',

} as const;