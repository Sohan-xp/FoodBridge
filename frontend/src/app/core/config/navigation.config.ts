// export type PortalRole =
//     | 'ADMIN'
//     | 'DONOR'
//     | 'NGO'
//     | 'COLLECTOR';
import type {
    UserRole,
} from '../models/user/role.model';


export type PortalRole = UserRole;
export interface NavigationItem {
    readonly label: string;
    readonly path: string;
}

export const PORTAL_NAVIGATION: Record<
    PortalRole,
    readonly NavigationItem[]
> = {
    ADMIN: [
        { label: 'Dashboard', path: '/admin/dashboard' },
        { label: 'NGO Verification', path: '/admin/ngo-verification' },
        { label: 'Users', path: '/admin/users' },
        { label: 'Donations', path: '/admin/donations' },
        { label: 'Disputes', path: '/admin/disputes' },
        { label: 'Audit Logs', path: '/admin/audit-logs' },
        { label: 'Reports', path: '/admin/reports' },
    ],

    DONOR: [
        { label: 'Dashboard', path: '/donor/dashboard' },
        { label: 'Donations', path: '/donor/donations' },
        { label: 'Create Donation', path: '/donor/donations/create' },
        { label: 'Requests', path: '/donor/requests' },
        { label: 'Allocations', path: '/donor/allocations' },
        { label: 'Pickups', path: '/donor/pickups' },
        { label: 'History', path: '/donor/history' },
        { label: 'Profile', path: '/donor/profile' },
    ],

    NGO: [
        { label: 'Dashboard', path: '/ngo/dashboard' },
        { label: 'Verification', path: '/ngo/verification' },
        { label: 'Discover Food', path: '/ngo/discover' },
        { label: 'Requests', path: '/ngo/requests' },
        { label: 'Allocations', path: '/ngo/allocations' },
        { label: 'Collectors', path: '/ngo/collectors' },
        { label: 'Pickups', path: '/ngo/pickups' },
        { label: 'Distribution', path: '/ngo/distribution' },
        { label: 'Reports', path: '/ngo/reports' },
        { label: 'Profile', path: '/ngo/profile' },
    ],

    COLLECTOR: [
        { label: 'Home', path: '/collector/dashboard' },
        { label: 'Pickups', path: '/collector/assignments' },
        { label: 'History', path: '/collector/history' },
        { label: 'Profile', path: '/collector/profile' },
    ],
};

export const PORTAL_LABELS: Record<PortalRole, string> = {
    ADMIN: 'Admin Portal',
    DONOR: 'Donor Portal',
    NGO: 'NGO Portal',
    COLLECTOR: 'Collector Portal',
};