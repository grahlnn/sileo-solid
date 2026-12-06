import type { JSX } from "@solidjs/web";
import { clearSileoToasts, dismissSileoToast } from "./store";
import { type SileoOptions, type SileoPromiseOptions, type SileoToasterProps } from "./types";
export declare function Toaster(props: SileoToasterProps): JSX.Element;
export declare const sileo: {
    show: (options: SileoOptions) => string;
    success: (options: SileoOptions) => string;
    error: (options: SileoOptions) => string;
    warning: (options: SileoOptions) => string;
    info: (options: SileoOptions) => string;
    action: (options: SileoOptions) => string;
    promise<T>(promise: Promise<T> | (() => Promise<T>), options: SileoPromiseOptions<T>): Promise<T>;
    dismiss: typeof dismissSileoToast;
    clear: typeof clearSileoToasts;
};
export type { SileoPromiseOptions, SileoToasterProps } from "./types";
