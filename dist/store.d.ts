import type { SileoOptions, SileoPosition, SileoState } from "./types";
export interface SileoItem extends SileoOptions {
    id: string;
    instanceId: string;
    state?: SileoState;
    exiting?: boolean;
    autoExpandDelayMs?: number;
    autoCollapseDelayMs?: number;
}
export interface ToasterDefaults {
    position: SileoPosition;
    options?: Partial<SileoOptions>;
}
type InternalSileoOptions = SileoOptions & {
    id?: string;
    state?: SileoState;
};
type Listener = (items: SileoItem[]) => void;
type DefaultsAccessor = () => ToasterDefaults;
export declare function readSileoToasts(): SileoItem[];
export declare function subscribeSileoToasts(listener: Listener): () => boolean;
export declare function registerToaster(defaults: DefaultsAccessor): () => void;
export declare function createSileoToast(options: InternalSileoOptions): {
    id: string;
    duration: number;
};
export declare function updateSileoToast(id: string, options: InternalSileoOptions): void;
export declare function dismissSileoToast(id: string): void;
export declare function clearSileoToasts(position?: SileoPosition): void;
export {};
