import { useEffect, useRef, useState, type Key, type ReactNode } from 'react';
import { HashRouter, Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Circle,
  Copy,
  Cpu,
  FileText,
  Grid3x3,
  Hand,
  Inbox,
  Layers,
  MoreVertical,
  MousePointer2,
  PenTool,
  Pencil,
  Play,
  Plus,
  Redo2,
  Save,
  Settings2,
  Square,
  Star,
  Terminal,
  Trash2,
  Type,
  Undo2,
  ZoomIn,
  ZoomOut,
  icons as lucideIcons,
} from 'lucide-react';
import {
  AudioPlayer,
  extractPeaks,
  Badge,
  Banner,
  Button,
  Changelog,
  type ChangelogEntry,
  NewVersionToast,
  useChangelog,
  Checkbox,
  Collection,
  type CollectionView,
  CopyButton,
  DataTable,
  type DataTableColumn,
  Dock,
  DockProvider,
  DropZone,
  EmptyState,
  Field,
  FileEditor,
  FloatingPanel,
  FuzzyList,
  GlobalSearch,
  IframePreview,
  ImageViewerProvider,
  useImageViewer,
  Input,
  Modal,
  ModalProvider,
  Tooltip,
  Popover,
  PopConfirm,
  PageLock,
  PatternPad,
  pageLock,
  Menu,
  ContextMenu,
  type MenuEntry,
  Nav2DProvider,
  Nav2DItem,
  useNav2D,
  CharRoll,
  ColorPicker,
  CurveEditor,
  DEFAULT_UNSEND_CURVE,
  EASINGS,
  curveFromEasing,
  easingToCss,
  InspectorPanel,
  InspectorRow,
  InspectorSection,
  PhonePreview,
  Progress,
  ProgressiveBash,
  type BashEntry,
  type ProgressiveBashHandle,
  ProgressiveImage,
  ProgressiveList,
  ProgressiveTable,
  ProgressiveText,
  ProgressiveTimelineSlot,
  useProgressiveSlot,
  Radio,
  RadioGroup,
  RelativeTime,
  ResizableLayout,
  type ResizableLayoutHandle,
  SearchInput,
  Select,
  TagFilter,
  IconPicker,
  Skeleton,
  SkeletonText,
  Slider,
  SplitView,
  Spinner,
  Switch,
  Sparkline,
  StatRow,
  StatTile,
  StatusBadge,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  BottomNav,
  Breadcrumbs,
  Pagination,
  Textarea,
  ThemeToggle,
  ToastProvider,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  EditorStage,
  ViewableImage,
  VirtualList,
  AnimatedList,
  HoldEditable,
  cn,
  fmtBytes,
  fmtCost,
  fmtDuration,
  fmtNum,
  relTime,
  useConfirm,
  useCopyToClipboard,
  useInfiniteScroll,
  useIsMobile,
  useLocalStorage,
  useLongPress,
  useModal,
  useSwipeDismiss,
  useTheme,
  useToast,
} from '@gabvdl/ui';
import type { EditorStageHandle, StageViewport, Tone } from '@gabvdl/ui';

import {
  AudioPlayerIcon,
  CnIcon,
  ButtonIcon,
  ChangelogIcon,
  BannerIcon,
  CharRollIcon,
  CheckboxIcon,
  CollectionIcon,
  CopyButtonIcon,
  DataTableIcon,
  DropZoneIcon,
  EmptyStateIcon,
  FieldIcon,
  FloatingPanelIcon,
  FormatIcon,
  FuzzyListIcon,
  GlobalSearchIcon,
  HoldEditableIcon,
  HooksIcon,
  IframePreviewIcon,
  ImageViewerIcon,
  InputIcon,
  ModalIcon,
  TooltipIcon,
  PopoverIcon,
  PopConfirmIcon,
  PageLockIcon,
  PatternPadIcon,
  Nav2DIcon,
  PhonePreviewIcon,
  PhoneKeyboardIcon,
  ProgressIcon,
  ProgressiveBashIcon,
  ProgressiveImageIcon,
  ProgressiveListIcon,
  ProgressiveTableIcon,
  ProgressiveTextIcon,
  ProgressiveTimelineIcon,
  RadioIcon,
  RelativeTimeIcon,
  ResizableLayoutIcon,
  RichInputIcon,
  SearchInputIcon,
  SelectIcon,
  TagFilterIcon,
  IconPickerIcon,
  PalettePickerIcon,
  SkeletonIcon,
  SliderIcon,
  SplitViewIcon,
  SpinnerIcon,
  SwitchIcon,
  StatTileIcon,
  SparklineIcon,
  StatusBadgeIcon,
  TextareaIcon,
  ThemeToggleIcon,
  ToastIcon,
  ViewableImageIcon,
  VirtualListIcon,
  AnimatedListIcon,
  ElementPickerIcon,
  TabsIcon,
  BottomNavIcon,
  BreadcrumbsIcon,
  PaginationIcon,
  MenuIcon,
  FileEditorIcon,
  ColorPickerIcon,
  CurveEditorIcon,
  ToolbarIcon,
  InspectorPanelIcon,
  EditorStageIcon,
} from './icons';
import pkg from '@gabvdl/ui/package.json';
import { SandpackProvider, SandpackCodeEditor, type SandpackTheme } from '@codesandbox/sandpack-react';
import { RichInputPage } from './pages/RichInputPage';
import { ElementPickerPage } from './pages/ElementPickerPage';
import { PalettePickerPage } from './pages/PalettePickerPage';
import { PhoneKeyboardPage } from './pages/PhoneKeyboardPage';
import { StartPage } from './pages/StartPage';
import { ThemingPage } from './pages/ThemingPage';
import { ChangelogDocPage } from './pages/ChangelogPage';
import { DemosIndexPage } from './pages/demos/DemosIndexPage';
import { ChatDemoPage } from './pages/demos/ChatDemoPage';
import { SearchDemoPage } from './pages/demos/SearchDemoPage';
import { JobsDemoPage } from './pages/demos/JobsDemoPage';
import { MailDemoPage } from './pages/demos/MailDemoPage';
import { fullUrl, nodes, specimenFulls, specimens, storyReel, thumbUrl, type Node } from './data';
import { loadSearchIndex, type IndexEntry } from './search';
import { HomePhone, type PhoneGroupData } from './home-phone';
import { ComponentPhoneRail } from './phone-rail';

/** Always the published package's version — read from its package.json at build time. */
const VERSION = pkg.version;
const REPO = 'https://gitea.lab.gabvdl.xyz/gabrielvidal/design-system';

/* ─── Groups ──────────────────────────────────────────────────────────────── */
const GROUPS = [
  'Media',
  'Data display',
  'Navigation',
  'Inputs',
  'Animation',
  'Feedback',
  'Layout',
  'Editor',
  'Hooks',
  'Utilities',
] as const;
type Group = (typeof GROUPS)[number];

const GROUP_OF: Record<string, Group> = {
  'image-viewer': 'Media',
  'viewable-image': 'Media',
  'progressive-image': 'Media',
  'split-view': 'Media',
  'audio-player': 'Media',
  'fuzzy-list': 'Data display',
  'global-search': 'Navigation',
  'virtual-list': 'Data display',
  collection: 'Data display',
  'progressive-table': 'Data display',
  'data-table': 'Data display',
  'stat-tile': 'Data display',
  sparkline: 'Data display',
  progress: 'Data display',
  'status-badge': 'Data display',
  'relative-time': 'Data display',
  'nav-2d': 'Navigation',
  tabs: 'Navigation',
  'bottom-nav': 'Navigation',
  breadcrumbs: 'Navigation',
  pagination: 'Navigation',
  menu: 'Navigation',
  button: 'Inputs',
  input: 'Inputs',
  textarea: 'Inputs',
  field: 'Inputs',
  'rich-input': 'Inputs',
  'search-input': 'Inputs',
  'tag-filter': 'Inputs',
  'drop-zone': 'Inputs',
  select: 'Inputs',
  switch: 'Inputs',
  checkbox: 'Inputs',
  radio: 'Inputs',
  slider: 'Inputs',
  'copy-button': 'Inputs',
  'element-picker': 'Inputs',
  'icon-picker': 'Inputs',
  'palette-picker': 'Inputs',
  'file-editor': 'Inputs',
  'char-roll': 'Animation',
  'animated-list': 'Animation',
  'hold-editable': 'Animation',
  'progressive-text': 'Animation',
  'progressive-list': 'Animation',
  'progressive-bash': 'Animation',
  'progressive-timeline': 'Animation',
  changelog: 'Feedback',
  toast: 'Feedback',
  banner: 'Feedback',
  spinner: 'Feedback',
  skeleton: 'Feedback',
  'empty-state': 'Feedback',
  tooltip: 'Feedback',
  popover: 'Feedback',
  'pop-confirm': 'Feedback',
  'page-lock': 'Layout',
  'pattern-pad': 'Inputs',
  'phone-preview': 'Layout',
  'phone-keyboard': 'Inputs',
  'iframe-preview': 'Layout',
  'floating-panel': 'Layout',
  'resizable-layout': 'Layout',
  modal: 'Layout',
  toolbar: 'Editor',
  'inspector-panel': 'Editor',
  'editor-stage': 'Editor',
  'color-picker': 'Editor',
  'curve-editor': 'Editor',
  hooks: 'Hooks',
  cn: 'Utilities',
  theme: 'Utilities',
  format: 'Utilities',
};

const GROUP_BLURB: Record<Group, string> = {
  Media: 'Images — a full-screen viewer, click-to-open thumbnails, and lazy blur-up loading.',
  'Data display': 'Windowed, searchable and reveal-animated lists and tables for large datasets.',
  Navigation:
    'Getting around — tabbed panels, a Cmd-K palette over a generated index, joystick-driven selection over a 2-D field, ancestor trails and page-number navigation.',
  Inputs: 'Form primitives, the batteries-included composer, and the file/search/copy controls around them.',
  Animation: 'Typewriter text and staggered reveals that share one timeline.',
  Feedback: 'What the app says back — toasts, banners, spinners, skeletons, empty states, release notes.',
  Layout: 'Device frames, scaffolding, and the modal every project re-implements.',
  Editor:
    'The primitives online editors share — a zoom/pan stage, toolbars, inspector panels, a real colour picker.',
  Hooks: 'The headless half: gestures, storage, media queries, clipboard, intersection.',
  Utilities: 'Class names, theming and the formatters shared across the lab.',
};

/* ─── Library source, imported raw for the "copy full source" IDE tab ──────── */
const RAW = import.meta.glob('../../../packages/ui/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const SOURCE_FILE: Record<string, string> = {
  'image-viewer': 'image-viewer.tsx',
  'viewable-image': 'viewable-image.tsx',
  'progressive-image': 'progressive-image.tsx',
  'split-view': 'split-view.tsx',
  'audio-player': 'audio-player.tsx',
  'fuzzy-list': 'fuzzy-list.tsx',
  'global-search': 'global-search.tsx',
  'virtual-list': 'virtual-list.tsx',
  'animated-list': 'animated-list.tsx',
  'hold-editable': 'hold-editable.tsx',
  collection: 'collection.tsx',
  'progressive-text': 'progressive-text.tsx',
  'progressive-list': 'progressive-list.tsx',
  'progressive-table': 'progressive-table.tsx',
  'progressive-bash': 'progressive-bash.tsx',
  'progressive-timeline': 'progressive-timeline.tsx',
  changelog: 'changelog.tsx',
  'phone-preview': 'phone-preview.tsx',
  'phone-keyboard': 'phone-keyboard.tsx',
  'iframe-preview': 'iframe-preview.tsx',
  'floating-panel': 'floating-panel.tsx',
  'resizable-layout': 'resizable-layout.tsx',
  'nav-2d': 'nav-2d.tsx',
  tabs: 'tabs.tsx',
  'bottom-nav': 'bottom-nav.tsx',
  breadcrumbs: 'breadcrumbs.tsx',
  pagination: 'pagination.tsx',
  menu: 'menu.tsx',
  button: 'button.tsx',
  input: 'input.tsx',
  textarea: 'textarea.tsx',
  field: 'field.tsx',
  select: 'select.tsx',
  switch: 'switch.tsx',
  checkbox: 'checkbox.tsx',
  radio: 'radio.tsx',
  slider: 'slider.tsx',
  'rich-input': 'rich-input.tsx',
  cn: 'utils.ts',
  toast: 'toast.tsx',
  banner: 'banner.tsx',
  modal: 'modal.tsx',
  tooltip: 'tooltip.tsx',
  popover: 'popover.tsx',
  'pop-confirm': 'pop-confirm.tsx',
  'page-lock': 'page-lock.tsx',
  'pattern-pad': 'pattern-pad.tsx',
  spinner: 'spinner.tsx',
  skeleton: 'skeleton.tsx',
  'empty-state': 'empty-state.tsx',
  'status-badge': 'status-badge.tsx',
  'data-table': 'data-table.tsx',
  'stat-tile': 'stat-tile.tsx',
  sparkline: 'sparkline.tsx',
  progress: 'progress.tsx',
  'copy-button': 'copy-button.tsx',
  'element-picker': 'element-picker.tsx',
  'file-editor': 'file-editor.tsx',
  'drop-zone': 'drop-zone.tsx',
  'search-input': 'search-input.tsx',
  'tag-filter': 'tag-filter.tsx',
  'icon-picker': 'icon-picker.tsx',
  'palette-picker': 'palette-picker.tsx',
  'color-picker': 'color-picker.tsx',
  'curve-editor': 'curve-editor.tsx',
  toolbar: 'toolbar.tsx',
  'inspector-panel': 'inspector-panel.tsx',
  'editor-stage': 'editor-stage.tsx',
  'relative-time': 'relative-time.tsx',
  theme: 'theme.tsx',
  format: 'format.ts',
  hooks: 'use-overlay.ts',
};

function fullSource(id: string): string | undefined {
  const file = SOURCE_FILE[id];
  if (!file) return undefined;
  const key = Object.keys(RAW).find((k) => k.endsWith('/' + file));
  return key ? RAW[key] : undefined;
}

interface Entry {
  id: string;
  name: string;
  sig: string;
  tag: string;
  Icon: () => ReactNode;
  /** A single live demo (rendered by the generic component page). */
  Demo?: () => ReactNode;
  code?: string;
  /** A component that owns its whole page (multi-demo). Overrides Demo/code. */
  Page?: () => ReactNode;
}

const REGISTRY: Entry[] = [
  {
    id: 'image-viewer',
    name: 'ImageViewer',
    sig: 'ImageViewerProvider · useImageViewer',
    tag: 'context',
    Icon: ImageViewerIcon,
    Demo: ImageViewerDemo,
    code: `const { open } = useImageViewer()
open(urls, 0)                     // full-screen: zoom · pan · swipe
open([{ kind: 'video', src }, …]) // images and video, same overlay
open(media, { story: true })      // auto-advancing story + progress bar`,
  },
  {
    id: 'nav-2d',
    name: 'Nav2D',
    sig: 'Nav2DProvider · Nav2DItem · useNav2D',
    tag: 'context',
    Icon: Nav2DIcon,
    Demo: Nav2DDemo,
    code: `<Nav2DProvider>            {/* full-page capture blocker */}
  <Nav2DItem onActivate={fire}>
    <button>…</button>       {/* ← ringed when selected */}
  </Nav2DItem>
  {/* …more targets… */}
</Nav2DProvider>

// hold + drag = joystick → 2-D ray → preview → release commits
// single tap = select · double tap = activate`,
  },
  {
    id: 'viewable-image',
    name: 'ViewableImage',
    sig: '(images, index, full, thumb?, alt)',
    tag: 'media',
    Icon: ViewableImageIcon,
    Demo: ViewableImageDemo,
    code: `<ViewableImage
  images={urls} index={i}
  thumb={thumb} full={full} alt="…"
/>`,
  },
  {
    id: 'progressive-image',
    name: 'ProgressiveImage',
    sig: '(full, thumb?, alt)',
    tag: 'media',
    Icon: ProgressiveImageIcon,
    Demo: ProgressiveImageDemo,
    code: `<ProgressiveImage
  thumb={thumb} full={full} alt="…"
  className="aspect-square rounded-lg"
/>  // blur → full on scroll`,
  },
  {
    id: 'fuzzy-list',
    name: 'FuzzyList',
    sig: '<T>(items, keys, renderItem)',
    tag: 'data',
    Icon: FuzzyListIcon,
    Demo: FuzzyListDemo,
    code: `<FuzzyList
  items={nodes}
  keys={['name', 'host', 'desc']}
  getItemKey={(n) => n.name}
  debounce={400}                 // ms after the last keystroke; 0 = every keystroke
  smooth                         // glide rows as each keystroke re-ranks them
  renderItem={({ highlight }) => (
    <Row>
      <b>{highlight('name')}</b>
      <p>{highlight('desc', { snippet: true })}</p>
    </Row>
  )}
/>

// The query is quote-aware:
//   traefik            fuzzy
//   "traefik"          exact, case-insensitive substring
//   parser "utils.ts"  fuzzy 'parser' AND contains 'utils.ts'
// Exact and fuzzy hits are both highlighted. Typing stays instant —
// only the Fuse pass trails, by 'debounce' ms (default 400).`,
  },
  {
    id: 'global-search',
    name: 'GlobalSearch',
    sig: '<T>(items, keys, onSelect, searchKey?)',
    tag: 'palette',
    Icon: GlobalSearchIcon,
    Demo: GlobalSearchDemo,
    code: `<GlobalSearch
  searchKey="Ctrl+K"                 // "Mod+K" = ⌘ on Mac, Ctrl elsewhere · null = no shortcut
  items={loadSearchIndex}            // array, or a loader run on first open
  keys={['name', 'summary', 'props']}
  titleKey="name"
  descriptionKey="summary"
  badgeKey="kind"
  onSelect={(e) => navigate(e.route)}
/>

// Modal + FuzzyList (debounced, quote-aware) + VirtualList.
// The index above is generated at build time — a Vite plugin walks
// packages/ui/src with the TypeScript compiler API and writes
// public/search-index.json: one entry per component, hook, util AND prop.`,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    sig: '(value?, defaultValue?, onValueChange?, variant?, activation?, swipe?)',
    tag: 'navigation',
    Icon: TabsIcon,
    Demo: TabsDemo,
    code: `<Tabs defaultValue="logs" variant="underline">
  <TabsList aria-label="Job">
    <TabsTrigger value="logs" icon={<ScrollText />}>Logs</TabsTrigger>
    <TabsTrigger value="config" badge={<Badge>3</Badge>}>Config</TabsTrigger>
    <TabsTrigger value="raw" disabled>Raw</TabsTrigger>
  </TabsList>

  <TabsContent value="logs">…</TabsContent>
  <TabsContent value="config" keepMounted>…</TabsContent>
</Tabs>

// variant  underline · pill · segmented   (the indicator slides between tabs)
// swipe    flick the panel left/right on touch — axis-locked, so it never
//          hijacks a vertical scroll or a horizontally scrollable child
// the strip scrolls instead of wrapping · ← → Home End · roving tabindex
// activation="manual" moves focus without selecting (panels that fetch)`,
  },
  {
    id: 'breadcrumbs',
    name: 'Breadcrumbs',
    sig: '(items, maxItems?, separator?)',
    tag: 'navigation',
    Icon: BreadcrumbsIcon,
    Demo: BreadcrumbsDemo,
    code: `<Breadcrumbs
  items={[
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'design-system', href: '/projects/design-system' },
    { label: 'Breadcrumbs' },   // last item = current page, plain text
  ]}
/>

// more crumbs than maxItems (default 4 desktop / 3 phone)? the middle
// collapses behind a tappable "…" — first and last crumbs always stay put`,
  },
  {
    id: 'pagination',
    name: 'Pagination',
    sig: '(page, pageCount, onPageChange, siblingCount?)',
    tag: 'navigation',
    Icon: PaginationIcon,
    Demo: PaginationDemo,
    code: `<Pagination page={page} pageCount={24} onPageChange={setPage} />

// desktop: prev/next + numbers, collapsing "…" gaps around the current page
// phone:   numbers are too small to hit reliably — drops to a big-tap-target
//          "Prev · Page 7 of 24 · Next" strip instead`,
  },
  {
    id: 'menu',
    name: 'Menu',
    sig: '(trigger, items, side?, align?, sheet?) · ContextMenu(children, items, delay?)',
    tag: 'navigation',
    Icon: MenuIcon,
    Demo: MenuDemo,
    code: `<Menu
  trigger={<Button variant="outline" icon={<MoreVertical />} />}
  items={[
    { id: 'rename', label: 'Rename', icon: <Pencil /> },
    { id: 'star', label: 'Star', icon: <Star /> },
    { id: 'sep', type: 'separator' },
    { id: 'delete', label: 'Delete', icon: <Trash2 />, danger: true },
  ]}
/>

// arrow-key nav, separators, disabled/danger items — anchored panel on
// desktop, a bottom sheet on phones (same split as Select)

<ContextMenu items={items} label="Row actions">
  <TableRow />
</ContextMenu>

// right-click on desktop, long-press on touch — anchored at the pointer,
// clamped to the viewport, a bottom sheet on phones (a point anchor would
// fight a finger's own reach)`,
  },
  {
    id: 'bottom-nav',
    name: 'BottomNav',
    sig: '(links, selectedLink, center?, editable?, swipeNavigation?, floating?)',
    tag: 'navigation',
    Icon: BottomNavIcon,
    Demo: BottomNavDemo,
    code: `// the app's bottom bar: 3-5 destinations, the middle one raised
// into a bubble, an underline on the selected one. Routing-agnostic
// — an <a href> by default, or whatever renderLink returns.
<BottomNav
  links={[
    { key: 'dashboards', label: 'Dashboards', icon: LayoutDashboard, href: '/dashboards' },
    { key: 'files', label: 'Files', icon: FolderTree, href: '/files',
      children: [                        // a second level, in a drawer
        { key: 'memories', label: 'Memories', icon: Brain, href: '/memories' },
        { key: 'skills', label: 'Skills', icon: Wrench, href: '/skills', badge: 3 },
      ] },
    { key: 'home', label: 'Conversation', icon: MessagesSquare, href: '/' },
    { key: 'projects', label: 'Projects', icon: FolderGit2, href: '/projects' },
    { key: 'settings', label: 'Settings', icon: Settings, href: '/settings' },
  ]}
  selectedLink={section}         // a link's key — or a sub-link's
  center="home"                  // key OR slot index; default: middle slot
/>

// a parent link navigates on the first tap; tapped again, once you
// are in that section, it raises its sub-links from behind the bar.
// Five slots per drawer — the overflow waits in the stash.

// router links instead of anchors — props is the whole DOM payload
// (classes, content, ARIA, onClick); nothing else belongs on the node.
<BottomNav
  renderLink={({ props: { href, ...rest } }) => <Link to={href} {...rest} />}
  onSelect={(link, e) => { /* e.preventDefault() to own the tap */ }}
/>

// hold to rearrange (order comes back to you, persist it), and
// swipe the page left/right to walk the bar — the page follows
// the finger. While a section is expanded the swipe walks its
// sub-links, stepping out past either end.
<BottomNav
  editable
  onReorder={saveOrder}          // sub-link drags: parent.children, slots first
  swipeNavigation
  swipeTarget={contentRef}       // the element that listens AND peeks
  onNavigate={(link, { source }) =>                         // 'tap' | 'swipe'
    source === 'swipe' && navigate(link.href)}             // a tap is the link's own job
  floating={isDesktop}           // centred button group instead of a full-width bar
/>`,
  },
  {
    id: 'virtual-list',
    name: 'VirtualList',
    sig: '<T>(items, renderItem, columns?, smooth?, smoothDuration?, onEndReached?)',
    tag: 'data',
    Icon: VirtualListIcon,
    Demo: VirtualListDemo,
    code: `<VirtualList
  items={rows}                  // re-sorted as data changes
  className="h-96"              // bounded height
  estimateSize={56}             // heights are then measured
  smooth                        // glide rows to their new slot on reorder
  smoothDuration={520}          // …at your own pace (ms; default 520)
  smoothEasing="cubic-bezier(0.65, 0, 0.35, 1)"   // ease-in-out by default
  getItemKey={(row) => row.id}  // stable identity — required for smooth
  hasMore={hasMore}
  loading={loading}
  onEndReached={loadNextPage}   // infinite lazy load
  renderItem={(row) => <Row {...row} />}
/>

// A row travelling UP is stacked over the rows it overtakes (which are, by
// definition, sliding down to make room), so the swap reads as one card
// passing in front of another rather than vanishing behind it.

// …or a windowed CARD GRID — items are chunked into rows of N, so the
// virtualizer still measures one row at a time:
<VirtualList items={photos} columns={{ base: 2, md: 3, lg: 4 }} estimateSize={220} … />`,
  },
  {
    id: 'collection',
    name: 'Collection',
    sig: '<T>(items, getTitle, getImage?, searchKeys?)',
    tag: 'data',
    Icon: CollectionIcon,
    Demo: CollectionDemo,
    code: `<Collection
  items={photos}
  getTitle={(p) => p.name}
  getSubtitle={(p) => p.album}
  getImage={(p) => ({ thumb: p.thumb, full: p.url })}  // lazy blur-up
  searchKeys={['name', 'album']}   // ← adds the search box (via FuzzyList)
  persistKey="photos.view"         // ← remembers cards-vs-list across reloads
  columns={{ base: 2, md: 3, lg: 4 }}
  onSelect={open}
  listClassName="h-[600px]"        // windowed — needs a bounded height
/>

// generic slots: renderMeta · renderActions · renderOverlay
// full overrides:  renderCard · renderRow`,
  },
  {
    id: 'char-roll',
    name: 'CharRoll',
    sig: 'value · stagger · maxRotations — tally-counter roll',
    tag: 'animation',
    Icon: CharRollIcon,
    Demo: CharRollDemo,
    code: `// live counters roll instead of blinking to the new value
<CharRoll value={fmtCost(cost)} />

// odometer feel: end-to-start stagger + the rightmost
// changed digits spinning extra revolutions
<CharRoll value={fmtNum(tokens)} stagger={40} maxRotations={2} />

// arbitrary strings work too — changed chars flip once
<CharRoll value={job.status} align="start" />`,
  },
  {
    id: 'animated-list',
    name: 'AnimatedList',
    sig: '<T>(items, renderItem, getItemKey, duration?, easing?)',
    tag: 'animation',
    Icon: AnimatedListIcon,
    Demo: AnimatedListDemo,
    code: `// fit-content, non-virtualized — rows glide (FLIP) to their new
// slot when the list is re-sorted. For a SHORT list that should take
// its content's height (a running-agents rail, a live leaderboard).
<AnimatedList
  items={sorted}                 // re-sorted live as data changes
  getItemKey={(c) => c.id}       // stable identity — required
  duration={460}                 // glide length in ms (default 460)
  easing="cubic-bezier(0.65, 0, 0.35, 1)"   // ease-in-out by default
  className="space-y-2"          // your own gap/spacing — no scroll box
  renderItem={(c) => <Card {...c} />}
/>

// vs VirtualList: use VirtualList for LONG lists (virtualized, needs a
// bounded-height scroll container); use AnimatedList when the list is
// short enough to render whole and should size to its content.`,
  },
  {
    id: 'hold-editable',
    name: 'HoldEditable',
    sig: '<T>(items, getKey, onReorder, children, holdDelay?)',
    tag: 'animation',
    Icon: HoldEditableIcon,
    Demo: HoldEditableDemo,
    code: `// iOS-springboard "hold to rearrange": press-and-hold picks the
// item up, the rest jump in place, drag hands slots over, release
// commits the order. Rows, columns OR wrapping grids — the layout
// comes from className (a grid is detected from the slot geometry).
<HoldEditable
  items={tabs}
  getKey={(t) => t.id}
  onReorder={(next) => save(next.map((t) => t.id))}
  className="flex items-stretch justify-between"
  holdDelay={1400}               // press duration before pickup
>
  {(tab, { held, editing, pressing }) => (
    <Tab tab={tab} muted={editing && !held} />
  )}
</HoldEditable>

// The stash is ON by default: edit mode is persistent (tap
// outside / Esc dismisses) and a popover of tags opens beside the
// group while editing. Drag a tile onto it to bench it; drag a tag
// onto a tile to swap it in, or onto empty group space to append
// it — so removing an item is never destructive. Own the bench
// (to persist it) by passing \`stash\`; \`stash={false}\` opts out.
<HoldEditable
  items={tiles}
  getKey={(t) => t.id}
  onReorder={setTiles}
  stash={benched}
  onStashChange={(items, stash) => { setTiles(items); setBenched(stash); }}
  stashPlacement="bottom"        // 'top' | 'bottom' | 'left' | 'right'
  stashLabel={(t) => t.label}    // tag text (defaults to the key)
  className="grid grid-cols-4 gap-2"
>
  {(t, { editing }) => <StatTile {...t} />}
</HoldEditable>

// Two-stage holds: onItemHold fires part-way through the hold
// (500ms) so an item can own a "hold for options" popover AND stay
// reorderable — keep holding through it to reach the pickup. The
// release click after a fired action is swallowed. canStash marks
// items that may never be benched (a toolbar's send button).
<HoldEditable
  onItemHold={(t) => t.id === 'send' && openMenu()}  // false = no action
  holdActionDelay={500}
  canStash={(t) => t.id !== 'send'}
  ...
/>

// Compact edit mode: a COLUMN of tall cards is unreorderable in
// practice (two of them fill the screen). Any item over ~96px and
// the whole list collapses to label rows while editing, then comes
// back on dismiss. compactEdit={false} to drag the cards themselves.
<HoldEditable
  items={cards}
  compactLabel={(c) => c.title}  // falls back to stashLabel, then the key
  className="space-y-3"
  ...
/>

// Hold tiers: how urgently a press becomes a pickup is resolved per
// TARGET, so one item can hold several. A link has to be picked up
// BEFORE the phone's own ~500ms link callout kills the touch; a
// button or a text field owns the early press and the pickup queues
// up behind it; an overlay's panel opts out entirely.
//   <a href> · [data-hold-editable-first]   → linkHoldDelay (320ms)
//   anything else                            → holdDelay
//   button · input · [data-hold-editable-last]
//                        → holdDelay + interactiveHoldOffset (600ms)
//   [data-hold-editable-ignore]              → never picks up
<HoldEditable
  holdDelay={1400}
  linkHoldDelay={300}            // keep under ~400ms
  interactiveHoldOffset={600}    // extra hold on buttons/fields
  ...
/>

// Freeform: while editing, every row becomes an inline text field
// and an add row appears under them — the same gesture reorders,
// RENAMES and grows the list. Implies the compact-row treatment
// whatever compactEdit says: the row IS the compact row.
<HoldEditable
  items={steps}
  getKey={(s) => s.id}
  onReorder={setSteps}
  freeform
  getText={(s) => s.text}        // falls back to compactLabel → key
  onTextChange={(s, text) => rename(s.id, text)}  // Enter + blur
  onAdd={(text) => append(text)} // omit it ⇒ no add row
  onRemove={(s) => drop(s.id)}   // omit it ⇒ no × (prefer the stash)
  addPlaceholder="Add a step…"
>
  {(s) => <ChecklistRow step={s} />}
</HoldEditable>

// Groups nest — a grid of chips inside a stack of cards. The
// innermost group that takes the press wins, so one hold can never
// pick up two items.

// The DOM order is frozen during the drag (reorder is transforms
// only, committed on drop) — that is what keeps a touch drag alive
// across slot hand-overs.`,
  },
  {
    id: 'progressive-text',
    name: 'ProgressiveText',
    sig: 'text · speed · delay · deleteSpeed',
    tag: 'animation',
    Icon: ProgressiveTextIcon,
    Demo: ProgressiveTextDemo,
    code: `// types at a constant rate; on text change it
// backspaces to the common prefix, then rewrites
<ProgressiveText text={line} speed={40} caret />

// wrap the partial text (markdown, streaming…)
<ProgressiveText text={body} speed={55} as="div">
  {(visible) => <Markdown source={visible} />}
</ProgressiveText>

// timestamp: anchor the reveal to wall-clock time — on a
// remount it resumes at the character due for (now - timestamp),
// so it doesn't re-type across page changes.
<ProgressiveText text={msg.text} speed={40} timestamp={msg.createdAt} />

// catchUp: don't SNAP to that character — ease through the
// backlog with a smootherstep ramp into live speed (a brief
// whoosh to now). Number = ramp ms; {ms,window,easing} to tune.
<ProgressiveText text={msg.text} timestamp={msg.createdAt} catchUp={700} />`,
  },
  {
    id: 'progressive-list',
    name: 'ProgressiveList',
    sig: '<T>(items, speed, delay, getDelay?, getTimestamp?, maxLag?)',
    tag: 'animation',
    Icon: ProgressiveListIcon,
    Demo: ProgressiveListDemo,
    code: `// reveals items in order via a timeline context: each
// row waits for the PREVIOUS row's inner animation before
// it appears. Rows with a ProgressiveText report their
// duration; plain rows fall back to a constant \`speed\`.
<ProgressiveList items={rows} speed={3} delay={0.15}>
  {(row, i, { isNew }) => (
    <ProgressiveText text={row.text} instant={!isNew} />
  )}
</ProgressiveList>

// any custom element can join the timeline:
const { active, report, finish } = useProgressiveSlot()

// timestamp: anchor the whole sequence to wall-clock time so a
// remount resumes at the right row (and back-dates each row's own
// inner animation) — consistent across page changes. Add catchUp to
// EASE the held-back rows in (whoosh) instead of snapping past them.
<ProgressiveList items={rows} initialReveal={0} timestamp={startedAt} catchUp={700}>
  {(row, i, { isNew }) => <ProgressiveText text={row.text} instant={!isNew} />}
</ProgressiveList>

// getTimestamp: a live feed whose rows carry their own time never
// lags more than maxLag behind now — a backlog (stale cache, a tab
// that slept) lands at once as history; only the last seconds animate.
<ProgressiveList items={messages} getTimestamp={(m) => m.sentAt} maxLag={5000}>
  {(m, i, { isNew }) => <ProgressiveText text={m.text} instant={!isNew} />}
</ProgressiveList>`,
  },
  {
    id: 'progressive-table',
    name: 'ProgressiveTable',
    sig: 'headers · rows · speed · initialReveal',
    tag: 'animation',
    Icon: ProgressiveTableIcon,
    Demo: ProgressiveTableDemo,
    code: `// reveals the header first, then body rows one at a
// time. Same timeline as ProgressiveList/Text, so it
// nests inside a feed and hands off when the last row
// lands. Cells are arbitrary nodes (markdown, code…).
<ProgressiveTable
  headers={['Feature', 'Before', 'After']}
  rows={rows}          // ReactNode[][]
  speed={6}            // rows / sec
  initialReveal={0}    // 0 = animate the whole table
  timestamp={startedAt}// resume at the right row across page changes
  catchUp={700}        // …easing the held-back rows in, not snapping
/>`,
  },
  {
    id: 'progressive-bash',
    name: 'ProgressiveBash',
    sig: 'entries · timestamp gaps · catchUp · stickyPrompt · subparts',
    tag: 'animation',
    Icon: ProgressiveBashIcon,
    Demo: ProgressiveBashSection,
    code: `// an animated terminal: types each command char-by-char,
// then reveals its output line-by-line, colorized by a
// shell/pager tokenizer. Sparse timestamps are compressed
// into a lively, bounded, continuous playback.
const entries: BashEntry[] = [
  { id: '1', command: 'git status', output: '…', timestamp: t0 },
  { id: '2', command: 'npm run build', output: '=== Build ===\\n✓ done',
    timestamp: t0 + 4000 },
]
<ProgressiveBash entries={entries} className="h-80" />

// or stream imperatively via the handle
const ref = useRef<ProgressiveBashHandle>(null)
<ProgressiveBash apiRef={ref} />
ref.current?.push({ id: '3', command: 'ls', output: '…' })
ref.current?.skipToEnd()

// catchUp: entries already in the past mount fully-written
// (a reload never re-types a finished session)
<ProgressiveBash entries={entries} catchUp={Date.now()} />

// stickyPrompt: pin each command's prompt to the top while
// its output scrolls past
<ProgressiveBash entries={entries} stickyPrompt />

// [experimental] split a chained echo "Title..[value]" && cmd
// command into one separately-typed command block per step
<ProgressiveBash
  entries={[{ id: '1',
    command: 'echo "Build..[vite]" && vite build',
    output: 'Build..[vite]\\n✓ built in 1.8s' }]}
  experimentalSubparts
/>`,
  },
  {
    id: 'progressive-timeline',
    name: 'ProgressiveTimeline',
    sig: 'ProgressiveTimelineSlot · useProgressiveSlot',
    tag: 'animation',
    Icon: ProgressiveTimelineIcon,
    Demo: ProgressiveTimelineDemo,
    code: `// the timeline underneath ProgressiveList/Text/Bash, exposed:
// each slot reveals in turn, waiting for the previous slot's
// inner animation before it appears.
{steps.map((step, i) =>
  i <= head && (
    <ProgressiveTimelineSlot
      key={step.id}
      active={i === head}                    // the current head animates
      fallbackMs={600}                       // plain content hands off after this
      onComplete={() => setHead((h) => h + 1)}
    >
      <Row step={step} />   {/* a ProgressiveText inside reports its
                                typing duration automatically */}
    </ProgressiveTimelineSlot>
  ),
)}

// any custom element can join the timeline:
const { active, report, finish, elapsedMs } = useProgressiveSlot()
useEffect(() => {
  if (!active) return
  const done = report(1200)  // "I'll animate for 1.2s"
  // …start the animation; call done() to hand off early
}, [active])

// timestamp: anchor a slot to wall-clock time so a remount (a page
// change) resumes the sequence where it should be, not from zero.
<ProgressiveTimelineSlot
  active={i === head}
  startedAt={anchor + i * 1500}   // Date | epoch ms — back-dates the slot
  catchUp={700}                   // ease the backlog instead of snapping
  fallbackMs={600}
  onComplete={advance}
/>
// children read \`elapsedMs\`/\`catchUp\` from the slot to resume — and
// ease — their own animation; ProgressiveText does it for you.`,
  },
  {
    id: 'changelog',
    name: 'Changelog',
    sig: 'entries? · trigger · reload toast · ChangelogPage · useChangelog',
    tag: 'feedback',
    Icon: ChangelogIcon,
    Demo: ChangelogDemo,
    code: `// npx gabvdl-changelog  → public/changelog.jsonl (bundled CLI,
// from conventional commits or a curated CHANGELOG.md)
<Changelog />              // trigger + modal + "new version" reload toast
<ChangelogPage />          // full release history for a /changelog route

// or build your own UI on the data layer:
const { entries, newVersion, dismissNewVersion } =
  useChangelog({ watch: true })`,
  },
  {
    id: 'phone-preview',
    name: 'PhonePreview',
    sig: '(children | src, island, statusBar)',
    tag: 'layout',
    Icon: PhonePreviewIcon,
    Demo: PhonePreviewDemo,
    code: `// frame any tree…
<PhonePreview statusBar>
  <App />
</PhonePreview>

// …or embed a live app, scaled to device width
<PhonePreview src="https://note.dev.gabvdl.xyz" />

// …or dock a real on-screen keyboard in the screen and drive it
<PhonePreview ref={phone} statusBar keyboard>
  <Screen />                        {/* holds a <PhoneTextField /> */}
</PhonePreview>
phone.current.keyboard.type('typed character by character')`,
  },
  {
    id: 'phone-keyboard',
    name: 'PhoneKeyboard',
    sig: 'ref.type · ref.replace · hold delete · PhoneTextField',
    tag: 'inputs',
    Icon: PhoneKeyboardIcon,
    Page: PhoneKeyboardPage,
    code: `<PhoneKeyboardProvider>
  <PhoneTextField placeholder="Message" />
  <PhoneKeyboard ref={kb} layout="azerty" theme="dark" />
</PhoneKeyboardProvider>

await kb.current.type('one character at a time')  // keys light up
await kb.current.replace('held delete, then this') // hold-to-replace`,
  },
  {
    id: 'iframe-preview',
    name: 'IframePreview',
    sig: 'trigger · url field · actions · full-screen iframe',
    tag: 'layout',
    Icon: IframePreviewIcon,
    Demo: IframePreviewDemo,
    code: `// a trigger (button, card, thumbnail…) that opens the page
// full-screen: editable address bar, a reload that really
// re-fetches, phone/desktop tiers, your own controls.
<IframePreview
  url="https://note.dev.gabvdl.xyz"
  label="Open preview"
  cacheBust                       // fresh fetch, never the cache
  actions={<Button size="sm" variant="ghost">Deploy log</Button>}
/>

// or drive the overlay yourself — trigger lives elsewhere
<IframePreviewOverlay
  open={open}
  onClose={() => setOpen(false)}
  url={deployedUrl}
  onUrlChange={setDeployedUrl}
/>`,
  },
  {
    id: 'floating-panel',
    name: 'FloatingPanel',
    sig: 'DockProvider · FloatingPanel · Dock — drag · resize · tabs · close/reopen',
    tag: 'layout',
    Icon: FloatingPanelIcon,
    Demo: FloatingPanelDemo,
    code: `// draggable/resizable windows that snap into a Dock;
// panels sharing one dock become tabs. Drag a header
// onto the dock to snap in, drag a tab out to float.
// \`closable\` panels close like tabs — the dock grows a
// "+" that brings them back, so a closed panel is never
// unreachable and the parent keeps no isOpen flags.
<DockProvider>
  <FloatingPanel id="terminal" dockId="d1" title="Terminal" closable>
    <TerminalBody />
  </FloatingPanel>
  <FloatingPanel id="details" dockId="d1" title="Details" closable defaultClosed>
    <DetailsBody />
  </FloatingPanel>
  <Dock id="d1" className="h-64" />
</DockProvider>

// Collapse the region hosting a dock down to its "+" strip
// when every panel is closed — \`collapsedSize\` is in pixels.
const dock = useDock('d1');
<ResizableLayout
  bottom={{ content: <Dock id="d1" />, collapsedSize: 36 }}
  bottomOpen={!dock.isEmpty}
>
  {thread}
</ResizableLayout>`,
  },
  {
    id: 'resizable-layout',
    name: 'ResizableLayout',
    sig: 'left · right · top · bottom — resizable panels on desktop, panel-or-drawer on mobile',
    tag: 'layout',
    Icon: ResizableLayoutIcon,
    Demo: ResizableLayoutDemo,
    code: `// four-slot shell: drag to resize on desktop. On mobile each
// side picks its own behaviour with mobileMode — 'drawer' (an
// overlay with a backdrop, which takes focus) or 'panel' (in
// flow, splitting the screen, center stays usable).
const ref = useRef<ResizableLayoutHandle>(null)

<ResizableLayout
  ref={ref}
  autoSaveId="app:shell"
  // nav: a sheet you open, use, and dismiss — closed, it leaves a
  // round button floating top-left (desktop + mobile) to come back
  left={{ content: <Nav />, defaultSize: 20, mobileMode: 'drawer', mobileWidth: '85%', reopenButton: true }}
  right={{ content: <Info />, defaultSize: 24, mobileMode: 'drawer', mobileWidth: '85%' }}
  // composer: must stay reachable — never hide it behind a backdrop
  bottom={{ content: <Composer />, defaultSize: 30, mobileMode: 'panel', mobileHeight: 'auto' }}
  leftOpen={leftOpen} onLeftOpenChange={setLeftOpen}
  bottomOpen={bottomOpen} onBottomOpenChange={setBottomOpen}
>
  <Thread />
</ResizableLayout>

ref.current?.toggle('bottom')

// Desktop drawers slide out of the screen on close (the center widens
// with them) and back in on open; a drag never animates. animate={false}
// follows an app's own motion switch; slideDuration tunes the pace.`,
  },
  {
    id: 'button',
    name: 'Button',
    sig: 'variant · size · icon · loading · tooltip',
    tag: 'shadcn',
    Icon: ButtonIcon,
    Demo: ButtonDemo,
    code: `<Button icon={<Save />}>Save</Button>
<Button size="lg" variant="outline">Large</Button>

// disables itself, swaps the icon for a spinner and
// goes aria-busy; the label is announced to a reader
<Button loading={saving} loadingText="Saving…" icon={<Save />}>
  Save
</Button>

// icon-only: the tooltip doubles as the accessible name
<Button size="icon-sm" icon={<Trash2 />} variant="destructive"
        tooltip="Delete run" tooltipSide="bottom" />

// type defaults to "button" — no accidental form submits
<Button type="submit" icon={<Check />}>Submit</Button>`,
  },
  {
    id: 'input',
    name: 'Input',
    sig: "React.ComponentProps<'input'>",
    tag: 'shadcn',
    Icon: InputIcon,
    Demo: InputDemo,
    code: `<Input placeholder="Search…" />

// persists across reloads (localStorage by default)
<Input cacheKey="draft" cacheLocation="local" />`,
  },
  {
    id: 'textarea',
    name: 'Textarea',
    sig: 'auto-grows between rows and maxRows',
    tag: 'input',
    Icon: TextareaIcon,
    Demo: TextareaDemo,
    code: `<Textarea placeholder="Notes…" />

// grows up to 8 rows, then scrolls
<Textarea rows={2} maxRows={8} />

// fixed height, native resize handle
<Textarea autoGrow={false} rows={4} />`,
  },
  {
    id: 'field',
    name: 'Field',
    sig: 'label · hint · error — wraps one control',
    tag: 'input',
    Icon: FieldIcon,
    Demo: FieldDemo,
    code: `<Field label="Display name" hint="Shown on your public profile">
  <Input placeholder="Ada Lovelace" />
</Field>

<Field label="Email" required error={error}>
  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
</Field>`,
  },
  {
    id: 'select',
    name: 'Select',
    sig: 'searchable · icons · bottom sheet on phones',
    tag: 'input',
    Icon: SelectIcon,
    Demo: SelectDemo,
    code: `<Select
  label="Model"
  options={[
    { value: 'qwen', label: 'Qwen 3', description: 'local · EVOX2' },
    { value: 'gpt', label: 'GPT-5', disabled: true },
  ]}
  value={model}
  onValueChange={setModel}
  searchable            // default: on past 7 options
/>`,
  },
  {
    id: 'switch',
    name: 'Switch',
    sig: 'checked · onCheckedChange · labelled row',
    tag: 'input',
    Icon: SwitchIcon,
    Demo: SwitchDemo,
    code: `<Switch checked={on} onCheckedChange={setOn} />

// the settings-page row: label + hint, all of it tappable
<Switch
  label="Push notifications"
  description="Deploys, finished jobs, asks"
  defaultChecked
/>`,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    sig: 'checked · indeterminate · labelled row',
    tag: 'input',
    Icon: CheckboxIcon,
    Demo: CheckboxDemo,
    code: `<Checkbox checked={on} onCheckedChange={setOn} />

// mixed state — e.g. a "select all" over a partial selection
<Checkbox indeterminate={someSelected} checked={allSelected} onCheckedChange={selectAll} />

<Checkbox label="Accept terms" description="Required to continue" />`,
  },
  {
    id: 'radio',
    name: 'RadioGroup',
    sig: 'roving-tabindex radiogroup · Radio items',
    tag: 'input',
    Icon: RadioIcon,
    Demo: RadioDemo,
    code: `<RadioGroup value={plan} onValueChange={setPlan}>
  <Radio value="free" label="Free" />
  <Radio value="pro" label="Pro" description="$9/mo" />
  <Radio value="team" label="Team" description="$29/mo" />
</RadioGroup>`,
  },
  {
    id: 'slider',
    name: 'Slider',
    sig: 'pointer-captured track · arrow/Page/Home/End keys',
    tag: 'input',
    Icon: SliderIcon,
    Demo: SliderDemo,
    code: `<Slider
  label="Decimation"
  min={10_000} max={1_000_000} step={10_000}
  value={target}
  onValueChange={setTarget}       // every move
  onValueCommit={requestPreview}  // once, on release
  showValue format={(v) => \`\${fmtNum(v)} tris\`}
/>`,
  },
  {
    id: 'split-view',
    name: 'SplitView',
    sig: 'drag or auto-sweep · any two layers · reduced-motion aware',
    tag: 'media',
    Icon: SplitViewIcon,
    Demo: SplitViewDemo,
    code: `<SplitView
  before={<img src={photo} alt="Plate I" />}
  after={<img src={pixelated} alt="Plate I, pixelated" />}
  captions={{ before: 'Original', after: 'Pixelated' }}
  defaultValue={50}
/>

<SplitView
  before={<img src={photo} alt="" />}
  after={<img src={pixelated} alt="" />}
  autoplay
  readonly
/>`,
  },
  {
    id: 'audio-player',
    name: 'AudioPlayer',
    sig: 'src · peaks · seekable waveform · speed pill',
    tag: 'media',
    Icon: AudioPlayerIcon,
    Demo: AudioPlayerDemo,
    code: `<AudioPlayer src={url} />

// a recorded voice note: precompute the waveform once,
// hint the duration MediaRecorder blobs don't carry
const peaks = await extractPeaks(blob, 40);
<AudioPlayer
  src={URL.createObjectURL(blob)}
  peaks={peaks ?? undefined}
  duration={note.seconds}
  tone="emerald"
/>

// single speed, keep others playing
<AudioPlayer src={url} rates={[1]} exclusive={false} />`,
  },
  {
    id: 'rich-input',
    name: 'RichInput',
    sig: 'draft · un-send · files · tags · #mention · history',
    tag: 'shadcn',
    Icon: RichInputIcon,
    Page: RichInputPage,
    code: `<RichInput
  cacheKey="chat"          // persisted draft + history
  undoWindowMs={3000}      // 3s un-send window
  tags={tags}              // toggle chips + #mention
  accept="image/*"         // multi-file upload
  toolbarReorder           // hold-to-rearrange toolbar + stash
  onSubmit={(p) => send(p.prompt, p.files)}
/>`,
  },
  {
    id: 'element-picker',
    name: 'ElementPicker',
    sig: 'hover · click · press-and-hold — full HTML + parsed',
    tag: 'input',
    Icon: ElementPickerIcon,
    Page: ElementPickerPage,
    code: `<ElementPickerField
  root={pageEl}            // pick inside this only
  value={picked}
  onChange={setPicked}
  filter={(el) => el.matches('.card')}
/>

// each entry: the live node + a serializable parse
picked[0].element  // HTMLElement
picked[0].info     // { tag, kind, text, selector, hierarchy, styles, … }`,
  },
  {
    id: 'file-editor',
    name: 'FileEditor',
    sig: 'menus · gutter · highlighting · preview — ref = textarea',
    tag: 'input',
    Icon: FileEditorIcon,
    Demo: FileEditorDemo,
    code: `<FileEditor
  path="scripts/deploy.sh"   // drives language + title
  value={text} onChange={setText}
  onSubmit={save}            // Save button · ⌘S · blur
  menus={[{ label: 'Actions', items: [...] }]}
/>

// markdown/html get a Preview tab (rendered / sandboxed iframe)
// <Markdown source={md} /> and <CodeArea /> ship standalone too`,
  },
  {
    id: 'toast',
    name: 'Toast',
    sig: 'ToastProvider · useToast — types · actions · update',
    tag: 'context',
    Icon: ToastIcon,
    Demo: ToastDemo,
    code: `<ToastProvider position="bottom-right">
  <App />
</ToastProvider>

const toast = useToast()
toast.success('Deployed')
toast.error('Build failed', {
  action: { label: 'Logs', href: logsUrl },
})

// a pending toast, settled in place when the work lands
const id = toast.loading('Uploading…')
toast.update(id, 'Uploaded', { type: 'success' })`,
  },
  {
    id: 'banner',
    name: 'Banner',
    sig: 'type · title · action · onDismiss — the persistent counterpart to Toast',
    tag: 'display',
    Icon: BannerIcon,
    Demo: BannerDemo,
    code: `<Banner type="warning" title="Registry unreachable" action={{ label: 'Retry', onClick: retry }}>
  Verdaccio at 127.0.0.1:4873 didn't respond in 2s.
</Banner>

// page-level status that sticks around — a form-wide error, a
// "you're on the free tier" callout — as opposed to Toast's
// transient, floating notification. Same type vocabulary
// (info/success/warning/error), so a caller can promote a toast
// straight to a banner.
<Banner type="error" onDismiss={() => setDismissed(true)}>
  Deploy failed — check the logs.
</Banner>`,
  },
  {
    id: 'modal',
    name: 'Modal',
    sig: 'Modal · ModalProvider · useModal · useConfirm',
    tag: 'overlay',
    Icon: ModalIcon,
    Demo: ModalDemo,
    code: `// controlled
<Modal open={open} onClose={close} title="Details" footer={<Button>Save</Button>}>
  <Body />
</Modal>

// …or imperative, from any handler
const modal = useModal()
modal.open({ title: 'Details', content: <Body /> })

// window.confirm, but yours — resolves false on Escape / scrim
const confirm = useConfirm()
if (await confirm({ title: 'Delete note?', destructive: true })) remove()

// portal · Escape · scrim-click · scroll-lock · focus trap
// + bottom-sheet on phones`,
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    sig: 'content · side · describes',
    tag: 'overlay',
    Icon: TooltipIcon,
    Demo: TooltipDemo,
    code: `<Tooltip content="Copy to clipboard">
  <Button size="icon-sm" icon={<Copy />} aria-label="Copy" />
</Tooltip>

// shown on hover / keyboard focus — and on a phone, a
// long-press reveals it while swallowing the tap that
// ends the press, so the label reads without firing the
// trigger's onClick. A plain tap still fires it.
<Tooltip content="Right side" side="right">
  <Button variant="outline">Hover or hold me</Button>
</Tooltip>`,
  },
  {
    id: 'popover',
    name: 'Popover',
    sig: 'trigger · side · align · sheet',
    tag: 'overlay',
    Icon: PopoverIcon,
    Demo: PopoverDemo,
    code: `<Popover trigger={<Button>Filters</Button>} label="Filters">
  <FilterForm />
</Popover>

// interactive content a Tooltip can't host — flips to the
// opposite side when the preferred one runs out of room,
// and becomes a bottom sheet on phones (same split as
// Select)
<Popover
  trigger={<Button variant="outline">Share</Button>}
  side="top"
  align="end"
>
  <ShareLinks />
</Popover>`,
  },
  {
    id: 'page-lock',
    name: 'PageLock',
    sig: 'verify · hasPattern · onSetPattern · pageLock.lock() / .change()',
    tag: 'overlay',
    Icon: PageLockIcon,
    Demo: PageLockDemo,
    code: `// a privacy screen for the whole site: comes down on every load and
// the instant the tab loses focus (painted synchronously, so the app
// switcher's thumbnail is already the lock). The page behind is inert,
// its shortcuts swallowed, its media paused.
const [has, setHas] = useState<boolean>()        // undefined: covered, no pad yet
useEffect(() => { api.lock().then((s) => setHas(s.set)) }, [])

<PageLock
  title="af"
  hasPattern={has}                               // false → first lock = setup, drawn twice
  verify={async (p) => {                         // check it server-side
    const r = await api.lockVerify(p)
    return { ok: r.ok, retryInMs: r.retry_in }   // the server's wait wins
  }}
  onSetPattern={(p, current) => api.lockSet(p, current)}
/>

// 5 wrong tries → 30 s (maxTries · lockoutMs), at least 4 dots (minDots)
// from a menu row:
pageLock.change()   // current pattern, then the new one twice
pageLock.lock()     // cover the page now

// plain CSS (page-lock.css), tokens with dark fallbacks: it also runs
// on a page with no Tailwind — mount it from a <script> there.`,
  },
  {
    id: 'pattern-pad',
    name: 'PatternPad',
    sig: 'onComplete · status · showLine · vibrate',
    tag: 'input',
    Icon: PatternPadIcon,
    Demo: PatternPadDemo,
    code: `// the Android unlock pattern as an input: a finger, a pen or a mouse
// draws (pointer capture), the keys 1–9 too (Backspace, Enter, Escape)
<PatternPad
  onComplete={(dots) => check(dots)}   // [0, 1, 2, 5] — 0 top-left … 8 bottom-right
  status={status}                      // idle | busy | error (red + shake) | success
/>

// a stroke over a free dot picks it up (0 → 2 takes 1), never twice:
extendPattern([0], 2)        // [0, 1, 2]
isValidPattern(dots, 4)      // the server-side check, mirrored`,
  },
  {
    id: 'pop-confirm',
    name: 'PopConfirm',
    sig: 'trigger · title · description · okVariant',
    tag: 'overlay',
    Icon: PopConfirmIcon,
    Demo: PopConfirmDemo,
    code: `// the lightweight confirm: the question opens next to the thing
// being answered about, instead of a full-screen Modal. Reach for
// useConfirm() when the action is big or irreversible enough to
// deserve taking over the screen.
<PopConfirm
  trigger={<Button variant="destructive" size="sm">Delete</Button>}
  title="Delete deployment?"
  okText="Delete"
  okVariant="destructive"
  onConfirm={() => remove(id)}
/>

// a promise holds the bubble open with OK in its loading state,
// and dismissal is ignored until it settles — a rejection clears
// the spinner WITHOUT closing, so the same button retries.
<PopConfirm
  trigger={<Button size="sm">Restart</Button>}
  title="Restart the container?"
  description="In-flight requests are dropped."
  onConfirm={() => api.restart(id)}   // async ⇒ spinner
/>

// built on Popover: side-flip, outside-click, Escape and the
// phone bottom sheet come for free — and every one of those
// dismissals counts as a "no" and fires onCancel.
<PopConfirm side="top" align="end" onCancel={track} … />

// disabled hands the trigger back UNTOUCHED (its own onClick
// runs, no wrapper, no lying aria-haspopup) — for "this needs
// no confirming right now".
<PopConfirm disabled={draft} trigger={<Button onClick={save}>Save</Button>} … />`,
  },
  {
    id: 'spinner',
    name: 'Spinner',
    sig: 'size · label · center',
    tag: 'feedback',
    Icon: SpinnerIcon,
    Demo: SpinnerDemo,
    code: `<Spinner />
<Spinner size="lg" label="Loading models…" center />`,
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    sig: 'Skeleton · SkeletonText · SkeletonGrid',
    tag: 'feedback',
    Icon: SkeletonIcon,
    Demo: SkeletonDemo,
    code: `<Skeleton className="size-12 rounded-full" />
<SkeletonText lines={3} />
<SkeletonGrid count={6} aspect="aspect-video" />`,
  },
  {
    id: 'empty-state',
    name: 'EmptyState',
    sig: 'icon · title · description · action',
    tag: 'feedback',
    Icon: EmptyStateIcon,
    Demo: EmptyStateDemo,
    code: `<EmptyState
  icon={<Inbox />}
  title="No jobs yet"
  description="Queue one and it shows up here."
  action={<Button size="sm">New job</Button>}
/>`,
  },
  {
    id: 'status-badge',
    name: 'StatusBadge',
    sig: 'Badge · StatusBadge — status → tone map',
    tag: 'data',
    Icon: StatusBadgeIcon,
    Demo: StatusBadgeDemo,
    code: `// the lab's job lifecycle, same colour in every service
<StatusBadge status={job.status} />

// extend the map for a domain of your own
<StatusBadge status="seeding" meta={{
  seeding: { label: 'Seeding', tone: 'violet', Icon: Sprout },
}} />

// or the bare pill
<Badge tone="amber" dot>beta</Badge>`,
  },
  {
    id: 'relative-time',
    name: 'RelativeTime',
    sig: 'date · every — ticking <time>',
    tag: 'data',
    Icon: RelativeTimeIcon,
    Demo: RelativeTimeDemo,
    code: `<RelativeTime date={job.createdAt} />
// "4m ago", re-rendered every 30s, absolute date on hover
// accepts ISO strings, Dates, epoch ms *or* epoch seconds`,
  },
  {
    id: 'progress',
    name: 'Progress',
    sig: 'value · max · tone — determinate bar',
    tag: 'data',
    Icon: ProgressIcon,
    Demo: ProgressDemo,
    code: `<Progress value={job.progress} label={job.name} showValue />

// tones match StatusBadge, so a running job's bar is sky
<Progress value={62} tone="emerald" size="md" />

// unknown duration — the endless sweep
<Progress indeterminate label="Waking the GPU box…" />`,
  },
  {
    id: 'stat-tile',
    name: 'StatTile',
    sig: 'StatRow · StatTile — label · value · delta',
    tag: 'data',
    Icon: StatTileIcon,
    Demo: StatTileDemo,
    code: `<StatRow columns={4}>
  <StatTile label="Jobs today" value={128} delta={12}
            hint="3 running" Icon={Layers} />
  <StatTile label="Errors" value={2} delta={-40}
            goodDirection="down" />
  <StatTile label="GPU time" value={fmtDuration(12_640_000)} />
  <StatTile label="Cost" value={fmtCost(1.28)} delta="steady" />
</StatRow>
// values tick over with the CharRoll tally animation`,
  },
  {
    id: 'sparkline',
    name: 'Sparkline',
    sig: 'data · tone · variant — inline trend line or bars',
    tag: 'data',
    Icon: SparklineIcon,
    Demo: SparklineDemo,
    code: `<Sparkline data={cpuSamples} tone="sky" fill />

// bars, for a discrete series
<Sparkline data={jobsPerDay} variant="bar" tone="emerald" />

// drop into a StatTile's hint slot
<StatTile label="CPU" value="42%"
          hint={<Sparkline data={cpuSamples} width={72} tone="violet" />} />`,
  },
  {
    id: 'data-table',
    name: 'DataTable',
    sig: '<T>(data, columns) — sort · select · cards',
    tag: 'data',
    Icon: DataTableIcon,
    Demo: DataTableDemo,
    code: `<DataTable
  data={jobs}
  columns={[
    { key: 'name', header: 'Name', sortable: true },
    { key: 'status', header: 'Status',
      cell: (j) => <StatusBadge status={j.status} /> },
    { key: 'duration', header: 'Took', sortable: true,
      align: 'right', cell: (j) => fmtDuration(j.duration) },
  ]}
  getRowKey={(j) => j.id}
  selectable
  onRowClick={openJob}
/>  // sticky header · aria-sort · cards below 640px`,
  },
  {
    id: 'search-input',
    name: 'SearchInput',
    sig: 'value · onValueChange · shortcut',
    tag: 'input',
    Icon: SearchInputIcon,
    Demo: SearchInputDemo,
    code: `<SearchInput
  value={q}
  onValueChange={setQ}
  shortcut              // ⌘K / "/" focuses, Escape clears
  placeholder="Search services…"
/>`,
  },
  {
    id: 'tag-filter',
    name: 'TagFilter',
    sig: 'items · value · onChange · multiple · allLabel',
    tag: 'input',
    Icon: TagFilterIcon,
    Demo: TagFilterDemo,
    code: `<TagFilter
  items={folders.map((f) => ({
    id: f.id, label: f.name, count: f.unread,
  }))}
  value={selected}          // [] = no filter, the All chip
  onChange={setSelected}
  multiple                  // checkbox-style; default replaces
  allLabel="All mail"       // relabel, or false to drop it
/>  // scrolls horizontally on phones · wrap to line-break`,
  },
  {
    id: 'icon-picker',
    name: 'IconPicker',
    sig: 'icons · value · onChange · rows · shortcut',
    tag: 'input',
    Icon: IconPickerIcon,
    Demo: IconPickerDemo,
    code: `import { icons } from 'lucide-react'

<IconPicker
  icons={icons}         // any name→svg map; ships no set of its own
  value={name}
  onChange={setName}
  rows={4}              // grid height; columns virtualize + scroll →
  shortcut              // ⌘K / "/" focuses the search
/>`,
  },
  {
    id: 'palette-picker',
    name: 'PalettePicker',
    sig: 'value · onChange · min · max · harmony — + ColorThemeProvider',
    tag: 'input',
    Icon: PalettePickerIcon,
    Page: PalettePickerPage,
  },
  {
    id: 'color-picker',
    name: 'ColorPicker',
    sig: 'SV square · hue · alpha · hex · eyedropper · swatches',
    tag: 'editor',
    Icon: ColorPickerIcon,
    Demo: ColorPickerDemo,
    code: `<ColorPicker
  label="Fill"
  value={fill}                 // '#8b5cf6'
  onChange={setFill}
  swatches={documentPalette}
/>

<ColorPicker
  label="Shadow"
  alpha                        // opacity slider, emits #rrggbbaa
  value={shadow}
  onChange={setShadow}
/>

<ColorPicker inline value={fill} onChange={setFill} />`,
  },
  {
    id: 'curve-editor',
    name: 'CurveEditor',
    sig: 'keyframes · bézier handles · presets · reset · live preview',
    tag: 'editor',
    Icon: CurveEditorIcon,
    Demo: CurveEditorDemo,
    code: `const [curve, setCurve] = useState(DEFAULT_UNSEND_CURVE);

<CurveEditor
  value={curve}
  onChange={setCurve}            // every drag frame (3 decimals)
  onCommit={save}                // once a gesture settles
  defaultValue={DEFAULT_UNSEND_CURVE}   // shows Reset
  presets={[{ label: 'Ease out', curve: curveFromEasing(EASINGS.easeOut) }]}
  durationMs={3000}              // time axis in seconds, preview pace
  renderPreview={(p) => <Bar progress={p} />}
/>

// Play it back exactly — Web Animations keyframes, one per point:
el.animate(curveKeyframes(curve, (y) => ({ transform: \`scaleX(\${y})\` })),
  { duration: 3000, easing: 'linear', fill: 'forwards' });

// Or in JS: evalCurve(curve, t) → progress at time fraction t.
// RichInput takes one for its un-send sweep: <RichInput unsendCurve={curve} />`,
  },
  {
    id: 'toolbar',
    name: 'Toolbar',
    sig: 'groups · active tool · ⋯ overflow via ResizeObserver',
    tag: 'editor',
    Icon: ToolbarIcon,
    Demo: ToolbarDemo,
    code: `<Toolbar label="Editor tools">
  <ToolbarGroup label="Tools">
    <ToolbarButton label="Select" shortcut="V"
      active={tool === 'select'}
      onClick={() => setTool('select')}>
      <MousePointer2 />
    </ToolbarButton>
    …
  </ToolbarGroup>
  <ToolbarSeparator />
  <ToolbarGroup label="History">
    <ToolbarButton label="Undo" shortcut="⌘Z" onClick={undo}>
      <Undo2 />
    </ToolbarButton>
  </ToolbarGroup>
</Toolbar>
// too narrow? trailing tools collapse into a ⋯ menu`,
  },
  {
    id: 'editor-stage',
    name: 'EditorStage',
    sig: 'wheel/pinch zoom · space-drag pan · fit · content coordinates',
    tag: 'editor',
    Icon: EditorStageIcon,
    Demo: EditorStageDemo,
    code: `const stage = useRef<EditorStageHandle>(null)

<EditorStage
  ref={stage}
  contentWidth={32} contentHeight={24}   // in YOUR units — tiles, mm, px
  cursor="crosshair"
  onStagePointerDown={(e) => paint(Math.floor(e.x), Math.floor(e.y))}
  onStagePointerMove={(e) => e.buttons && paint(Math.floor(e.x), Math.floor(e.y))}
  overlay={(vp) => <Hairlines viewport={vp} />}   // screen space
>
  <canvas width={32} height={24} style={{ imageRendering: 'pixelated' }} />
</EditorStage>

stage.current?.fit()          // zoom the content to the box
stage.current?.centerOn(x, y) // keep the zoom, move the eye`,
  },
  {
    id: 'inspector-panel',
    name: 'InspectorPanel',
    sig: 'sections · aligned rows · bottom sheet on phones',
    tag: 'editor',
    Icon: InspectorPanelIcon,
    Demo: InspectorPanelDemo,
    code: `<InspectorPanel title="Rectangle"
  open={open} onClose={() => setOpen(false)}>
  <InspectorSection title="Transform">
    <InspectorRow label="X">
      <Input type="number" value={x} … />
    </InspectorRow>
    <InspectorRow label="Rotation">
      <Slider value={angle} max={360} … />
    </InspectorRow>
  </InspectorSection>
  <InspectorSection title="Fill">
    <InspectorRow label="Colour" stacked>
      <ColorPicker inline value={fill} onChange={setFill} />
    </InspectorRow>
  </InspectorSection>
</InspectorPanel>
// desktop: a column for your sidebar — phones: a bottom sheet`,
  },
  {
    id: 'drop-zone',
    name: 'DropZone',
    sig: 'DropZone · useFileDrop — accept · maxSize · folders · paste',
    tag: 'input',
    Icon: DropZoneIcon,
    Demo: DropZoneDemo,
    code: `<DropZone
  accept="image/*"
  maxFiles={8}
  maxSize={10 * 1024 * 1024}
  recursive                       // walk dropped folders
  paste                           // Ctrl/⌘+V anywhere on the page
  onFiles={(files) => upload(files)}
  onReject={(bad) => toast.error(\`\${bad.length} file(s) rejected\`)}
  hint="PNG, JPG or WebP · up to 10 MB"
/>

// headless: drag state + the hidden input, on any element
const { dragging, rootProps, inputProps, open } = useFileDrop({ onFiles })`,
  },
  {
    id: 'copy-button',
    name: 'CopyButton',
    sig: 'value · label · share · useCopyToClipboard',
    tag: 'input',
    Icon: CopyButtonIcon,
    Demo: CopyButtonDemo,
    code: `<CopyButton value={url} label="Copy link" />

// …or drive it yourself
const { copy, copied } = useCopyToClipboard()
// falls back to execCommand on insecure origins (the LAN),
// and can offer the native share sheet first on touch`,
  },
  {
    id: 'theme',
    name: 'ThemeToggle',
    sig: 'useTheme · ThemeToggle · setTheme',
    tag: 'util',
    Icon: ThemeToggleIcon,
    Demo: ThemeDemo,
    code: `<ThemeToggle />                    // sun ⇄ moon
<ThemeToggle variant="segmented" />  // light · system · dark

// no provider needed — one module store, persisted,
// follows the OS when set to "system"
const { theme, isDark, setTheme, toggle } = useTheme()

// <ThemeProvider> only to change the storage key / default
<ThemeProvider storageKey="app-theme" defaultTheme="dark" />`,
  },
  {
    id: 'hooks',
    name: 'hooks',
    sig: 'gestures · storage · media · clipboard · overlay',
    tag: 'hooks',
    Icon: HooksIcon,
    Demo: HooksDemo,
    code: `const isMobile = useIsMobile()               // + useMediaQuery, useIsTouch,
                                            //   usePrefersDark, usePrefersReducedMotion
const [seen, setSeen] = useLocalStorage('seen', false)  // cross-tab synced, quota-safe

const press = useLongPress((pt) => openMenu(pt))        // touch hold + right-click
<div {...press} />

const sentinel = useInfiniteScroll({ hasMore, loading, onLoadMore })
<div ref={sentinel} />                      // loads the next page 600px early

useScrollLock(open)                         // ref-counted — nesting is safe
useEscape(close, open)
const ref = useOutsideClick(close)          // closes on pointerdown, not click`,
  },
  {
    id: 'format',
    name: 'format',
    sig: 'relTime · fmtDuration · fmtBytes · fmtNum · fmtCost',
    tag: 'util',
    Icon: FormatIcon,
    Demo: FormatDemo,
    code: `relTime('2026-07-12T09:00:00Z')  // "4m ago"  (ISO · Date · ms · seconds)
fmtDuration(128_400)             // "2m 08s"
fmtBytes(1_483_776)              // "1.4 MB"
fmtNum(12_402)                   // "12.4k"
fmtCost(0.00412)                 // "$0.0041" — small LLM costs keep their digits

downloadFile('board.csv', csv, 'text/csv')  // anchor + object URL + revoke`,
  },
  {
    id: 'cn',
    name: 'cn',
    sig: '(...ClassValue[]) => string',
    tag: 'util',
    Icon: CnIcon,
    Demo: CnDemo,
    code: `cn('px-2 py-1', isActive && 'px-4', 'text-sm')
// → clsx + tailwind-merge: last conflict wins`,
  },
];

export function App() {
  return (
    <HashRouter>
      <ToastProvider>
        <ModalProvider>
          <ImageViewerProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/c/:id" element={<ComponentPage />} />
              <Route
                path="/start"
                element={
                  <GuidePage title="Getting started">
                    <StartPage />
                  </GuidePage>
                }
              />
              <Route
                path="/theming"
                element={
                  <GuidePage title="Theming">
                    <ThemingPage />
                  </GuidePage>
                }
              />
              <Route
                path="/changelog"
                element={
                  <GuidePage title="Changelog">
                    <ChangelogDocPage />
                  </GuidePage>
                }
              />
              <Route
                path="/demos"
                element={
                  <GuidePage title="Demos">
                    <DemosIndexPage />
                  </GuidePage>
                }
              />
              <Route path="/demos/chat" element={<ChatDemoPage />} />
              <Route path="/demos/search" element={<SearchDemoPage />} />
              <Route path="/demos/jobs" element={<JobsDemoPage />} />
            <Route path="/demos/mail" element={<MailDemoPage />} />
              {/* Bare demo, no chrome — what the component pages' phone rails embed. */}
              <Route path="/preview/:id" element={<PreviewPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            {/* Dogfooded: poll our own changelog.jsonl and prompt a reload
                when a new version of the docs ships while the tab is open. */}
            <UpdateWatcher />
          </ImageViewerProvider>
        </ModalProvider>
      </ToastProvider>
    </HashRouter>
  );
}

/** Poll the deployed changelog and surface the library's reload toast. */
function UpdateWatcher() {
  const { newVersion, dismissNewVersion } = useChangelog({ watch: true });
  if (!newVersion) return null;
  return <NewVersionToast entry={newVersion} onDismiss={dismissNewVersion} />;
}

/** The phone mirror's data — same grouping the page sections render. */
const PHONE_GROUPS: PhoneGroupData[] = GROUPS.map((group) => ({
  group,
  items: REGISTRY.filter((e) => GROUP_OF[e.id] === group),
})).filter((g) => g.items.length > 0);

function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-5 pb-24 xl:max-w-6xl">
        <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_302px] xl:gap-14">
          <div className="min-w-0">
            <Hero />
            <ImportLine />
            <div className="mt-14 space-y-16">
              {GROUPS.map((group) => {
                const items = REGISTRY.filter((e) => GROUP_OF[e.id] === group);
                if (items.length === 0) return null;
                return (
                  <section key={group}>
                    <div
                      data-sync-id={`group:${group}`}
                      className="mb-5 flex items-baseline justify-between gap-4 border-b border-border pb-3"
                    >
                      <div>
                        <h2 className="display text-lg text-foreground">{group}</h2>
                        <p className="mt-1 max-w-xl text-sm text-muted-foreground">{GROUP_BLURB[group]}</p>
                      </div>
                      <span className="mono shrink-0 text-[11px] tabular-nums text-muted-foreground">
                        {String(items.length).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
                      {items.map((e) => (
                        <ComponentCard key={e.id} entry={e} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
          {/* Desktop only: the catalogue mirrored into a phone that sticks
              through the whole page and scrolls in sync with it. */}
          <aside className="hidden xl:block">
            <div className="sticky top-20">
              <HomePhone groups={PHONE_GROUPS} version={VERSION} />
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

/** Shell for the standalone guide pages (/start, /theming) — header, scroll, title, footer. */
function GuidePage({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${title} — gabvdl/ui`;
    return () => {
      document.title = 'gabvdl/ui';
    };
  }, [title]);
  return (
    <>
      <Header title={title} />
      <main className="mx-auto max-w-3xl px-5 pb-24">{children}</main>
      <Footer />
    </>
  );
}

function Hero() {
  return (
    <div data-sync-id="hero" className="pt-14 pb-4">
      <p className="eyebrow mb-3">React · TypeScript · Tailwind v4</p>
      <h1 className="display max-w-2xl text-4xl text-foreground sm:text-5xl">
        A personal component library, catalogued.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
        {REGISTRY.length} tree-shakeable React components built on shadcn primitives — grouped by
        type, each with a live demo and full source you can copy straight into your project.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link to="/start">
          <Button className="mono text-xs uppercase tracking-[0.12em]">Get started</Button>
        </Link>
        <Link to="/theming">
          <Button variant="outline" className="mono text-xs uppercase tracking-[0.12em]">
            Theming
          </Button>
        </Link>
        <a href={REPO} target="_blank" rel="noreferrer">
          <Button variant="outline" className="mono text-xs uppercase tracking-[0.12em]">
            Source <ArrowUpRight className="size-4" />
          </Button>
        </a>
        <code className="mono rounded-md border border-border bg-[var(--surface)] px-3 py-2 text-[13px] text-foreground">
          npm i @gabvdl/ui
        </code>
      </div>
    </div>
  );
}

function ComponentPage() {
  const { id } = useParams();
  const entry = REGISTRY.find((e) => e.id === id);
  const name = entry?.name;

  useEffect(() => {
    if (!name) return;
    window.scrollTo(0, 0);
    document.title = `${name} — gabvdl/ui`;
    return () => {
      document.title = 'gabvdl/ui';
    };
  }, [name]);

  if (!entry) return <Navigate to="/" replace />;

  return (
    <>
      <Header title={entry.name} />
      <main className="pb-24">
        {entry.Page ? (
          <>
            <entry.Page />
            <div className="mx-auto max-w-3xl px-5">
              <PropsSection id={entry.id} />
            </div>
          </>
        ) : (
          <div className="relative mx-auto max-w-3xl px-5">
            {/* Desktop only: the same demo re-rendered at phone width, in the gutter. */}
            <ComponentPhoneRail id={entry.id} />
            <div className="py-8">
              <p className="eyebrow mb-2">{GROUP_OF[entry.id] ?? entry.tag}</p>
              <h1 className="display text-3xl text-foreground">{entry.name}</h1>
              <p className="mono mt-2 text-[13px] text-muted-foreground">{entry.sig}</p>
            </div>
            <p className="eyebrow mb-2.5 text-muted-foreground">Live demo</p>
            <div className="rounded-xl border border-border bg-[var(--surface-2)] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              {entry.Demo?.()}
            </div>
            {entry.code && (
              <div className="mt-6">
                <CodeIDE name={entry.name} usage={entry.code} source={fullSource(entry.id)} />
              </div>
            )}
            <PropsSection id={entry.id} />
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

/**
 * A component's live demo with no page chrome at all — the document the
 * {@link ComponentPhoneRail} iframes at device width, so the demo runs in a
 * genuine 390px viewport (media queries and `useIsMobile` included).
 */
function PreviewPage() {
  const { id } = useParams();
  const entry = REGISTRY.find((e) => e.id === id);

  useEffect(() => {
    if (entry) document.title = `${entry.name} — phone preview`;
  }, [entry]);

  if (!entry?.Demo) return <Navigate to="/" replace />;
  return <div className="min-h-dvh bg-background p-4">{entry.Demo()}</div>;
}

/* ─── Props tables — generated at build time from the library's TypeScript ─── */

/** One prop row, straight out of the search index: `VirtualList.overscan` → owner + prop. */
interface PropRow {
  owner: string;
  prop: string;
  /** `?: number` — leading `?` marks an optional prop. */
  type: string;
  summary: string;
  default?: string;
}

/** Full name as the palette knows it (`VirtualList.overscan`) — the jump target key. */
const propKey = (p: PropRow) => `${p.owner}.${p.prop}`;

/** TSDoc summaries carry `backtick` spans — render them as real inline code. */
const inlineCode = (s: string): ReactNode =>
  s.split(/`([^`]+)`/).map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="mono text-[0.9em] text-foreground/85">
        {part}
      </code>
    ) : (
      part
    ),
  );

/**
 * The per-type props tables under a component page's usage block. The data is
 * the same build-time `search-index.json` the Cmd-K palette searches — the Vite
 * plugin reads names, types, TSDoc summaries and defaults (destructuring
 * initializers or `@default` tags) off the library source, so nothing here is
 * hand-maintained. Desktop gets a table; on mobile each prop collapses to an
 * `h5` (name + default on one line) with the description below.
 *
 * When the palette selects a prop it navigates here with `?prop=Owner.name`,
 * and the matching row is scrolled into view and flashed.
 */
function PropsSection({ id }: { id: string }) {
  const [rows, setRows] = useState<PropRow[] | null>(null);
  const [params] = useSearchParams();
  const target = params.get('prop');

  useEffect(() => {
    let alive = true;
    loadSearchIndex()
      .then((entries) => {
        if (!alive) return;
        const optionalLast = (a: PropRow, b: PropRow) =>
          Number(a.type.startsWith('?')) - Number(b.type.startsWith('?')) ||
          a.prop.localeCompare(b.prop);
        setRows(
          entries
            .filter((e) => e.kind === 'prop' && e.id === id)
            .map((e) => {
              const [owner, ...rest] = e.name.split('.');
              return { owner, prop: rest.join('.'), type: e.type ?? '', summary: e.summary, default: e.default };
            })
            .sort((a, b) => a.owner.localeCompare(b.owner) || optionalLast(a, b)),
        );
      })
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [id]);

  // Jump to the prop the palette selected — the row exists only once the index
  // has loaded, so this waits on `rows`. Both layouts carry the same data-prop;
  // scroll whichever one is currently displayed.
  useEffect(() => {
    if (!target || !rows?.length) return;
    const frame = requestAnimationFrame(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-prop="${CSS.escape(target)}"]`));
      const el = els.find((e) => e.offsetParent !== null) ?? els[0];
      if (!el) return;
      el.scrollIntoView({ block: 'center' });
      el.classList.add('prop-flash');
      setTimeout(() => el.classList.remove('prop-flash'), 2000);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, rows]);

  if (!rows?.length) return null;

  const owners = [...new Set(rows.map((r) => r.owner))];

  return (
    <section className="mt-10">
      <p className="eyebrow mb-2.5 text-muted-foreground">Props</p>
      <div className="space-y-8">
        {owners.map((owner) => {
          const props = rows.filter((r) => r.owner === owner);
          return (
            <div key={owner}>
              {owners.length > 1 && (
                <h4 className="mono mb-2 text-sm text-foreground">
                  {owner}
                  <span className="text-muted-foreground">Props</span>
                </h4>
              )}

              {/* Desktop: the table. */}
              <div className="hidden overflow-x-auto rounded-xl border border-border bg-[var(--surface)] sm:block">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border">
                      {['Prop', 'Default', 'Description'].map((h) => (
                        <th key={h} className="eyebrow px-4 py-2.5 font-normal text-muted-foreground">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {props.map((p) => (
                      <tr key={p.prop} data-prop={propKey(p)} className="border-b border-border last:border-b-0">
                        <td className="min-w-36 px-4 py-2.5 align-top">
                          <span className="mono text-foreground">{p.prop}</span>
                          {p.type.startsWith('?') && <span className="mono text-muted-foreground">?</span>}
                          <div className="mono mt-0.5 max-w-56 truncate text-[11px] text-muted-foreground" title={p.type}>
                            {p.type.replace(/^\??: /, '')}
                          </div>
                        </td>
                        <td className="mono max-w-40 px-4 py-2.5 align-top text-[12px] text-[color:var(--cyan-deep)]">
                          {p.default ?? '—'}
                        </td>
                        <td className="px-4 py-2.5 align-top leading-snug text-muted-foreground">
                          {inlineCode(p.summary)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile: name + default on one line, description below — no table. */}
              <div className="divide-y divide-border rounded-xl border border-border bg-[var(--surface)] px-4 sm:hidden">
                {props.map((p) => (
                  <div key={p.prop} data-prop={propKey(p)} className="py-3">
                    <h5 className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="mono min-w-0 truncate text-foreground">
                        {p.prop}
                        {p.type.startsWith('?') && <span className="text-muted-foreground">?</span>}
                      </span>
                      {p.default && (
                        <span className="mono shrink-0 text-[12px] text-[color:var(--cyan-deep)]">= {p.default}</span>
                      )}
                    </h5>
                    <div className="mono mt-0.5 truncate text-[11px] text-muted-foreground">
                      {p.type.replace(/^\??: /, '')}
                    </div>
                    {p.summary && (
                      <p className="mt-1 leading-snug text-[13px] text-muted-foreground">{inlineCode(p.summary)}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ─── The catalogue's own Cmd-K palette ────────────────────────────────────── */

/** Ids that have a page — everything else in the index still searches, but lands
 * back on the catalogue rather than a dead route. */
const HAS_PAGE = new Set(REGISTRY.map((e) => e.id));

const KIND_LABEL: Record<IndexEntry['kind'], string> = {
  component: 'component',
  hook: 'hook',
  util: 'util',
  prop: 'prop',
};

/**
 * The library searching itself: `GlobalSearch` over `search-index.json`, which
 * the Vite plugin regenerates from the TypeScript source on every build — so a
 * new component (and every prop it declares) is discoverable without anyone
 * touching a list.
 */
function DocsSearch({ trigger = 'icon' }: { trigger?: 'icon' | 'bar' }) {
  const navigate = useNavigate();
  return (
    <GlobalSearch<IndexEntry>
      items={loadSearchIndex}
      searchKey="Ctrl+K"
      trigger={trigger}
      triggerLabel="Search components…"
      placeholder="Search components, hooks, props…"
      keys={[
        { name: 'name', weight: 3 },
        { name: 'summary', weight: 1 },
        { name: 'props', weight: 0.8 },
        { name: 'exports', weight: 0.5 },
        { name: 'id', weight: 0.5 },
      ]}
      getItemKey={(e) => `${e.kind}:${e.name}`}
      emptyState="Nothing in the index matches."
      onSelect={(e) => {
        if (HAS_PAGE.has(e.id)) {
          // A prop lands on its row in the page's props table, not just the page.
          navigate(e.kind === 'prop' ? `/c/${e.id}?prop=${encodeURIComponent(e.name)}` : `/c/${e.id}`);
          return;
        }
        // No card of its own — land on the card documenting the same source
        // file if one exists, else the catalogue. Never a dead /c/ route.
        const file = e.file.split('/').pop() ?? '';
        const parent = REGISTRY.find((r) => SOURCE_FILE[r.id] === file);
        navigate(parent ? `/c/${parent.id}` : '/');
      }}
      renderItem={({ item, highlight, active }) => (
        <div
          className={cn(
            'flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors',
            active ? 'border-border bg-muted' : 'border-transparent',
          )}
        >
          <div className="min-w-0">
            <div className="mono truncate text-sm text-foreground">
              {highlight('name')}
              {item.type && <span className="ml-1.5 text-muted-foreground">{item.type}</span>}
            </div>
            <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
              {item.summary ? highlight('summary', { snippet: true }) : item.file}
            </p>
          </div>
          <span className="mono shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[color:var(--cyan-deep)]">
            {KIND_LABEL[item.kind]}
          </span>
        </div>
      )}
    />
  );
}

function Header({ title }: { title?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-[color:var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-3">
          {title ? (
            <Link
              to="/"
              className="mono inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" /> catalogue
            </Link>
          ) : (
            <Link to="/" className="flex items-baseline gap-2">
              <span className="mono text-sm text-foreground">gabvdl</span>
              <span className="mono text-sm text-[color:var(--cyan)]">/ui</span>
              <span className="mono text-[11px] text-muted-foreground">v{VERSION}</span>
            </Link>
          )}
          {title && <span className="mono text-sm text-foreground">{title}</span>}
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          {!title && (
            <nav className="hidden items-center gap-4 sm:flex">
              <Link
                to="/start"
                className="mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Start
              </Link>
              <Link
                to="/theming"
                className="mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Theming
              </Link>
              <Link
                to="/demos"
                className="mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Demos
              </Link>
              <Link
                to="/changelog"
                className="mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
              >
                Changelog
              </Link>
            </nav>
          )}
          {/* Dogfooded: the palette searches this library's own build-time index. */}
          <DocsSearch />
          {/* The library's own toggle, dogfooded — it themes this page. */}
          <ThemeToggle />
          <a href={REPO} target="_blank" rel="noreferrer">
            <Button variant="outline" size="sm" className="mono text-xs uppercase tracking-[0.14em]">
              Source <ArrowUpRight />
            </Button>
          </a>
        </div>
      </div>
    </header>
  );
}

function ImportLine() {
  return (
    <div className="my-8 overflow-x-auto rounded-lg border border-border bg-[var(--surface)] px-4 py-3">
      <code className="mono whitespace-pre text-[0.8rem] leading-relaxed">
        <span className="text-[color:var(--cyan-deep)]">import</span>
        <span className="text-muted-foreground"> {'{ '}</span>
        <span className="text-foreground">
          ImageViewer, ViewableImage, ProgressiveImage, ProgressiveText, ProgressiveList,
          ProgressiveTable, FuzzyList, GlobalSearch, VirtualList, Nav2D, PhonePreview, Modal, useConfirm,
          ToastProvider, useToast, ThemeToggle, useTheme, Spinner, Skeleton, EmptyState,
          StatusBadge, RelativeTime, SearchInput, DropZone, CopyButton, Button, Input, RichInput,
          useLocalStorage, useMediaQuery, useLongPress, relTime, fmtBytes, cn
        </span>
        <span className="text-muted-foreground">{' }'} </span>
        <span className="text-[color:var(--cyan-deep)]">from</span>
        <span className="text-[color:var(--cyan)]"> '@gabvdl/ui'</span>
      </code>
    </div>
  );
}

function ComponentCard({ entry }: { entry: Entry }) {
  const { id, name, sig, Icon } = entry;
  return (
    <Link to={`/c/${id}`} data-sync-id={id} className="comp-card group block text-left" aria-label={`Open ${name}`}>
      <div className="comp-card__art">
        <Icon />
      </div>
      <div className="min-w-0 p-4">
        <div className="mono text-sm text-foreground">{name}</div>
        <div className="mono mt-1 truncate text-[11px] text-muted-foreground">{sig}</div>
      </div>
    </Link>
  );
}

/* ─── Demos ────────────────────────────────────────────────────────────────── */
function Nav2DDemo() {
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">
        The stage below is under a capture blocker. <b className="text-foreground">Hold &amp; drag</b>{' '}
        anywhere to aim the joystick — a ray shoots from the selected tile; release to move the
        selection to the previewed tile. <b className="text-foreground">Single-tap</b> a tile to select
        it, <b className="text-foreground">double-tap</b> to activate it. Touch or mouse.
      </p>
      <Nav2DProvider bounds="container" defaultSelectedId="save" defaultEnabled>
        <Nav2DStage />
      </Nav2DProvider>
    </div>
  );
}

const swatches: { id: string; label: string; color: string }[] = [
  { id: 'cyan', label: 'Cyan', color: 'var(--cyan)' },
  { id: 'safe', label: 'Safelight', color: 'var(--safelight)' },
  { id: 'paper', label: 'Paper', color: 'var(--paper-dim)' },
];

function Nav2DStage() {
  const { selectedId, previewId } = useNav2D();
  const [log, setLog] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const [starred, setStarred] = useState(false);
  const [accent, setAccent] = useState('var(--cyan)');
  const fire = (name: string) => setLog((l) => [name, ...l].slice(0, 5));

  const tileClass = (extra?: string) =>
    cn(
      'flex h-full min-h-[3.5rem] w-full select-none items-center justify-center rounded-[10px] border border-border bg-[var(--tint)] px-3 text-center text-sm text-foreground',
      extra,
    );

  return (
    <div>
      {/* The play area — a mix of buttons, cards and swatches at varied spots. */}
      <div
        className="grid grid-cols-3 gap-3 rounded-xl border border-dashed border-border bg-[var(--surface)] p-4"
        style={{ minHeight: 300 }}
      >
        <Nav2DItem id="save" radius={10} onActivate={() => fire('Save')}>
          <div className={tileClass('font-medium text-[color:var(--cyan)]')}>Save</div>
        </Nav2DItem>
        <Nav2DItem id="counter" radius={10} onActivate={() => setCount((c) => c + 1)}>
          <div className={tileClass('flex-col gap-0.5')}>
            <span className="mono text-lg tabular-nums text-foreground">{count}</span>
            <span className="mono text-[10px] text-muted-foreground">2×-tap ++</span>
          </div>
        </Nav2DItem>
        <Nav2DItem id="star" radius={10} onActivate={() => setStarred((s) => !s)}>
          <div className={tileClass(starred ? 'text-[color:var(--safelight)]' : '')}>
            {starred ? '★ Starred' : '☆ Star'}
          </div>
        </Nav2DItem>

        <Nav2DItem id="note" radius={10} onActivate={() => fire('Open note')}>
          <div className={cn(tileClass('col-span-1 flex-col items-start gap-1 text-left'))}>
            <span className="text-foreground">Note</span>
            <span className="mono text-[10px] leading-tight text-muted-foreground">a plain div target</span>
          </div>
        </Nav2DItem>
        <Nav2DItem id="accent" radius={10} onActivate={() => fire('Recolour')}>
          <div className={tileClass('gap-2')}>
            {swatches.map((s) => (
              <button
                key={s.id}
                onClick={() => setAccent(s.color)}
                aria-label={s.label}
                className="size-5 rounded-full ring-1 ring-border"
                style={{ background: s.color, outline: accent === s.color ? '2px solid var(--foreground)' : 'none', outlineOffset: 1 }}
              />
            ))}
          </div>
        </Nav2DItem>
        <Nav2DItem id="delete" radius={10} onActivate={() => fire('Delete')}>
          <div className={tileClass('text-[color:var(--destructive,#e5484d)]')}>Delete</div>
        </Nav2DItem>

        <Nav2DItem id="wide" radius={10} onActivate={() => fire('Submit')}>
          <div className={tileClass('col-span-2')} style={{ background: 'color-mix(in srgb, var(--cyan) 14%, transparent)' }}>
            Submit — a wide button
          </div>
        </Nav2DItem>
        <Nav2DItem id="chip" radius={999} onActivate={() => fire('Tag')}>
          <div className={cn(tileClass('rounded-full text-xs'), 'min-h-0 py-2')}>#tag</div>
        </Nav2DItem>
      </div>

      {/* Live readout — visible through the transparent blocker. */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 mono text-[11px]">
        <span className="text-muted-foreground">
          selected <span className="text-[color:var(--cyan)]">{selectedId ?? '—'}</span>
        </span>
        <span className="text-muted-foreground">
          preview <span className="text-[color:var(--safelight)]">{previewId ?? '—'}</span>
        </span>
        <span className="text-muted-foreground">
          fired{' '}
          <span className="text-foreground" style={{ color: accent }}>
            {log[0] ?? '—'}
          </span>
          {log.length > 1 && <span className="text-muted-foreground/60"> · {log.slice(1).join(' · ')}</span>}
        </span>
      </div>
    </div>
  );
}

function ImageViewerDemo() {
  const { open } = useImageViewer();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {specimens.slice(0, 8).map((s, i) => (
          <div key={s.id} className="group relative aspect-square overflow-hidden rounded-md border border-border">
            <ViewableImage
              images={specimenFulls}
              index={i}
              thumb={thumbUrl(s.id)}
              full={specimenFulls[i]}
              alt={s.alt}
              imgClassName="cyanotype group-hover:scale-[1.05]"
            />
          </div>
        ))}
      </div>

      {/* The same overlay, read as a story: a mixed image/video reel that
          advances itself behind a progress bar. Tap the sides to step, hold to
          pause. */}
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={() => open(storyReel, { story: true })}>
          <Play /> Play as story
        </Button>
        <span className="text-xs text-muted-foreground">
          4 slides, one of them a video — auto-advances, tap-hold to pause
        </span>
      </div>
    </div>
  );
}

function ViewableImageDemo() {
  const set = specimens.slice(0, 3);
  const urls = set.map((s) => fullUrl(s.id));
  return (
    <div className="grid grid-cols-3 gap-2">
      {set.map((s, i) => (
        <div key={s.id} className="group relative aspect-[3/4] overflow-hidden rounded-md border border-border">
          <ViewableImage
            images={urls}
            index={i}
            thumb={thumbUrl(s.id)}
            full={urls[i]}
            alt={s.alt}
            imgClassName="cyanotype group-hover:scale-[1.05]"
          />
        </div>
      ))}
    </div>
  );
}

function ProgressiveImageDemo() {
  const s = specimens[4];
  return (
    <div className="group mx-auto max-w-xs">
      <ProgressiveImage
        thumb={thumbUrl(s.id)}
        full={fullUrl(s.id)}
        alt={s.alt}
        className="aspect-[4/3] overflow-hidden rounded-lg border border-border"
        imgClassName="cyanotype"
      />
      <p className="mt-2 mono text-[11px] text-muted-foreground">Scroll-lazy · blur → full cross-fade</p>
    </div>
  );
}

function GlobalSearchDemo() {
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        This is the palette the header runs — press{' '}
        <kbd className="mono rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">Ctrl</kbd>{' '}
        <kbd className="mono rounded border border-border bg-muted px-1.5 py-0.5 text-[11px]">K</kbd> anywhere on
        this page, or use the bar below. It searches a{' '}
        <b className="text-foreground">static index generated at build time</b> from the library's TypeScript
        source, so every component, hook, utility <i>and prop</i> is in it. Try{' '}
        <code className="mono text-[color:var(--cyan-deep)]">debounce</code>,{' '}
        <code className="mono text-[color:var(--cyan-deep)]">"overscan"</code> (quoted = exact substring), or{' '}
        <code className="mono text-[color:var(--cyan-deep)]">zoom</code>.
      </p>
      <DocsSearch trigger="bar" />
      <p className="text-[13px] text-muted-foreground">
        Modal + FuzzyList + VirtualList, wired together: the results list is windowed, the search is debounced
        (400 ms) and quote-aware, and the index is fetched lazily on first open.
      </p>
    </div>
  );
}

/** The specimen plates, given the metadata a real collection would carry. */
const PLATE_KINDS = ['landscape', 'study', 'still life', 'terrain'] as const;
const plates = specimens.map((s, i) => ({
  id: s.id,
  label: s.label,
  // The alt text reads "Cyanotype specimen — alpine reservoir"; the part after
  // the dash is the actual subject, which is what's worth searching.
  subject: s.alt.split('—')[1]?.trim() ?? s.alt,
  kind: PLATE_KINDS[i % PLATE_KINDS.length],
  year: 1889 + (i % 7),
  thumb: thumbUrl(s.id),
  full: fullUrl(s.id),
}));

function CollectionDemo() {
  const [view, setView] = useState<CollectionView>('cards');
  const { open } = useImageViewer();
  const fulls = plates.map((p) => p.full);

  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-muted-foreground">
        The same twelve plates, two ways — hit the{' '}
        <b className="text-foreground">toggle on the right of the search bar</b>. Both views are windowed by{' '}
        <code className="mono text-[color:var(--cyan-deep)]">VirtualList</code> (cards are chunked into rows, so a
        grid costs what a list costs), every picture blur-up loads through{' '}
        <code className="mono text-[color:var(--cyan-deep)]">ProgressiveImage</code> only as it nears the viewport,
        and the search box is <code className="mono text-[color:var(--cyan-deep)]">FuzzyList</code> — so typing{' '}
        <code className="mono text-[color:var(--cyan-deep)]">hound</code> filters and marks the match in whichever
        view you're in. Click a plate to open the viewer.
      </p>

      <Collection
        items={plates}
        view={view}
        onViewChange={setView}
        getTitle={(p) => p.subject}
        getSubtitle={(p) => `${p.label} · ${p.year}`}
        getImage={(p) => ({ thumb: p.thumb, full: p.full, alt: p.subject })}
        getItemKey={(p) => p.id}
        titleKey="subject"
        searchKeys={['subject', 'kind', 'label']}
        searchPlaceholder="Search the plates… (try “hound”, or “study”)"
        debounce={200}
        columns={{ base: 2, md: 3 }}
        aspect="4 / 3"
        onSelect={(p) => open(fulls, plates.indexOf(p))}
        renderOverlay={({ item }) => (
          <span className="absolute left-1.5 top-1.5 rounded bg-[var(--ink-950)]/70 px-1.5 py-0.5 mono text-[10px] text-[var(--paper)] backdrop-blur-sm">
            {item.kind}
          </span>
        )}
        renderMeta={({ item, view: v }) =>
          v === 'list' ? (
            <span className="mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{item.kind}</span>
          ) : null
        }
        listClassName="h-[420px]"
      />
    </div>
  );
}

function FuzzyListDemo() {
  const kindColor: Record<Node['kind'], string> = {
    service: 'var(--cyan)',
    project: 'var(--safelight)',
    box: 'var(--paper-dim)',
  };
  return (
    <FuzzyList
      items={nodes}
      keys={['name', 'host', 'desc', 'kind']}
      getItemKey={(n) => n.name}
      placeholder='Search the homelab… (try "lab" for an exact match)'
      autoFocus
      debounce={200}
      smooth
      className="h-[380px]"
      renderItem={({ highlight, active, item }) => (
        <div
          className={cn(
            'cursor-pointer rounded-lg border px-3 py-2 transition-colors',
            active ? 'border-[color:var(--cyan)]/50 bg-[var(--tint-strong)]' : 'border-transparent hover:bg-[var(--tint)]',
          )}
        >
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full" style={{ background: kindColor[item.kind] }} />
            <span className="mono text-[13px] text-foreground">{highlight('name')}</span>
            <span className="mono ml-auto text-[11px] text-muted-foreground">{highlight('host')}</span>
          </div>
          <p className="mt-1 line-clamp-1 text-[12px] text-muted-foreground">{highlight('desc', { snippet: true })}</p>
        </div>
      )}
    />
  );
}

function PhonePreviewDemo() {
  return (
    <div className="flex justify-center">
      <PhonePreview screenWidth={256} statusBar>
        <div className="px-4 pb-6">
          <h3 className="display mt-2 text-2xl text-foreground">Notes</h3>
          <div className="mt-3 space-y-2">
            {['Deploy ui.gabvdl.xyz', 'Cyanotype palette', 'FuzzyList API', 'Phone frame, no deps', 'Ship v0.1.0'].map(
              (t, i) => (
                <div key={t} className="rounded-lg border border-border bg-[var(--tint)] px-3 py-2">
                  <div className="text-sm text-foreground">{t}</div>
                  <div className="mono text-[10px] text-muted-foreground">{i === 0 ? 'just now' : `${i * 2}h ago`}</div>
                </div>
              ),
            )}
          </div>
        </div>
      </PhonePreview>
    </div>
  );
}

function IframePreviewDemo() {
  const [url, setUrl] = useState('https://ui.gabvdl.xyz');
  return (
    <div className="flex flex-col items-center gap-3">
      <IframePreview
        url={url}
        onUrlChange={setUrl}
        title="Live preview"
        label="Open preview"
        cacheBust
        actions={
          <>
            <Badge>deployed</Badge>
            <span className="mono truncate text-[11px] text-muted-foreground">{url}</span>
          </>
        }
      >
        {({ open }) => (
          <button
            type="button"
            onClick={open}
            className="group w-64 overflow-hidden rounded-xl border border-border bg-[var(--tint)] text-left transition-colors hover:border-[var(--cyan)]"
          >
            <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
              <span className="size-2 rounded-full bg-[var(--cyan)] opacity-70" />
              <span className="mono truncate text-[11px] text-muted-foreground">{url}</span>
            </div>
            <div className="px-3 py-6 text-center text-sm text-foreground">
              Click to preview full-screen
              <div className="mt-1 text-[11px] text-muted-foreground">
                editable URL · reload · phone / desktop
              </div>
            </div>
          </button>
        )}
      </IframePreview>
    </div>
  );
}

interface HeatRow {
  id: number;
  label: string;
  heat: number;
}

const HEAT_LABELS = [
  'deploy pipeline',
  'auth service',
  'image indexer',
  'traefik router',
  'sqlite store',
  'sse watcher',
  'token counter',
  'skill runner',
  'plan viewer',
  'conv archive',
  'memory sync',
  'search index',
];

const VLIST_SPEEDS = [
  { label: 'brisk', ms: 260 },
  { label: 'default', ms: 520 },
  { label: 'languid', ms: 1000 },
];

function VirtualListDemo() {
  const [smooth, setSmooth] = useState(true);
  const [speed, setSpeed] = useState(520);
  const [playing, setPlaying] = useState(true);
  const [rows, setRows] = useState<HeatRow[]>(() =>
    Array.from({ length: 48 }, (_, i) => ({
      id: i,
      label: `${HEAT_LABELS[i % HEAT_LABELS.length]} #${i}`,
      heat: Math.round(Math.random() * 100),
    })),
  );

  // Bump a handful of random rows' "activity", which re-sorts the list — the
  // exact reorder the `smooth` prop is meant to make legible.
  const bump = () =>
    setRows((prev) => {
      const next = prev.map((r) => ({ ...r }));
      for (let k = 0; k < 5; k++) {
        const r = next[Math.floor(Math.random() * next.length)];
        r.heat = Math.min(100, r.heat + 12 + Math.floor(Math.random() * 40));
      }
      // gentle global decay so values keep circulating
      for (const r of next) r.heat = Math.max(0, r.heat - 3);
      return next;
    });

  // Leave enough air after the slowest glide that a reorder finishes before the
  // next one starts, so the auto-play reads as a sequence of moves rather than
  // as rows never settling.
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(bump, speed + 700);
    return () => clearInterval(t);
  }, [playing, speed]);

  const sorted = [...rows].sort((a, b) => b.heat - a.heat);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSmooth((s) => !s)}
          className={cn(
            'mono rounded-md border px-2.5 py-1.5 text-[11px] transition-colors',
            smooth
              ? 'border-[color:var(--cyan-deep)] bg-[var(--tint-strong)] text-[color:var(--cyan-deep)]'
              : 'border-border text-muted-foreground hover:text-foreground',
          )}
        >
          smooth: {smooth ? 'on' : 'off'}
        </button>
        <button
          onClick={bump}
          className="mono rounded-md border border-border px-2.5 py-1.5 text-[11px] text-foreground transition-colors hover:bg-[var(--tint)]"
        >
          bump activity
        </button>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="mono rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          {playing ? '❚❚ pause' : '▶ auto'}
        </button>
        <div className="mono flex items-center gap-1 text-[11px] text-muted-foreground">
          <span className="pl-1 pr-0.5">speed</span>
          {VLIST_SPEEDS.map((s) => (
            <button
              key={s.ms}
              onClick={() => setSpeed(s.ms)}
              disabled={!smooth}
              className={cn(
                'rounded-md border px-2 py-1.5 text-[11px] transition-colors disabled:opacity-40',
                speed === s.ms
                  ? 'border-[color:var(--cyan-deep)] bg-[var(--tint-strong)] text-[color:var(--cyan-deep)]'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {s.label} · {s.ms}ms
            </button>
          ))}
        </div>
      </div>
      <VirtualList
        items={sorted}
        className="h-[360px] rounded-lg border border-border"
        estimateSize={48}
        smooth={smooth}
        smoothDuration={speed}
        getItemKey={(r) => r.id}
        renderItem={(r, i) => (
          <div className="px-2" style={{ paddingBottom: 6 }}>
            <div className="flex items-center gap-3 rounded-md border border-border bg-[var(--tint)] px-3 py-2">
              <span className="mono w-6 shrink-0 text-[11px] tabular-nums text-[color:var(--cyan-deep)]">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-foreground">{r.label}</span>
              <div className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-[var(--tint-strong)]">
                <div
                  className="h-full rounded-full bg-[color:var(--cyan-deep)]"
                  style={{ width: `${r.heat}%` }}
                />
              </div>
              <span className="mono w-7 shrink-0 text-right text-[11px] tabular-nums text-muted-foreground">
                {r.heat}
              </span>
            </div>
          </div>
        )}
      />
      <p className="mt-2 mono text-[11px] text-muted-foreground">
        48 rows auto-sort by activity · toggle <span className="text-foreground">smooth</span> to see
        rows glide vs. teleport · every row that moves animates, and one moving{' '}
        <span className="text-foreground">up</span> passes in front of the ones it displaces · scroll
        to see windowing
      </p>
    </div>
  );
}

function AnimatedListDemo() {
  const [playing, setPlaying] = useState(true);
  // A short, fit-content list — six "agents" whose live cost re-sorts them.
  const [rows, setRows] = useState(() =>
    ['Deploy', 'Migrate DB', 'Fetch feed', 'Build image', 'Run tests', 'Index files'].map(
      (label, i) => ({ id: i, label, cost: (i + 1) * 0.4 }),
    ),
  );

  const bump = () =>
    setRows((prev) =>
      prev.map((r, i) =>
        // nudge two rows so the order actually changes
        i % 3 === 0 ? { ...r, cost: r.cost + 0.3 + (i % 2) * 0.5 } : r,
      ),
    );

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(bump, 1100);
    return () => clearInterval(t);
  }, [playing]);

  const sorted = [...rows].sort((a, b) => b.cost - a.cost);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button
          onClick={bump}
          className="mono rounded-md border border-border px-2.5 py-1.5 text-[11px] text-foreground transition-colors hover:bg-[var(--tint)]"
        >
          bump cost
        </button>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="mono rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          {playing ? '❚❚ pause' : '▶ auto'}
        </button>
      </div>
      {/* No fixed height — the list takes exactly its content's height. */}
      <AnimatedList
        items={sorted}
        getItemKey={(r) => r.id}
        className="space-y-2"
        renderItem={(r, i) => (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-[var(--tint)] px-3 py-2.5">
            <span className="mono w-5 shrink-0 text-[11px] tabular-nums text-[color:var(--cyan-deep)]">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-foreground">{r.label}</span>
            <span className="mono shrink-0 text-[11px] tabular-nums text-muted-foreground">
              ${r.cost.toFixed(2)}
            </span>
          </div>
        )}
      />
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        six rows auto-sort by cost · the list sizes to its content (no scroll box) · rows{' '}
        <span className="text-foreground">glide</span> to their new slot when the order changes
      </p>
    </div>
  );
}

function HoldEditableDemo() {
  // Short hold for the demo (600ms) so the gesture is quick to try; the
  // library default is a deliberate 1.4s.
  const [rows, setRows] = useState(() =>
    ['Traefik', 'Authelia', 'Grafana', 'Jellyfin', 'Gitea'].map((label, i) => ({
      id: String(i),
      label,
    })),
  );

  return (
    <div>
      <HoldEditable
        items={rows}
        getKey={(r) => r.id}
        onReorder={setRows}
        holdDelay={600}
        stashLabel={(r) => r.label}
        className="space-y-2"
      >
        {(r, { held, editing, pressing, index }) => (
          <div
            className={cn(
              'flex cursor-grab items-center gap-3 rounded-xl border border-border bg-[var(--tint)] px-3 py-2.5 transition-colors',
              (held || pressing) && 'border-[color:var(--cyan-deep)]',
              editing && !held && 'opacity-80',
            )}
          >
            <span className="mono w-5 shrink-0 text-[11px] tabular-nums text-[color:var(--cyan-deep)]">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-foreground">{r.label}</span>
            <span className="mono shrink-0 text-[11px] text-muted-foreground">⠿</span>
          </div>
        )}
      </HoldEditable>
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        press and <span className="text-foreground">hold</span> a card (0.6s here, 1.4s default) to
        pick it up · the rest jump in place · drag over a slot and release to commit — Esc cancels ·
        the stash popover is on by default, so dragging a card into it{' '}
        <span className="text-foreground">removes it undoably</span>
      </p>

      <div className="mt-6 border-t border-dashed border-border pt-5">
        <HoldEditableCompactDemo />
      </div>

      <div className="mt-6 border-t border-dashed border-border pt-5">
        <HoldEditableStashDemo />
      </div>

      <div className="mt-6 border-t border-dashed border-border pt-5">
        <HoldEditableFreeformDemo />
      </div>

      <div className="mt-6 border-t border-dashed border-border pt-5">
        <HoldEditableNestedDemo />
      </div>
    </div>
  );
}

/** Tall cards: entering edit mode collapses the column to label rows. */
function HoldEditableCompactDemo() {
  const [cards, setCards] = useState(() => [
    { id: 'cost', label: 'Cost', body: '$12.40 · 4.2M tokens · 38 turns' },
    { id: 'footprint', label: 'Estimated footprint', body: '31 g eqCO₂ · 0.4 L · 0.08 kWh' },
    { id: 'commits', label: 'Commits', body: '6 commits · 214 additions · 51 deletions' },
  ]);

  return (
    <div>
      <HoldEditable
        items={cards}
        getKey={(c) => c.id}
        onReorder={setCards}
        holdDelay={600}
        compactLabel={(c) => c.label}
        stashLabel={(c) => c.label}
        className="space-y-3"
      >
        {(c) => (
          <div className="rounded-xl border border-border bg-[var(--tint)] p-3">
            <div className="mono text-[10px] uppercase tracking-wide text-muted-foreground">
              {c.label}
            </div>
            <div className="mt-2 text-sm text-foreground">{c.body}</div>
            <div className="mt-3 h-12 rounded-lg border border-dashed border-border" />
          </div>
        )}
      </HoldEditable>
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        cards taller than 96px <span className="text-foreground">collapse to label rows</span> for
        the duration of edit mode — the whole list fits on screen, so a reorder is one short drag
      </p>
    </div>
  );
}

/** A stat dashboard with more tiles than slots: 4×2 visible, 4 benched in the stash. */
function HoldEditableStashDemo() {
  const [tiles, setTiles] = useState(() => STASH_STATS.slice(0, 8));
  const [benched, setBenched] = useState(() => STASH_STATS.slice(8));

  return (
    <div>
      <HoldEditable
        items={tiles}
        getKey={(t) => t.id}
        onReorder={setTiles}
        stash={benched}
        onStashChange={(items, stash) => {
          setTiles(items);
          setBenched(stash);
        }}
        stashPlacement="bottom"
        stashLabel={(t) => t.label}
        holdDelay={600}
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {(t, { held, pressing }) => (
          <StatTile
            label={t.label}
            value={t.value}
            delta={t.delta}
            goodDirection={t.goodDirection}
            className={cn(
              'cursor-grab p-3 transition-colors',
              (held || pressing) && 'border-[color:var(--cyan-deep)]',
            )}
          />
        )}
      </HoldEditable>
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        the same gesture on a <span className="text-foreground">grid</span> — with 12 stats for 8
        slots, the overflow lives in a <span className="text-foreground">stash</span>: hold a tile
        to start editing and the stash pops under the grid · drag a tile onto it to bench it · drag
        a tag onto a tile to swap it in · edit mode survives drops — tap outside or Esc to finish
      </p>
    </div>
  );
}

/** Freeform: the reorder gesture also renames the rows and grows the list. */
function HoldEditableFreeformDemo() {
  const nextId = useRef(4);
  const [steps, setSteps] = useState(() => [
    { id: '0', text: 'Pull main, cut a worktree' },
    { id: '1', text: 'Bump the version' },
    { id: '2', text: 'Publish to verdaccio' },
    { id: '3', text: 'Deploy the docs' },
  ]);

  return (
    <div>
      <HoldEditable
        items={steps}
        getKey={(s) => s.id}
        onReorder={setSteps}
        holdDelay={600}
        freeform
        getText={(s) => s.text}
        onTextChange={(s, text) =>
          setSteps((all) => all.map((x) => (x.id === s.id ? { ...x, text } : x)))
        }
        onAdd={(text) =>
          setSteps((all) => [...all, { id: String(nextId.current++), text }])
        }
        onRemove={(s) => setSteps((all) => all.filter((x) => x.id !== s.id))}
        addPlaceholder="Add a step…"
        // The stash stays ON (the default) on purpose: it is what makes edit
        // mode persistent, and freeform needs to survive a drop — otherwise
        // every reorder would close the fields you came to type in.
        stashLabel={(s) => s.text}
        className="space-y-2"
      >
        {(s, { editing }) => (
          <div className="flex items-center gap-3 rounded-xl border border-border bg-[var(--tint)] px-3 py-2.5">
            <span
              className={cn(
                'size-4 shrink-0 rounded-[5px] border border-border',
                editing && 'opacity-40',
              )}
            />
            <span className="min-w-0 flex-1 truncate text-sm text-foreground">{s.text}</span>
          </div>
        )}
      </HoldEditable>
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        one gesture does all three: <span className="text-foreground">hold a row</span> (0.6s here)
        and the checklist turns into text fields · drag by the grip to reorder ·{' '}
        <span className="text-foreground">tap the text to rename it</span> — Enter or blur commits ·
        the last row <span className="text-foreground">adds</span> · × deletes outright, the stash
        below benches undoably · Esc or a tap outside leaves edit mode
      </p>
      <p className="mt-1 mono text-[11px] text-muted-foreground">
        edit mode has to <span className="text-foreground">survive the drop</span> for any of that
        to be typeable, which is exactly what the (default) stash gives it
      </p>
    </div>
  );
}

/** Nested groups: reorder the cards, or the chips inside one, with one gesture. */
function HoldEditableNestedDemo() {
  const [cards, setCards] = useState(() => [
    { id: 'build', title: 'Build', chips: ['lint', 'typecheck', 'bundle'] },
    { id: 'test', title: 'Test', chips: ['unit', 'a11y', 'visual'] },
    { id: 'ship', title: 'Ship', chips: ['publish', 'deploy', 'notify'] },
  ]);

  const setChips = (id: string, chips: string[]) =>
    setCards((all) => all.map((c) => (c.id === id ? { ...c, chips } : c)));

  return (
    <div>
      <HoldEditable
        items={cards}
        getKey={(c) => c.id}
        onReorder={setCards}
        holdDelay={600}
        // The outer column must NOT collapse: compact edit mode swaps the cards
        // for label rows, which would unmount the inner groups this demo is about.
        compactEdit={false}
        stash={false}
        className="space-y-3"
      >
        {(card, { held, editing }) => (
          <div
            className={cn(
              'rounded-xl border border-border bg-[var(--tint)] p-3 transition-colors',
              held && 'border-[color:var(--cyan-deep)]',
              editing && !held && 'opacity-80',
            )}
          >
            <div className="mono text-[10px] uppercase tracking-wide text-muted-foreground">
              {card.title}
            </div>
            <HoldEditable
              items={card.chips}
              getKey={(c) => c}
              onReorder={(next) => setChips(card.id, next)}
              holdDelay={600}
              stash={false}
              className="mt-2 flex flex-wrap gap-2"
            >
              {(chip, { held: chipHeld }) => (
                <span
                  className={cn(
                    'rounded-full border border-border bg-[var(--surface)] px-2.5 py-1 mono text-[11px] text-foreground transition-colors',
                    chipHeld && 'border-[color:var(--cyan-deep)]',
                  )}
                >
                  {chip}
                </span>
              )}
            </HoldEditable>
          </div>
        )}
      </HoldEditable>
      <p className="mt-3 mono text-[11px] text-muted-foreground">
        groups nest: hold a <span className="text-foreground">chip</span> and only its row
        rearranges — <span className="text-foreground">the innermost group takes the press</span>,
        so a single hold can never pick up two items at once · hold the card's chrome (its title,
        the padding) to reorder the column instead
      </p>
    </div>
  );
}

const STASH_STATS: {
  id: string;
  label: string;
  value: string;
  delta?: number;
  goodDirection?: 'up' | 'down';
}[] = [
  { id: 'req', label: 'Requests', value: '48.2k', delta: 12.4 },
  { id: 'err', label: 'Errors', value: '23', delta: -18, goodDirection: 'down' },
  { id: 'p95', label: 'p95 latency', value: '212ms', delta: -4.2, goodDirection: 'down' },
  { id: 'up', label: 'Uptime', value: '99.98%' },
  { id: 'cpu', label: 'CPU', value: '38%', delta: 6.1, goodDirection: 'down' },
  { id: 'mem', label: 'Memory', value: '21.4GB', delta: 2.8, goodDirection: 'down' },
  { id: 'disk', label: 'Disk', value: '61%' },
  { id: 'net', label: 'Bandwidth', value: '84MB/s', delta: 22 },
  { id: 'ctn', label: 'Containers', value: '47', delta: 4.4 },
  { id: 'build', label: 'Builds', value: '128', delta: 9.6 },
  { id: 'vis', label: 'Visitors', value: '3.1k', delta: 15.2 },
  { id: 'gpu', label: 'GPU temp', value: '64°C', delta: -3.1, goodDirection: 'down' },
];

function ChangelogDemo() {
  // Real data, dogfooded: the same /changelog.jsonl this site generates from
  // CHANGELOG.md at build time — paged into the modal to demo onLoadMore.
  const { entries: changelog } = useChangelog();
  const PAGE = 4;
  const [count, setCount] = useState(4);
  const [loading, setLoading] = useState(false);
  const [update, setUpdate] = useState<ChangelogEntry | null>(null);
  const entries = changelog.slice(0, count);
  const hasMore = count < changelog.length;
  const loadMore = () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setTimeout(() => {
      setCount((c) => Math.min(c + PAGE, changelog.length));
      setLoading(false);
    }, 450);
  };
  const simulateUpdate = () =>
    setUpdate({
      version: '9.9.9',
      title: 'A shiny new version just shipped',
      changes: ['Simulated update — hit Reload to see the toast behaviour'],
    });
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-sm text-muted-foreground">
        Trigger + modal + a "new version" reload toast. The entry list is a{' '}
        <span className="mono text-foreground">VirtualList</span> that pages in older releases as you
        scroll.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Changelog
          entries={entries}
          hasMore={hasMore}
          loading={loading}
          onLoadMore={loadMore}
          newVersion={update}
          onDismissNewVersion={() => setUpdate(null)}
          trigger={({ open, hasUpdate }) => (
            <Button onClick={open}>
              Open changelog
              {hasUpdate && <span className="ml-1.5 size-1.5 rounded-full bg-primary-foreground" />}
            </Button>
          )}
        />
        <Button variant="outline" onClick={simulateUpdate} disabled={update !== null}>
          Simulate update
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Full release history on the{' '}
        <Link to="/changelog" className="text-primary underline-offset-2 hover:underline">
          /changelog page
        </Link>{' '}
        — same JSONL, rendered by <span className="mono">ChangelogPage</span>.
      </p>
    </div>
  );
}

function ButtonDemo() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 1800);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Default</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Button size="sm" icon={<Plus />}>
          Small
        </Button>
        <Button size="md" icon={<Plus />}>
          Medium
        </Button>
        <Button size="lg" icon={<Plus />}>
          Large
        </Button>
        <Button variant="outline" icon={<ArrowUpRight />} iconPosition="right">
          Trailing icon
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="icon-sm" variant="outline" icon={<Copy />} tooltip="Copy — small" />
        <Button size="icon-md" variant="outline" icon={<Copy />} tooltip="Copy — medium" />
        <Button size="icon-lg" variant="outline" icon={<Copy />} tooltip="Copy — large" />
        <Button
          size="icon-md"
          variant="destructive"
          icon={<Trash2 />}
          tooltip="Delete run"
          tooltipSide="bottom"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button icon={<Save />} loading={saving} loadingText="Saving…" onClick={save}>
          Save
        </Button>
        <Button
          variant="outline"
          icon={<Check />}
          disabled
          tooltip="Nothing to publish yet"
          tooltipSide="right"
        >
          Publish
        </Button>
      </div>
    </div>
  );
}

function InputDemo() {
  return (
    <div className="max-w-sm space-y-3">
      <Input placeholder="Search the catalogue…" />
      <Input type="email" placeholder="you@example.com" />
      <div>
        <Input cacheKey="ds-input-demo" cacheLocation="local" placeholder="Type, then reload the page…" />
        <p className="mt-1.5 mono text-[11px] text-muted-foreground">
          cacheKey · persists to localStorage · survives reload
        </p>
      </div>
      <Input disabled placeholder="Disabled" />
    </div>
  );
}

function TextareaDemo() {
  return (
    <div className="max-w-sm space-y-3">
      <Textarea placeholder="Grows as you type…" />
      <div>
        <Textarea rows={2} maxRows={5} placeholder="Caps out at 5 rows, then scrolls" />
        <p className="mt-1.5 mono text-[11px] text-muted-foreground">rows=2 · maxRows=5</p>
      </div>
      <Textarea disabled placeholder="Disabled" />
    </div>
  );
}

function FieldDemo() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('not-an-email');
  const emailError = email && !email.includes('@') ? 'Enter a valid email address' : undefined;

  return (
    <div className="max-w-sm space-y-4">
      <Field label="Display name" hint="Shown on your public profile">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" />
      </Field>
      <Field label="Email" required error={emailError}>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Bio" hint="Optional — a couple of sentences">
        <Textarea rows={2} placeholder="What are you building?" />
      </Field>
    </div>
  );
}

const SELECT_MODELS = [
  { value: 'qwen3-vl-8b', label: 'Qwen 3 VL 8B', description: 'local · EVOX2 · vision' },
  { value: 'gemma-3-27b', label: 'Gemma 3 27B', description: 'local · EVOX2' },
  { value: 'claude-fable-5', label: 'Claude Fable 5', description: 'API' },
  { value: 'claude-haiku-4-5', label: 'Claude Haiku 4.5', description: 'API' },
  { value: 'gpt-5', label: 'GPT-5', description: 'no key configured', disabled: true },
];

const SELECT_SERVICES = [
  'traefik', 'authelia', 'gitea', 'grafana', 'loki', 'prometheus', 'jellyfin',
  'homepage', 'ai-agent', 'kanban', 'music-dl', '3d-gen', 'image-gen', 'registry',
].map((s) => ({ value: s, label: s }));

function SelectDemo() {
  const [model, setModel] = useState<string | null>('qwen3-vl-8b');
  const [service, setService] = useState<string | null>(null);

  return (
    <div className="max-w-sm space-y-4">
      <div>
        <Select label="Model" options={SELECT_MODELS} value={model} onValueChange={setModel} />
        <p className="mt-1.5 mono text-[11px] text-muted-foreground">
          descriptions · disabled options · check on the pick
        </p>
      </div>
      <div>
        <Select
          label="Restart a service"
          options={SELECT_SERVICES}
          value={service}
          onValueChange={setService}
          placeholder="Pick a service…"
        />
        <p className="mt-1.5 mono text-[11px] text-muted-foreground">
          14 options → the filter input appears · bottom sheet on phones
        </p>
      </div>
    </div>
  );
}

function SwitchDemo() {
  const [push, setPush] = useState(true);

  return (
    <div className="max-w-sm space-y-5">
      <div className="flex items-center gap-4">
        <Switch defaultChecked />
        <Switch />
        <Switch size="sm" defaultChecked />
        <Switch disabled defaultChecked />
      </div>
      <div className="space-y-4 border-t border-border pt-4">
        <Switch
          label="Push notifications"
          description={push ? 'Deploys, finished jobs, asks' : 'You will miss the deploys'}
          checked={push}
          onCheckedChange={setPush}
        />
        <Switch label="Wake the GPU box on demand" description="WoL before each queued job" />
      </div>
    </div>
  );
}

function CheckboxDemo() {
  const [items, setItems] = useState({ traefik: true, authelia: true, gitea: false });
  const values = Object.values(items);
  const allChecked = values.every(Boolean);
  const someChecked = values.some(Boolean) && !allChecked;

  return (
    <div className="max-w-sm space-y-5">
      <div className="flex items-center gap-4">
        <Checkbox defaultChecked />
        <Checkbox />
        <Checkbox indeterminate />
        <Checkbox size="sm" defaultChecked />
        <Checkbox disabled defaultChecked />
      </div>
      <div className="space-y-3 border-t border-border pt-4">
        <Checkbox
          label="Restart every service"
          indeterminate={someChecked}
          checked={allChecked}
          onCheckedChange={(v) => setItems({ traefik: v, authelia: v, gitea: v })}
        />
        <div className="ml-8 space-y-2.5">
          {(Object.keys(items) as Array<keyof typeof items>).map((key) => (
            <Checkbox
              key={key}
              label={key}
              checked={items[key]}
              onCheckedChange={(v) => setItems((prev) => ({ ...prev, [key]: v }))}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const RADIO_PLANS = [
  { value: 'free', label: 'Free', description: 'Solo, community support' },
  { value: 'pro', label: 'Pro', description: '$9/mo · priority queue' },
  { value: 'team', label: 'Team', description: '$29/mo · shared workspaces' },
];

function RadioDemo() {
  const [plan, setPlan] = useState('pro');

  return (
    <div className="max-w-sm space-y-5">
      <RadioGroup value={plan} onValueChange={setPlan}>
        {RADIO_PLANS.map((p) => (
          <Radio key={p.value} value={p.value} label={p.label} description={p.description} />
        ))}
      </RadioGroup>
      <div className="border-t border-border pt-4">
        <p className="mb-2.5 mono text-[11px] text-muted-foreground">orientation="horizontal" · disabled</p>
        <RadioGroup defaultValue="a" orientation="horizontal" disabled>
          <Radio value="a" label="A" />
          <Radio value="b" label="B" />
          <Radio value="c" label="C" />
        </RadioGroup>
      </div>
    </div>
  );
}

function SliderDemo() {
  const [tris, setTris] = useState(250_000);
  const [volume, setVolume] = useState(0.6);

  return (
    <div className="max-w-sm space-y-6">
      <Slider
        label="Decimation target"
        min={10_000}
        max={1_000_000}
        step={10_000}
        value={tris}
        onValueChange={setTris}
        showValue
        format={(v) => `${fmtNum(v)} tris`}
      />
      <Slider
        label="Volume"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onValueChange={setVolume}
        showValue
        format={(v) => `${Math.round(v * 100)}%`}
      />
      <Slider label="Disabled" defaultValue={30} disabled />
      <p className="text-sm text-muted-foreground">
        Tap anywhere on the track to jump, then drag — the whole strip is the touch target. The
        thumb takes arrows, Page keys, Home and End.
      </p>
    </div>
  );
}

/* ─── Editor toolkit ──────────────────────────────────────────────────────── */

function ColorPickerDemo() {
  const [fill, setFill] = useState('#8b5cf6');
  const [shadow, setShadow] = useState('#22d3eeb3');
  const swatches = ['#8b5cf6', '#22d3ee', '#f59e0b', '#ef4444', '#10b981', '#f5f5f4', '#1c1917'];

  return (
    <div className="max-w-sm space-y-6">
      <div className="flex items-center justify-center rounded-lg border border-border bg-muted/40 p-6">
        <div
          className="size-20 rounded-xl transition-colors"
          style={{ backgroundColor: fill, boxShadow: `0 12px 32px ${shadow}` }}
        />
      </div>
      <ColorPicker label="Fill" value={fill} onChange={setFill} swatches={swatches} />
      <ColorPicker label="Shadow" alpha value={shadow} onChange={setShadow} />
      <p className="text-sm text-muted-foreground">
        A pointer-captured saturation square with hue (and optional alpha) sliders, a hex field,
        an eyedropper where the browser has one, and preset swatches. On phones the trigger opens
        a bottom sheet; pass <code className="mono text-xs">inline</code> to embed the panel — say,
        in an inspector.
      </p>
    </div>
  );
}

const CURVE_PRESETS = [
  { label: 'Un-send', curve: DEFAULT_UNSEND_CURVE },
  { label: 'Ease out', curve: curveFromEasing(EASINGS.easeOut) },
  { label: 'Ease in-out', curve: curveFromEasing(EASINGS.easeInOut) },
  { label: 'Back', curve: curveFromEasing(EASINGS.easeOutBack) },
  { label: 'Linear', curve: curveFromEasing(EASINGS.linear) },
];

function CurveEditorDemo() {
  const [curve, setCurve] = useState(DEFAULT_UNSEND_CURVE);
  return (
    <div className="max-w-md space-y-4">
      <CurveEditor
        value={curve}
        onChange={setCurve}
        defaultValue={DEFAULT_UNSEND_CURVE}
        presets={CURVE_PRESETS}
        durationMs={3000}
        renderPreview={(p) => (
          <div className="relative h-10 overflow-hidden rounded-xl border border-border bg-card">
            <div
              className="absolute inset-0 border-r-2 border-primary/70 bg-primary/15"
              style={{ transform: `translateX(${(p - 1) * 100}%)` }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-mono text-xs tabular-nums text-muted-foreground">
              {Math.round(p * 100)}%
            </span>
          </div>
        )}
      />
      <p className="text-sm text-muted-foreground">
        Drag the diamonds (keyframes) and the round handles (each segment&apos;s cubic-bézier);
        double-tap the graph to add a keyframe, select one and press Delete — or use the toolbar — to
        drop it. The segment you touch reads back as CSS:{' '}
        <code className="mono text-xs">{curve.easings.map((e) => easingToCss(e)).join(' → ')}</code>
      </p>
    </div>
  );
}

/** Returned as an ARRAY (not a fragment): the toolbar collapses at
 *  direct-children granularity, so each group must be its own child. */
function demoTools(tool: string, setTool: (t: string) => void) {
  const tools = [
    { id: 'select', label: 'Select', shortcut: 'V', Icon: MousePointer2 },
    { id: 'pan', label: 'Pan', shortcut: 'H', Icon: Hand },
    { id: 'pen', label: 'Pen', shortcut: 'P', Icon: PenTool },
    { id: 'rect', label: 'Rectangle', shortcut: 'R', Icon: Square },
    { id: 'ellipse', label: 'Ellipse', shortcut: 'O', Icon: Circle },
    { id: 'text', label: 'Text', shortcut: 'T', Icon: Type },
  ];
  return [
    <ToolbarGroup key="tools" label="Tools">
      {tools.map(({ id, label, shortcut, Icon }) => (
        <ToolbarButton
          key={id}
          label={label}
          shortcut={shortcut}
          active={tool === id}
          onClick={() => setTool(id)}
        >
          <Icon />
        </ToolbarButton>
      ))}
    </ToolbarGroup>,
    <ToolbarGroup key="history" label="History">
      <ToolbarButton label="Undo" shortcut="⌘Z">
        <Undo2 />
      </ToolbarButton>
      <ToolbarButton label="Redo" shortcut="⇧⌘Z" disabled>
        <Redo2 />
      </ToolbarButton>
    </ToolbarGroup>,
    <ToolbarGroup key="view" label="View">
      <ToolbarButton label="Zoom in">
        <ZoomIn />
      </ToolbarButton>
      <ToolbarButton label="Zoom out">
        <ZoomOut />
      </ToolbarButton>
      <ToolbarButton label="Toggle grid">
        <Grid3x3 />
      </ToolbarButton>
    </ToolbarGroup>,
  ];
}

/** A 32×24 tile painter — the smallest thing that exercises what the stage is
 *  for: content in its own units, a screen-space overlay, and fit/centre. */
function EditorStageDemo() {
  const W = 32;
  const H = 24;
  const stage = useRef<EditorStageHandle>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grid = useRef<HTMLCanvasElement>(null);
  const [tiles, setTiles] = useState(() => new Uint8Array(W * H));
  const [vp, setVp] = useState<StageViewport>({ scale: 1, x: 0, y: 0 });
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [colour, setColour] = useState(1);

  const PALETTE = ['#0b0f14', '#22d3ee', '#f59e0b', '#f43f5e'];

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        ctx.fillStyle = PALETTE[tiles[y * W + x]];
        ctx.fillRect(x, y, 1, 1);
      }
  }, [tiles]);

  // hairlines live in screen space so they stay 1px at any zoom
  useEffect(() => {
    const cv = grid.current;
    if (!cv || !box.width) return;
    cv.width = box.width;
    cv.height = box.height;
    const ctx = cv.getContext('2d')!;
    ctx.clearRect(0, 0, box.width, box.height);
    if (vp.scale < 6) return;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x <= W; x++) {
      ctx.beginPath();
      ctx.moveTo(Math.round(x * vp.scale + vp.x) + 0.5, vp.y);
      ctx.lineTo(Math.round(x * vp.scale + vp.x) + 0.5, H * vp.scale + vp.y);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y++) {
      ctx.beginPath();
      ctx.moveTo(vp.x, Math.round(y * vp.scale + vp.y) + 0.5);
      ctx.lineTo(W * vp.scale + vp.x, Math.round(y * vp.scale + vp.y) + 0.5);
      ctx.stroke();
    }
  }, [vp, box]);

  const paint = (cx: number, cy: number, erase: boolean) => {
    const x = Math.floor(cx);
    const y = Math.floor(cy);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    setTiles((prev) => {
      const value = erase ? 0 : colour;
      if (prev[y * W + x] === value) return prev;
      const next = new Uint8Array(prev);
      next[y * W + x] = value;
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {PALETTE.slice(1).map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => setColour(i + 1)}
            aria-label={`colour ${i + 1}`}
            className={`size-7 rounded-md border-2 ${colour === i + 1 ? 'border-foreground' : 'border-transparent'}`}
            style={{ background: c }}
          />
        ))}
        <Button size="sm" variant="outline" onClick={() => stage.current?.fit()}>
          fit
        </Button>
        <Button size="sm" variant="ghost" onClick={() => stage.current?.zoomBy(1.4)}>
          zoom in
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setTiles(new Uint8Array(W * H))}>
          clear
        </Button>
        <span className="mono text-xs text-muted-foreground">{Math.round(vp.scale * 100)}%</span>
      </div>

      <EditorStage
        ref={stage}
        contentWidth={W}
        contentHeight={H}
        viewport={vp}
        onViewportChange={setVp}
        onResize={setBox}
        cursor="crosshair"
        className="h-72 rounded-xl border border-border bg-[--surface-2]"
        onStagePointerDown={(e) => paint(e.x, e.y, e.button === 2)}
        onStagePointerMove={(e) => e.buttons && paint(e.x, e.y, (e.buttons & 2) !== 0)}
        overlay={() => (
          <canvas ref={grid} className="pointer-events-none absolute inset-0 size-full" />
        )}
      >
        <canvas
          ref={canvas}
          width={W}
          height={H}
          style={{ width: W, height: H, imageRendering: 'pixelated' }}
        />
      </EditorStage>

      <p className="text-sm text-muted-foreground">
        Drag to paint, right-drag to erase. Wheel or pinch zooms about the cursor, hold{' '}
        <kbd className="mono text-xs">Space</kbd> (or the middle button, or two fingers) to pan.
        The tile canvas is 32×24 <em>content</em> pixels — the stage scales it, so a cell stays a
        hard square, while the grid hairlines on the overlay stay one pixel wide.
      </p>
    </div>
  );
}

function ToolbarDemo() {
  const [tool, setTool] = useState('select');
  return (
    <div className="space-y-6">
      <Toolbar label="Editor tools">{demoTools(tool, setTool)}</Toolbar>
      <div>
        <p className="mb-2 text-xs text-muted-foreground">
          The same toolbar in a 280px container — trailing groups collapse into ⋯:
        </p>
        <div className="max-w-[280px]">
          <Toolbar label="Editor tools (narrow)">{demoTools(tool, setTool)}</Toolbar>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Groups separate with hairlines and become titled sections in the overflow menu, where each
        tool shows its label and shortcut. The active tool is <code className="mono text-xs">aria-pressed</code>;
        arrow keys walk the strip.
      </p>
    </div>
  );
}

function InspectorPanelDemo() {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [x, setX] = useState(120);
  const [y, setY] = useState(64);
  const [angle, setAngle] = useState(0);
  const [opacity, setOpacity] = useState(100);
  const [fill, setFill] = useState('#8b5cf6');
  const [visible, setVisible] = useState(true);

  const panel = (
    <InspectorPanel
      title="Rectangle"
      open={!isMobile || open}
      onClose={isMobile ? () => setOpen(false) : undefined}
      footer={
        <Button variant="outline" size="sm" className="w-full">
          <Trash2 /> Delete layer
        </Button>
      }
    >
      <InspectorSection title="Transform">
        <InspectorRow label="X">
          <Input type="number" value={x} onChange={(e) => setX(Number(e.target.value))} />
        </InspectorRow>
        <InspectorRow label="Y">
          <Input type="number" value={y} onChange={(e) => setY(Number(e.target.value))} />
        </InspectorRow>
        <InspectorRow label="Rotation">
          <Slider value={angle} onValueChange={setAngle} max={360} showValue format={(v) => `${v}°`} />
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Appearance">
        <InspectorRow label="Opacity">
          <Slider value={opacity} onValueChange={setOpacity} showValue format={(v) => `${v}%`} />
        </InspectorRow>
        <InspectorRow label="Fill">
          <ColorPicker value={fill} onChange={setFill} label="Fill" />
        </InspectorRow>
        <InspectorRow label="Visible">
          <Switch checked={visible} onCheckedChange={setVisible} />
        </InspectorRow>
      </InspectorSection>
      <InspectorSection title="Export" defaultCollapsed>
        <InspectorRow label="Format">
          <Select
            defaultValue="png"
            options={[
              { value: 'png', label: 'PNG' },
              { value: 'svg', label: 'SVG' },
              { value: 'webp', label: 'WebP' },
            ]}
          />
        </InspectorRow>
      </InspectorSection>
    </InspectorPanel>
  );

  return (
    <div className="space-y-4">
      {isMobile && (
        <Button variant="outline" onClick={() => setOpen(true)}>
          <Settings2 /> Open inspector
        </Button>
      )}
      <div className={isMobile ? undefined : 'h-[26rem] max-w-xs'}>{panel}</div>
      <p className="max-w-sm text-sm text-muted-foreground">
        Sections fold, rows keep labels and controls aligned, and every control is just a library
        component. On a phone this same panel becomes a bottom sheet over the stage.
      </p>
    </div>
  );
}

/* ─── SplitView ───────────────────────────────────────────────────────────── */

/** Downsample an image on a small canvas then blow it back up — the classic
 *  "mosaic" pixelation, generated client-side so the demo needs only one
 *  source photo. Returns null until the source has loaded and been drawn. */
function usePixelatedUrl(src: string, blockSize = 24): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setUrl(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 1;
      const h = img.naturalHeight || 1;
      const cols = Math.max(1, Math.round(w / blockSize));
      const rows = Math.max(1, Math.round(h / blockSize));

      const small = document.createElement('canvas');
      small.width = cols;
      small.height = rows;
      const sctx = small.getContext('2d');
      if (!sctx) return;
      sctx.drawImage(img, 0, 0, cols, rows);

      const big = document.createElement('canvas');
      big.width = w;
      big.height = h;
      const bctx = big.getContext('2d');
      if (!bctx) return;
      bctx.imageSmoothingEnabled = false;
      bctx.drawImage(small, 0, 0, cols, rows, 0, 0, w, h);

      if (!cancelled) setUrl(big.toDataURL('image/jpeg', 0.85));
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, blockSize]);

  return url;
}

function SplitViewDemo() {
  const photo = fullUrl(1074);
  const pixelated = usePixelatedUrl(photo, 22);
  const [pos, setPos] = useState(55);

  return (
    <div className="max-w-md space-y-6">
      <SplitView
        before={<img src={photo} alt={specimens[5].alt} className="h-full w-full object-cover" draggable={false} />}
        after={
          pixelated ? (
            <img src={pixelated} alt="" className="h-full w-full object-cover" draggable={false} />
          ) : (
            <div className="h-full w-full animate-pulse bg-muted" />
          )
        }
        captions={{ before: 'Plate VI', after: 'Pixelated' }}
        value={pos}
        onValueChange={setPos}
      />
      <p className="text-sm text-muted-foreground">
        Drag the handle, or tap anywhere on the frame — same pointer-capture as {'Slider'}. Arrow
        keys move it once it's focused.
      </p>

      <SplitView
        before={<img src={photo} alt="" className="h-full w-full object-cover" draggable={false} />}
        after={
          pixelated ? (
            <img src={pixelated} alt="" className="h-full w-full object-cover" draggable={false} />
          ) : (
            <div className="h-full w-full animate-pulse bg-muted" />
          )
        }
        autoplay
        readonly
        className="opacity-90"
      />
      <p className="text-sm text-muted-foreground">
        <code className="mono text-xs">autoplay readonly</code> — a passive showcase that sweeps
        on its own and ignores the pointer. Freezes at 50% under{' '}
        <code className="mono text-xs">prefers-reduced-motion</code>.
      </p>
    </div>
  );
}

const TABS_VARIANTS = ['underline', 'pill', 'segmented'] as const;

/* ─── FileEditor ──────────────────────────────────────────────────────────── */

const EDITOR_FILES: Record<string, string> = {
  'scripts/deploy.sh': `#!/usr/bin/env bash
# Blue-green deploy: never touch the live container until
# the standby answers its health probe.
set -euo pipefail

IMAGE="homelab-ai-agent:$(git rev-parse --short HEAD)"
docker build -t "$IMAGE" .

docker run -d --name standby --network main "$IMAGE"
for i in {1..30}; do
  curl -fs http://standby:8080/api/health && break
  sleep 2
done

echo "✓ standby healthy — cutting over"
`,
  'src/queue.ts': `export interface Job<T = unknown> {
  id: string;
  status: 'queued' | 'running' | 'done' | 'failed';
  payload: T;
}

/** Single-GPU serialization: one job at a time, strictly FIFO. */
export class JobQueue<T> {
  private jobs: Job<T>[] = [];

  push(payload: T): Job<T> {
    const job: Job<T> = { id: crypto.randomUUID(), status: 'queued', payload };
    this.jobs.push(job);
    return job;
  }

  next(): Job<T> | undefined {
    return this.jobs.find((j) => j.status === 'queued');
  }
}
`,
  'README.md': `---
name: file-editor
status: shipped
---

# FileEditor

A **generic text-file viewer/editor**: menu-bar nav, line numbers,
syntax highlighting and a preview tab — this very file renders it.

## Features

- \`File\` / \`Tools\` dropdown menus, plus your own
- Submit on **blur**, the Save button, or \`⌘S\`
- The forwarded ref *is* the \`<textarea>\`

\`\`\`tsx
<FileEditor path="README.md" value={text} onSubmit={save} />
\`\`\`

| Language | Preview |
| -------- | ------- |
| markdown | rendered |
| html     | sandboxed iframe |
`,
};

function FileEditorDemo() {
  const toast = useToast();
  const [path, setPath] = useState<keyof typeof EDITOR_FILES>('scripts/deploy.sh');
  const [files, setFiles] = useState(EDITOR_FILES);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="mono text-[11px] uppercase tracking-wider text-muted-foreground">file</span>
        <Tabs value={path} onValueChange={(v) => setPath(v as keyof typeof EDITOR_FILES)} variant="segmented" swipe={false}>
          <TabsList aria-label="Sample file">
            {Object.keys(EDITOR_FILES).map((p) => (
              <TabsTrigger key={p} value={p} className="mono text-xs">
                {p.split('/').pop()}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <FileEditor
        key={path}
        path={path}
        value={files[path]}
        onChange={(v) => setFiles((f) => ({ ...f, [path]: v }))}
        onSubmit={(v) => {
          setFiles((f) => ({ ...f, [path]: v }));
          toast.success(`${path.split('/').pop()} saved — ${v.length} chars`);
        }}
        menus={[
          {
            label: 'Demo',
            items: [
              { label: 'Reset file', onSelect: () => setFiles((f) => ({ ...f, [path]: EDITOR_FILES[path] })) },
              'separator',
              { label: 'Toast the path', onSelect: () => toast.info(path) },
            ],
          },
        ]}
        className="h-[420px] rounded-xl border border-border"
      />
      <p className="text-xs text-muted-foreground">
        Save with the button, <span className="mono">⌘S</span>, or just click away — a dirty buffer submits on blur.
        Markdown opens on its rendered preview; flip to the pencil to edit.
      </p>
    </div>
  );
}

function TabsDemo() {
  const [variant, setVariant] = useState<(typeof TABS_VARIANTS)[number]>('underline');
  const isMobile = useIsMobile();

  return (
    <div className="space-y-5">
      {/* Tabs picking the variant of Tabs — the segmented variant, dogfooded. */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="mono text-[11px] uppercase tracking-wider text-muted-foreground">variant</span>
        <Tabs
          value={variant}
          onValueChange={(v) => setVariant(v as (typeof TABS_VARIANTS)[number])}
          variant="segmented"
          swipe={false}
        >
          <TabsList aria-label="Indicator variant">
            {TABS_VARIANTS.map((v) => (
              <TabsTrigger key={v} value={v} className="mono text-xs">
                {v}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* A job-detail panel — the shape every service frontend in the lab rebuilds. */}
      <Tabs
        key={variant}
        defaultValue="logs"
        variant={variant}
        className="rounded-xl border border-border bg-card p-3"
      >
        <TabsList aria-label="Job detail">
          <TabsTrigger value="logs" icon={<Terminal />}>
            Logs
          </TabsTrigger>
          <TabsTrigger value="config" icon={<Settings2 />}>
            Config
          </TabsTrigger>
          <TabsTrigger value="files" icon={<FileText />} badge={<Badge tone="sky">3</Badge>}>
            Files
          </TabsTrigger>
          <TabsTrigger value="raw" disabled>
            Raw
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs">
          <div className="mono space-y-1 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
            <p>
              <span className="text-emerald-500">✓</span> pulled trellis2:latest
            </p>
            <p>
              <span className="text-emerald-500">✓</span> gfx1151 · 96 GB unified
            </p>
            <p>
              <Spinner className="inline size-3 align-[-2px]" /> diffusion 37s…
            </p>
          </div>
        </TabsContent>

        <TabsContent value="config">
          <div className="mono grid gap-1 text-xs">
            <p>
              <span className="text-muted-foreground">pipeline_type</span> = <span className="text-foreground">512</span>
            </p>
            <p>
              <span className="text-muted-foreground">decimation</span> = <span className="text-foreground">100_000</span>
            </p>
          </div>
        </TabsContent>

        {/* keepMounted: the panel keeps its state while you tab away. */}
        <TabsContent value="files" keepMounted>
          <div className="grid gap-2">
            {['mesh.glb', 'preview.webp', 'metadata.json'].map((f) => (
              <div key={f} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                <span className="mono text-xs">{f}</span>
                <StatusBadge status="done" />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="raw">unreachable — the trigger is disabled</TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground">
        {isMobile
          ? 'Swipe the panel sideways to change tab — the strip scrolls, it never wraps.'
          : '← → move between tabs (Home / End jump to the ends). On a phone the panel is swipeable and the strip scrolls.'}
      </p>
    </div>
  );
}

const BREADCRUMB_TRAILS = [
  [
    { label: 'Home', href: '/' },
    { label: 'Projects', href: '/projects' },
    { label: 'design-system' },
  ],
  [
    { label: 'Home', href: '/' },
    { label: '3d-gen', href: '/3d-gen' },
    { label: 'jobs', href: '/3d-gen/jobs' },
    { label: '#4821', href: '/3d-gen/jobs/4821' },
    { label: 'mesh.glb', href: '/3d-gen/jobs/4821/mesh.glb' },
    { label: 'metadata' },
  ],
];

function BreadcrumbsDemo() {
  const [trail, setTrail] = useState(0);
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-card px-4 py-3">
        <Breadcrumbs items={BREADCRUMB_TRAILS[trail]} />
      </div>
      <Button size="sm" variant="outline" onClick={() => setTrail((v) => (v + 1) % BREADCRUMB_TRAILS.length)}>
        {trail === 0 ? 'Try a longer trail →' : '← Back to the short trail'}
      </Button>
      <p className="text-xs text-muted-foreground">
        Six crumbs collapse to first · "…" · last three — tap "…" to see the rest. The current
        page is plain text, not a link, and gets <span className="mono">aria-current="page"</span>.
      </p>
    </div>
  );
}

function PaginationDemo() {
  const [page, setPage] = useState(7);
  const isMobile = useIsMobile();
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-3">
        <Pagination page={page} pageCount={24} onPageChange={setPage} />
      </div>
      <p className="text-xs text-muted-foreground">
        {isMobile
          ? 'On a phone the number grid gives way to a big-tap Prev / Page X of Y / Next strip.'
          : '24 pages — the middle collapses to "…" around the current page, first/last always stay put. Shrink the window below 768px to see the phone layout.'}
      </p>
    </div>
  );
}

function MenuDemo() {
  const toast = useToast();
  const act = (label: string) => toast.success(`${label} clicked`);

  const rowItems = (row: string): MenuEntry[] => [
    { id: 'rename', label: 'Rename', icon: <Pencil />, onSelect: () => act(`Rename “${row}”`) },
    { id: 'star', label: 'Star', icon: <Star />, onSelect: () => act(`Star “${row}”`) },
    { id: 'copy', label: 'Duplicate', icon: <Copy />, disabled: true },
    { id: 'sep', type: 'separator' },
    { id: 'delete', label: 'Delete', icon: <Trash2 />, danger: true, onSelect: () => act(`Delete “${row}”`) },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Menu</span> hangs off a trigger you click;{' '}
        <span className="font-medium text-foreground">ContextMenu</span> opens at the pointer — right-click on
        desktop, long-press on touch. Arrow keys move through both; a disabled row is skipped.
      </p>
      <DemoRow>
        <Menu
          trigger={<Button variant="outline" size="sm" icon={<MoreVertical />} />}
          items={rowItems('menu.tsx')}
          label="File actions"
        />
      </DemoRow>
      <ContextMenu items={rowItems('Q3 report.pdf')} label="Row actions">
        <div className="cursor-default select-none rounded-xl border border-dashed border-border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
          Right-click (or long-press) this row
        </div>
      </ContextMenu>
    </div>
  );
}

/* ─── BottomNav ───────────────────────────────────────────────────────────── */

type NavLink = React.ComponentProps<typeof BottomNav>['links'][number];

const NAV_LINKS: NavLink[] = [
  {
    key: 'dashboards',
    label: 'Dashboards',
    href: '#',
    icon: Grid3x3,
    children: [
      { key: 'activity', label: 'Activity', href: '#', icon: Play },
      { key: 'cost', label: 'Cost', href: '#', icon: Cpu },
      { key: 'graph', label: 'Graph', href: '#', icon: Circle },
    ],
  },
  {
    key: 'files',
    label: 'Files',
    href: '#',
    icon: FileText,
    children: [
      { key: 'memories', label: 'Memories', href: '#', icon: Save },
      { key: 'skills', label: 'Skills', href: '#', icon: Terminal },
      { key: 'agents', label: 'Agents', href: '#', icon: Cpu },
      { key: 'plans', label: 'Plans', href: '#', icon: Type },
      { key: 'goals', label: 'Goals', href: '#', icon: Square },
      { key: 'notifications', label: 'Notifs', href: '#', icon: Inbox, badge: 3 },
    ],
  },
  { key: 'conversation', label: 'Conversation', href: '#', icon: Inbox },
  { key: 'projects', label: 'Projects', href: '#', icon: Layers },
  { key: 'settings', label: 'Settings', href: '#', icon: Settings2 },
];

/** Flat list of everything the bar routes to, for the demo's fake page. */
function navTitle(links: NavLink[], key: string): string {
  for (const l of links) {
    if (l.key === key) return l.label;
    const hit = l.children?.find((c) => c.key === key);
    if (hit) return `${l.label} › ${hit.label}`;
  }
  return key;
}

function BottomNavDemo() {
  const [links, setLinks] = useState(NAV_LINKS);
  const [selected, setSelected] = useState('files');
  const [floating, setFloating] = useState(false);
  const page = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start gap-6">
        {/* The phone: swipe the screen sideways to walk the bar. */}
        <div>
          <PhonePreview screenWidth={252} statusBar={false}>
            <div className="flex h-full flex-col overflow-hidden bg-[var(--surface)]">
              <div ref={page} className="flex flex-1 flex-col items-center justify-center gap-1 px-4 text-center">
                <span className="mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  swipe me sideways
                </span>
                <span className="text-lg font-semibold text-foreground">{navTitle(links, selected)}</span>
              </div>
              <BottomNav
                links={links}
                selectedLink={selected}
                editable
                onReorder={setLinks}
                swipeNavigation
                swipeTarget={page}
                onNavigate={(l) => setSelected(l.key)}
              />
            </div>
          </PhonePreview>
        </div>

        {/* The desktop shape: same bar, floating over the content. */}
        <div className="min-w-[16rem] flex-1 space-y-3">
          <div
            className="relative h-64 overflow-hidden rounded-xl border border-border bg-[var(--surface)]"
            /* a transform makes this box the containing block, so `floating`
               (position: fixed) stays inside the demo instead of the viewport */
            style={{ transform: 'translate3d(0,0,0)' }}
          >
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {navTitle(links, selected)}
            </div>
            <BottomNav
              links={links}
              selectedLink={selected}
              floating={floating}
              editable
              onReorder={setLinks}
              onNavigate={(l) => setSelected(l.key)}
              className={floating ? undefined : 'absolute inset-x-0 bottom-0'}
            />
          </div>
          <Button size="sm" variant="outline" onClick={() => setFloating((v) => !v)}>
            {floating ? 'Dock it to the edge' : 'Float it (desktop shape)'}
          </Button>
        </div>
      </div>

      <p className="mono text-[11px] leading-relaxed text-muted-foreground">
        tap a section to go there · tap it <span className="text-foreground">again</span> to raise its
        sub-link drawer (Files has six — five slots, the rest wait in the stash) · hold any item to
        rearrange the bar · on the phone, <span className="text-foreground">swipe the screen</span>:
        the page follows the finger and the bar walks a section at a time, sub-links included
      </p>
    </div>
  );
}

function ProgressiveTextDemo() {
  const phrases = [
    'Types out at a constant rate…',
    'Types out one character at a time.',
    'On change it backspaces to the shared prefix, then rewrites the tail.',
  ];
  const [i, setI] = useState(0);
  return (
    <div className="space-y-4">
      <div className="min-h-[4rem] rounded-md border border-border bg-[var(--surface)] p-3 text-sm leading-relaxed">
        <ProgressiveText text={phrases[i]} speed={42} deleteSpeed={90} caret />
      </div>
      <Button size="sm" variant="outline" onClick={() => setI((v) => (v + 1) % phrases.length)}>
        Change the text
      </Button>
      <p className="mono text-[11px] text-muted-foreground">
        speed=42 c/s · deleteSpeed=90 c/s · diffs current → target
      </p>
    </div>
  );
}

function ProgressiveListDemo() {
  const seed = [
    'First line types out…',
    'then the next row waits for it,',
    'and only appears once the typing is done.',
  ];
  const [items, setItems] = useState<string[]>(seed);
  const [runId, setRunId] = useState(0); // bump to remount → replay the sequence
  return (
    <div className="space-y-4">
      <ProgressiveList key={runId} items={items} speed={2} delay={0.1} initialReveal={0} className="space-y-2" getKey={(_, i) => i}>
        {(label, i, { isNew }) => (
          <div
            className={cn(
              'rounded-md border px-3 py-2 text-sm',
              isNew ? 'border-[color:var(--cyan)]/40 bg-[var(--surface)]' : 'border-border bg-[var(--surface-2)]',
            )}
          >
            <span className="mono text-[color:var(--cyan-deep)]">{i + 1}. </span>
            <ProgressiveText text={label} speed={34} instant={!isNew} />
          </div>
        )}
      </ProgressiveList>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setItems((xs) => [...xs, `new row ${xs.length + 1} types in too`])}>
          Append a row
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setRunId((n) => n + 1)}>
          Replay
        </Button>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        timeline context · each row waits for the previous row's ProgressiveText to finish
      </p>
      <div className="border-t border-border pt-5">
        <p className="eyebrow mb-3">getTimestamp + maxLag — catches up to now</p>
        <LagLimitDemo />
      </div>
    </div>
  );
}

const LAG_LINES = [
  'Read the failing test',
  'Ran the suite — 2 failures',
  'Patched the scheduler',
  'Re-ran the suite',
  'Bumped the version',
  'Wrote the changelog entry',
];

type LagRow = { id: number; at: number; text: string };

/**
 * One feed, shown twice: the left list knows when each row happened
 * (`getTimestamp`) and never lags more than `maxLag` behind now; the right is
 * the classic append-and-stagger. "Come back after 30 s" lands the backlog a
 * stale cache or a sleeping tab would — the left shows the old rows at once and
 * animates only the last few seconds, the right replays every one of them.
 */
function LagLimitDemo() {
  const [rows, setRows] = useState<LagRow[]>([]);
  const [runId, setRunId] = useState(0);
  const append = (ages: number[]) =>
    setRows((xs) => {
      const now = Date.now();
      return [
        ...xs,
        ...ages.map((age, k) => ({ id: xs.length + k, at: now - age, text: LAG_LINES[(xs.length + k) % LAG_LINES.length] })),
      ];
    });
  const column = (lag: boolean) => (
    <ProgressiveList
      key={`${lag}-${runId}`}
      items={rows}
      speed={2}
      getKey={(r) => r.id}
      getTimestamp={lag ? (r) => r.at : undefined}
      maxLag={5000}
      className="max-h-64 space-y-1.5 overflow-y-auto"
    >
      {(r, _i, { isNew }) => (
        <div
          className={cn(
            'flex items-baseline gap-2 rounded-md border px-3 py-1.5 text-[13px]',
            isNew ? 'border-[color:var(--cyan)]/40 bg-[var(--surface)]' : 'border-border bg-[var(--surface-2)]',
          )}
        >
          <ProgressiveText text={r.text} speed={30} instant={!isNew} />
          <span className="mono ml-auto shrink-0 text-[10px] text-muted-foreground">
            {new Date(r.at).toLocaleTimeString([], { minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      )}
    </ProgressiveList>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="emerald" dot>
              maxLag = 5 s
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">late rows land at once</span>
          </div>
          {column(true)}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="sky" dot>
              classic
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">replays the backlog</span>
          </div>
          {column(false)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => append([0])}>
          A row arrives now
        </Button>
        <Button
          size="sm"
          variant="outline"
          // 12 rows spread over the last 30 s, delivered in one go
          onClick={() => append(Array.from({ length: 12 }, (_, k) => (11 - k) * 2500))}
        >
          Come back after 30 s
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setRows([]);
            setRunId((n) => n + 1);
          }}
        >
          Reset
        </Button>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        both lists get the same rows · the left checks each row's time whenever its turn comes — anything
        older than now − maxLag lands at once, like history · the right types every missed row in turn
      </p>
    </div>
  );
}

function ProgressiveBashSection() {
  return (
    <div className="space-y-8">
      <ProgressiveBashDemo />
      <div className="space-y-3 border-t border-border pt-6">
        <div className="text-[12px] font-semibold text-foreground">
          Sub-parts <span className="rounded bg-muted px-1.5 py-px text-[10px] text-muted-foreground">experimental</span>
        </div>
        <ProgressiveBashSubpartsDemo />
      </div>
    </div>
  );
}

function ProgressiveBashDemo() {
  // Timestamps a few seconds/minutes apart so the timestamp → gap compression
  // is exercised (a longer real pause reads as a slightly longer beat, but
  // playback never freezes).
  const t0 = 1_700_000_000_000;
  const entries: BashEntry[] = [
    {
      id: 'status',
      description: 'check the worktree before building',
      command: 'git status --short',
      output: ' M apps/docs/src/App.tsx\n M apps/docs/src/icons.tsx\n?? data/plans/',
      cwd: '~/design-system',
      timestamp: t0,
    },
    {
      id: 'build',
      command: 'npm run build --workspace @gabvdl/ui',
      output:
        '=== Build ===\nvite v6.0.0 building for production...\n✓ 42 modules transformed.\ndist/index.js   18.4 kB │ gzip: 6.1 kB\n✓ built in 1.83s',
      cwd: '~/design-system',
      timestamp: t0 + 6_000,
    },
    {
      id: 'test',
      description: 'a command that fails',
      command: 'npm test -- --run floating-panel',
      output:
        'FAIL  src/floating-panel.test.tsx\n  ✕ docks two panels as tabs (12 ms)\n    Error: expected 2 tabs, received 1\n\nTests: 1 failed, 7 passed',
      exitCode: 1,
      isError: true,
      cwd: '~/design-system',
      timestamp: t0 + 45_000,
    },
    {
      id: 'deploy',
      description: 'copy the built configs and cut over',
      command: 'rsync -az --delete apps/docs/dist/ raspy2:/srv/ui.gabvdl.xyz/',
      output: 'sent 214 files  ·  3.1 MB  ·  1.4 MB/s',
      cwd: '~/design-system',
      timestamp: t0 + 120_000,
    },
    {
      id: 'health',
      command: 'curl -s -o /dev/null -w "%{http_code}" https://ui.gabvdl.xyz',
      output: '200',
      cwd: '~/design-system',
      timestamp: t0 + 123_000,
    },
  ];
  const [runId, setRunId] = useState(0); // bump the key to remount → replay
  const [stickyPrompt, setStickyPrompt] = useState(false);
  const [resumeMid, setResumeMid] = useState(false); // catch-up demo toggle
  const ref = useRef<ProgressiveBashHandle>(null);
  const replay = () => setRunId((n) => n + 1);
  return (
    <div className="space-y-4">
      <div className="h-80 overflow-hidden rounded-md border border-border">
        <ProgressiveBash
          key={`${runId}-${stickyPrompt}-${resumeMid}`}
          apiRef={ref}
          entries={entries}
          stickyPrompt={stickyPrompt}
          // Catch-up: pretend "now" is 1 min into the session, so the first
          // three entries mount fully-written and only the last two type live.
          catchUp={resumeMid ? t0 + 60_000 : undefined}
          className="h-80"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={replay}>
          Replay
        </Button>
        <Button size="sm" variant="ghost" onClick={() => ref.current?.skipToEnd()}>
          Skip
        </Button>
        <Button
          size="sm"
          variant={stickyPrompt ? 'default' : 'ghost'}
          onClick={() => setStickyPrompt((v) => !v)}
        >
          Sticky prompt {stickyPrompt ? 'on' : 'off'}
        </Button>
        <Button
          size="sm"
          variant={resumeMid ? 'default' : 'ghost'}
          onClick={() => setResumeMid((v) => !v)}
        >
          Catch-up {resumeMid ? 'on' : 'off'}
        </Button>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        5 entries · real gaps span 2 min, compressed into a continuous replay · types commands, reveals output line-by-line ·
        {' '}<b>Sticky prompt</b>: pins each command to the top while its output scrolls ·{' '}
        <b>Catch-up</b>: mounts past entries fully-written (a reload never re-types a finished session)
      </p>
    </div>
  );
}

function ProgressiveBashSubpartsDemo() {
  // [EXPERIMENTAL] A single chained command whose `echo "Title..[value]"` steps
  // label each stage; `experimentalSubparts` splits it into one separately-typed
  // command block per step (each real command paired with its own output).
  const t0 = 1_700_000_000_000;
  const entries: BashEntry[] = [
    {
      id: 'deploy',
      description: 'one chained command, split into separate commands',
      command:
        'echo "Install..[npm ci]" && npm ci && echo "Typecheck..[tsc]" && tsc --noEmit && ' +
        'echo "Build..[vite]" && vite build && echo "Deploy..[rsync]" && rsync -az dist/ raspy2:/srv/',
      output:
        'Install..[npm ci]\nadded 214 packages in 3.2s\n' +
        'Typecheck..[tsc]\nNo type errors.\n' +
        'Build..[vite]\nvite v6.0.0 building for production...\n✓ 42 modules transformed.\ndist/index.js  18.4 kB │ gzip: 6.1 kB\n✓ built in 1.83s\n' +
        'Deploy..[rsync]\nsent 214 files  ·  3.1 MB  ·  1.4 MB/s\n✓ live at https://ui.gabvdl.xyz',
      cwd: '~/design-system',
      timestamp: t0,
    },
  ];
  const [runId, setRunId] = useState(0);
  const [on, setOn] = useState(true);
  return (
    <div className="space-y-4">
      <div className="h-72 overflow-hidden rounded-md border border-border">
        <ProgressiveBash
          key={`${runId}-${on}`}
          entries={entries}
          experimentalSubparts={on}
          stickyPrompt
          className="h-72"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => setRunId((n) => n + 1)}>
          Replay
        </Button>
        <Button size="sm" variant={on ? 'default' : 'ghost'} onClick={() => setOn((v) => !v)}>
          Subparts {on ? 'on' : 'off'}
        </Button>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        [experimental] one <code>{'echo "Title..[value]" && …'}</code> chain · each step is split into its own typed
        command (paired with its output) · toggle off to see the single raw chain instead
      </p>
    </div>
  );
}

/**
 * A custom timeline participant: once its slot is active it fills a bar over
 * `ms` and reports that duration, so the next slot waits for it — the
 * `useProgressiveSlot` half of the API, exercised outside the library.
 */
function TimelineBar({ ms, label }: { ms: number; label: string }) {
  const { active, report } = useProgressiveSlot();
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!active || started) return;
    report(ms); // "I'll animate for this long" — the timeline waits
    const frame = requestAnimationFrame(() => setStarted(true));
    return () => cancelAnimationFrame(frame);
  }, [active, started, ms, report]);
  return (
    <div className="rounded-md border border-[color:var(--cyan)]/40 bg-[var(--surface)] px-3 py-2">
      <div className="mono mb-1.5 text-[11px] text-muted-foreground">{label}</div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--tint-strong)]">
        <div
          className="h-full rounded-full bg-[color:var(--cyan)]"
          style={{ width: started ? '100%' : '0%', transition: `width ${ms}ms linear` }}
        />
      </div>
    </div>
  );
}

type TimelineStep =
  | { id: string; kind: 'text'; text: string }
  | { id: string; kind: 'bar'; ms: number; label: string }
  | { id: string; kind: 'plain'; text: string };

const TIMELINE_STEPS: TimelineStep[] = [
  { id: 'intro', kind: 'text', text: 'The head slot types this line out…' },
  { id: 'bar', kind: 'bar', ms: 1400, label: 'a custom participant — reports 1.4s via useProgressiveSlot' },
  { id: 'after', kind: 'text', text: '…and this one waited for the bar to fill.' },
  { id: 'plain', kind: 'plain', text: 'A plain row reports nothing — it hands off after fallbackMs.' },
];

function TimelineRun() {
  const [head, setHead] = useState(0);
  const advance = () => setHead((h) => h + 1);
  return (
    <div className="space-y-2">
      {TIMELINE_STEPS.map((step, i) =>
        i <= head ? (
          <ProgressiveTimelineSlot key={step.id} active={i === head} fallbackMs={600} onComplete={advance}>
            {step.kind === 'bar' ? (
              <TimelineBar ms={step.ms} label={step.label} />
            ) : (
              <div className="rounded-md border border-border bg-[var(--surface-2)] px-3 py-2 text-sm">
                <span className="mono text-[color:var(--cyan-deep)]">{i + 1}. </span>
                {step.kind === 'text' ? <ProgressiveText text={step.text} speed={34} /> : step.text}
              </div>
            )}
          </ProgressiveTimelineSlot>
        ) : null,
      )}
      <p className={cn('mono text-[11px]', head >= TIMELINE_STEPS.length ? 'text-[color:var(--cyan)]' : 'text-muted-foreground')}>
        {head >= TIMELINE_STEPS.length ? '✓ timeline complete' : `head at slot ${head + 1} / ${TIMELINE_STEPS.length}`}
      </p>
    </div>
  );
}

/** The lines the anchored timeline below types out, in order. */
const RESUME_LINES = [
  'This timeline is anchored to a fixed timestamp.',
  'Leave the page and come back — it does NOT restart.',
  'It resumes at whatever character it should be at by now,',
  'so the animation stays consistent across page changes.',
];

/**
 * One anchored timeline: every slot shares a wall-clock `startedAt` derived from
 * a single `timestamp` + a fixed per-line delay, so remounting it (the "leave &
 * return" button) resumes the sequence at the right point instead of replaying.
 * The un-anchored twin next to it restarts from zero every time — the contrast
 * is the whole point.
 */
function ResumeTimeline({ anchor, lineMs }: { anchor: number | null; lineMs: number }) {
  const [head, setHead] = useState(0);
  const advance = () => setHead((h) => h + 1);
  return (
    <div className="space-y-1.5">
      {RESUME_LINES.map((line, i) =>
        i <= head ? (
          <ProgressiveTimelineSlot
            key={i}
            active={i === head}
            fallbackMs={lineMs}
            // each slot starts lineMs after the previous one, off the shared anchor
            startedAt={anchor != null ? anchor + i * lineMs : undefined}
            onComplete={advance}
          >
            <div className="rounded-md border border-border bg-[var(--surface-2)] px-3 py-1.5 text-[13px]">
              <span className="mono text-[color:var(--cyan-deep)]">{i + 1}. </span>
              <ProgressiveText text={line} speed={38} />
            </div>
          </ProgressiveTimelineSlot>
        ) : null,
      )}
    </div>
  );
}

/**
 * Demonstrates the `timestamp` prop: a fixed anchor makes the reveal resume at
 * the right moment after a remount (a page change), instead of restarting.
 */
function TimestampResumeDemo() {
  // A single fixed anchor for the anchored column, minted once. `visitId` forces
  // a remount of BOTH columns — the "navigate away and back" simulation.
  const anchorRef = useRef<number | null>(null);
  if (anchorRef.current === null) anchorRef.current = Date.now();
  const [visitId, setVisitId] = useState(0);
  const lineMs = 1500;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="emerald" dot>
              anchored
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">timestamp set — resumes</span>
          </div>
          <ResumeTimeline key={`a-${visitId}`} anchor={anchorRef.current} lineMs={lineMs} />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="sky" dot>
              classic
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">no timestamp — restarts</span>
          </div>
          <ResumeTimeline key={`b-${visitId}`} anchor={null} lineMs={lineMs} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setVisitId((n) => n + 1)}>
          Leave & come back
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            anchorRef.current = Date.now();
            setVisitId((n) => n + 1);
          }}
        >
          Reset anchor
        </Button>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        both columns remount together · the anchored one jumps to where{' '}
        <code>{'now - timestamp'}</code> says it should be · the classic one types from the top every
        time · wait a few seconds, then hit “Leave &amp; come back” to see the gap widen
      </p>
    </div>
  );
}

const CATCHUP_PARAGRAPH =
  'When you re-open a page, the reveal is almost always way behind — so it used to snap straight to the end and skip the animation entirely. catchUp instead plays the tail of that backlog with an ease-in / ease-out ramp that settles into live speed: a brief, smooth whoosh to now instead of a hard cut.';

/**
 * A paragraph anchored a few seconds in the past, shown twice: the left column
 * eases through the backlog (`catchUp`), the right snaps to it (the default).
 * "Re-open the page" remounts both — the eased one whooshes in, the snap one
 * just appears whole. The `secondsBehind` slider controls how far behind the
 * anchor is.
 */
function CatchUpEaseDemo() {
  const [visitId, setVisitId] = useState(0);
  const [secondsBehind, setSecondsBehind] = useState(6);
  const anchor = Date.now() - secondsBehind * 1000;
  const speed = 60;
  const render = (visible: string) => <span>{visible}</span>;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="emerald" dot>
              catchUp = 700
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">eases through the backlog</span>
          </div>
          <div className="min-h-[7.5rem] rounded-md border border-[color:var(--cyan)]/40 bg-[var(--surface)] p-3 text-[13px] leading-relaxed">
            <ProgressiveText
              key={`ease-${visitId}-${secondsBehind}`}
              text={CATCHUP_PARAGRAPH}
              speed={speed}
              timestamp={anchor}
              catchUp={700}
              as="div"
            >
              {render}
            </ProgressiveText>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge tone="sky" dot>
              catchUp = 0
            </Badge>
            <span className="mono text-[11px] text-muted-foreground">snaps to the due char</span>
          </div>
          <div className="min-h-[7.5rem] rounded-md border border-border bg-[var(--surface-2)] p-3 text-[13px] leading-relaxed">
            <ProgressiveText
              key={`snap-${visitId}-${secondsBehind}`}
              text={CATCHUP_PARAGRAPH}
              speed={speed}
              timestamp={anchor}
              as="div"
            >
              {render}
            </ProgressiveText>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => setVisitId((n) => n + 1)}>
          Re-open the page
        </Button>
        <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="mono">{secondsBehind}s behind</span>
          <input
            type="range"
            min={1}
            max={20}
            value={secondsBehind}
            onChange={(e) => setSecondsBehind(Number(e.target.value))}
            className="w-32 accent-[color:var(--cyan)]"
          />
        </label>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        both anchored {secondsBehind}s in the past · left eases the tail in over ~700ms
        (smootherstep — starts &amp; ends at live speed) · right snaps to where it should be · crank
        the slider up: the eased side always covers the same bounded window, never a full replay
      </p>
    </div>
  );
}

function ProgressiveTimelineDemo() {
  const [runId, setRunId] = useState(0); // bump to remount → replay the sequence
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <TimelineRun key={runId} />
        <Button size="sm" variant="outline" onClick={() => setRunId((n) => n + 1)}>
          Replay
        </Button>
        <p className="mono text-[11px] text-muted-foreground">
          4 slots · a ProgressiveText reports its typing duration automatically · the bar joins via useProgressiveSlot ·
          the plain row falls back to fallbackMs=600
        </p>
      </div>
      <div className="border-t border-border pt-5">
        <p className="eyebrow mb-3">timestamp — consistent across page changes</p>
        <TimestampResumeDemo />
      </div>
      <div className="border-t border-border pt-5">
        <p className="eyebrow mb-3">catchUp — smooth eased fast-forward</p>
        <CatchUpEaseDemo />
      </div>
    </div>
  );
}

function FloatingPanelDemo() {
  return (
    <div className="space-y-4">
      <DockProvider>
        <FloatingPanel
          id="fp-terminal"
          dockId="fp-dock"
          defaultDocked
          title="Terminal"
          closable
          defaultGeom={{ width: 340, height: 200 }}
        >
          <div className="p-3 mono text-[12px] text-foreground">
            <div className="text-[color:var(--cyan-deep)]">❯ make up</div>
            <div className="text-muted-foreground">bringing up dev + auth + logging…</div>
            <div className="text-[color:var(--cyan)]">✓ all services healthy</div>
          </div>
        </FloatingPanel>
        <FloatingPanel
          id="fp-details"
          dockId="fp-dock"
          defaultDocked
          title="Details"
          closable
          defaultGeom={{ width: 340, height: 200 }}
        >
          <div className="p-3 text-sm text-foreground">
            <p className="text-muted-foreground">
              Two panels share one dock, so they show up as tabs. Drag a tab out to float it as a
              window; drag the header back onto the dock to snap it in. Close a tab and the dock
              grows a <span className="mono text-foreground">+</span> to bring it back.
            </p>
          </div>
        </FloatingPanel>
        <FloatingPanel
          id="fp-notes"
          dockId="fp-dock"
          title="Notes"
          closable
          defaultClosed
          defaultGeom={{ width: 340, height: 200 }}
        >
          <div className="p-3 text-sm text-foreground">
            <p className="text-muted-foreground">
              This one started closed (<span className="mono text-foreground">defaultClosed</span>) —
              it only ever existed as an entry under the dock&rsquo;s +.
            </p>
          </div>
        </FloatingPanel>
        <Dock
          id="fp-dock"
          className="h-64 rounded-lg border border-dashed border-border"
        />
      </DockProvider>
      <p className="mono text-[11px] text-muted-foreground">
        drag a tab out to float · drag a header onto the dock to snap in · panels sharing a dock become tabs · close a tab and reopen it from the dock&rsquo;s + (one closed panel opens straight away, several give you a menu) · a floating panel portals to document.body (position:fixed), so it escapes this card — expected
      </p>
    </div>
  );
}

function ResizableLayoutDemo() {
  const layoutRef = useRef<ResizableLayoutHandle>(null);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [bottomOpen, setBottomOpen] = useState(true);
  // Force the mobile branch on, so the two mobile behaviours can be compared
  // without resizing the browser.
  const [mobile, setMobile] = useState(false);
  const [bottomMode, setBottomMode] = useState<'panel' | 'drawer'>('panel');

  const swatch = (label: string) => (
    <div className="flex h-full flex-col gap-2 p-3">
      <p className="mono text-[11px] font-medium text-muted-foreground">{label}</p>
      <div className="h-2 w-3/4 rounded-full bg-border" />
      <div className="h-2 w-1/2 rounded-full bg-border" />
    </div>
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => layoutRef.current?.toggle('left')}>
          {leftOpen ? 'Collapse' : 'Expand'} left
        </Button>
        <Button size="sm" variant="outline" onClick={() => layoutRef.current?.toggle('right')}>
          {rightOpen ? 'Collapse' : 'Expand'} right
        </Button>
        <Button size="sm" variant="outline" onClick={() => layoutRef.current?.toggle('bottom')}>
          {bottomOpen ? 'Collapse' : 'Expand'} bottom
        </Button>
        <Button size="sm" variant={mobile ? 'default' : 'outline'} onClick={() => setMobile((m) => !m)}>
          {mobile ? 'Mobile' : 'Desktop'}
        </Button>
        {mobile && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setBottomMode((m) => (m === 'panel' ? 'drawer' : 'panel'))}
          >
            bottom: {bottomMode}
          </Button>
        )}
      </div>
      <div className="h-80 overflow-hidden rounded-lg border border-border">
        <ResizableLayout
          ref={layoutRef}
          left={{
            content: swatch('Nav'),
            defaultSize: 26,
            minSize: 18,
            maxSize: 40,
            mobileWidth: '70%',
            reopenButton: { title: 'Open nav' },
          }}
          right={{ content: swatch('Info'), defaultSize: 26, minSize: 18, maxSize: 40, mobileWidth: '70%' }}
          bottom={{
            content: swatch('Composer'),
            defaultSize: 32,
            minSize: 18,
            maxSize: 55,
            mobileMode: bottomMode,
            mobileHeight: '50%',
            edgeSwipeToOpen: true,
          }}
          leftOpen={leftOpen}
          onLeftOpenChange={setLeftOpen}
          rightOpen={rightOpen}
          onRightOpenChange={setRightOpen}
          bottomOpen={bottomOpen}
          onBottomOpenChange={setBottomOpen}
          desktopBreakpoint={mobile ? 99999 : 0}
        >
          <div className="flex h-full min-h-0 flex-col overflow-y-auto p-3">
            {swatch('Thread (scrollable center)')}
          </div>
        </ResizableLayout>
      </div>
      <p className="mono text-[11px] text-muted-foreground">
        desktop: drag a handle to resize · click a handle's chevron or the buttons above to collapse — a drawer slides
        out of the screen and back · closed, the left one leaves a round <b>reopen button</b> top-left (mobile too) —
        mobile: each side is either a <b>panel</b> (splits the screen, center stays usable) or a <b>drawer</b> (slides
        over the center with a backdrop and takes focus). Flip the bottom side between the two above.
      </p>
    </div>
  );
}

function ProgressiveTableDemo() {
  // A comparison matrix — the shape Claude writes most (empty top-left header
  // cell, ✅/❌ + inline code in cells).
  const headers: ReactNode[] = ['', 'React Query', 'Zustand', 'Custom hook'];
  const rows: ReactNode[][] = [
    ['Instant paint', '✅ built-in', '✅ wired', '✅'],
    ['Background revalidate', '✅ free', '❌ hand-roll', '✅'],
    ['New dependency', <span className="mono">~50 kB</span>, 'none', 'none'],
    ['Rewrites call sites', <span className="mono">useQuery</span>, 'moderate', 'moderate'],
  ];
  const [runId, setRunId] = useState(0); // bump to remount → replay the reveal
  return (
    <div className="space-y-4">
      <ProgressiveTable
        key={runId}
        headers={headers}
        rows={rows}
        speed={4}
        delay={0.1}
        initialReveal={0}
        className="w-full border-collapse text-sm"
        headCellClassName="border border-[color:var(--cyan)]/30 bg-[var(--surface)] px-3 py-2 text-left font-medium text-[color:var(--cyan)]"
        cellClassName="border border-border px-3 py-2 align-top"
        renderCell={(cell: ReactNode, { header }: { header: boolean }) =>
          typeof cell === 'string' && !header ? (
            <ProgressiveText text={cell} speed={60} instant={false} />
          ) : (
            cell
          )
        }
      />
      <Button size="sm" variant="ghost" onClick={() => setRunId((n) => n + 1)}>
        Replay
      </Button>
      <p className="mono text-[11px] text-muted-foreground">
        header reveals first · rows stagger in at speed=4 rows/s · cells type via ProgressiveText
      </p>
    </div>
  );
}

function CnDemo() {
  const rows: [string, string][] = [
    [`cn('px-2', 'px-4')`, cn('px-2', 'px-4')],
    [`cn('text-sm', false && 'hidden', 'font-mono')`, cn('text-sm', false, 'font-mono')],
    [`cn('rounded', 'rounded-lg')`, cn('rounded', 'rounded-lg')],
  ];
  return (
    <div className="space-y-2 mono text-[12px]">
      {rows.map(([input, output]) => (
        <div key={input} className="flex flex-col gap-1 rounded-md border border-border bg-[var(--surface)] p-2 sm:flex-row sm:items-center sm:gap-3">
          <code className="text-muted-foreground">{input}</code>
          <span className="text-[color:var(--cyan-deep)]">→</span>
          <code className="text-[color:var(--cyan)]">'{output}'</code>
        </div>
      ))}
    </div>
  );
}

/* ─── Code IDE ─────────────────────────────────────────────────────────────── */
// A read-only embedded editor (Sandpack's CodeMirror) with two tabs — a usage
// snippet and the component's full source — plus copy buttons for each.
const IDE_THEME: SandpackTheme = {
  colors: {
    surface1: '#f8fafc',
    surface2: '#f8fafc',
    surface3: '#eef2f7',
    clickable: '#64748b',
    base: '#0f172a',
    disabled: '#94a3b8',
    hover: '#0f172a',
    accent: '#2563eb',
    error: '#dc2626',
    errorSurface: '#fef2f2',
  },
  syntax: {
    plain: '#0f172a',
    comment: { color: '#94a3b8', fontStyle: 'italic' },
    keyword: '#2563eb',
    tag: '#1d4ed8',
    punctuation: '#475569',
    definition: '#0f766e',
    property: '#7c3aed',
    static: '#c2410c',
    string: '#15803d',
  },
  font: {
    body: '"Inter", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
    size: '13px',
    lineHeight: '1.6',
  },
};

function IdeCopyButton({
  label,
  text,
  primary,
}: {
  label: string;
  text: string;
  primary?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button
      onClick={copy}
      className={cn(
        'mono inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors',
        primary
          ? 'border-[color:var(--cyan)] bg-[var(--tint-strong)] text-[color:var(--cyan-deep)] hover:bg-[color:var(--cyan)] hover:text-white'
          : 'border-border text-muted-foreground hover:text-foreground',
      )}
    >
      {copied ? <Check className="size-3.5 text-[color:var(--cyan)]" /> : <Copy className="size-3.5" />}
      {copied ? 'Copied' : label}
    </button>
  );
}

function CodeIDE({ name, usage, source }: { name: string; usage: string; source?: string }) {
  const usageFile = '/Usage.tsx';
  const sourceFile = `/${name}.tsx`;
  const files: Record<string, { code: string; readOnly?: boolean; active?: boolean }> = {
    [usageFile]: { code: usage, active: true },
  };
  if (source) files[sourceFile] = { code: source, readOnly: true };
  const visibleFiles = Object.keys(files);

  return (
    <div className="ide overflow-hidden rounded-xl border border-border bg-[var(--surface)]">
      <div className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
        <span className="mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          {source ? 'Usage · Source' : 'Usage'}
        </span>
        <div className="flex items-center gap-1.5">
          <IdeCopyButton label="Copy usage" text={usage} />
          {source && <IdeCopyButton label="Copy full source" text={source} primary />}
        </div>
      </div>
      <SandpackProvider
        theme={IDE_THEME}
        template="react-ts"
        files={files}
        options={{ visibleFiles, activeFile: usageFile }}
      >
        <SandpackCodeEditor readOnly showLineNumbers showTabs closableTabs={false} />
      </SandpackProvider>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-8 mono text-[11px] text-muted-foreground">
        <span>gabvdl/ui · v{VERSION} · tree-shakeable · TypeScript</span>
        <a href={REPO} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground">
          Gitea <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </footer>
  );
}

/* ─── Wave-2 demos: the primitives lifted out of the homelab projects ──────── */

function DemoRow({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

function ToastDemo() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const fakeUpload = () => {
    setBusy(true);
    const id = toast.loading('Uploading plate.tiff…');
    setTimeout(() => {
      toast.update(id, 'plate.tiff uploaded', { type: 'success' });
      setBusy(false);
    }, 1800);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        One provider, one callable <code className="mono text-foreground">toast()</code>. Errors live
        longer than the rest, a <code className="mono text-foreground">loading</code> toast stays
        pinned until you settle it, and the stack is capped so a burst can't bury the page.
      </p>
      <DemoRow>
        <Button size="sm" onClick={() => toast.success('Deployed to raspy2')}>
          Success
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            toast.error('Build failed — vite exited 1', {
              title: 'ai-agent',
              action: { label: 'View logs', onClick: () => toast.info('…opening Grafana') },
            })
          }
        >
          Error + action
        </Button>
        <Button size="sm" variant="outline" onClick={() => toast.warning('Registry is unreachable')}>
          Warning
        </Button>
        <Button size="sm" variant="outline" disabled={busy} onClick={fakeUpload}>
          Pending → settled
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast.dismiss()}>
          Clear
        </Button>
      </DemoRow>
    </div>
  );
}

function BannerDemo() {
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="max-w-lg space-y-3">
      <Banner type="info" title="New version available">
        v{VERSION} ships a reworked demo index —{' '}
        <button className="underline underline-offset-2" onClick={() => location.reload()}>
          reload
        </button>{' '}
        to pick it up.
      </Banner>
      <Banner type="success">Deployed to raspy2 — build 214 is live.</Banner>
      <Banner
        type="warning"
        title="Registry unreachable"
        action={{ label: 'Retry', onClick: () => {} }}
      >
        Verdaccio at 127.0.0.1:4873 didn't respond in 2s.
      </Banner>
      {!dismissed && (
        <Banner type="error" onDismiss={() => setDismissed(true)}>
          Deploy failed — vite exited 1.
        </Banner>
      )}
      {dismissed && (
        <button
          className="text-xs text-muted-foreground underline underline-offset-2"
          onClick={() => setDismissed(false)}
        >
          bring the error banner back
        </button>
      )}
    </div>
  );
}

function ModalDemo() {
  const modal = useModal();
  const confirm = useConfirm();
  const toast = useToast();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Portalled, Escape- and scrim-closable, scroll-locked, focus-trapped — and a bottom sheet on a
        phone. Use it controlled, open it imperatively, or ask a yes/no question and{' '}
        <code className="mono text-foreground">await</code> the answer.
      </p>
      <DemoRow>
        <Button size="sm" onClick={() => setOpen(true)}>
          Controlled
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            modal.open({
              title: 'Job 4812',
              description: 'trellis2 · 512 · 1 image',
              content: (
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>Opened from a click handler — no per-dialog state in the page.</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status="running" />
                    <Badge tone="violet">gfx1151</Badge>
                  </div>
                </div>
              ),
            })
          }
        >
          Imperative
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={async () => {
            const yes = await confirm({
              title: 'Delete plate XII?',
              description: 'This removes the specimen and its thumbnail. It cannot be undone.',
              confirmLabel: 'Delete',
              destructive: true,
            });
            yes ? toast.success('Deleted') : toast.info('Kept');
          }}
        >
          await confirm()
        </Button>
      </DemoRow>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Specimen details"
        description="Plate VII — harvest table"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setOpen(false);
                toast.success('Saved');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <ProgressiveImage
            thumb={thumbUrl(1062)}
            full={fullUrl(1062)}
            alt="Plate VII"
            className="aspect-[4/3] w-full rounded-lg"
          />
          <p className="text-sm text-muted-foreground">
            Try Escape, or a click on the scrim. Tab is trapped inside the panel, and the trigger
            gets its focus back on close.
          </p>
        </div>
      </Modal>
    </div>
  );
}

function TooltipDemo() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Hover or keyboard-focus a trigger below. On a phone, hold one down instead — the label
        appears without firing the button underneath; a quick tap still fires it normally.
      </p>
      <DemoRow>
        <Tooltip content="Top side" side="top">
          <Button variant="outline" size="sm">
            Top
          </Button>
        </Tooltip>
        <Tooltip content="Right side" side="right">
          <Button variant="outline" size="sm">
            Right
          </Button>
        </Tooltip>
        <Tooltip content="Bottom side" side="bottom">
          <Button variant="outline" size="sm">
            Bottom
          </Button>
        </Tooltip>
        <Tooltip content="Left side" side="left">
          <Button variant="outline" size="sm">
            Left
          </Button>
        </Tooltip>
      </DemoRow>
      <DemoRow>
        <Tooltip content="Copy to clipboard">
          <Button size="icon-sm" variant="outline" icon={<Copy />} aria-label="Copy" />
        </Tooltip>
        <Tooltip content="Delete run" describes={false}>
          <Button size="icon-sm" variant="destructive" icon={<Trash2 />} aria-label="Delete run" />
        </Tooltip>
      </DemoRow>
    </div>
  );
}

function PopoverDemo() {
  const toast = useToast();
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Click-triggered, for interactive content a Tooltip can't host. Flips to the opposite side
        when the preferred one runs out of room, and becomes a bottom sheet on phones.
      </p>
      <DemoRow>
        <Popover
          trigger={
            <Button variant="outline" size="sm" icon={<Settings2 />}>
              Filters
            </Button>
          }
          label="Filters"
        >
          <div className="w-56 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <Switch />
              Running only
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch />
              Errors only
            </label>
          </div>
        </Popover>
        <Popover
          trigger={
            <Button variant="outline" size="sm">
              Share
            </Button>
          }
          side="top"
          align="end"
          label="Share"
        >
          <div className="w-48 space-y-1 text-sm">
            <button
              type="button"
              className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-muted"
              onClick={() => toast.success('Link copied')}
            >
              Copy link
            </button>
            <button type="button" className="block w-full rounded-md px-2 py-1.5 text-left hover:bg-muted">
              Email
            </button>
          </div>
        </Popover>
      </DemoRow>
    </div>
  );
}

function PatternPadDemo() {
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [last, setLast] = useState<number[] | null>(null);
  // The demo's answer: an L down the left side and along the bottom.
  const L = [0, 3, 6, 7, 8];
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm text-muted-foreground">
        Draw an <b>L</b> (down the left, along the bottom) — or type <code>1 4 7 8 9</code> then Enter.
      </p>
      <PatternPad
        status={status}
        onComplete={(p) => {
          setLast(p);
          const ok = p.join() === L.join();
          setStatus(ok ? 'success' : 'error');
          setTimeout(() => setStatus('idle'), ok ? 1200 : 900);
        }}
      />
      <p className="h-5 text-sm tabular-nums text-muted-foreground">
        {last ? `[${last.join(', ')}] — ${status === 'success' ? 'right' : status === 'error' ? 'wrong' : ''}` : ''}
      </p>
    </div>
  );
}

function PageLockDemo() {
  // A pattern kept in memory, as a server would keep it.
  const saved = useRef<number[] | null>(null);
  const [has, setHas] = useState(false);
  const [onBlur, setOnBlur] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        The real thing, over this whole page. The first lock asks you to choose a pattern (twice);
        then it asks for it. Turn on "lock when the tab loses focus" and switch tabs to see the
        lock that's already there when you come back.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={() => pageLock.lock()}>
          Lock this page
        </Button>
        <Button size="sm" variant="outline" disabled={!has} onClick={() => pageLock.change()}>
          Change pattern
        </Button>
        <label className="ml-1 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onBlur} onChange={(e) => setOnBlur(e.target.checked)} />
          lock when the tab loses focus
        </label>
      </div>
      <PageLock
        title="ui.gabvdl.xyz"
        storageKey="docs-demo"
        lockOnLoad={false}
        lockOnBlur={onBlur}
        hasPattern={has}
        verify={async (p) => {
          await new Promise((r) => setTimeout(r, 200));
          return saved.current?.join() === p.join();
        }}
        onSetPattern={(p) => {
          saved.current = p;
          setHas(true);
        }}
      />
    </div>
  );
}

function PopConfirmDemo() {
  const toast = useToast();
  // A fake deployment list, so confirming has something visible to do — a
  // confirmation with no consequence teaches nothing about the gesture.
  const [deploys, setDeploys] = useState(() => ['ai-agent', 'zipgo', 'brain']);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        The answer stays next to the question. Escape, an outside click or a second click on the
        trigger all count as "no"; on a phone the bubble becomes a bottom sheet.
      </p>
      <div className="space-y-2">
        {deploys.map((name) => (
          <div
            key={name}
            className="flex items-center gap-3 rounded-xl border border-border bg-[var(--tint)] px-3 py-2"
          >
            <span className="min-w-0 flex-1 truncate text-sm text-foreground">{name}</span>
            <PopConfirm
              trigger={
                <Button size="icon-sm" variant="ghost" icon={<Trash2 />} aria-label={`Delete ${name}`} />
              }
              title="Delete deployment?"
              description={`${name} stops serving immediately and its volumes are kept.`}
              okText="Delete"
              okVariant="destructive"
              side="left"
              align="center"
              onConfirm={() => {
                setDeploys((d) => d.filter((n) => n !== name));
                toast.success(`${name} deleted`);
              }}
            />
          </div>
        ))}
        {deploys.length === 0 && (
          <Button variant="outline" size="sm" onClick={() => setDeploys(['ai-agent', 'zipgo', 'brain'])}>
            Restore the list
          </Button>
        )}
      </div>
      <DemoRow>
        {/* async: the promise pins the bubble open and puts OK in its loading
            state — the case a plain window.confirm can't express at all */}
        <PopConfirm
          trigger={
            <Button variant="outline" size="sm">
              Restart Traefik
            </Button>
          }
          title="Restart the reverse proxy?"
          description="Every lab route is unreachable for a second or two."
          okText="Restart"
          onConfirm={() =>
            new Promise<void>((resolve) =>
              setTimeout(() => {
                toast.success('Traefik restarted');
                resolve();
              }, 1600),
            )
          }
        />
        {/* no description: the title carries the whole question */}
        <PopConfirm
          trigger={
            <Button variant="ghost" size="sm">
              Discard draft
            </Button>
          }
          title="Discard this draft?"
          okText="Discard"
          okVariant="destructive"
          side="top"
          onCancel={() => toast.info('Kept')}
          // A block body, not an expression: `toast.success` returns the toast
          // id, and `void | Promise<void>` — unlike a bare `void` — won't take
          // a stray return value.
          onConfirm={() => {
            toast.success('Draft discarded');
          }}
        />
      </DemoRow>
      <p className="mono text-[11px] text-muted-foreground">
        <span className="text-foreground">Restart Traefik</span> returns a promise — OK spins and
        the bubble refuses to be dismissed until it settles · a rejection would clear the spinner
        without closing, so the same button retries
      </p>
    </div>
  );
}

function SpinnerDemo() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div
          key={size}
          className="flex flex-col items-center gap-3 rounded-lg border border-border bg-[var(--surface)] py-6"
        >
          <Spinner size={size} />
          <span className="mono text-[11px] text-muted-foreground">size="{size}"</span>
        </div>
      ))}
      <div className="rounded-lg border border-border bg-[var(--surface)] sm:col-span-3">
        <Spinner center label="Loading specimens…" />
      </div>
    </div>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="space-y-4">
      <DemoRow>
        <Button size="sm" variant="outline" onClick={() => setLoading((l) => !l)}>
          {loading ? 'Show content' : 'Show skeleton'}
        </Button>
        <span className="mono text-[11px] text-muted-foreground">
          the placeholder should have the shape of what lands
        </span>
      </DemoRow>

      <div className="flex gap-4 rounded-lg border border-border bg-[var(--surface)] p-4">
        {loading ? (
          <>
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <SkeletonText lines={3} className="flex-1" />
          </>
        ) : (
          <>
            <img
              src={thumbUrl(1025)}
              alt=""
              className="size-12 shrink-0 rounded-full object-cover"
            />
            <div className="flex-1 text-sm">
              <p className="font-medium text-foreground">Plate V — study of a hound</p>
              <p className="mt-1 text-muted-foreground">
                Cyanotype on rag paper, exposed twelve minutes under a July sun. Catalogued with the
                rest of the mammals.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyStateDemo() {
  const toast = useToast();
  const [items, setItems] = useState<string[]>([]);

  return (
    <div className="rounded-lg border border-border bg-[var(--surface)]">
      {items.length === 0 ? (
        <EmptyState
          icon={<Inbox />}
          title="No jobs in the queue"
          description="Nothing is generating right now. Queue a render and it shows up here."
          action={
            <Button
              size="sm"
              onClick={() => {
                setItems(['job 4812']);
                toast.success('Queued');
              }}
            >
              Queue a job
            </Button>
          }
        />
      ) : (
        <div className="flex items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-3">
            <StatusBadge status="queued" />
            <span className="mono text-sm text-foreground">{items[0]}</span>
          </div>
          <Button size="sm" variant="ghost" onClick={() => setItems([])}>
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}

const DEMO_STATUSES = ['queued', 'running', 'done', 'error', 'cancelled', 'archived'];

function StatusBadgeDemo() {
  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow mb-2.5 text-muted-foreground">JOB_STATUS — the default map</p>
        <DemoRow>
          {DEMO_STATUSES.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </DemoRow>
      </div>
      <div>
        <p className="eyebrow mb-2.5 text-muted-foreground">Badge — the bare pill</p>
        <DemoRow>
          {(['neutral', 'sky', 'emerald', 'amber', 'rose', 'violet'] as const).map((tone) => (
            <Badge key={tone} tone={tone} dot>
              {tone}
            </Badge>
          ))}
        </DemoRow>
      </div>
      <p className="text-sm text-muted-foreground">
        An unknown status degrades to a neutral pill of the raw string —{' '}
        <StatusBadge status="seeding" /> — rather than crashing the row.
      </p>
    </div>
  );
}

function ProgressDemo() {
  const [pct, setPct] = useState(8);
  useEffect(() => {
    const id = setInterval(() => {
      setPct((p) => (p >= 100 ? 0 : Math.min(100, p + Math.random() * 16)));
    }, 900);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="max-w-md space-y-6">
      <Progress value={pct} label="texture-bake.glb" showValue />
      <Progress
        value={pct}
        max={100}
        tone={pct >= 100 ? 'emerald' : 'sky'}
        size="md"
        label="render-scene"
        showValue
        format={(v) => `${Math.round((v / 100) * 512)} / 512 frames`}
      />
      <Progress indeterminate tone="violet" label="Waking the GPU box…" />
      <p className="text-sm text-muted-foreground">
        Same <code className="mono text-xs">Tone</code> scale as{' '}
        <Link to="/c/status-badge" className="underline underline-offset-2">
          StatusBadge
        </Link>{' '}
        — a running job's bar and pill agree. No value = the indeterminate sweep.
      </p>
    </div>
  );
}

function StatTileDemo() {
  const [jobs, setJobs] = useState(128);
  const [gpuMs, setGpuMs] = useState(12_640_000);
  const [cost, setCost] = useState(1.28);
  useEffect(() => {
    const id = setInterval(() => {
      setJobs((j) => j + (Math.random() < 0.6 ? 1 : 0));
      setGpuMs((s) => s + Math.floor(Math.random() * 40_000));
      setCost((c) => c + Math.random() * 0.02);
    }, 2400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-3">
      <StatRow columns={4}>
        <StatTile label="Jobs today" value={jobs} delta={12} hint="3 running" Icon={Layers} />
        <StatTile label="Errors" value={2} delta={-40} goodDirection="down" hint="vs last week" />
        <StatTile label="GPU time" value={fmtDuration(gpuMs)} Icon={Cpu} hint="EVOX2, single worker" />
        <StatTile label="Cost" value={fmtCost(cost)} delta="steady" hint="Gemini + local" />
      </StatRow>
      <p className="text-sm text-muted-foreground">
        Values tick over with the <Link to="/c/char-roll" className="underline underline-offset-2">CharRoll</Link>{' '}
        tally animation as the fake dashboard updates. Deltas colour by <code className="mono text-xs">goodDirection</code> —
        errors going down is emerald.
      </p>
    </div>
  );
}

function SparklineDemo() {
  const [cpu, setCpu] = useState(() => Array.from({ length: 20 }, () => 30 + Math.random() * 40));
  useEffect(() => {
    const id = setInterval(() => {
      setCpu((s) => [...s.slice(1), Math.max(4, Math.min(96, s[s.length - 1] + (Math.random() - 0.5) * 24))]);
    }, 700);
    return () => clearInterval(id);
  }, []);
  const jobsPerDay = [3, 7, 4, 9, 6, 12, 8];
  const cpuTone: Tone = cpu[cpu.length - 1] > 80 ? 'rose' : 'sky';

  return (
    <div className="max-w-md space-y-6">
      <StatTile
        label="CPU"
        value={`${Math.round(cpu[cpu.length - 1])}%`}
        Icon={Cpu}
        hint={<Sparkline data={cpu} width={96} height={22} tone={cpuTone} fill />}
      />
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Jobs shipped / day</span>
        <Sparkline data={jobsPerDay} variant="bar" tone="emerald" width={90} height={26} />
      </div>
      <p className="text-sm text-muted-foreground">
        No axes, no legend, no tooltip — just the shape of a series, sized for a{' '}
        <Link to="/c/stat-tile" className="underline underline-offset-2">
          StatTile
        </Link>
        's hint row or a table cell. Tone switches live above once the trend crosses 80%, the same{' '}
        <code className="mono text-xs">Tone</code> scale as <code className="mono text-xs">Progress</code> and{' '}
        <code className="mono text-xs">StatusBadge</code>.
      </p>
    </div>
  );
}

interface DemoJob {
  id: string;
  name: string;
  status: string;
  created: number;
  duration: number;
}

const DEMO_JOBS: DemoJob[] = [
  { id: 'j1', name: 'render-scene', status: 'done', created: Date.now() - 32 * 60_000, duration: 412 },
  { id: 'j2', name: 'bake-textures', status: 'running', created: Date.now() - 4 * 60_000, duration: 118 },
  { id: 'j3', name: 'export-glb', status: 'queued', created: Date.now() - 90_000, duration: 0 },
  { id: 'j4', name: 'auto-rig', status: 'failed', created: Date.now() - 2 * 3_600_000, duration: 67 },
  { id: 'j5', name: 'downscale-previews', status: 'done', created: Date.now() - 5 * 3_600_000, duration: 23 },
];

function DataTableDemo() {
  const toast = useToast();
  const [selected, setSelected] = useState<ReadonlySet<Key>>(new Set());
  const columns: DataTableColumn<DemoJob>[] = [
    { key: 'name', header: 'Name', sortable: true, cell: (j) => <span className="mono text-xs">{j.name}</span> },
    { key: 'status', header: 'Status', cell: (j) => <StatusBadge status={j.status} /> },
    {
      key: 'created',
      header: 'Created',
      sortable: true,
      hideOnMobile: true,
      cell: (j) => <RelativeTime date={j.created} className="text-muted-foreground" />,
    },
    {
      key: 'duration',
      header: 'Took',
      sortable: true,
      align: 'right',
      cell: (j) => (j.duration ? <span className="mono text-xs">{fmtDuration(j.duration)}</span> : '—'),
    },
  ];

  return (
    <div className="space-y-3">
      <DataTable
        data={DEMO_JOBS}
        columns={columns}
        getRowKey={(j) => j.id}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        defaultSort={{ key: 'created', dir: 'desc' }}
        onRowClick={(j) => toast.info(`Open ${j.name}`)}
      />
      <p className="text-sm text-muted-foreground">
        Click a header to cycle asc → desc → off; rows are keyboardable buttons; {selected.size} selected.
        Narrow the window below 640px (or open this on a phone) and the rows collapse into cards.
      </p>
    </div>
  );
}

function CharRollDemo() {
  const [tokens, setTokens] = useState(184_320);
  const [cost, setCost] = useState(1.28);
  const [step, setStep] = useState(0);
  const status = ['queued', 'running', 'uploading', 'done'][step % 4];

  useEffect(() => {
    const id = setInterval(() => {
      setTokens((t) => t + Math.floor(Math.random() * 9_000) + 400);
      setCost((c) => c + Math.random() * 0.06);
      setStep((s) => s + 1);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  const rows: [string, React.ReactNode][] = [
    ['tokens · maxRotations 2', <CharRoll value={fmtNum(tokens)} stagger={40} maxRotations={2} />],
    ['cost · plain roll', <CharRoll value={fmtCost(cost)} />],
    ['raw count', <CharRoll value={tokens} maxRotations={1} />],
    ['string · align start', <CharRoll value={status} align="start" />],
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, node]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <td className="px-4 py-2.5 text-muted-foreground">{label}</td>
              <td className="mono px-4 py-2.5 text-right text-foreground">{node}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RelativeTimeDemo() {
  const [base] = useState(() => Date.now());
  const rows: [string, number][] = [
    ['20 seconds ago', base - 20_000],
    ['4 minutes ago', base - 4 * 60_000],
    ['3 hours ago', base - 3 * 3_600_000],
    ['9 days ago', base - 9 * 86_400_000],
    ['in 2 hours', base + 2 * 3_600_000],
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, t]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <td className="px-4 py-2.5 text-muted-foreground">{label}</td>
              <td className="mono px-4 py-2.5 text-right text-foreground">
                <RelativeTime date={t} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SearchInputDemo() {
  const [q, setQ] = useState('');
  const hits = nodes.filter((n) =>
    `${n.name} ${n.host} ${n.desc}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="space-y-3">
      <SearchInput
        value={q}
        onValueChange={setQ}
        shortcut
        placeholder="Search the lab…"
        className="max-w-md"
      />
      <p className="mono text-[11px] text-muted-foreground">
        ⌘K or / focuses · Escape clears · {hits.length} / {nodes.length} match
      </p>
      <div className="max-h-48 overflow-y-auto rounded-lg border border-border bg-[var(--surface)]">
        {hits.length === 0 ? (
          <EmptyState compact icon={<Inbox />} title="Nothing matches" />
        ) : (
          hits.map((n) => (
            <div
              key={n.name}
              className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 last:border-0"
            >
              <span className="mono text-sm text-foreground">{n.name}</span>
              <Badge tone={n.kind === 'service' ? 'sky' : n.kind === 'project' ? 'violet' : 'amber'}>
                {n.kind}
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TagFilterDemo() {
  const [picked, setPicked] = useState<string[]>([]);
  const kinds = [...new Set(nodes.map((n) => n.kind))];
  const hits = picked.length === 0 ? nodes : nodes.filter((n) => picked.includes(n.kind));

  return (
    <div className="space-y-3">
      <TagFilter
        multiple
        items={kinds.map((k) => ({ id: k, label: k, count: nodes.filter((n) => n.kind === k).length }))}
        value={picked}
        onChange={setPicked}
      />
      <div className="max-h-48 overflow-y-auto rounded-lg border border-border bg-[var(--surface)]">
        {hits.map((n) => (
          <div
            key={n.name}
            className="flex items-center justify-between gap-3 border-b border-border px-4 py-2 last:border-0"
          >
            <span className="mono text-sm text-foreground">{n.name}</span>
            <Badge tone={n.kind === 'service' ? 'sky' : n.kind === 'project' ? 'violet' : 'amber'}>
              {n.kind}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}

function IconPickerDemo() {
  const [name, setName] = useState<string | null>('Sparkles');
  const Picked = name ? lucideIcons[name as keyof typeof lucideIcons] : null;

  return (
    <div className="space-y-3">
      <IconPicker
        icons={lucideIcons}
        value={name}
        onChange={setName}
        rows={4}
        shortcut
      />
      <p className="mono flex items-center gap-2 text-[11px] text-muted-foreground">
        {Picked ? <Picked size={16} className="text-foreground" /> : null}
        {name ?? 'nothing picked'} · {Object.keys(lucideIcons).length} icons · columns
        virtualize + scroll →
      </p>
    </div>
  );
}

function DropZoneDemo() {
  const toast = useToast();
  const [files, setFiles] = useState<{ name: string; size: number; url: string }[]>([]);

  return (
    <div className="space-y-4">
      <DropZone
        accept="image/*"
        maxFiles={6}
        maxSize={10 * 1024 * 1024}
        recursive
        paste
        hint="images · up to 6 files · 10 MB each · folders welcome · or just Ctrl+V"
        onFiles={(picked) =>
          setFiles((prev) =>
            [
              ...prev,
              ...picked.map((f) => ({ name: f.name, size: f.size, url: URL.createObjectURL(f) })),
            ].slice(0, 6),
          )
        }
        onReject={(bad) =>
          toast.error(
            `${bad.length} file(s) rejected — ${[...new Set(bad.map((b) => b.reason))].join(', ')}`,
          )
        }
      />
      {files.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {files.map((f) => (
            <figure key={f.url} className="space-y-1">
              <img src={f.url} alt="" className="aspect-square w-full rounded-lg object-cover" />
              <figcaption className="mono truncate text-[10px] text-muted-foreground">
                {fmtBytes(f.size)}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

function CopyButtonDemo() {
  const { copy, copied } = useCopyToClipboard({ timeout: 1200 });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-[var(--surface)] px-4 py-2.5">
        <code className="mono truncate text-[13px] text-foreground">npm i @gabvdl/ui</code>
        <CopyButton value="npm i @gabvdl/ui" label="Copy" />
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-[var(--surface)] px-4 py-2.5">
        <code className="mono truncate text-[13px] text-foreground">https://ui.gabvdl.xyz</code>
        <CopyButton value="https://ui.gabvdl.xyz" share label="Share" />
      </div>
      <div>
        <p className="eyebrow mb-2.5 text-muted-foreground">…or the hook, on your own control</p>
        <Button size="sm" variant="outline" onClick={() => copy('gabvdl/ui')}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? 'Copied' : 'useCopyToClipboard()'}
        </Button>
      </div>
    </div>
  );
}

function ThemeDemo() {
  const { theme, resolved, setTheme } = useTheme();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        This page <em>is</em> the demo — the toggle in the header is the shipped component, and the
        whole site is themed from the same CSS custom properties.
      </p>
      <div className="flex flex-wrap items-center gap-6 rounded-lg border border-border bg-[var(--surface)] p-5">
        <div className="flex flex-col items-center gap-2">
          <ThemeToggle />
          <span className="mono text-[11px] text-muted-foreground">icon</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <ThemeToggle variant="segmented" />
          <span className="mono text-[11px] text-muted-foreground">segmented</span>
        </div>
        <div className="mono ml-auto text-[11px] text-muted-foreground">
          theme=<span className="text-foreground">{theme}</span> · resolved=
          <span className="text-foreground">{resolved}</span>
          <button
            type="button"
            onClick={() => setTheme('system')}
            className="ml-3 underline underline-offset-2 hover:text-foreground"
          >
            reset to system
          </button>
        </div>
      </div>
    </div>
  );
}

function HooksDemo() {
  const isMobile = useIsMobile();
  const [clicks, setClicks] = useLocalStorage('ui-docs-clicks', 0);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const press = useLongPress((pt) => setMenu(pt), { onClick: () => setMenu(null) });

  const [swipedAway, setSwipedAway] = useState(false);
  const swipe = useSwipeDismiss(() => {
    setSwipedAway(true);
    setTimeout(() => setSwipedAway(false), 1200);
  });

  const [page, setPage] = useState(1);
  const rows = specimens.slice(0, page * 4);
  const hasMore = rows.length < specimens.length;
  const sentinel = useInfiniteScroll<HTMLDivElement>({
    hasMore,
    onLoadMore: () => setPage((p) => p + 1),
    rootMargin: '40px',
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-lg border border-border bg-[var(--surface)] p-4">
        <p className="eyebrow mb-2 text-muted-foreground">useIsMobile</p>
        <p className="mono text-sm text-foreground">{String(isMobile)}</p>
        <p className="mt-1 text-xs text-muted-foreground">Resize the window — one shared listener.</p>
      </div>

      <div className="rounded-lg border border-border bg-[var(--surface)] p-4">
        <p className="eyebrow mb-2 text-muted-foreground">useLocalStorage</p>
        <DemoRow>
          <Button size="sm" variant="outline" onClick={() => setClicks((c) => c + 1)}>
            clicked {clicks}×
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setClicks(0)}>
            reset
          </Button>
        </DemoRow>
        <p className="mt-2 text-xs text-muted-foreground">
          Survives a reload, and syncs across tabs.
        </p>
      </div>

      <div className="relative rounded-lg border border-border bg-[var(--surface)] p-4">
        <p className="eyebrow mb-2 text-muted-foreground">useLongPress</p>
        <div
          {...press}
          className="flex h-20 cursor-pointer select-none items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground"
        >
          hold me (or right-click)
        </div>
        {menu && (
          <div className="mono mt-2 text-[11px] text-[color:var(--cyan-deep)]">
            fired at {Math.round(menu.x)}, {Math.round(menu.y)} — anchor a menu there
          </div>
        )}
      </div>

      <div className="rounded-lg border border-border bg-[var(--surface)] p-4">
        <p className="eyebrow mb-2 text-muted-foreground">useSwipeDismiss</p>
        {swipedAway ? (
          <p className="mono flex h-20 items-center justify-center text-[11px] text-muted-foreground">
            dismissed — coming back…
          </p>
        ) : (
          <div
            {...swipe}
            className="flex h-20 cursor-grab select-none items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground"
          >
            swipe me left or right
          </div>
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Past the threshold it flies off; under it, it springs back.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-[var(--surface)] p-4">
        <p className="eyebrow mb-2 text-muted-foreground">useInfiniteScroll</p>
        <div className="h-20 overflow-y-auto rounded-lg border border-border">
          {rows.map((s) => (
            <div key={s.id} className="mono border-b border-border px-3 py-1.5 text-xs last:border-0">
              {s.label}
            </div>
          ))}
          <div ref={sentinel} className="p-2 text-center">
            {hasMore ? <Spinner size="sm" /> : <span className="mono text-[10px] text-muted-foreground">end</span>}
          </div>
        </div>
      </div>
    </div>
  );
}

function FormatDemo() {
  const [now] = useState(() => Date.now());
  const rows: [string, string][] = [
    [`relTime(now - 4min)`, relTime(now - 4 * 60_000, now)],
    [`relTime('2026-07-03')`, relTime('2026-07-03T00:00:00Z', now)],
    [`fmtDuration(128400)`, fmtDuration(128_400)],
    [`fmtDuration(840)`, fmtDuration(840)],
    [`fmtBytes(1483776)`, fmtBytes(1_483_776)],
    [`fmtNum(12402)`, fmtNum(12_402)],
    [`fmtCost(0.00412)`, fmtCost(0.00412)],
    [`fmtCost(12.5)`, fmtCost(12.5)],
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([call, out]) => (
            <tr key={call} className="border-b border-border last:border-0">
              <td className="mono px-4 py-2 text-[12px] text-muted-foreground">{call}</td>
              <td className="mono px-4 py-2 text-right text-[13px] tabular-nums text-foreground">{out}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* Render a short synthesized clip (a few soft piano-ish notes) so the demo
 * needs no bundled audio asset, then PCM16-encode it as a WAV blob. */
async function synthDemoClip(): Promise<Blob> {
  const rate = 22050;
  const seconds = 4.2;
  const ctx = new OfflineAudioContext(1, Math.ceil(rate * seconds), rate);
  const notes = [262, 330, 392, 523, 392, 330, 262, 196];
  notes.forEach((freq, i) => {
    const t = i * 0.5;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.6);
  });
  const buffer = await ctx.startRendering();
  const data = buffer.getChannelData(0);
  const wav = new DataView(new ArrayBuffer(44 + data.length * 2));
  const str = (off: number, s: string) => [...s].forEach((c, i) => wav.setUint8(off + i, c.charCodeAt(0)));
  str(0, 'RIFF'); wav.setUint32(4, 36 + data.length * 2, true); str(8, 'WAVEfmt ');
  wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
  wav.setUint32(24, rate, true); wav.setUint32(28, rate * 2, true); wav.setUint16(32, 2, true);
  wav.setUint16(34, 16, true); str(36, 'data'); wav.setUint32(40, data.length * 2, true);
  data.forEach((v, i) => wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 0x7fff, true));
  return new Blob([wav.buffer], { type: 'audio/wav' });
}

function AudioPlayerDemo() {
  const [src, setSrc] = useState<string | null>(null);
  const [peaks, setPeaks] = useState<number[] | undefined>();

  useEffect(() => {
    let url: string | null = null;
    void (async () => {
      const blob = await synthDemoClip();
      setPeaks((await extractPeaks(blob, 44)) ?? undefined);
      url = URL.createObjectURL(blob);
      setSrc(url);
    })();
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  if (!src) return <div className="h-14" />;

  return (
    <div className="max-w-md space-y-4">
      <AudioPlayer src={src} peaks={peaks} />
      <AudioPlayer src={src} peaks={peaks} tone="emerald" rates={[1]} />
      <p className="text-sm text-muted-foreground">
        The clip above is synthesized in your browser — both players share it, and starting one
        pauses the other (<code className="mono text-xs">exclusive</code>). Waveform peaks come from{' '}
        <code className="mono text-xs">extractPeaks</code>; scrub by dragging the bars.
      </p>
    </div>
  );
}
