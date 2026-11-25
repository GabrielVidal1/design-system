import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  PanelLeftOpen,
  PanelRightOpen,
} from 'lucide-react';
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
  type ImperativePanelHandle,
} from 'react-resizable-panels';

import { cn } from '../../lib/utils';

export type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

/**
 * How a side behaves below the desktop breakpoint.
 *
 * - `'drawer'` — a fixed slide-in overlay with a backdrop. It **takes focus**:
 *   the center is dimmed and inert until the drawer is dismissed. Right for
 *   navigation and detail views the user opens, reads, then closes.
 * - `'panel'` — stays in the layout flow and **splits the screen** with the
 *   center. No backdrop, no focus steal: the panel and the center are usable at
 *   the same time. Right for a composer or toolbar that has to stay reachable.
 */
export type MobileMode = 'drawer' | 'panel';

const HORIZONTAL_SIDES = new Set<DrawerSide>(['left', 'right']);
const isHorizontal = (side: DrawerSide) => HORIZONTAL_SIDES.has(side);

/** Desktop start size per side (percent), when the config doesn't give one. */
const DEFAULT_SIZE: Record<DrawerSide, number> = { left: 20, right: 22, top: 30, bottom: 30 };

/** Per-drawer configuration. `content` is the whole drawer body (header + list). */
export interface ResizableDrawerConfig {
  /** The drawer's content — including its own header row, if any. */
  content: ReactNode;
  /** Desktop start size, as a percentage of its axis (0–100). */
  defaultSize?: number;
  /** Desktop minimum size before it snaps closed, as a percentage. */
  minSize?: number;
  /** Desktop maximum size, as a percentage. */
  maxSize?: number;
  /**
   * Mobile behaviour: a focus-taking `'drawer'` overlay, or an always-visible
   * split-screen `'panel'`. @default 'drawer'
   */
  mobileMode?: MobileMode;
  /**
   * Mobile width, for `left`/`right` sides. A number is treated as pixels, a
   * string is used verbatim (`'85%'`, `'320px'`, or `'auto'` in `'panel'` mode
   * to hug the content). Defaults to `'85%'`.
   */
  mobileWidth?: string | number;
  /**
   * Mobile height, for `top`/`bottom` sides. A number is treated as pixels, a
   * string is used verbatim (`'auto'` in `'panel'` mode hugs the content).
   * Defaults to `'45%'`.
   */
  mobileHeight?: string | number;
  /**
   * `'panel'` mode only: the size the panel keeps while closed, so it can leave
   * a tappable strip (a header, a collapsed composer bar) behind instead of
   * vanishing with no way back. Number = px, string = verbatim. @default 0
   */
  mobileCollapsedSize?: string | number;
  /**
   * Desktop counterpart of `mobileCollapsedSize`, **in pixels**: the height (or
   * width) the drawer keeps while collapsed, instead of disappearing. For a
   * drawer whose content is its own way back — a `Dock`'s tab strip and its
   * "+" button, a collapsed composer bar. Resolved against the layout's live
   * size, so it stays that many pixels at any viewport. @default 0
   */
  collapsedSize?: number;
  /**
   * `'panel'` mode only: let the user drag the panel's inner edge to resize it
   * (touch or pointer). The dragged size overrides `mobileWidth`/`mobileHeight`
   * while open and is persisted per side under the layout's `autoSaveId`.
   * @default true
   */
  mobileResizable?: boolean;
  /** Extra classes on the drawer surface (desktop panel + mobile overlay). */
  className?: string;
  /** `'drawer'` mode only: swipe in-axis on the drawer to close it. Default true. */
  swipeToClose?: boolean;
  /** `'drawer'` mode only: off-screen edge zone that opens it on an inward swipe. Default false. */
  edgeSwipeToOpen?: boolean;
  /**
   * `left`/`right` only: a floating round button the side leaves in the
   * center's top corner (its own side) while it is closed — on desktop and
   * mobile alike — so a closed drawer always has a visible way back. It
   * enters from the screen edge once the drawer has slid out, and gets out of
   * the way as it slides back in. `true` gives the default panel icon; an
   * object sets the `icon`, the `title` (tooltip + accessible name) and extra
   * `className` (position, size). A side with a reopen button loses its
   * chevron on the resize handle: put its close control in its own header.
   * @default false
   */
  reopenButton?: boolean | ReopenButtonConfig;
}

/** The look of a side's {@link ResizableDrawerConfig.reopenButton}. */
export interface ReopenButtonConfig {
  /** The button's icon. @default a "panel open" icon pointing at the side */
  icon?: ReactNode;
  /** Tooltip and accessible name. @default 'Open panel' */
  title?: string;
  /** Extra classes on the button — e.g. `top-1.5 left-1.5` to line it up with a header. */
  className?: string;
}

export interface ResizableLayoutHandle {
  collapse(side: DrawerSide): void;
  expand(side: DrawerSide): void;
  toggle(side: DrawerSide): void;
  isCollapsed(side: DrawerSide): boolean;
}

export interface ResizableLayoutProps {
  left?: ResizableDrawerConfig;
  right?: ResizableDrawerConfig;
  top?: ResizableDrawerConfig;
  bottom?: ResizableDrawerConfig;
  /** Controlled open state of the left drawer (collapse on desktop, overlay on mobile). */
  leftOpen?: boolean;
  onLeftOpenChange?: (open: boolean) => void;
  rightOpen?: boolean;
  onRightOpenChange?: (open: boolean) => void;
  topOpen?: boolean;
  onTopOpenChange?: (open: boolean) => void;
  bottomOpen?: boolean;
  onBottomOpenChange?: (open: boolean) => void;
  /** The scrollable center. Give its inner scroll region `min-h-0 flex-1 overflow-y-auto`. */
  children: ReactNode;
  className?: string;
  /** Persist desktop panel sizes under this key (react-resizable-panels autoSaveId). */
  autoSaveId?: string;
  /** Render a collapse/expand toggle on each resize handle (desktop). Default true. */
  showCollapseButtons?: boolean;
  /** Breakpoint (px) at/above which the desktop resizable layout is used. Default 768. */
  desktopBreakpoint?: number;
  /**
   * Desktop: a drawer that opens or closes slides out of (or into) the screen
   * — it keeps its width and moves past the edge while the center widens with
   * it — instead of snapping. Dragging a handle never animates. Off under
   * `prefers-reduced-motion`; pass `false` to follow an app's own motion
   * switch. (Mobile overlays always slide.) @default true
   */
  animate?: boolean;
  /** Length of the open/close slide, ms. @default 280 */
  slideDuration?: number;
}

/** The drawers' slide: an even ease in and out, so the whole move reads. */
const SLIDE_EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
const DEFAULT_SLIDE_MS = 280;

/** True while the OS asks for reduced motion; re-renders when it changes. */
function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** True at or above `min` px wide; re-renders on viewport crossing. */
function useMinWidth(min: number): boolean {
  const query = `(min-width: ${min}px)`;
  const [match, setMatch] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : true,
  );
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

/** The element's live content box, so px sizes can be expressed as percentages. */
function useElementSize(ref: React.RefObject<HTMLElement | null>): { width: number; height: number } {
  const [box, setBox] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setBox((b) => (b.width === r.width && b.height === r.height ? b : { width: r.width, height: r.height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return box;
}

const css = (v: string | number) => (typeof v === 'number' ? `${v}px` : v);

/** The open size of a mobile side along its own axis. */
function openSize(side: DrawerSide, config: ResizableDrawerConfig): string {
  if (isHorizontal(side)) return css(config.mobileWidth ?? '85%');
  return css(config.mobileHeight ?? '45%');
}

function sizeStyle(side: DrawerSide, config: ResizableDrawerConfig): CSSProperties {
  const value = openSize(side, config);
  return isHorizontal(side)
    ? { width: value, maxWidth: '100%' }
    : { height: value, maxHeight: '100%' };
}

/**
 * A four-slot application layout — left/right/top/bottom drawers around a
 * scrollable center — that adapts to the viewport:
 *
 * - **Desktop** (≥ `desktopBreakpoint`): the drawers are real shadcn-style
 *   resizable panels (react-resizable-panels). Each can be dragged between
 *   `minSize`/`maxSize`, collapsed completely (to zero) via the handle button
 *   or the imperative ref, and its size is persisted with `autoSaveId`. An
 *   open/close slides the drawer out of (or into) the screen at its own width
 *   while the center widens with it (`animate`, `slideDuration`); a drag never
 *   animates.
 * - **Reopen button** (`reopenButton`, left/right): a closed side leaves a
 *   round button floating in the center's top corner, on desktop and mobile,
 *   so there's always a visible way back. It replaces that side's chevron on
 *   the handle.
 * - **Mobile**: each side picks its own behaviour via `mobileMode`:
 *   - `'drawer'` (default) — a fixed, swipeable overlay with a backdrop, like a
 *     native slide-in sheet. It takes focus: the center is dimmed and inert.
 *   - `'panel'` — stays in the flow and splits the screen with the center, which
 *     stays fully usable. Use it for anything the user must be able to reach
 *     without dismissing something first (a composer, a toolbar); a `'drawer'`
 *     with no on-screen trigger is a drawer the user cannot re-open.
 *
 *   Both are sized per side with `mobileWidth`/`mobileHeight` (a `'panel'` may
 *   also use `'auto'` to hug its content, and `mobileCollapsedSize` to keep a
 *   tappable strip visible while closed). A `'panel'` is also drag-resizable
 *   from the grip on its inner edge (opt out with `mobileResizable: false`);
 *   the dragged size persists under `autoSaveId`.
 *
 * The center is always a `min-h-0` flex column, so a child with
 * `min-h-0 flex-1 overflow-y-auto` scrolls correctly in both modes — no more
 * "stuck" content.
 *
 * `open` state is controlled per side (`leftOpen`/`onLeftOpenChange`, …). On
 * desktop that maps to collapsed/expanded; on mobile to the slide-in overlay.
 * The imperative handle exposes `collapse`/`expand`/`toggle`/`isCollapsed`.
 *
 * @summary App scaffold with resizable left/right/top/bottom panels on desktop that
 * become panels or drawers on mobile.
 */
export const ResizableLayout = forwardRef<ResizableLayoutHandle, ResizableLayoutProps>(
  function ResizableLayout(
    {
      left,
      right,
      top,
      bottom,
      leftOpen = true,
      onLeftOpenChange,
      rightOpen = true,
      onRightOpenChange,
      topOpen = true,
      onTopOpenChange,
      bottomOpen = true,
      onBottomOpenChange,
      children,
      className,
      autoSaveId,
      showCollapseButtons = true,
      desktopBreakpoint = 768,
      animate = true,
      slideDuration = DEFAULT_SLIDE_MS,
    },
    ref,
  ) {
    const isDesktop = useMinWidth(desktopBreakpoint);
    const reducedMotion = useReducedMotion();
    const motion = animate && !reducedMotion;
    const leftPanel = useRef<ImperativePanelHandle>(null);
    const rightPanel = useRef<ImperativePanelHandle>(null);
    const topPanel = useRef<ImperativePanelHandle>(null);
    const bottomPanel = useRef<ImperativePanelHandle>(null);
    const rootRef = useRef<HTMLDivElement>(null);
    const rootBox = useElementSize(rootRef);
    /** Sides that have been open at least once — see the expand() seeding below. */
    const everOpened = useRef<Partial<Record<DrawerSide, boolean>>>({});

    /**
     * react-resizable-panels sizes in percent, but a collapsed strip is a
     * pixel thing (a 36px tab bar). Convert against the live layout box.
     */
    const collapsedPct = (side: DrawerSide, config?: ResizableDrawerConfig) => {
      const px = config?.collapsedSize;
      if (!px) return 0;
      const axis = isHorizontal(side) ? rootBox.width : rootBox.height;
      if (!axis) return 0;
      return Math.min(100, (px / axis) * 100);
    };

    const openBySide = { left: leftOpen, right: rightOpen, top: topOpen, bottom: bottomOpen };
    const panelBySide = { left: leftPanel, right: rightPanel, top: topPanel, bottom: bottomPanel };
    const configBySide = { left, right, top, bottom };

    const onChange = useCallback(
      (side: DrawerSide, open: boolean) => {
        (
          {
            left: onLeftOpenChange,
            right: onRightOpenChange,
            top: onTopOpenChange,
            bottom: onBottomOpenChange,
          }[side]
        )?.(open);
      },
      [onLeftOpenChange, onRightOpenChange, onTopOpenChange, onBottomOpenChange],
    );

    // ---- Desktop slide -------------------------------------------------------
    // react-resizable-panels sizes each panel with an inline `flex-grow`; a
    // transition on it moves the panels. A sliding side's content is pinned at
    // its open width against the outer edge for the length of the slide, so it
    // moves out past the screen edge instead of being squeezed.
    /** Armed one frame after the desktop group mounts: a restored layout never animates. */
    const [armed, setArmed] = useState(false);
    useEffect(() => {
      if (!isDesktop || typeof requestAnimationFrame === 'undefined') return;
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setArmed(true));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
        setArmed(false);
      };
    }, [isDesktop]);
    /** A handle is being dragged: sizes follow the pointer, never a transition. */
    const [dragging, setDragging] = useState(false);
    const draggingRef = useRef(false);
    const onDragging = useCallback((d: boolean) => {
      draggingRef.current = d;
      setDragging(d);
    }, []);
    /** The open size (px, along its axis) each sliding side's content is pinned at. */
    const [sliding, setSliding] = useState<Partial<Record<DrawerSide, number>>>({});
    const slidingRef = useRef(sliding);
    slidingRef.current = sliding;
    const slideTimers = useRef<Partial<Record<DrawerSide, ReturnType<typeof setTimeout>>>>({});
    useEffect(() => {
      const timers = slideTimers.current;
      return () => Object.values(timers).forEach((t) => t && clearTimeout(t));
    }, []);
    /** Each side's last open size, px — what a slide pins its content at. */
    const openPx = useRef<Partial<Record<DrawerSide, number>>>({});
    const openRef = useRef(openBySide);
    openRef.current = openBySide;
    const frameObserver = useRef<ResizeObserver | null>(null);
    const frameSide = useRef(new Map<Element, DrawerSide>());
    const observeFrame = useCallback((side: DrawerSide, el: HTMLDivElement | null) => {
      if (typeof ResizeObserver === 'undefined') return;
      if (!frameObserver.current) {
        frameObserver.current = new ResizeObserver((entries) => {
          for (const entry of entries) {
            const s = frameSide.current.get(entry.target);
            if (!s || !openRef.current[s] || slidingRef.current[s] !== undefined) continue;
            const r = entry.contentRect;
            const px = isHorizontal(s) ? r.width : r.height;
            if (px > 1) openPx.current[s] = px;
          }
        });
      }
      for (const [node, s] of frameSide.current) {
        if (s === side && node !== el) {
          frameObserver.current.unobserve(node);
          frameSide.current.delete(node);
        }
      }
      if (el && !frameSide.current.has(el)) {
        frameSide.current.set(el, side);
        frameObserver.current.observe(el);
      }
    }, []);
    useEffect(() => () => frameObserver.current?.disconnect(), []);
    const slideOn = isDesktop && motion && armed;
    const prevOpen = useRef<Partial<Record<DrawerSide, boolean>>>({});

    // Keep each collapsible panel in sync with its controlled `open` prop.
    useEffect(() => {
      (['left', 'right', 'top', 'bottom'] as const).forEach((side) => {
        const p = panelBySide[side].current;
        const config = configBySide[side];
        const was = prevOpen.current[side];
        prevOpen.current[side] = openBySide[side];
        if (!isDesktop || !p || !config) return;
        // An open/close (not a drag, not the first sync) slides: pin the
        // content at its open size until the panels have moved.
        if (slideOn && was !== undefined && was !== openBySide[side] && !draggingRef.current) {
          const axis = isHorizontal(side) ? rootBox.width : rootBox.height;
          const px =
            openPx.current[side] ?? ((config.defaultSize ?? DEFAULT_SIZE[side]) / 100) * axis;
          if (px > 1 && !config.collapsedSize) {
            setSliding((s) => ({ ...s, [side]: px }));
            const timer = slideTimers.current[side];
            if (timer) clearTimeout(timer);
            slideTimers.current[side] = setTimeout(() => {
              setSliding(({ [side]: _done, ...rest }) => rest);
            }, slideDuration + 60);
          }
        }
        if (openBySide[side]) {
          // `expand()` restores the size the panel had before it collapsed — but
          // a panel that mounted collapsed has no such size and would open at
          // `minSize`. Seed that first expand with the configured default; after
          // that, let the panel's own memory win (a deliberately small drag must
          // survive a close/open round-trip).
          if (p.isCollapsed()) {
            p.expand(everOpened.current[side] ? undefined : (config.defaultSize ?? DEFAULT_SIZE[side]));
          }
          everOpened.current[side] = true;
          return;
        }
        // Collapsed: re-collapse whenever the strip's percentage has drifted
        // from its pixel size (first measure, viewport resize) — `collapse()`
        // is the only way to land below `minSize`, and no-ops when already there.
        const pct = collapsedPct(side, config);
        if (p.isExpanded() || Math.abs(p.getSize() - pct) > 0.05) p.collapse();
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
      isDesktop,
      left,
      right,
      top,
      bottom,
      leftOpen,
      rightOpen,
      topOpen,
      bottomOpen,
      rootBox.width,
      rootBox.height,
    ]);

    useImperativeHandle(
      ref,
      () => {
        const panelFor = (s: DrawerSide) => panelBySide[s].current;
        const isCollapsed = (s: DrawerSide) => {
          if (isDesktop) return panelFor(s)?.isCollapsed() ?? true;
          return !openBySide[s];
        };
        return {
          collapse: (s) => {
            panelFor(s)?.collapse();
            onChange(s, false);
          },
          expand: (s) => {
            panelFor(s)?.expand();
            onChange(s, true);
          },
          toggle: (s) => onChange(s, isCollapsed(s)),
          isCollapsed,
        };
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [isDesktop, leftOpen, rightOpen, topOpen, bottomOpen, onChange],
    );

    /** One stable ref callback per side, so a re-render doesn't re-observe its frame. */
    const frameRefs = useRef<Record<DrawerSide, (el: HTMLDivElement | null) => void> | null>(null);
    if (!frameRefs.current) {
      frameRefs.current = {
        left: (el) => observeFrame('left', el),
        right: (el) => observeFrame('right', el),
        top: (el) => observeFrame('top', el),
        bottom: (el) => observeFrame('bottom', el),
      };
    }

    /** Every desktop panel's size moves on an open/close — not while a handle drags. */
    const panelStyle: CSSProperties | undefined =
      slideOn && !dragging ? { transition: `flex-grow ${slideDuration}ms ${SLIDE_EASE}` } : undefined;

    /**
     * A desktop side's body: a frame filling the panel, the content inside it
     * pinned at the side's open size against the outer edge while it slides.
     */
    const sideBody = (side: DrawerSide, config: ResizableDrawerConfig) => {
      const px = sliding[side];
      const horizontal = isHorizontal(side);
      const size = px === undefined ? '100%' : `${px}px`;
      return (
        <div ref={frameRefs.current![side]} className="relative min-h-0 min-w-0 flex-1 overflow-hidden">
          <div
            className={cn(
              'absolute flex min-h-0 min-w-0 flex-col',
              horizontal ? 'inset-y-0' : 'inset-x-0',
              PIN_EDGE[side],
            )}
            style={horizontal ? { width: size } : { height: size }}
          >
            {config.content}
          </div>
        </div>
      );
    };

    /** The floating way back into each closed side that asked for one. */
    const reopenButtons = (['left', 'right'] as const).map((side) => {
      const config = configBySide[side];
      if (!config?.reopenButton) return null;
      return (
        <ReopenButton
          key={side}
          side={side}
          options={config.reopenButton}
          open={openBySide[side]}
          onOpen={() => onChange(side, true)}
          motion={motion}
          delay={slideDuration}
        />
      );
    });

    // ---- Mobile: per-side overlay drawer or in-flow split panel -------------
    if (!isDesktop) {
      const mobileSide = (side: DrawerSide) => {
        const config = configBySide[side];
        if (!config) return null;
        const props = {
          side,
          config,
          open: openBySide[side],
          onOpenChange: (o: boolean) => onChange(side, o),
        };
        return (config.mobileMode ?? 'drawer') === 'panel' ? (
          <MobilePanel {...props} autoSaveId={autoSaveId} />
        ) : (
          <MobileDrawer {...props} duration={slideDuration} />
        );
      };

      return (
        <div className={cn('relative flex h-full w-full min-h-0 flex-col overflow-hidden', className)}>
          {mobileSide('top')}
          <div className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden">
            {mobileSide('left')}
            <div className="relative grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1 overflow-hidden">
              {children}
              {reopenButtons}
            </div>
            {mobileSide('right')}
          </div>
          {mobileSide('bottom')}
        </div>
      );
    }

    // ---- Desktop: resizable panels -----------------------------------------
    const horizontalGroup = (
      <PanelGroup
        direction="horizontal"
        autoSaveId={autoSaveId}
        className="h-full w-full min-h-0"
      >
        {left && (
          <>
            <Panel
              ref={leftPanel}
              order={1}
              collapsible
              collapsedSize={collapsedPct('left', left)}
              defaultSize={leftOpen ? (left.defaultSize ?? 20) : collapsedPct('left', left)}
              minSize={left.minSize ?? 12}
              maxSize={left.maxSize ?? 40}
              onCollapse={() => onChange('left', false)}
              onExpand={() => onChange('left', true)}
              style={panelStyle}
              className={cn('flex min-h-0 flex-col overflow-hidden', left.className)}
            >
              {sideBody('left', left)}
            </Panel>
            <ResizeHandle
              side="left"
              showButton={showCollapseButtons && !left.reopenButton}
              onDragging={onDragging}
              onToggle={() => onChange('left', !leftOpen)}
              open={leftOpen}
            />
          </>
        )}

        <Panel
          order={2}
          minSize={30}
          style={panelStyle}
          className="relative grid min-h-0 min-w-0 grid-cols-1 grid-rows-1 overflow-hidden"
        >
          {children}
          {reopenButtons}
        </Panel>

        {right && (
          <>
            <ResizeHandle
              side="right"
              showButton={showCollapseButtons && !right.reopenButton}
              onDragging={onDragging}
              onToggle={() => onChange('right', !rightOpen)}
              open={rightOpen}
            />
            <Panel
              ref={rightPanel}
              order={3}
              collapsible
              collapsedSize={collapsedPct('right', right)}
              defaultSize={rightOpen ? (right.defaultSize ?? 22) : collapsedPct('right', right)}
              minSize={right.minSize ?? 12}
              maxSize={right.maxSize ?? 45}
              onCollapse={() => onChange('right', false)}
              onExpand={() => onChange('right', true)}
              style={panelStyle}
              className={cn('flex min-h-0 flex-col overflow-hidden', right.className)}
            >
              {sideBody('right', right)}
            </Panel>
          </>
        )}
      </PanelGroup>
    );

    if (!top && !bottom) {
      return (
        <div ref={rootRef} className={cn('h-full w-full min-h-0', className)}>
          {horizontalGroup}
        </div>
      );
    }

    return (
      // The wrapper's box is what `collapsedSize` pixels are measured against.
      <div ref={rootRef} className={cn('h-full w-full min-h-0', className)}>
        <PanelGroup
          direction="vertical"
          autoSaveId={autoSaveId ? `${autoSaveId}:vertical` : undefined}
          className="h-full w-full min-h-0"
        >
        {top && (
          <>
            <Panel
              ref={topPanel}
              order={1}
              collapsible
              collapsedSize={collapsedPct('top', top)}
              defaultSize={topOpen ? (top.defaultSize ?? 30) : collapsedPct('top', top)}
              minSize={top.minSize ?? 12}
              maxSize={top.maxSize ?? 60}
              onCollapse={() => onChange('top', false)}
              onExpand={() => onChange('top', true)}
              style={panelStyle}
              className={cn('flex min-h-0 flex-col overflow-hidden', top.className)}
            >
              {sideBody('top', top)}
            </Panel>
            <ResizeHandle
              side="top"
              showButton={showCollapseButtons && !top.reopenButton}
              onDragging={onDragging}
              onToggle={() => onChange('top', !topOpen)}
              open={topOpen}
            />
          </>
        )}

        <Panel order={2} minSize={20} style={panelStyle} className="relative min-h-0 w-full overflow-hidden">
          {horizontalGroup}
        </Panel>

        {bottom && (
          <>
            <ResizeHandle
              side="bottom"
              showButton={showCollapseButtons && !bottom.reopenButton}
              onDragging={onDragging}
              onToggle={() => onChange('bottom', !bottomOpen)}
              open={bottomOpen}
            />
            <Panel
              ref={bottomPanel}
              order={3}
              collapsible
              collapsedSize={collapsedPct('bottom', bottom)}
              defaultSize={bottomOpen ? (bottom.defaultSize ?? 30) : collapsedPct('bottom', bottom)}
              minSize={bottom.minSize ?? 12}
              maxSize={bottom.maxSize ?? 60}
              onCollapse={() => onChange('bottom', false)}
              onExpand={() => onChange('bottom', true)}
              style={panelStyle}
              className={cn('flex min-h-0 flex-col overflow-hidden', bottom.className)}
            >
              {sideBody('bottom', bottom)}
            </Panel>
          </>
        )}
        </PanelGroup>
      </div>
    );
  },
);

/** Which edge a sliding side's content is pinned to: the screen edge it leaves by. */
const PIN_EDGE: Record<DrawerSide, string> = {
  left: 'right-0',
  right: 'left-0',
  top: 'bottom-0',
  bottom: 'top-0',
};

/**
 * The round button a closed side leaves floating in the center's top corner.
 * It always stays mounted: shown, it comes in from the screen edge once the
 * drawer has slid out (`delay`); hidden, it leaves by that edge right away,
 * as the drawer comes back over it.
 */
function ReopenButton({
  side,
  options,
  open,
  onOpen,
  motion,
  delay,
}: {
  side: 'left' | 'right';
  options: boolean | ReopenButtonConfig;
  open: boolean;
  onOpen: () => void;
  motion: boolean;
  delay: number;
}) {
  const opts = typeof options === 'object' ? options : {};
  const Icon = side === 'left' ? PanelLeftOpen : PanelRightOpen;
  const title = opts.title ?? 'Open panel';
  const shown = !open;
  const away = side === 'left' ? 'translateX(calc(-100% - 1rem))' : 'translateX(calc(100% + 1rem))';
  const transition = !motion
    ? 'none'
    : shown
      ? `transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1) ${delay}ms, opacity 200ms ease-out ${delay}ms`
      : 'transform 160ms ease-in, opacity 120ms ease-in';
  return (
    <button
      type="button"
      onClick={onOpen}
      title={title}
      aria-label={title}
      aria-hidden={shown ? undefined : true}
      tabIndex={shown ? undefined : -1}
      data-reopen={side}
      data-state={shown ? 'shown' : 'hidden'}
      style={{
        transform: shown ? 'none' : away,
        opacity: shown ? 1 : 0,
        pointerEvents: shown ? undefined : 'none',
        transition,
      }}
      className={cn(
        'absolute top-2 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-md hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        side === 'left' ? 'left-2' : 'right-2',
        opts.className,
      )}
    >
      {opts.icon ?? <Icon className="h-4 w-4" />}
    </button>
  );
}

/** A draggable divider with an optional collapse/expand toggle button. */
function ResizeHandle({
  side,
  showButton,
  onToggle,
  open,
  onDragging,
}: {
  side: DrawerSide;
  showButton: boolean;
  onToggle: () => void;
  open: boolean;
  onDragging?: (dragging: boolean) => void;
}) {
  // Which way the chevron points to "put the drawer away".
  const collapseIcons: Record<DrawerSide, typeof ChevronLeft> = {
    left: ChevronLeft,
    right: ChevronRight,
    top: ChevronUp,
    bottom: ChevronDown,
  };
  const expandIcons: Record<DrawerSide, typeof ChevronLeft> = {
    left: ChevronRight,
    right: ChevronLeft,
    top: ChevronDown,
    bottom: ChevronUp,
  };
  const Icon = open ? collapseIcons[side] : expandIcons[side];
  const horizontal = isHorizontal(side);

  return (
    <PanelResizeHandle
      onDragging={onDragging}
      className={cn(
        'group relative bg-border transition-colors hover:bg-primary/50 data-[resize-handle-state=drag]:bg-primary',
        horizontal ? 'w-px' : 'h-px',
      )}
    >
      {/* widen the hit area without taking layout width/height */}
      <div
        className={cn(
          'absolute z-10',
          horizontal ? 'inset-y-0 -left-1 -right-1' : 'inset-x-0 -top-1 -bottom-1',
        )}
      />
      {showButton && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          title={open ? 'Collapse' : 'Expand'}
          className={cn(
            'absolute z-20 flex items-center justify-center rounded-sm border border-border bg-card text-muted-foreground opacity-0 shadow-sm transition-opacity hover:text-foreground group-hover:opacity-100',
            horizontal
              ? cn('top-1/2 h-8 w-4 -translate-y-1/2', side === 'left' ? '-left-2' : '-right-2')
              : cn('left-1/2 h-4 w-8 -translate-x-1/2', side === 'top' ? '-top-2' : '-bottom-2'),
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </button>
      )}
    </PanelResizeHandle>
  );
}

/** Smallest size a resized mobile panel can be dragged to, px. */
const MOBILE_PANEL_MIN = 48;
/** Room the center must keep when a mobile panel is dragged larger, px. */
const MOBILE_CENTER_MIN = 96;

function loadMobileSize(key: string | null): number | null {
  if (!key || typeof window === 'undefined') return null;
  try {
    const n = Number(localStorage.getItem(key));
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/**
 * An in-flow mobile side that splits the screen with the center instead of
 * overlaying it — no backdrop, so the center stays interactive. Closing it
 * shrinks it to `mobileCollapsedSize` (0 by default) rather than sliding it
 * off-screen; the content stays mounted either way, so a composer keeps its
 * draft across a collapse.
 *
 * Unless `mobileResizable` is false, the inner edge carries a grip the user can
 * drag to resize the panel; the dragged size then overrides
 * `mobileWidth`/`mobileHeight` and persists per side under the layout's
 * `autoSaveId`.
 */
function MobilePanel({
  side,
  config,
  open,
  autoSaveId,
}: {
  side: DrawerSide;
  config: ResizableDrawerConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  autoSaveId?: string;
}) {
  const horizontal = isHorizontal(side);
  const asideRef = useRef<HTMLElement>(null);
  const storageKey = autoSaveId ? `${autoSaveId}:mobile:${side}` : null;
  const [customSize, setCustomSize] = useState<number | null>(() => loadMobileSize(storageKey));
  const [dragging, setDragging] = useState(false);

  const resizable = config.mobileResizable ?? true;
  const size = open
    ? resizable && customSize !== null
      ? `${customSize}px`
      : openSize(side, config)
    : css(config.mobileCollapsedSize ?? 0);

  const startResize = (e: ReactPointerEvent) => {
    const el = asideRef.current;
    if (!el) return;
    e.preventDefault();
    const rect = el.getBoundingClientRect();
    const startSize = horizontal ? rect.width : rect.height;
    const startPos = horizontal ? e.clientX : e.clientY;
    // Grow direction: dragging the inner edge away from the panel's own edge.
    const sign = side === 'left' || side === 'top' ? 1 : -1;
    const parent = el.parentElement?.getBoundingClientRect();
    const max = Math.max(
      MOBILE_PANEL_MIN,
      (parent ? (horizontal ? parent.width : parent.height) : startSize) - MOBILE_CENTER_MIN,
    );

    let latest = startSize;
    const onMove = (ev: PointerEvent) => {
      const d = ((horizontal ? ev.clientX : ev.clientY) - startPos) * sign;
      latest = Math.min(max, Math.max(MOBILE_PANEL_MIN, startSize + d));
      setCustomSize(latest);
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setDragging(false);
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, String(Math.round(latest)));
        } catch {
          /* ignore */
        }
      }
    };
    setDragging(true);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const grip = open && resizable && (
    <div
      onPointerDown={startResize}
      role="separator"
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      className={cn(
        'z-10 flex shrink-0 touch-none select-none items-center justify-center',
        horizontal
          ? cn('absolute inset-y-0 w-4 cursor-ew-resize', side === 'left' ? 'right-0' : 'left-0')
          : 'h-3.5 w-full cursor-ns-resize',
      )}
    >
      <div
        className={cn(
          'rounded-full bg-border transition-colors',
          dragging && 'bg-primary',
          horizontal ? 'h-8 w-1' : 'h-1 w-8',
        )}
      />
    </div>
  );

  return (
    <aside
      ref={asideRef}
      style={horizontal ? { width: size, maxWidth: '100%' } : { height: size, maxHeight: '100%' }}
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden bg-card',
        !dragging && 'transition-[width,height] duration-200',
        side === 'left' && 'border-r border-border',
        side === 'right' && 'border-l border-border',
        side === 'top' && 'border-b border-border',
        side === 'bottom' && 'border-t border-border',
        config.className,
      )}
    >
      {side === 'bottom' && grip}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {config.content}
      </div>
      {side !== 'bottom' && !horizontal && grip}
      {horizontal && grip}
    </aside>
  );
}

/** A fixed, swipeable slide-in drawer used on mobile viewports. */
function MobileDrawer({
  side,
  config,
  open,
  onOpenChange,
  duration = DEFAULT_SLIDE_MS,
}: {
  side: DrawerSide;
  config: ResizableDrawerConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  duration?: number;
}) {
  const horizontal = isHorizontal(side);
  const touchPos = useRef<number | null>(null);
  const edgePos = useRef<number | null>(null);
  const swipeClose = config.swipeToClose ?? true;

  const clientPos = (e: TouchEvent) =>
    horizontal ? e.touches[0].clientX : e.touches[0].clientY;

  return (
    <>
      {/* backdrop */}
      <div
        onClick={() => onOpenChange(false)}
        style={{ transitionDuration: `${duration}ms` }}
        className={cn(
          'fixed inset-0 z-30 bg-black/50 transition-opacity',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      {/* off-screen edge zone that opens the drawer on an inward swipe */}
      {config.edgeSwipeToOpen && !open && (
        <div
          className={cn(
            'fixed z-20',
            horizontal
              ? cn('inset-y-0 w-4', side === 'left' ? 'left-0' : 'right-0')
              : cn('inset-x-0 h-4', side === 'top' ? 'top-0' : 'bottom-0'),
          )}
          onTouchStart={(e) => (edgePos.current = clientPos(e))}
          onTouchMove={(e) => {
            if (edgePos.current === null) return;
            const d = clientPos(e) - edgePos.current;
            const opens =
              (side === 'left' && d > 50) ||
              (side === 'right' && d < -50) ||
              (side === 'top' && d > 50) ||
              (side === 'bottom' && d < -50);
            if (opens) {
              onOpenChange(true);
              edgePos.current = null;
            }
          }}
          onTouchEnd={() => (edgePos.current = null)}
        />
      )}

      <aside
        style={{ ...sizeStyle(side, config), transition: `transform ${duration}ms ${SLIDE_EASE}` }}
        onTouchStart={(e) => swipeClose && (touchPos.current = clientPos(e))}
        onTouchMove={(e) => {
          if (!swipeClose || touchPos.current === null) return;
          const d = clientPos(e) - touchPos.current;
          const closes =
            (side === 'left' && d < -60) ||
            (side === 'right' && d > 60) ||
            (side === 'top' && d < -60) ||
            (side === 'bottom' && d > 60);
          if (closes) {
            onOpenChange(false);
            touchPos.current = null;
          }
        }}
        onTouchEnd={() => (touchPos.current = null)}
        className={cn(
          'fixed z-40 flex flex-col bg-card',
          horizontal ? 'inset-y-0' : 'inset-x-0',
          side === 'left' && 'left-0 border-r border-border',
          side === 'right' && 'right-0 border-l border-border',
          side === 'top' && 'top-0 border-b border-border',
          side === 'bottom' && 'bottom-0 border-t border-border',
          open ? 'translate-x-0 translate-y-0' : cn(closedTransform(side), 'pointer-events-none'),
          config.className,
        )}
      >
        {config.content}
      </aside>
    </>
  );
}

function closedTransform(side: DrawerSide): string {
  switch (side) {
    case 'left':
      return '-translate-x-full';
    case 'right':
      return 'translate-x-full';
    case 'top':
      return '-translate-y-full';
    case 'bottom':
      return 'translate-y-full';
  }
}
