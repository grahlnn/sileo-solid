import {
  AUTO_COLLAPSE_DELAY,
  AUTO_EXPAND_DELAY,
  DEFAULT_TOAST_DURATION,
  EXIT_DURATION,
} from "./constants";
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

type InternalSileoOptions = SileoOptions & { id?: string; state?: SileoState };
type Listener = (items: SileoItem[]) => void;
type DefaultsAccessor = () => ToasterDefaults;

const store = { items: [] as SileoItem[], listeners: new Set<Listener>() };
const registrations: { defaults: DefaultsAccessor }[] = [];
const exitTimers = new Map<string, ReturnType<typeof globalThis.setTimeout>>();
let instanceCounter = 0;

const timeoutKey = (item: SileoItem) => `${item.id}:${item.instanceId}`;
const makeInstanceId = () => `${++instanceCounter}-${Date.now().toString(36)}`;

function publish(items: SileoItem[]) {
  store.items = items;
  for (const listener of store.listeners) listener(items);
}

function currentDefaults(): ToasterDefaults {
  return registrations.at(-1)?.defaults() ?? { position: "top-right" };
}

function mergeOptions(options: InternalSileoOptions): InternalSileoOptions {
  const defaults = currentDefaults().options;
  return {
    ...defaults,
    ...options,
    styles: { ...defaults?.styles, ...options.styles },
  };
}

function resolveAutopilot(options: InternalSileoOptions, duration: number) {
  if (options.autopilot === false || duration <= 0) return {};
  const config = typeof options.autopilot === "object" ? options.autopilot : undefined;
  const clamp = (value: number) => Math.min(duration, Math.max(0, value));
  return {
    expandDelayMs: clamp(config?.expand ?? AUTO_EXPAND_DELAY),
    collapseDelayMs: clamp(config?.collapse ?? AUTO_COLLAPSE_DELAY),
  };
}

function buildItem(
  options: InternalSileoOptions,
  id: string,
  fallbackPosition?: SileoPosition,
): SileoItem {
  const duration = options.duration ?? DEFAULT_TOAST_DURATION;
  const auto = resolveAutopilot(options, duration);
  return {
    ...options,
    id,
    instanceId: makeInstanceId(),
    position: options.position ?? fallbackPosition ?? currentDefaults().position,
    autoExpandDelayMs: auto.expandDelayMs,
    autoCollapseDelayMs: auto.collapseDelayMs,
  };
}

export function readSileoToasts() {
  return store.items;
}

export function subscribeSileoToasts(listener: Listener) {
  store.listeners.add(listener);
  listener(store.items);
  return () => store.listeners.delete(listener);
}

export function registerToaster(defaults: DefaultsAccessor) {
  const registration = { defaults };
  registrations.push(registration);
  return () => {
    const index = registrations.indexOf(registration);
    if (index >= 0) registrations.splice(index, 1);
  };
}

export function createSileoToast(options: InternalSileoOptions) {
  const live = store.items.filter((item) => !item.exiting);
  const merged = mergeOptions(options);
  const id = merged.id ?? "sileo-default";
  const previous = live.find((item) => item.id === id);
  const item = buildItem(merged, id, previous?.position);
  if (previous) {
    publish(store.items.map((current) => (current.id === id ? item : current)));
  } else {
    publish([...store.items.filter((current) => current.id !== id), item]);
  }
  return { id, duration: merged.duration ?? DEFAULT_TOAST_DURATION };
}

export function updateSileoToast(id: string, options: InternalSileoOptions) {
  const existing = store.items.find((item) => item.id === id);
  if (!existing) return;
  const item = buildItem(mergeOptions(options), id, existing.position);
  publish(store.items.map((current) => (current.id === id ? item : current)));
}

export function dismissSileoToast(id: string) {
  const item = store.items.find((current) => current.id === id);
  if (!item || item.exiting) return;
  publish(
    store.items.map((current) => (current.id === id ? { ...current, exiting: true } : current)),
  );
  const key = timeoutKey(item);
  exitTimers.set(
    key,
    globalThis.setTimeout(() => {
      exitTimers.delete(key);
      publish(
        store.items.filter(
          (current) => current.id !== id || current.instanceId !== item.instanceId,
        ),
      );
    }, EXIT_DURATION),
  );
}

export function clearSileoToasts(position?: SileoPosition) {
  const removed = position ? store.items.filter((item) => item.position === position) : store.items;
  for (const item of removed) {
    const key = timeoutKey(item);
    const timer = exitTimers.get(key);
    if (timer !== undefined) globalThis.clearTimeout(timer);
    exitTimers.delete(key);
  }
  publish(position ? store.items.filter((item) => item.position !== position) : []);
}
