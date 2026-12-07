export type EnvironmentName =
    | 'development'
    | 'integration'
    | 'production';

export interface FeatureFlags {
    readonly pwa: boolean;
    readonly offlineDrafts: boolean;
    readonly maps: boolean;
    readonly notifications: boolean;
    readonly analytics: boolean;
}

export interface AppEnvironment {
    readonly production: boolean;
    readonly environmentName: EnvironmentName;
    readonly appName: string;
    readonly appVersion: string;
    readonly apiBaseUrl: string;
    readonly useMockApi: boolean;
    readonly enableDebugLogs: boolean;
    readonly apiTimeout: number;
    readonly features: FeatureFlags;
}