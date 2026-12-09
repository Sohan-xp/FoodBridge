/**
 * FoodBridge API Endpoint Constants
 *
 * Task: FE-005.02
 *
 * Centralized REST API endpoint registry.
 *
 * All paths are relative to the API base URL
 * configured through AppConfigService.
 *
 * Example:
 *
 * Base URL: /api/v1
 * Endpoint: /auth/login
 * Final URL: /api/v1/auth/login
 */


/**
 * Supported resource identifier types.
 */
export type ApiResourceId = string | number;


/**
 * Safely encodes a dynamic URL path segment.
 */
function encodeId(id: ApiResourceId): string {

    const value = String(id).trim();

    if (!value) {

        throw new Error(
            'API resource identifier cannot be empty.',
        );

    }

    if (value === '.' || value === '..') {

        throw new Error(
            'Invalid API resource identifier.',
        );

    }

    return encodeURIComponent(value);

}


/**
 * Builds an endpoint for an individual resource.
 */
function resourcePath(
    basePath: string,
    id: ApiResourceId,
): string {

    return `${basePath}/${encodeId(id)}`;

}


/**
 * Centralized FoodBridge API endpoint registry.
 */
export const API_ENDPOINTS = {

    // ==========================================
    // SYSTEM
    // ==========================================

    SYSTEM: {

        HEALTH: '/system/health',

        INFO: '/system/info',

    },


    // ==========================================
    // AUTHENTICATION
    // ==========================================

    AUTH: {

        LOGIN: '/auth/login',

        LOGOUT: '/auth/logout',

        REFRESH: '/auth/refresh',

        ME: '/auth/me',

        REGISTER_DONOR:
            '/auth/register/donor',

        REGISTER_NGO:
            '/auth/register/ngo',

        VERIFY_EMAIL:
            '/auth/verify-email',

        RESEND_VERIFICATION:
            '/auth/resend-verification',

        FORGOT_PASSWORD:
            '/auth/forgot-password',

        RESET_PASSWORD:
            '/auth/reset-password',

        CHANGE_PASSWORD:
            '/auth/change-password',

        ACCEPT_INVITATION:
            '/auth/accept-invitation',

    },


    // ==========================================
    // USERS AND PROFILES
    // ==========================================

    USERS: {

        PROFILE: '/users/me',

        UPDATE_PROFILE: '/users/me',

        AVATAR: '/users/me/avatar',

        PREFERENCES:
            '/users/me/preferences',

    },


    // ==========================================
    // ADMIN PORTAL
    // ==========================================

    ADMIN: {

        DASHBOARD:
            '/admin/dashboard',

        USERS:
            '/admin/users',

        USER_BY_ID: (id: ApiResourceId) =>
            resourcePath('/admin/users', id),

        ACTIVATE_USER: (id: ApiResourceId) =>
            `${resourcePath('/admin/users', id)}/activate`,

        SUSPEND_USER: (id: ApiResourceId) =>
            `${resourcePath('/admin/users', id)}/suspend`,

        DONATIONS:
            '/admin/donations',

        DONATION_BY_ID: (id: ApiResourceId) =>
            resourcePath('/admin/donations', id),

        NGO_VERIFICATIONS:
            '/admin/ngo-verifications',

        NGO_VERIFICATION_BY_ID: (id: ApiResourceId) =>
            resourcePath('/admin/ngo-verifications', id),

        APPROVE_NGO: (id: ApiResourceId) =>
            `${resourcePath('/admin/ngo-verifications', id)}/approve`,

        REJECT_NGO: (id: ApiResourceId) =>
            `${resourcePath('/admin/ngo-verifications', id)}/reject`,

        DISPUTES:
            '/admin/disputes',

        DISPUTE_BY_ID: (id: ApiResourceId) =>
            resourcePath('/admin/disputes', id),

        RESOLVE_DISPUTE: (id: ApiResourceId) =>
            `${resourcePath('/admin/disputes', id)}/resolve`,

        AUDIT_LOGS:
            '/admin/audit-logs',

        AUDIT_LOG_BY_ID: (id: ApiResourceId) =>
            resourcePath('/admin/audit-logs', id),

        REPORTS:
            '/admin/reports',

        ANALYTICS:
            '/admin/analytics',

    },


    // ==========================================
    // DONOR PORTAL
    // ==========================================

    DONOR: {

        DASHBOARD:
            '/donor/dashboard',

        PROFILE:
            '/donor/profile',

        DONATIONS:
            '/donor/donations',

        REQUESTS:
            '/donor/requests',

        ALLOCATIONS:
            '/donor/allocations',

        PICKUPS:
            '/donor/pickups',

        HISTORY:
            '/donor/history',

        STATISTICS:
            '/donor/statistics',

    },


    // ==========================================
    // NGO PORTAL
    // ==========================================

    NGO: {

        DASHBOARD:
            '/ngo/dashboard',

        PROFILE:
            '/ngo/profile',

        VERIFICATION:
            '/ngo/verification',

        VERIFICATION_DOCUMENTS:
            '/ngo/verification/documents',

        SUBMIT_VERIFICATION:
            '/ngo/verification/submit',

        DISCOVER:
            '/ngo/discover',

        DISCOVER_BY_ID: (id: ApiResourceId) =>
            resourcePath('/ngo/discover', id),

        REQUESTS:
            '/ngo/requests',

        ALLOCATIONS:
            '/ngo/allocations',

        COLLECTORS:
            '/ngo/collectors',

        COLLECTOR_BY_ID: (id: ApiResourceId) =>
            resourcePath('/ngo/collectors', id),

        INVITE_COLLECTOR:
            '/ngo/collectors/invite',

        DEACTIVATE_COLLECTOR: (id: ApiResourceId) =>
            `${resourcePath('/ngo/collectors', id)}/deactivate`,

        PICKUPS:
            '/ngo/pickups',

        DISTRIBUTIONS:
            '/ngo/distributions',

        REPORTS:
            '/ngo/reports',

        STATISTICS:
            '/ngo/statistics',

    },


    // ==========================================
    // COLLECTOR PORTAL
    // ==========================================

    COLLECTOR: {

        DASHBOARD:
            '/collector/dashboard',

        PROFILE:
            '/collector/profile',

        ASSIGNMENTS:
            '/collector/assignments',

        ASSIGNMENT_BY_ID: (id: ApiResourceId) =>
            resourcePath('/collector/assignments', id),

        ACCEPT_ASSIGNMENT: (id: ApiResourceId) =>
            `${resourcePath('/collector/assignments', id)}/accept`,

        DECLINE_ASSIGNMENT: (id: ApiResourceId) =>
            `${resourcePath('/collector/assignments', id)}/decline`,

        HISTORY:
            '/collector/history',

        AVAILABILITY:
            '/collector/availability',

    },


    // ==========================================
    // FOOD DONATIONS
    // ==========================================

    DONATIONS: {

        LIST:
            '/donations',

        CREATE:
            '/donations',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/donations', id),

        UPDATE: (id: ApiResourceId) =>
            resourcePath('/donations', id),

        DELETE: (id: ApiResourceId) =>
            resourcePath('/donations', id),

        PUBLISH: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/publish`,

        CANCEL: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/cancel`,

        CLOSE: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/close`,

        REQUESTS: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/requests`,

        ALLOCATIONS: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/allocations`,

        TIMELINE: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/timeline`,

        IMAGES: (id: ApiResourceId) =>
            `${resourcePath('/donations', id)}/images`,

    },


    // ==========================================
    // FOOD REQUESTS
    // ==========================================



    REQUESTS: {

        LIST:
            '/requests',

        CREATE:
            '/requests',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/requests', id),

        APPROVE: (id: ApiResourceId) =>
            `${resourcePath('/requests', id)}/approve`,

        REJECT: (id: ApiResourceId) =>
            `${resourcePath('/requests', id)}/reject`,

        CANCEL: (id: ApiResourceId) =>
            `${resourcePath('/requests', id)}/cancel`,

        TIMELINE: (id: ApiResourceId) =>
            `${resourcePath('/requests', id)}/timeline`,

    },


    // ==========================================
    // FOOD ALLOCATIONS
    // ==========================================

    ALLOCATIONS: {

        LIST:
            '/allocations',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/allocations', id),

        CANCEL: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/cancel`,

        RELEASE_QUANTITY: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/release-quantity`,

        UPDATE_REMARKS: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/remarks`,

        PICKUPS: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/pickups`,

        PICKUP_CAPACITY: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/pickup-capacity`,

        TIMELINE: (id: ApiResourceId) =>
            `${resourcePath('/allocations', id)}/timeline`,

    },


    // ==========================================
    // PICKUP MANAGEMENT
    // ==========================================

    PICKUPS: {

        LIST: '/pickups',

        CREATE: '/pickups',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/pickups', id),

        SCHEDULE: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/schedule`,

        RESCHEDULE: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/reschedule`,

        ASSIGN_COLLECTOR: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/assign-collector`,

        ASSIGNMENTS: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/assignments`,

        REVOKE_ASSIGNMENT: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/revoke-assignment`,

        CANCEL: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/cancel`,

        MARK_ARRIVED: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/arrive`,

        INSPECTION_CHECKLIST: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/inspection/checklist`,

        INSPECTION: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/inspection`,

        GENERATE_OTP: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/handover/generate-otp`,

        VERIFY_OTP: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/handover/verify-otp`,

        HANDOVER: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/handover`,

        START_TRANSPORT: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/transport/start`,

        CONFIRM_DELIVERY: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/transport/deliver`,

        CONFIRM_RECEIPT: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/receipt/confirm`,

        RECEIPT: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/receipt`,

        REPORT_INCIDENT: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/incidents`,

        INCIDENTS: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/incidents`,

        TIMELINE: (id: ApiResourceId) =>
            `${resourcePath('/pickups', id)}/timeline`,

    },


    // ==========================================
    // NGO FOOD RECEIPTS AND INVENTORY
    // ==========================================

    RECEIPTS: {

        LIST: '/receipts',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/receipts', id),

        INVENTORY: '/receipt-inventory',

        INVENTORY_BY_ID: (id: ApiResourceId) =>
            resourcePath('/receipt-inventory', id),

        MARK_UNAVAILABLE: (id: ApiResourceId) =>
            `${resourcePath('/receipt-inventory', id)}/mark-unavailable`,

    },


    // ==========================================
    // FOOD DISTRIBUTION
    // ==========================================

    DISTRIBUTIONS: {

        LIST: '/distributions',

        CREATE: '/distributions',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/distributions', id),

        UPDATE: (id: ApiResourceId) =>
            resourcePath('/distributions', id),

        PLAN: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/plan`,

        START: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/start`,

        RECORD_PROGRESS: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/progress`,

        RESOLVE_QUANTITY: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/resolve-quantity`,

        COMPLETE: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/complete`,

        CLOSE: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/close`,

        CANCEL: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/cancel`,

        EVIDENCE: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/evidence`,

        TIMELINE: (id: ApiResourceId) =>
            `${resourcePath('/distributions', id)}/timeline`,

    },



    // ==========================================
    // OPERATIONAL INCIDENTS
    // ==========================================

    INCIDENTS: {

        LIST: '/incidents',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/incidents', id),

        RESOLVE: (id: ApiResourceId) =>
            `${resourcePath('/incidents', id)}/resolve`,

    },


    // ==========================================
    // NOTIFICATIONS
    // ==========================================

    NOTIFICATIONS: {

        LIST:
            '/notifications',

        UNREAD_COUNT:
            '/notifications/unread-count',

        MARK_READ: (id: ApiResourceId) =>
            `${resourcePath('/notifications', id)}/read`,

        MARK_ALL_READ:
            '/notifications/read-all',

        DELETE: (id: ApiResourceId) =>
            resourcePath('/notifications', id),

        PREFERENCES:
            '/notifications/preferences',

    },


    // ==========================================
    // FILE MANAGEMENT
    // ==========================================

    FILES: {

        UPLOAD:
            '/files',

        BY_ID: (id: ApiResourceId) =>
            resourcePath('/files', id),

        DOWNLOAD: (id: ApiResourceId) =>
            `${resourcePath('/files', id)}/download`,

        DELETE: (id: ApiResourceId) =>
            resourcePath('/files', id),

    },


    // ==========================================
    // REPORTING AND ANALYTICS
    // ==========================================

    REPORTS: {

        IMPACT:
            '/reports/impact',

        DONATIONS:
            '/reports/donations',

        PICKUPS:
            '/reports/pickups',

        DISTRIBUTIONS:
            '/reports/distributions',

        EXPORT:
            '/reports/export',

    },


    // ==========================================
    // PUBLIC WEBSITE
    // ==========================================

    PUBLIC: {

        STATISTICS:
            '/public/statistics',

        CONTACT:
            '/public/contact',

        FAQ:
            '/public/faq',

    },

} as const;