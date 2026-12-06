import { claimElement, className, createComponent, delegateEvents, effect, getOwner, insert, memo, readShallow, ref, setAttribute, style, template } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal, onSettled, untrack } from "solid-js";
// The require scope
var __webpack_require__ = {};

// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, getters, values) => {
	var define = (defs, kind) => {
		for(var key in defs) {
			if(__webpack_require__.o(defs, key) && !__webpack_require__.o(exports, key)) {
				Object.defineProperty(exports, key, { enumerable: true, [kind]: defs[key] });
			}
		}
	};
	define(getters, "get");
	define(values, "value");
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
var __webpack_exports__ = {};

// EXPORTS
__webpack_require__.d(__webpack_exports__, {
  l: () => (/* reexport */ Toaster),
  d: () => (/* reexport */ sileo)
});

;// CONCATENATED MODULE: ./src/sileo.css
// extracted by css-extract-rspack-plugin

;// CONCATENATED MODULE: external "@solidjs/web"

;// CONCATENATED MODULE: external "solid-js"

;// CONCATENATED MODULE: ./src/constants.ts
const HEIGHT = 40;
const WIDTH = 350;
const DEFAULT_ROUNDNESS = 16;
const DURATION_MS = 600;
const DEFAULT_TOAST_DURATION = 6000;
const EXIT_DURATION = DEFAULT_TOAST_DURATION * 0.1;
const AUTO_EXPAND_DELAY = DEFAULT_TOAST_DURATION * 0.025;
const AUTO_COLLAPSE_DELAY = DEFAULT_TOAST_DURATION - 2000;
const BLUR_RATIO = 0.5;
const PILL_PADDING = 10;
const MIN_EXPAND_RATIO = 2.25;
const SWAP_COLLAPSE_MS = 200;
const HEADER_EXIT_MS = DURATION_MS * 0.7;
// Theme names describe the toast surface, rather than its contrast with the page.
const THEME_FILLS = {
    light: "#f2f2f2",
    dark: "#1a1a1a"
};

;// CONCATENATED MODULE: ./src/icons.tsx



var _tmpl$ = /* @__PURE__ */ template(`<svg width=16 height=16 viewBox="0 0 24 24"fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round aria-hidden=true><title>`);
var _tmpl$2 = /* @__PURE__ */ template(`<svg><path d="M20 6 9 17l-5-5"></svg>`, 2);
var _tmpl$3 = /* @__PURE__ */ template(`<svg><path d="M21 12a9 9 0 1 1-6.219-8.56"></svg>`, 2);
var _tmpl$4 = /* @__PURE__ */ template(`<svg><path d="M18 6 6 18"></svg>`, 2);
var _tmpl$5 = /* @__PURE__ */ template(`<svg><path d="m6 6 12 12"></svg>`, 2);
var _tmpl$6 = /* @__PURE__ */ template(`<svg><circle cx=12 cy=12 r=10></svg>`, 2);
var _tmpl$7 = /* @__PURE__ */ template(`<svg><line x1=12 x2=12 y1=8 y2=12></svg>`, 2);
var _tmpl$8 = /* @__PURE__ */ template(`<svg><line x1=12 x2=12.01 y1=16 y2=16></svg>`, 2);
var _tmpl$9 = /* @__PURE__ */ template(`<svg><path d="m4.93 4.93 4.24 4.24"></svg>`, 2);
var _tmpl$10 = /* @__PURE__ */ template(`<svg><path d="m14.83 9.17 4.24-4.24"></svg>`, 2);
var _tmpl$11 = /* @__PURE__ */ template(`<svg><path d="m14.83 14.83 4.24 4.24"></svg>`, 2);
var _tmpl$12 = /* @__PURE__ */ template(`<svg><path d="m9.17 14.83-4.24 4.24"></svg>`, 2);
var _tmpl$13 = /* @__PURE__ */ template(`<svg><circle cx=12 cy=12 r=4></svg>`, 2);
var _tmpl$14 = /* @__PURE__ */ template(`<svg><path d="M5 12h14"></svg>`, 2);
var _tmpl$15 = /* @__PURE__ */ template(`<svg><path d="m12 5 7 7-7 7"></svg>`, 2);
function Icon(props) {
    var _el$ = _tmpl$();
    var _el$2 = _el$.firstChild;
    insert(_el$2, ()=>{
        return props.title;
    });
    insert(_el$, ()=>{
        return props.children;
    }, null);
    return _el$;
}
const Check = ()=>createComponent(Icon, {
        title: "Check",
        get children () {
            return _tmpl$2();
        }
    });
const LoaderCircle = ()=>createComponent(Icon, {
        title: "Loader Circle",
        get children () {
            return _tmpl$3();
        }
    });
const X = ()=>createComponent(Icon, {
        title: "X",
        get children () {
            return [
                _tmpl$4(),
                _tmpl$5()
            ];
        }
    });
const CircleAlert = ()=>createComponent(Icon, {
        title: "Circle Alert",
        get children () {
            return [
                _tmpl$6(),
                _tmpl$7(),
                _tmpl$8()
            ];
        }
    });
const LifeBuoy = ()=>createComponent(Icon, {
        title: "Life Buoy",
        get children () {
            return [
                _tmpl$6(),
                _tmpl$9(),
                _tmpl$10(),
                _tmpl$11(),
                _tmpl$12(),
                _tmpl$13()
            ];
        }
    });
const ArrowRight = ()=>createComponent(Icon, {
        title: "Arrow Right",
        get children () {
            return [
                _tmpl$14(),
                _tmpl$15()
            ];
        }
    });

;// CONCATENATED MODULE: ./src/store.ts

const store = {
    items: [],
    listeners: new Set()
};
const registrations = [];
const exitTimers = new Map();
let instanceCounter = 0;
const timeoutKey = (item)=>`${item.id}:${item.instanceId}`;
const makeInstanceId = ()=>`${++instanceCounter}-${Date.now().toString(36)}`;
function publish(items) {
    store.items = items;
    for (const listener of store.listeners)listener(items);
}
function currentDefaults() {
    return registrations.at(-1)?.defaults() ?? {
        position: "top-right"
    };
}
function mergeOptions(options) {
    const defaults = currentDefaults().options;
    return {
        ...defaults,
        ...options,
        styles: {
            ...defaults?.styles,
            ...options.styles
        }
    };
}
function resolveAutopilot(options, duration) {
    if (options.autopilot === false || duration <= 0) return {};
    const config = typeof options.autopilot === "object" ? options.autopilot : undefined;
    const clamp = (value)=>Math.min(duration, Math.max(0, value));
    return {
        expandDelayMs: clamp(config?.expand ?? (/* inlined export .AUTO_EXPAND_DELAY */150)),
        collapseDelayMs: clamp(config?.collapse ?? (/* inlined export .AUTO_COLLAPSE_DELAY */4000))
    };
}
function buildItem(options, id, fallbackPosition) {
    const duration = options.duration ?? (/* inlined export .DEFAULT_TOAST_DURATION */6000);
    const auto = resolveAutopilot(options, duration);
    return {
        ...options,
        id,
        instanceId: makeInstanceId(),
        position: options.position ?? fallbackPosition ?? currentDefaults().position,
        autoExpandDelayMs: auto.expandDelayMs,
        autoCollapseDelayMs: auto.collapseDelayMs
    };
}
function readSileoToasts() {
    return store.items;
}
function subscribeSileoToasts(listener) {
    store.listeners.add(listener);
    listener(store.items);
    return ()=>store.listeners.delete(listener);
}
function registerToaster(defaults) {
    const registration = {
        defaults
    };
    registrations.push(registration);
    return ()=>{
        const index = registrations.indexOf(registration);
        if (index >= 0) registrations.splice(index, 1);
    };
}
function createSileoToast(options) {
    const live = store.items.filter((item)=>!item.exiting);
    const merged = mergeOptions(options);
    const id = merged.id ?? "sileo-default";
    const previous = live.find((item)=>item.id === id);
    const item = buildItem(merged, id, previous?.position);
    if (previous) {
        publish(store.items.map((current)=>current.id === id ? item : current));
    } else {
        publish([
            ...store.items.filter((current)=>current.id !== id),
            item
        ]);
    }
    return {
        id,
        duration: merged.duration ?? (/* inlined export .DEFAULT_TOAST_DURATION */6000)
    };
}
function updateSileoToast(id, options) {
    const existing = store.items.find((item)=>item.id === id);
    if (!existing) return;
    const item = buildItem(mergeOptions(options), id, existing.position);
    publish(store.items.map((current)=>current.id === id ? item : current));
}
function dismissSileoToast(id) {
    const item = store.items.find((current)=>current.id === id);
    if (!item || item.exiting) return;
    publish(store.items.map((current)=>current.id === id ? {
            ...current,
            exiting: true
        } : current));
    const key = timeoutKey(item);
    exitTimers.set(key, globalThis.setTimeout(()=>{
        exitTimers.delete(key);
        publish(store.items.filter((current)=>current.id !== id || current.instanceId !== item.instanceId));
    }, (/* inlined export .EXIT_DURATION */600)));
}
function clearSileoToasts(position) {
    const removed = position ? store.items.filter((item)=>item.position === position) : store.items;
    for (const item of removed){
        const key = timeoutKey(item);
        const timer = exitTimers.get(key);
        if (timer !== undefined) globalThis.clearTimeout(timer);
        exitTimers.delete(key);
    }
    publish(position ? store.items.filter((item)=>item.position !== position) : []);
}

;// CONCATENATED MODULE: ./src/types.ts
const SILEO_POSITIONS = [
    "top-left",
    "top-center",
    "top-right",
    "bottom-left",
    "bottom-center",
    "bottom-right"
];

;// CONCATENATED MODULE: ./src/toast.tsx













var toast_tmpl$ = /* @__PURE__ */ template(`<button type=button data-sileo-toast><div data-sileo-canvas><svg data-sileo-svg aria-hidden=true><defs><filter x=-20% y=-20% width=140% height=140% color-interpolation-filters=sRGB><feGaussianBlur in=SourceGraphic result=blur></feGaussianBlur><feColorMatrix in=blur type=matrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"result=goo></feColorMatrix><feComposite in=SourceGraphic in2=goo operator=atop></feComposite></filter></defs><rect data-sileo-pill y=0></rect><rect data-sileo-body x=0></rect></svg></div><div data-sileo-header><div data-sileo-header-stack><div data-sileo-header-inner data-layer=current><div data-sileo-badge></div><span data-sileo-title>`);
var toast_tmpl$2 = /* @__PURE__ */ template(`<div data-sileo-header-inner data-layer=prev data-exiting=true><div data-sileo-badge></div><span data-sileo-title>`);
var toast_tmpl$3 = /* @__PURE__ */ template(`<div data-sileo-content><div data-sileo-description><!><!>`);
var toast_tmpl$4 = /* @__PURE__ */ template(`<a href=# data-sileo-button>`);
var toast_tmpl$5 = /* @__PURE__ */ template(`<section data-sileo-viewport aria-live=polite>`);





const pillAlign = (position)=>position.endsWith("right") ? "right" : position.endsWith("center") ? "center" : "left";
const expandDirection = (position)=>position.startsWith("top") ? "bottom" : "top";
function stateIcon(state) {
    switch(state){
        case "success":
            return createComponent(Check, {});
        case "loading":
            return createComponent(LoaderCircle, {
                "data-sileo-icon": "spin"
            });
        case "error":
            return createComponent(X, {});
        case "warning":
            return createComponent(CircleAlert, {});
        case "info":
            return createComponent(LifeBuoy, {});
        case "action":
            return createComponent(ArrowRight, {});
    }
}
function headerView(item) {
    const state = item.state ?? "success";
    const title = item.title ?? state;
    return {
        key: `${state}-${title}`,
        instanceId: item.instanceId,
        title,
        state,
        icon: item.icon,
        styles: item.styles
    };
}
function ToastView(props) {
    const [ready, setReady] = createSignal(false);
    const [expanded, setExpanded] = createSignal(false);
    const [pillWidth, setPillWidth] = createSignal((/* inlined export .HEIGHT */40));
    const [contentHeight, setContentHeight] = createSignal(0);
    const latestItem = ()=>props.item();
    const [displayItem, setDisplayItem] = createSignal(untrack(latestItem));
    const [swapping, setSwapping] = createSignal(false);
    const [headers, setHeaders] = createSignal({
        current: headerView(untrack(latestItem))
    });
    let headerRef;
    let contentRef;
    let resizeObserver;
    let contentObserver;
    let headerExitTimer;
    let expandTimer;
    let collapseTimer;
    let swapTimer;
    let pendingView;
    let observedInstanceId = untrack(latestItem).instanceId;
    let pointerStartY;
    const item = displayItem;
    const state = ()=>item().state ?? "success";
    const hasDetails = ()=>Boolean(item().description) || Boolean(item().button);
    const canExpand = ()=>state() !== "loading" && !latestItem().exiting && (props.activeId() === undefined || props.activeId() === item().id);
    const open = ()=>hasDetails() && expanded() && canExpand();
    const expandEdge = ()=>expandDirection(item().position ?? "top-right");
    const roundness = ()=>Math.max(0, item().roundness ?? (/* inlined export .DEFAULT_ROUNDNESS */16));
    const blur = ()=>roundness() * (/* inlined export .BLUR_RATIO */0.5);
    const minExpandedHeight = (/* inlined export .HEIGHT */40) * (/* inlined export .MIN_EXPAND_RATIO */2.25);
    const expandedHeight = ()=>hasDetails() ? Math.max(minExpandedHeight, (/* inlined export .HEIGHT */40) + contentHeight()) : minExpandedHeight;
    const expandedContentHeight = ()=>Math.max(0, expandedHeight() - (/* inlined export .HEIGHT */40));
    const [lastExpandedHeight, setLastExpandedHeight] = createSignal(minExpandedHeight);
    createEffect(()=>open() ? expandedHeight() : undefined, (height)=>{
        if (height !== undefined) setLastExpandedHeight(height);
    });
    const svgHeight = ()=>hasDetails() ? Math.max(open() ? expandedHeight() : lastExpandedHeight(), minExpandedHeight) : (/* inlined export .HEIGHT */40);
    const pillHeight = ()=>open() ? (/* inlined export .HEIGHT */40) + blur() * 3 : (/* inlined export .HEIGHT */40);
    const pillX = ()=>{
        const position = pillAlign(item().position ?? "top-right");
        const width = Math.max((/* inlined export .HEIGHT */40), pillWidth());
        return position === "right" ? (/* inlined export .WIDTH */350) - width : position === "center" ? ((/* inlined export .WIDTH */350) - width) / 2 : 0;
    };
    const safeFilterId = ()=>`sileo-gooey-${item().id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
    const rootStyle = ()=>`--_h:${open() ? expandedHeight() : (/* inlined export .HEIGHT */40)}px;` + `--_pw:${Math.max((/* inlined export .HEIGHT */40), pillWidth())}px;` + `--_px:${pillX()}px;` + `--_pill_h:${pillHeight()}px;` + `--_body_h:${open() ? expandedContentHeight() : 0}px;` + `--_ht:translateY(${open() ? expandEdge() === "bottom" ? 3 : -3 : 0}px) scale(${open() ? .9 : 1});` + `--_co:${open() ? 1 : 0};`;
    const measureHeader = ()=>{
        if (!headerRef) return;
        const inner = headerRef.querySelector("[data-layer=\"current\"]");
        if (!inner) return;
        const computed = getComputedStyle(headerRef);
        const horizontalPadding = Number.parseFloat(computed.paddingLeft) + Number.parseFloat(computed.paddingRight);
        setPillWidth(inner.scrollWidth + horizontalPadding + (/* inlined export .PILL_PADDING */10));
    };
    const clearSwapTimer = ()=>{
        if (swapTimer !== undefined) globalThis.clearTimeout(swapTimer);
        swapTimer = undefined;
    };
    createEffect(latestItem, (next)=>{
        if (next.exiting) {
            clearSwapTimer();
            pendingView = undefined;
            setSwapping(false);
            setExpanded(false);
            return;
        }
        if (next.instanceId === observedInstanceId) return;
        observedInstanceId = next.instanceId;
        clearSwapTimer();
        if (untrack(open)) {
            pendingView = next;
            setSwapping(true);
            setExpanded(false);
            swapTimer = globalThis.setTimeout(()=>{
                swapTimer = undefined;
                const latest = latestItem();
                const pending = pendingView;
                pendingView = undefined;
                if (!pending || latest.exiting) {
                    setSwapping(false);
                    return;
                }
                setDisplayItem(latest);
                setSwapping(false);
            }, (/* inlined export .SWAP_COLLAPSE_MS */200));
            return;
        }
        pendingView = undefined;
        setSwapping(false);
        setDisplayItem(next);
    });
    createEffect(()=>headerView(item()), (next)=>{
        const current = untrack(headers).current;
        if (current.key === next.key) {
            if (current.instanceId !== next.instanceId) {
                setHeaders((previous)=>({
                        ...previous,
                        current: next
                    }));
            }
            return;
        }
        if (headerExitTimer !== undefined) globalThis.clearTimeout(headerExitTimer);
        setHeaders({
            current: next,
            previous: current
        });
        headerExitTimer = globalThis.setTimeout(()=>{
            headerExitTimer = undefined;
            setHeaders((previous)=>({
                    ...previous,
                    previous: undefined
                }));
        }, (/* inlined export .HEADER_EXIT_MS */420));
    });
    createEffect(()=>[
            item().instanceId,
            item().title,
            item().state
        ], ()=>{
        queueMicrotask(measureHeader);
    });
    createEffect(hasDetails, (showDetails)=>{
        const content = contentRef;
        contentObserver?.disconnect();
        contentObserver = undefined;
        if (!showDetails || !content) {
            setContentHeight(0);
            return;
        }
        let measureFrame;
        const measure = ()=>setContentHeight(content.scrollHeight);
        const scheduleMeasure = ()=>{
            if (measureFrame !== undefined) return;
            measureFrame = requestAnimationFrame(()=>{
                measureFrame = undefined;
                measure();
            });
        };
        measure();
        contentObserver = new ResizeObserver(scheduleMeasure);
        contentObserver.observe(content);
        return ()=>{
            if (measureFrame !== undefined) cancelAnimationFrame(measureFrame);
            contentObserver?.disconnect();
        };
    });
    createEffect(()=>({
            toast: latestItem(),
            waitingForSwap: swapping(),
            allowed: canExpand(),
            details: hasDetails()
        }), (param)=>{
        let { toast, waitingForSwap, allowed, details } = param;
        if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
        if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
        expandTimer = undefined;
        collapseTimer = undefined;
        if (waitingForSwap || !details || toast.exiting || !allowed) {
            setExpanded(false);
            return;
        }
        if (toast.autoExpandDelayMs == null && toast.autoCollapseDelayMs == null) {
            return;
        }
        const expandDelay = toast.autoExpandDelayMs ?? 0;
        const collapseDelay = toast.autoCollapseDelayMs ?? 0;
        if (expandDelay > 0) {
            expandTimer = globalThis.setTimeout(()=>setExpanded(true), expandDelay);
        } else {
            setExpanded(true);
        }
        if (collapseDelay > 0) {
            collapseTimer = globalThis.setTimeout(()=>setExpanded(false), collapseDelay);
        }
        return ()=>{
            if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
            if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
        };
    });
    onSettled(()=>{
        const frame = requestAnimationFrame(()=>setReady(true));
        let headerFrame;
        const scheduleHeader = ()=>{
            if (headerFrame !== undefined) return;
            headerFrame = requestAnimationFrame(()=>{
                headerFrame = undefined;
                measureHeader();
            });
        };
        measureHeader();
        if (headerRef) {
            resizeObserver = new ResizeObserver(scheduleHeader);
            resizeObserver.observe(headerRef);
        }
        return ()=>{
            cancelAnimationFrame(frame);
            if (headerFrame !== undefined) cancelAnimationFrame(headerFrame);
            resizeObserver?.disconnect();
            contentObserver?.disconnect();
            if (headerExitTimer !== undefined) globalThis.clearTimeout(headerExitTimer);
            if (expandTimer !== undefined) globalThis.clearTimeout(expandTimer);
            if (collapseTimer !== undefined) globalThis.clearTimeout(collapseTimer);
            clearSwapTimer();
            pendingView = undefined;
        };
    });
    const handlePointerDown = (event)=>{
        if (latestItem().exiting || !event.isPrimary) return;
        if (event.target instanceof Element && event.target.closest("[data-sileo-button]")) return;
        pointerStartY = event.clientY;
        event.currentTarget.setPointerCapture?.(event.pointerId);
    };
    const handlePointerMove = (event)=>{
        if (pointerStartY === undefined) return;
        const delta = event.clientY - pointerStartY;
        const clamped = Math.sign(delta) * Math.min(Math.abs(delta), 20);
        event.currentTarget.style.transform = `translateY(${clamped}px)`;
    };
    const finishPointer = (event, shouldDismiss)=>{
        if (pointerStartY === undefined) return;
        const delta = event.clientY - pointerStartY;
        pointerStartY = undefined;
        event.currentTarget.style.removeProperty("transform");
        if (shouldDismiss && Math.abs(delta) > 30) dismissSileoToast(item().id);
    };
    var _el$ = toast_tmpl$();
    var _el$2 = _el$.firstChild;
    var _el$3 = _el$2.firstChild;
    var _el$4 = _el$3.firstChild;
    var _el$5 = _el$4.firstChild;
    var _el$6 = _el$5.firstChild;
    var _el$7 = _el$4.nextSibling;
    var _el$8 = _el$7.nextSibling;
    var _el$9 = _el$2.nextSibling;
    var _el$10 = _el$9.firstChild;
    var _el$11 = _el$10.firstChild;
    var _el$12 = _el$11.firstChild;
    var _el$13 = _el$12.nextSibling;
    _el$.addEventListener("pointercancel", (event)=>finishPointer(event, false));
    _el$._$$pointerup = (event)=>finishPointer(event, true);
    _el$._$$pointermove = handlePointerMove;
    _el$._$$pointerdown = handlePointerDown;
    _el$.addEventListener("mouseleave", ()=>{
        props.onHoverEnd();
        setExpanded(false);
    });
    _el$.addEventListener("mouseenter", ()=>{
        props.onHoverStart(item().id);
        if (hasDetails() && canExpand()) setExpanded(true);
    });
    setAttribute(_el$3, "width", (/* inlined export .WIDTH */350));
    setAttribute(_el$8, "y", (/* inlined export .HEIGHT */40));
    setAttribute(_el$8, "width", (/* inlined export .WIDTH */350));
    ref(()=>{
        return (element)=>{
            headerRef = element;
        };
    }, _el$9);
    insert(_el$12, ()=>{
        return headers().current.icon ?? stateIcon(headers().current.state);
    });
    insert(_el$13, ()=>{
        return headers().current.title;
    });
    insert(_el$10, createComponent(Show, {
        get when () {
            return headers().previous;
        },
        children: (previous)=>(()=>{
                var _el$14 = toast_tmpl$2();
                var _el$15 = _el$14.firstChild;
                var _el$16 = _el$15.nextSibling;
                insert(_el$15, ()=>{
                    return previous().icon ?? stateIcon(previous().state);
                });
                insert(_el$16, ()=>{
                    return previous().title;
                });
                effect(()=>{
                    return {
                        e: previous().state,
                        t: readShallow(previous().styles?.badge),
                        a: previous().state,
                        o: readShallow(previous().styles?.title)
                    };
                }, (param, _p$)=>{
                    let { e, t, a, o } = param;
                    e !== _p$?.e && setAttribute(_el$15, "data-state", e);
                    className(_el$15, t, _p$?.t);
                    a !== _p$?.a && setAttribute(_el$16, "data-state", a);
                    className(_el$16, o, _p$?.o);
                });
                return _el$14;
            })()
    }), null);
    insert(_el$, (()=>{
        var _c$ = memo(()=>{
            return !!hasDetails();
        });
        return ()=>{
            return _c$() ? (()=>{
                var _el$17 = toast_tmpl$3();
                var _el$18 = _el$17.firstChild;
                var _el$19 = _el$18.firstChild;
                var _el$20 = _el$19.nextSibling;
                ref(()=>{
                    return (element)=>{
                        contentRef = element;
                    };
                }, _el$18);
                insert(_el$18, ()=>{
                    return item().description;
                }, _el$19);
                insert(_el$18, createComponent(Show, {
                    get when () {
                        return item().button;
                    },
                    children: (button)=>(()=>{
                            var _el$21 = toast_tmpl$4();
                            var _o$ = getOwner();
                            _el$21._$$click = (event)=>{
                                event.preventDefault();
                                event.stopPropagation();
                                button().onClick();
                            };
                            insert(_el$21, ()=>{
                                return button().title;
                            });
                            effect(()=>{
                                return {
                                    e: state(),
                                    t: readShallow(item().styles?.button)
                                };
                            }, (param, _p$)=>{
                                let { e, t } = param;
                                e !== _p$?.e && setAttribute(_el$21, "data-state", e);
                                className(_el$21, t, _p$?.t);
                                claimElement(_el$21, _o$);
                            });
                            return _el$21;
                        })()
                }), _el$20);
                effect(()=>{
                    return {
                        e: expandEdge(),
                        t: String(open()),
                        a: readShallow(item().styles?.description)
                    };
                }, (param, _p$)=>{
                    let { e, t, a } = param;
                    e !== _p$?.e && setAttribute(_el$17, "data-edge", e);
                    t !== _p$?.t && setAttribute(_el$17, "data-visible", t);
                    className(_el$18, a, _p$?.a);
                });
                return _el$17;
            })() : void 0;
        };
    })(), null);
    effect(()=>{
        return {
            e: String(ready()),
            t: String(open()),
            a: String(Boolean(latestItem().exiting)),
            o: expandEdge(),
            i: pillAlign(item().position ?? "top-right"),
            n: state(),
            s: readShallow(rootStyle()),
            h: expandEdge(),
            r: `filter:url(#${safeFilterId()})`,
            d: svgHeight(),
            l: `0 0 ${(/* inlined export .WIDTH */350)} ${svgHeight()}`,
            u: safeFilterId(),
            c: blur(),
            w: pillX(),
            m: Math.max((/* inlined export .HEIGHT */40), pillWidth()),
            f: pillHeight(),
            y: roundness(),
            g: roundness(),
            p: props.fill() ?? "#FFFFFF",
            b: open() ? expandedContentHeight() : 0,
            T: roundness(),
            A: roundness(),
            O: props.fill() ?? "#FFFFFF",
            I: expandEdge(),
            S: headers().current.state,
            W: readShallow(headers().current.styles?.badge),
            C: headers().current.state,
            B: readShallow(headers().current.styles?.title)
        };
    }, (param, _p$)=>{
        let { e, t, a, o, i, n, s, h, r, d, l, u, c, w, m, f, y, g, p, b, T, A, O, I, S, W, C, B } = param;
        e !== _p$?.e && setAttribute(_el$, "data-ready", e);
        t !== _p$?.t && setAttribute(_el$, "data-expanded", t);
        a !== _p$?.a && setAttribute(_el$, "data-exiting", a);
        o !== _p$?.o && setAttribute(_el$, "data-edge", o);
        i !== _p$?.i && setAttribute(_el$, "data-position", i);
        n !== _p$?.n && setAttribute(_el$, "data-state", n);
        style(_el$, s, _p$?.s);
        h !== _p$?.h && setAttribute(_el$2, "data-edge", h);
        style(_el$2, r, _p$?.r);
        d !== _p$?.d && setAttribute(_el$3, "height", d);
        l !== _p$?.l && setAttribute(_el$3, "viewBox", l);
        u !== _p$?.u && setAttribute(_el$5, "id", u);
        c !== _p$?.c && setAttribute(_el$6, "stdDeviation", c);
        w !== _p$?.w && setAttribute(_el$7, "x", w);
        m !== _p$?.m && setAttribute(_el$7, "width", m);
        f !== _p$?.f && setAttribute(_el$7, "height", f);
        y !== _p$?.y && setAttribute(_el$7, "rx", y);
        g !== _p$?.g && setAttribute(_el$7, "ry", g);
        p !== _p$?.p && setAttribute(_el$7, "fill", p);
        b !== _p$?.b && setAttribute(_el$8, "height", b);
        T !== _p$?.T && setAttribute(_el$8, "rx", T);
        A !== _p$?.A && setAttribute(_el$8, "ry", A);
        O !== _p$?.O && setAttribute(_el$8, "fill", O);
        I !== _p$?.I && setAttribute(_el$9, "data-edge", I);
        S !== _p$?.S && setAttribute(_el$12, "data-state", S);
        className(_el$12, W, _p$?.W);
        C !== _p$?.C && setAttribute(_el$13, "data-state", C);
        className(_el$13, B, _p$?.B);
    });
    return _el$;
}
function getViewportStyle(position, offset) {
    if (offset === undefined) return undefined;
    const values = typeof offset === "object" ? offset : {
        top: offset,
        right: offset,
        bottom: offset,
        left: offset
    };
    const asCssValue = (value)=>typeof value === "number" ? `${value}px` : value;
    const declarations = [];
    if (position.startsWith("top") && values.top !== undefined) declarations.push(`top:${asCssValue(values.top)}`);
    if (position.startsWith("bottom") && values.bottom !== undefined) declarations.push(`bottom:${asCssValue(values.bottom)}`);
    if (position.endsWith("left") && values.left !== undefined) declarations.push(`left:${asCssValue(values.left)}`);
    if (position.endsWith("right") && values.right !== undefined) declarations.push(`right:${asCssValue(values.right)}`);
    return declarations.join(";");
}
function Toaster(props) {
    const [items, setItems] = createSignal(readSileoToasts());
    const [activeId, setActiveId] = createSignal();
    const [resolvedTheme, setResolvedTheme] = createSignal("light");
    let hovering = false;
    const timerMap = new Map();
    const position = ()=>props.position ?? "top-right";
    const clearAllTimers = ()=>{
        for (const timer of timerMap.values())globalThis.clearTimeout(timer);
        timerMap.clear();
    };
    const schedule = (toasts)=>{
        if (hovering) return;
        for (const toast of toasts){
            if (toast.exiting || toast.duration === null) continue;
            const key = `${toast.id}:${toast.instanceId}`;
            if (timerMap.has(key)) continue;
            const duration = toast.duration ?? (/* inlined export .DEFAULT_TOAST_DURATION */6000);
            if (duration <= 0) continue;
            timerMap.set(key, globalThis.setTimeout(()=>dismissSileoToast(toast.id), duration));
        }
    };
    createEffect(items, (current)=>{
        const latest = [
            ...current
        ].reverse().find((toast)=>!toast.exiting)?.id;
        setActiveId(latest);
        const keys = new Set(current.map((toast)=>`${toast.id}:${toast.instanceId}`));
        for (const [key, timer] of timerMap){
            if (!keys.has(key)) {
                globalThis.clearTimeout(timer);
                timerMap.delete(key);
            }
        }
        schedule(current);
    });
    createEffect(()=>props.theme, (theme)=>{
        if (theme === "light" || theme === "dark") {
            setResolvedTheme(theme);
            return;
        }
        if (typeof window === "undefined" || !window.matchMedia) {
            setResolvedTheme("light");
            return;
        }
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const update = (matches)=>setResolvedTheme(matches ? "dark" : "light");
        const handler = (event)=>update(event.matches);
        update(media.matches);
        if (media.addEventListener) media.addEventListener("change", handler);
        else media.addListener?.(handler);
        return ()=>{
            if (media.removeEventListener) media.removeEventListener("change", handler);
            else media.removeListener?.(handler);
        };
    });
    createEffect(()=>true, ()=>{
        const unsubscribe = subscribeSileoToasts(setItems);
        const unregister = registerToaster(()=>({
                position: position(),
                options: props.options
            }));
        return ()=>{
            unsubscribe();
            unregister();
            clearAllTimers();
        };
    });
    const activePositions = createMemo(()=>SILEO_POSITIONS.filter((candidate)=>items().some((toast)=>(toast.position ?? position()) === candidate)));
    const idsAt = (candidate)=>items().filter((toast)=>(toast.position ?? position()) === candidate).map((toast)=>toast.id);
    const itemAt = (id)=>()=>items().find((toast)=>toast.id === id);
    const fillFor = (toast)=>toast.fill ?? (props.theme ? THEME_FILLS[resolvedTheme()] : undefined);
    const handleHoverStart = (id)=>{
        setActiveId(id);
        if (!hovering) {
            hovering = true;
            clearAllTimers();
        }
    };
    const handleHoverEnd = ()=>{
        hovering = false;
        setActiveId([
            ...items()
        ].reverse().find((toast)=>!toast.exiting)?.id);
        schedule(items());
    };
    return [
        memo(()=>{
            return props.children;
        }),
        createComponent(For, {
            get each () {
                return activePositions();
            },
            children: (activePosition)=>(()=>{
                    var _el$22 = toast_tmpl$5();
                    setAttribute(_el$22, "data-position", activePosition);
                    insert(_el$22, createComponent(For, {
                        get each () {
                            return idsAt(activePosition);
                        },
                        children: (id)=>createComponent(ToastView, {
                                get item () {
                                    return itemAt(id);
                                },
                                activeId,
                                fill: ()=>fillFor(itemAt(id)()),
                                onHoverStart: handleHoverStart,
                                onHoverEnd: handleHoverEnd
                            })
                    }));
                    effect(()=>{
                        return {
                            e: props.theme ? resolvedTheme() : undefined,
                            t: readShallow(getViewportStyle(activePosition, props.offset))
                        };
                    }, (param, _p$)=>{
                        let { e, t } = param;
                        e !== _p$?.e && setAttribute(_el$22, "data-theme", e);
                        style(_el$22, t, _p$?.t);
                    });
                    return _el$22;
                })()
        })
    ];
}
const sileo = {
    show: (options)=>createSileoToast({
            ...options,
            state: options.type
        }).id,
    success: (options)=>createSileoToast({
            ...options,
            state: "success"
        }).id,
    error: (options)=>createSileoToast({
            ...options,
            state: "error"
        }).id,
    warning: (options)=>createSileoToast({
            ...options,
            state: "warning"
        }).id,
    info: (options)=>createSileoToast({
            ...options,
            state: "info"
        }).id,
    action: (options)=>createSileoToast({
            ...options,
            state: "action"
        }).id,
    promise (promise, options) {
        const { id } = createSileoToast({
            ...options.loading,
            state: "loading",
            duration: null,
            position: options.position
        });
        const result = typeof promise === "function" ? promise() : promise;
        result.then((data)=>{
            const next = options.action ? typeof options.action === "function" ? options.action(data) : options.action : typeof options.success === "function" ? options.success(data) : options.success;
            updateSileoToast(id, {
                ...next,
                state: options.action ? "action" : "success",
                id
            });
        }).catch((error)=>{
            const next = typeof options.error === "function" ? options.error(error) : options.error;
            updateSileoToast(id, {
                ...next,
                state: "error",
                id
            });
        });
        return result;
    },
    dismiss: dismissSileoToast,
    clear: clearSileoToasts
};
delegateEvents([
    "pointerdown",
    "pointermove",
    "pointerup",
    "click"
]);

;// CONCATENATED MODULE: ./src/index.ts



var __webpack_exports__Toaster = __webpack_exports__.l;
var __webpack_exports__sileo = __webpack_exports__.d;
export { __webpack_exports__Toaster as Toaster, __webpack_exports__sileo as sileo };
