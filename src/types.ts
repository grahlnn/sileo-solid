import type { JSX } from "@solidjs/web";

export type SileoState = "success" | "loading" | "error" | "warning" | "info" | "action";

export interface SileoStyles {
  title?: string;
  description?: string;
  badge?: string;
  button?: string;
}

export interface SileoButton {
  title: string;
  onClick: () => void;
}

export const SILEO_POSITIONS = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

export type SileoPosition = (typeof SILEO_POSITIONS)[number];
export type SileoContent = JSX.Element | string;
export type SileoOffsetValue = number | string;
export type SileoOffsetConfig = Partial<
  Record<"top" | "right" | "bottom" | "left", SileoOffsetValue>
>;

export interface SileoOptions {
  title?: string;
  description?: SileoContent;
  type?: SileoState;
  position?: SileoPosition;
  duration?: number | null;
  icon?: SileoContent | null;
  styles?: SileoStyles;
  fill?: string;
  roundness?: number;
  autopilot?: boolean | { expand?: number; collapse?: number };
  button?: SileoButton;
}

export interface SileoPromiseOptions<T = unknown> {
  loading: SileoOptions;
  success: SileoOptions | ((data: T) => SileoOptions);
  error: SileoOptions | ((error: unknown) => SileoOptions);
  action?: SileoOptions | ((data: T) => SileoOptions);
  position?: SileoPosition;
}

export interface SileoToasterProps {
  children?: JSX.Element;
  position?: SileoPosition;
  offset?: SileoOffsetValue | SileoOffsetConfig;
  options?: Partial<SileoOptions>;
  /** Toast surface theme. System follows prefers-color-scheme; omission keeps the white default. */
  theme?: "light" | "dark" | "system";
}
