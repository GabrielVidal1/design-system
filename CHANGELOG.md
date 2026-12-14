# Changelog

All notable changes to `@gabvdl/ui` (and its docs app) are recorded here. The
format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
During `0.x` the project follows the deviation from strict semver spelled out
in the [README](README.md): from `0.1.0` on, breaking changes bump the
**minor**, and renamed props keep a deprecated alias for at least one minor.

This file is also machine-read: `gabvdl-changelog from-md` (bundled with the
package) compiles it to the `changelog.jsonl` that the docs site's
`/changelog` page, changelog modal and new-version toast consume. A `> quoted`
line directly under a version heading becomes that release's display title.
Draft a release with `gabvdl-changelog draft` (conventional commits since the
last release → grouped bullets under Unreleased), then curate the prose.

## [Unreleased]

> Confirm without leaving the page — and a hold that knows what it landed on.

### Added
- **`PageLock` + `PatternPad`** (0.52.0) — a full-screen privacy lock with
  an Android-style 9-dot pattern. It comes down on every load and the instant
  the tab loses focus (painted synchronously, so the app switcher's thumbnail
  is already the lock); the page behind is inert, its shortcuts swallowed, its
  media paused. Storage-agnostic: `verify` checks a pattern (server-side,
  usually), `onSetPattern` saves one; `hasPattern={false}` makes the first lock
  the setup (at least 4 dots, drawn twice) and `pageLock.change()` re-keys it.
  5 wrong tries → a 30 s wait, and a verdict's `retryInMs` wins over the local
  count. Same-tab navigation from an unlocked page carries the unlock over; a
  reload doesn't. `PatternPad` is the input on its own: finger, pen, mouse or
  the keys 1–9, a stroke over a free dot picks it up, a buzz per dot. Plain CSS
  in the new `page-lock.css` entry (tokens with dark fallbacks), so a page with
  no Tailwind can carry the lock too.
- **`RichInput` `filesShowMax`** (0.51.0) — a big batch of attachments no
  longer buries the text field. Past `filesShowMax` files (default 5) the
  attachment row keeps the first ones, in the order they were added, behind a
  dashed **+N more** pill, plus a **Clear all** pill; expanded, the chips sit
  in a box capped at three rows that scrolls, with **Show less** under it.
  The row folds back on its own once the batch is small again (sent, cleared).
  `Infinity` restores the old uncapped row. `AttachmentChips` takes the same
  cut as `showMax`, and `onClear`.
- **`ResizableLayout` reopen button + slide** (0.50.0) — a side given
  `reopenButton` (left/right) leaves a round button floating in the center's
  top corner while it is closed, on desktop and mobile, so a collapsed drawer
  always has a visible way back; it comes in from the screen edge once the
  drawer has slid out and replaces that side's chevron on the handle
  (`{ icon, title, className }` to restyle it). On desktop an open/close now
  **slides** the drawer out of (or into) the screen at its own width while the
  center widens with it, instead of snapping — a drag never animates, and
  `prefers-reduced-motion` turns it off. `animate={false}` follows an app's
  own motion switch, `slideDuration` (280 ms) sets the pace; the mobile
  overlay slides at the same pace and curve.
- **`RichTag.title`** (0.49.0) — a chip's hover tooltip (its native `title`):
  what a pill wants to say without widening its label, e.g. the ai-agent
  composer's conversation pill (where the conversation ran, when, and its
  last answer). None by default, so nothing changes for existing chips.
- **`RichInputHandle.toggleTag` / `toggleMasterSwitch`** (0.48.0) — flip a
  toggle chip, or the chip row's master switch, from outside the composer
  exactly as a click would (the selection persists with the draft): what a
  keyboard shortcut needs. An id the composer doesn't hold is ignored, and the
  master switch only moves when `masterSwitch` is set.
- **`RichInput` `draftStore` / `draftKey`** (0.47.0) — keep the composer's
  drafts somewhere other than `localStorage`: a `RichDraftStore`
  (`get` / `set` / `remove` + an optional `subscribe`) holds the live draft
  (`draft:<key>`) and the saved-drafts shelf (`drafts:<key>`), so a
  server-synced store makes a draft started on the phone continue at the desk.
  A change made elsewhere is taken in while the composer isn't focused (or on
  its next blur) and never under the typing — a write still owed wins.
  `draftKey` namespaces the drafts apart from the history (`cacheKey`). The
  live draft now also keeps its uploaded attachments (never a browser `File`
  or an object URL). `localDraftStore()` is the default store; an emptied
  shelf removes its record instead of storing `[]`.
- **`CurveEditor`** (Editor) — edit an animation's timing curve on a graph:
  keyframes on a time × progress plot joined by cubic-bézier segments whose
  handles you drag, the model of CSS `@keyframes` and the Web Animations API,
  so what you draw plays back exactly. Touch-first (finger-sized targets,
  double-tap the graph to add a keyframe without changing the shape, toolbar
  add/remove), keyframes snap to the grid, the ends stay put, handles may
  overshoot and the view grows to fit them. Optional preset chips with
  thumbnails, a Reset to `defaultValue`, a time axis in seconds from
  `durationMs`, and a looping playhead with `renderPreview(progress)` drawing
  what the curve animates at the same instant. The math ships on its own:
  `evalCurve`, `curveKeyframes` (→ `element.animate`), `cubicBezierAt`,
  `parseCurve` (validate a stored curve), `curveFromEasing` + `EASINGS`, and
  the editing helpers (`insertPoint`, `removePoint`, `movePoint`,
  `moveHandle`). The graph paints with Tailwind colour classes
  (`stroke-primary`, `fill-card`…), so it follows a consumer whose tokens are
  HSL triplets as well as raw colours.
- `RichInput` — **`unsendCurve`**: the un-send sweep's timing is any
  `AnimationCurve` now (default `DEFAULT_UNSEND_CURVE`, the ease-out →
  plateau → snap it always had). `UnsendOverlay` is exported too, with a
  `progress` prop for a still frame — a settings page previewing a curve with
  the real overlay.
- `RichInput` — **the toolbar's `+` menu is a list of settings rows.** A
  stashed control used to show up there as its toolbar chip with a tiny label
  beside it, every chip a different shape. A toolbar item can now bring a
  `menuNode` — the control as a full-width row — built from the new
  `ToolbarMenuRowFace` (`icon  Label ……… value ▾`, the face of a select whose
  popover trigger is the caller's), `ToolbarMenuRowButton` (an action row) and
  `ToolbarMenuSwitch` (an on/off row with a switch). The toolbar itself keeps
  its compact chips. Attach and History ship their own rows; an item with no
  `menuNode` still gets a row: its label, then the control
  (`ToolbarMenuFallbackRow`).
- `RichInput` — **`tagList="link"`: the long tag list leaves the screen.**
  One row keeps a 🔍 link pill, the `group: 'list'` tags that are on, and the
  ones auto-tag matched in the text in a **dashed outline** (a tap turns one
  on, in place). The pill opens the filter with every tag unfolding under the
  row — Enter turns the first match on, Escape or leaving folds it. Each tag
  keeps the place it took: newcomers pop in at the end, a tag that stops
  matching shrinks out and its neighbours glide into the gap. `tagLinkLabel`
  names the pill (tooltip + accessible name).
- `RichInput` — **motion, behind `motion` (default on, always off under reduced
  motion).** Waking a `collapseWhenIdle` composer opens the tag rows' room and
  pops their chips in left to right; idling folds them away. Guideline chips a
  parent reveals pop in and shrink out; the reorderable toolbar's controls rise
  in when it mounts, and one that comes or goes later (a harness switch) pops
  in or shrinks out while its neighbours glide.
- `RichInput` — **a reorderable toolbar keeps its benched controls a tap
  away.** While anything is in the stash, a `+` control joins the row (first
  right before send; hold it to move it like any other control — it can't be
  benched itself). It opens a menu of the benched controls — the real ones, so
  a chip there opens its own picker as it would in the row. The menu stays
  mounted while closed, so a picker opened from it outlives it.
- `Modal` — **closes the way it opened.** On phones the bottom sheet now
  sinks back below the edge (and the scrim fades) instead of vanishing; wider,
  the panel fades and scales out. The modal stays mounted until its exit
  animation ends, showing what it last showed while open, so a consumer that
  clears its content together with `open` doesn't empty the sheet mid-slide.
  Needs `overlay.css`; without it, or with reduced motion, it unmounts at once
  as before. Imperative modals (`useModal` / `useConfirm`) still pop out.
- `ProgressiveList` — **a live feed catches up to now instead of replaying
  what you missed.** Give it `getTimestamp` (when each row happened) and it
  never falls more than `maxLag` (default 5 s) behind real time. Whenever a
  row's turn comes (at mount, as rows are appended, or once the row ahead
  finishes typing), every pending row that is already older than that shows at
  once, like history (`isNew: false`), and only the last few seconds animate.
  A feed reopened from a stale cache, a refetch that lands a backlog, or a tab
  that slept in the background used to reveal every missed row in turn;
  `timestamp`/`catchUp` couldn't help, because they only act at mount. The
  ProgressiveList page has a demo of a 30-second backlog.
- `makeCatchUpClock` — `realElapsedFor(virtualMs)`, the inverse of
  `virtualElapsed`: when a given point of the eased catch-up is reached.
- `AudioPlayer` — a compact voice-note-style audio player: a play/pause disc,
  a seekable peak waveform that fills as it plays, elapsed/total time and a
  playback-speed pill, in one touch-first row. Feed it any audio URL or the
  object URL of a just-recorded blob; only one player sounds at a time unless
  `exclusive={false}`. Ships with `extractPeaks`, the Web-Audio reducer that
  turns a file/blob into the normalized peak array the waveform draws — call
  it once at record time and pass `peaks` (plus a `duration` hint, which
  `MediaRecorder` WebM blobs don't carry) so playback never re-decodes the
  audio. Scrub by pointer anywhere on the waveform or with arrow/Home/End
  keys; the played half of the waveform and the disc read the shared `Tone`
  scale.
- `PopConfirm` — the one-question confirmation bubble: a warning mark, the
  question, an optional line of consequence and a Cancel/OK pair, anchored to
  whatever triggered it. It is the lightweight half of `useConfirm()`: reach
  for the `Modal` when an action is big enough to deserve taking over the
  screen, and for this when the answer belongs next to the thing being answered
  about. Built on `Popover`, so side-flip, outside-click, Escape and the phone
  bottom sheet come for free — and **every one of those dismissals counts as a
  "no"** and fires `onCancel`, which is the distinction a bare Popover can't
  make. An async `onConfirm` puts OK into its loading state and pins the bubble
  open until the promise settles (dismissal is ignored mid-flight); a
  *rejection* clears the spinner **without** closing, so the same button
  retries after the caller has surfaced the error. `disabled` hands the trigger
  back untouched — no wrapper element and no `aria-haspopup` lying about a
  bubble that can never open.
- `HoldEditable` — **freeform mode.** `freeform` turns edit mode into an
  editor: every row becomes an inline text field and a free-text add row
  appears under them, so the one gesture that reorders the list also renames
  and grows it. That is what makes a plan-like structure — a form's questions,
  a checklist, a menu — editable in place instead of behind a modal. `getText`
  seeds each editor (falling back to `compactLabel` → `stashLabel` → the key),
  `onTextChange` commits on Enter and on blur but only when the text actually
  changed, `onAdd` receives the add row's submission (omit it and no add row
  renders), `onRemove` puts a small × on each row, and `addPlaceholder` words
  it. It implies the compact-row treatment for the whole group whatever
  `compactEdit` says — the freeform row *is* the compact row. Keep the stash
  on: with `stash={false}` edit mode ends at the drop, which would close the
  very fields the user came to type in.
- `RichInput` — `onChange`, fired on every text change with the live value. The
  composer only ever spoke on submit, which is right for a chat box and useless
  for a *field*: a form's free-text answer has to be readable, and validatable,
  before anything is sent. Every path that mutates the text reports through it,
  including history recall, a restored draft and the imperative handle.
- `Sparkline` — an inline trend line or bar chart, sized for a `StatTile`'s
  `hint` slot or a table cell: no axes, no legend, no tooltip, just the shape
  of a series. Reads its colour from the shared `Tone` scale, so it can match
  a `Progress`/`StatusBadge` elsewhere on the same card. `variant="bar"` swaps
  the line for discrete bars; `fill` shades the area under a line series. The
  library's first Data visualization primitive.

### Changed
- `RichInput` — **the un-send sweep holds near full, then snaps into the
  send.** Same fast start as before, up to 98 % by 45 % of the window; it
  holds there, and the last 5 % of the window is an exponential finish to full
  as the send fires — the plateau is the room left to take it back, the snap
  says it is going now. `unsendProgress(f)` is the curve in JS (and the
  fallback where Web Animations are missing).
- `RichInput` auto-tag — **a reading stands while you type.** The matches of
  the last pause stay put mid-word and are refreshed at the next pause, instead
  of emptying on every keystroke and coming back a second later (the list
  jumped). The marks under a selected tag's words follow the text: a mark
  before or after the edit stays, only one the edit touches drops.
- `RichInput` un-send — the lock's sweep **eases out** (quart) instead of
  running linearly: about 80 % across in the first second, then a slow last
  stretch to full exactly when the send fires — the message reads as on its
  way at once, and the end of the window still leaves room to take it back.
- `RichInput` un-send — **the composer locks instead of disappearing.** The
  "Sent — tap to un-send" button that replaced the whole composer for the
  3-second window is gone: the composer now stays in place showing the text,
  attachments and tags that went out, read-only, while a wash sweeps across
  it left → right and a "Sending… tap to cancel · 3s" label counts down. A
  tap anywhere on it, or Escape, cancels and hands the draft back editable —
  and the textarea keeps its focus throughout, so a phone keyboard never
  drops. New `held` prop: a caller that runs its own un-send window (one that
  must outlive the composer) locks the composer the same way, passing the
  held text/files/tags, the window's `startedAt`/`durationMs` (a remount
  mid-window resumes the sweep) and `onCancel`. New exported type
  `RichHeldSend`.
- `RichInput` auto-tag — **no more prompt in the text.** The travelling dashed
  ring and the ✓/✕ pair around a recognised word are gone: they were
  distracting, and often wrong. A tag whose trigger matched but is still off
  now draws nothing in the sentence — it only moves to the front of the tag
  list (after the selected ones), and you turn it on with a chip tap. A tag
  that is on keeps its words marked in its colour. Refusals are gone with the
  ✕ (nothing is left to dismiss); `auto-tag.css` now only carries
  `ds-auto-tag-mark`.
- `HoldEditable` — **edit mode takes over the screen.** Everything but the
  group sits under a dimmed backdrop (cut out around the group, so its pills
  stay reachable whatever stacking context it lives in), and a tap anywhere
  that isn't a draggable pill ends the mode — the backdrop, the gaps between
  the pills. A tap *on* a pill now keeps edit mode instead of dismissing it.
- `HoldEditable` — **the hold is static.** The travel that cancels a pending
  hold is down to 6px for touch and 12px for a mouse (was 8/32): anything more
  than a tremor is a move, and a move is never a hold.
- `HoldEditable` — **a drag owns the pointer.** Once an item (or a stash tag)
  is picked up, its moves stop at the window, so the gestures of the sheet
  around it no longer follow the finger: dragging a composer pill down no
  longer swipes the drawer it lives in shut. The new `isHoldEditableActive()`
  export tells gesture code outside the group that a reorder is under way;
  `BottomNav`'s page swipe and `useSwipeDismiss` stand down on it.
- `HoldEditable` — **hold tiers: how urgently a press becomes a pickup is now
  resolved per target**, so one item can hold several kinds of thing at once. A
  link has to be picked up *before* the phone pops its own ~500ms link callout
  and cancels the touch, so `<a href>` and `[data-hold-editable-first]` fire at
  the new `linkHoldDelay` (default `min(holdDelay, 320)`). A button, a text
  field, a `[contenteditable]` or `[data-hold-editable-last]` owns the early
  part of the press instead — selecting text, its own long-press menu,
  `onItemHold` — so the pickup queues up behind it at `holdDelay +
  interactiveHoldOffset` (default 600ms). Everything else keeps `holdDelay`,
  and `[data-hold-editable-ignore]` still opts out of the gesture entirely —
  and now keeps its context menu while the group is editing, which is the
  whole point of the escape hatch. Text fields and opted-out sub-trees also
  keep their **clicks** while editing; a plain button inside an item is still
  swallowed, because taps rearrange rather than activate in edit mode.
- `HoldEditable` — **the hold is a static gesture.** The press now has to stay
  put: travel past 8px (32px for a mouse, which a resting hand drifts across
  during a deliberate 1.4s hold) cancels it, and so does *any* scroll under it.
  The scroll rule is the one that matters. Travel alone missed the case that
  actually bit — panning a horizontally scrollable child of an item, a chart or
  a wide table, where the scroller claims the gesture and the pointer stream we
  still see looks still enough to pass for a hold. Scrolling a graph sideways
  no longer lifts the card it lives in. A pickup already deferred for the
  compact collapse is exempt, since that scroll is the component's own doing.
- `HoldEditable` — **a plain tap now leaves edit mode.** It is still swallowed
  (a tap in edit mode must not activate what it hits), but it ends the mode
  instead of doing nothing. iOS's jiggle mode makes the tap a no-op, which
  reads as the UI having gone dead — and on a group that fills the screen there
  is no "outside" left to tap. Taps inside the stash popover, and on the
  opted-out sub-trees (a freeform row's input and its ×), keep working as
  before: those are edit-mode work, not an exit.
- `HoldEditable` — nested groups are documented and demoed: the innermost group
  that takes a press wins it, so a grid of chips inside a stack of cards can't
  pick up two items from one hold.
- `PopConfirm` — `ariaLabel`, and the question is used as the panel's
  accessible name by default. Without one, `Popover` renders its phone bottom
  sheet header-less: a confirmation with nothing to read above its two buttons.

### Changed
- `HoldEditable` — **the stash is on by default.** Every group now has the
  overflow bench, so any item can be taken out and put back and a removal is
  never a deletion: edit mode is persistent (a drop no longer ends it — a tap
  outside or Escape does) and the tag popover opens beside the group while
  editing. `stash` still lets a caller *own* the bench (to persist it, seed it
  or share it) via `onStashChange`; leave it out and the component keeps the
  bench in local state for the lifetime of the mount. The new `stash={false}`
  opts a group out entirely and restores the old drop-ends-edit-mode behaviour.
- `RichInput` — **the composer no longer writes prompts.** Tags used to carry
  the text they injected (`prompt` / `promptOff`) and the component assembled a
  `Guidelines:` / `Context:` / `Attachments:` block for you. That belongs to the
  app, not to an input, so it moved out: a tag is now just an id, a label and an
  optional `labelOff`, the component tracks which ones are selected, and your
  `composePrompt({ text, tags, files })` decides what the prompt looks like
  (without one, the prompt is the trimmed text). Renames that follow:
  `GuidelineTag` → `RichTag`, `group: 'guideline' | 'tag'` → `'chip' | 'list'`,
  and `defaultComposePrompt` is gone.
- `RichInput` — the guidelines master switch is now the generic `masterSwitch`
  (`true`, or a `MasterSwitchConfig` to word it — `{ label: 'Guidelines' }`),
  with `defaultMasterOn` / `onMasterSwitchChange` replacing
  `defaultGuidelinesOn` / `onGuidelinesToggle`, and the dropped `guidelines`
  prop. Off now means the chip-group tags are *muted*: hidden, and left out of
  `composePrompt` and the send payload — while staying selected, so flipping the
  switch back brings them all with it. `onTagsChange` reports the raw selection
  (muting is not un-picking) and fires only when the selection really changes,
  so deriving `tags` from it can't loop.

### Fixed
- `FileEditor` / `CodeArea` / `Markdown` — **bash, diff and makefile
  highlighting no longer depends on chunk order** (0.49.1). The three grammars
  came from bare `prismjs/components/*` side-effect imports that read a global
  `Prism` as they evaluated, so a consumer bundler that split prismjs into its
  own chunk ran them first → `Prism is not defined` → a blank app (the
  ai-agent's `vendor-prism` chunk did). They are vendored now as functions
  that take prism-react-renderer's Prism instance and are registered through
  an explicit import + call: no global, no `sideEffects` entry, and `prismjs`
  is no longer a dependency.
- `RichInput` — **a misspelled word no longer takes the keyboard away on a
  phone.** Chrome on Android opens its "Add to dictionary / Delete" menu, and
  drops the keyboard, on any tap that puts the caret within a character of a
  word it underlined. When that word was the last one typed, every tap after it
  landed there, so the menu came back and typing never resumed. The composer
  now turns the browser spellcheck off on a touchscreen (no red underline, no
  menu; the keyboard's own suggestions and autocorrect still work) and keeps it
  with a mouse. The new `spellCheck` prop forces it either way.
- `ProgressiveText` with `catchUp` — **the next row no longer waits out the
  ramp at live speed.** The reveal reported its remaining backlog as if it
  typed at 1×, so inside a `ProgressiveList` the following row appeared up to
  a full ramp after the text had already finished. It now reports when its
  last character actually lands on the eased clock.
- `CharRoll` — **no longer crashes the app in browsers that reject `steps()`
  animation easing.** An engine without `steps()` support (the Obscura
  headless browser, for one) threw from the roll's animation, and since that
  happened during layout the error unmounted the whole host app — a blank
  page. The roll now falls back to a smooth ease, and if the browser rejects
  that too it simply shows the new value without rolling.
- `RichInput` drafts — **the last keystrokes are never dropped.** A draft is
  saved a quarter-second after typing stops, and that pending write used to
  die with its timer: switching a composer to another `cacheKey` (the same
  composer reused for the next conversation), unmounting it, or reloading
  within that quarter-second lost what was just typed. The pending write now
  goes out at once on a key change, on unmount and on `pagehide` — and a
  `clear()` (a send) cancels it, so a sent message never comes back as a draft.
- `BottomNav` — **an `editable` bar centres its icons.** In edit-capable mode
  each link sits in a `HoldEditable` cell that takes the equal share of the
  row, but the link inside kept its 64px width and hugged the cell's left
  edge: every icon sat left of its slot's centre, by a few pixels on a
  five-link bar and by about 30px on a three-link one, so the centre bubble
  was visibly off the middle of the screen. The cell now carries the slot's
  sizing and the link spans it; a plain bar is unchanged. The `links` docs
  now also say to keep the count odd while the centre bubble is on.
- `BottomNav` — **edit mode keeps the bar's icons.** The bar and its drawer
  were left on `HoldEditable`'s compact edit mode, which is meant for a column
  of tall cards but trips on any item wider than ~96px: every slot of a
  three-link bar on a phone, a five-link bar at desktop width, a drawer
  sub-link with a long label. Holding a link there collapsed the whole row to
  grip pills named by the links' raw keys (`settings` for a link labelled
  "You"). Both rows now opt out with `compactEdit={false}`.
- `AnimatedList` — **scrolling no longer makes the rows jump.** Row positions
  were measured against the viewport, so any re-render after the page scrolled
  (a row with a ticking timer re-renders every second) read the scroll distance
  as a move: every row snapped back to where it sat on screen, then glided to
  its own slot. Positions are now measured from the list's own top, so only a
  real reorder animates.
- `RichInput` — **the guideline chip row keeps the order you gave it.**
  Turning a chip on (or auto-tag suggesting one) used to pull it to the front
  of the row, which also tore a child guideline (`depth` > 0) away from the
  parent it sits under. The row now always renders `tags` in the caller's
  order. Collapsed by `showMax`, it shows the first `showMax` chips plus every
  selected or suggested chip past the cut, each in its own place, and
  "+N more" counts only the ones still hidden. The scrollable `group: 'list'`
  tags keep their selected-first order.
- `RichInput` — **a tag handed in twice no longer multiplies.** Two tags with
  the same `id` shared a React key, and every re-sort of the scrollable list
  (selected first, auto-tag suggestions next, the "Filter tags…" search) leaked
  one more copy of the chip into the page. `tags` is now de-duplicated by id
  on the way in, the first occurrence winning, so the chip rows, the list, the
  `#` menu, `onTagsChange` and the send payload all see each tag once.
- `RichInput` — the scrollable tag list now keeps a tapped chip where it is,
  as its selected-first snapshot always meant to: the toggles it was handed
  were rebuilt on every render, so it re-sorted on every keystroke and every
  tap and the chip jumped out from under the finger. It still re-sorts when
  the tag set, the filter or the auto-tag suggestions change, and when the
  selection changes from elsewhere (a restored draft, a `#` pick, the reset
  after a send).
- `HoldEditable` — a touch the browser took over for a scroll could still
  lift the item it started on: the scroll ends the press in a `pointercancel`,
  which cleared the press but not its timer, so the pickup fired anyway a
  second later — mid-scroll. The timer now dies with the press.
- `RichInput` — tapping a chip, the master switch or any toolbar control on a
  phone **no longer moves the keyboard**: hidden stays hidden, shown stays
  shown, and the text keeps focus either way. Android re-shows the keyboard
  after any tap while the textarea is focused (it stays focused when the back
  gesture hides the keyboard), so such a tap now parks the textarea on
  `inputmode="none"` until the text itself is tapped again; every touch tap on
  a non-editable control also keeps focus in the text. Mouse clicks are
  unchanged.
- `RichInput` — the auto-tag rings, tints and ✓/✕ buttons are clipped to the
  textarea's visible text box (its scrollbar excluded) and a word scrolled out
  of view no longer leaves its buttons floating over the chips; the mirror also
  reserves a classic scrollbar's width, so rings stay on their words once the
  text overflows.
- `Toolbar` — a collapsing toolbar no longer makes the **page** scroll
  sideways on a phone. The hidden twin it measures against is as wide as the
  uncollapsed strip, and an absolutely positioned box that wide still counts as
  scrollable overflow, which propagates to the document: a 390 px viewport
  ended up with a 570 px body, and anything `fixed inset-0` (a bottom sheet,
  a scrim) sized itself to *that*. The twin is now clipped inside a 0×0 box.
- `useSwipeDismiss` — swiping a card no longer also swipes the **page**. The
  `BottomNav`'s `swipeNavigation` listens natively on the content element, so
  it saw the gesture before the card's React handlers could claim it and both
  moved at once. The returned props now carry `data-bottom-nav-no-swipe`, so a
  swipe-to-dismiss card wins its gesture and page swipe stays the fallback.

### Added
- **`EditorStage`** — the zoom/pan surface every canvas editor was going to
  hand-roll, and the piece the *Editor* category was built around missing.
  Content lives in its own units — tiles, millimetres, whatever — and the stage
  owns the single transform to the screen: wheel and pinch zoom **about the
  cursor**, space-drag / middle-drag / two-finger pan, and a `fit` that re-runs
  when the surface or the content is resized. `children` render inside the
  transformed layer (so a 1-px-per-tile canvas scales up crisply with
  `image-rendering: pixelated`), while `overlay` is called with the live
  viewport for whatever must stay screen-sized — grid hairlines that shouldn't
  thicken with the zoom, selection ants, a HUD. Pointer gestures that aren't a
  pan arrive already converted into content coordinates, and the imperative
  handle adds `fit` / `zoomBy` / `centerOn` / `viewport`.
- **`Menu` / `ContextMenu`** — the action-list overlay the docs catalogue was
  still missing. `Menu` hangs a keyboard-navigable list off a click trigger
  (built on `Popover`, so it inherits the viewport side-flip and the phone
  bottom sheet); `ContextMenu` opens the same list at the pointer — right-click
  on desktop, long-press on touch via `useLongPress` — clamped to the viewport,
  and a bottom sheet on phones since a point-anchored panel would fight a
  finger's own reach. Both share one list: arrow keys / Home / End / Enter,
  separators, `disabled` and a destructive `danger` tone, `icon` and
  `shortcut` slots per item.
- **`BottomNav`** — the app's bottom bar, the shape the homelab's PWAs already
  run on, now a component: three to five destinations, the middle slot raised
  into a bubble, an underline on the selected one. It stays out of routing —
  a link is an `<a href>` unless `renderLink` returns a router `<Link>` — and
  `onSelect` can `preventDefault()` to own a tap. A link with `children` gets a
  **second level**: the first tap goes to the section, tapping it again once you
  are there raises a one-row drawer of sub-links from behind the bar (five slots,
  the overflow waiting in the stash). `editable` puts the bar under
  `HoldEditable` — hold a link to pick it up and drag it elsewhere, order back
  through `onReorder`; the bar itself has no stash, because benching a link would
  hide a whole section of the app behind a gesture. `swipeNavigation` walks the
  bar when the page is swiped left/right, dragging the `swipeTarget` with the
  finger (and rubber-banding at the ends); while a section is expanded the swipe
  walks its sub-links and steps out past either end. `center` takes a key *or* a
  slot index (default: the middle slot), and `floating` lifts the bar off the
  bottom edge into a centred button group — the desktop shape.
- `RichInput` — **auto-tag: the composer reads what you typed and offers the
  tags it recognises.** A tag opts in by carrying `triggers` (words *and*
  phrases — `['nanobanana', 'generate an image']`); a second after the typing
  stops the text is scanned, and every hit is asked about **where it sits in the
  sentence** — the word circled by a dashed ring travelling around it in the
  tag's new `color`, with a tiny ✓/✕ beside it. ✓ selects the tag, and the word
  then keeps a coloured mark for as long as it stays selected; ✕ dismisses it,
  and that word won't offer that tag again until you send. Multi-word triggers
  outrank single words for the same span, so "take a screenshot" wins over
  "screenshot". Turn it on with `autoTag` (or `{ debounceMs, max, minChars }`);
  it is off by default, and a tag with no `triggers` is never suggested —
  nothing is inferred from labels. The matcher is exported on its own as
  `findAutoTagMatches(text, tags)` so a caller can unit-test its trigger lists.
- `PhoneKeyboard` — **Gboard, traced off a real Pixel screenshot**: ten columns
  of 107px, 1.54-wide shift and delete keys, a four-column space bar, the hint
  glyph above each letter, the GIF/clipboard tool strip and the Android nav row,
  in AZERTY and QWERTY (each with a `?123` symbols page and a `=\<` second
  page), dark and light. The keys work — but the point is the ref:
  `type(text)` lands the text **character by character** with the real key
  lighting up under each one, tapping shift for capitals and flipping to `?123`
  for symbols on the way; `backspace()` **holds the delete key** with a real
  accelerating key-repeat that starts eating whole words once it gets going; and
  `replace(text)` is the two in one gesture. `press()`, `setValue()` and
  `stop()` round it out — a running animation is always cancellable, and a real
  tap on a key wins over one. `PhoneTextField` is the composer field that shows
  it: each new character pops in, each deleted one is eaten backwards at the
  caret. `PhoneKeyboardProvider` shares one buffer between the field and the
  keys (`usePhoneText` to read it anywhere between them), `captureKeys` routes
  the visitor's physical keyboard through the on-screen keys, and
  `phoneKeyboardHeight()` sizes the space it will take. Motion lives in the new
  `@gabvdl/ui/keyboard.css` (also in `styles.css`).
- `PhonePreview` — a `keyboard` prop docks a `PhoneKeyboard` in the screen and
  wraps the content in a provider, so a mockup can type into itself: the frame's
  ref is now a `PhonePreviewHandle` (`{ element, keyboard }`) and
  `phone.current.keyboard.type('…')` drives it. `defaultText` seeds the buffer.
  With a keyboard the screen becomes a column — content scrolls in what is left
  above the keys, as a phone reflows when the keyboard comes up.
- `Breadcrumbs` — an ancestor trail (`items` with `label`/`href`/`onClick`),
  last item rendered as plain text with `aria-current="page"`. Once there are
  more crumbs than `maxItems` (default 4 desktop / 3 phone) the middle
  collapses behind a tappable "…" that expands to the full trail.
- `Pagination` — prev/next + numbered pages (`page`, `pageCount`,
  `onPageChange`, `siblingCount`), collapsing "…" gaps around the current page
  on desktop. On phones the number grid — too small to hit reliably by touch —
  gives way to a big-tap-target "Prev · Page X of Y · Next" strip.
- `HoldEditable` — **compact edit mode.** A column of tall cards was
  unreorderable in practice: two of them fill the screen, so every move was a
  blind drag against an auto-scrolling edge. When the group is a single-axis
  list (not a grid) and any item runs longer than ~96px, entering edit mode now
  collapses *every* item to a short label row — the whole list fits at once and
  a reorder is one short drag — and dismissing edit mode restores the real
  items. `compactLabel` names an item's row (falling back to `stashLabel`, then
  its key) and `compactEdit={false}` keeps dragging the cards themselves.
- `RichInput` — `RichTag.depth` indents a chip behind a `↳` marker, so a caller
  whose tags form a hierarchy can show children under the tag that revealed
  them. The composer stays flat and unaware: hand it a different `tags` array as
  the selection changes and it keeps up — ids that disappear leave the selection
  with them.
- `HoldEditable` — **two-stage holds**: new `onItemHold` / `holdActionDelay`
  props give an item a *first-stage* hold action fired part-way through the
  hold (500ms by default) — a send button can open its long-press menu there
  while a longer hold still reaches the pickup, one gesture with two depths.
  The release click after a fired action is swallowed, so releasing into the
  popover never also activates the item. Plus `canStash` (mark items that may
  never be benched into the stash popover) and `itemClassName` now also takes
  a function of the item, for per-item layout classes (a `flex-1` spacer).
- `RichInput` — **reorderable toolbar**: with the new `toolbarReorder` prop
  the bottom toolbar (attach, extras, history, send, drafts) becomes a
  `HoldEditable` group — hold any control to enter edit mode and drag to
  rearrange, including the draggable spacer that splits the left/right
  clusters, and bench controls you don't use into the stash popover (send is
  un-stashable). Holding the send button first opens its draft menu; holding
  longer enters edit mode. The arrangement persists in localStorage under the
  given key (or `cacheKey`). Extras become individually movable via the new
  `toolbarExtraItems` prop (`RichToolbarItem[]`, exported); custom
  `renderSendButton` implementations receive `menuOpen`/`onMenuOpenChange` to
  render their menu under the composer-owned gesture.
- `useSwipeDismiss` — swipe-left-or-right-to-dismiss as a spreadable-props
  hook for cards and banners (a sent-message preview, an error toast): the
  element follows the pointer horizontally and fades, releasing past the
  threshold flies it off and fires `onDismiss`, anything less springs back.
  Vertical scrolling passes through (`pan-y` + horizontal-intent detection),
  mouse drags work too, and the click that trails a drag is swallowed so
  tappable cards don't also activate.
- `RichInput` — `onSubmit` may now be **async**: while the returned promise is
  pending the composer counts as busy (built-in send button shows a spinner;
  custom `renderSendButton`s receive a new `sending` flag), and a rejection
  restores the text/attachments/tag selection and surfaces the error as a
  notification above the composer, dismissible by ✕ or a horizontal swipe.
- `RichInput` — **saved-drafts shelf**: long-press (or right-click) the send
  button to save the message as a draft instead of sending — the text, the
  selected tag/guideline ids, the attachments and an optional caller payload
  (new `draftExtra()` prop, restored through `onDraftRestore`) are stored in
  localStorage (namespaced by `cacheKey`) and the composer clears. While
  drafts exist a badge-counted drafts button sits right of send, opening a
  fuzzy-search dropdown of past drafts; picking one restores it (swap
  semantics — anything currently typed is stashed as a draft first) and rows
  delete inline. Disable with `drafts={false}`; custom `renderSendButton`
  implementations receive a new `saveDraft` callback. The `RichDraft` type and
  `useSavedDrafts` hook are exported.
- `RichInput` — the live (auto-persisted) draft now also remembers the
  **selected tags, guidelines and the guidelines master switch**, and restores
  them on mount — a reload no longer drops the project/guideline selection.
  Legacy plain-string drafts are still read. Selections whose tags load async
  are applied as the tags arrive.
- `RichInput` — the scrollable tag list gained a leading **search chip** that
  expands into an inline filter over the tags (label/slug/description;
  disable with `tagSearch={false}`), and **selected tags now sort to the
  front** of the list (snapshotted per mount/tag-set change, so chips don't
  teleport mid-tap).
- `ColorPicker` — a real colour picker to replace `<input type="color">`: a
  pointer-captured saturation/value square, hue and optional alpha sliders
  (emitting `#rrggbbaa`), a hex field, an eyedropper button where the browser
  has one, and preset swatches. Keeps its own HSV state so hue survives
  round-trips through black/white/grey. Behind its trigger it opens a
  dropdown on desktop and a bottom sheet on phones; `inline` embeds the panel
  (e.g. in an inspector row). The underlying HSV maths (`rgbToHsv`,
  `hsvToRgb`, `hexToHsv`, `hsvToHex`) ship from the package root.
- `Toolbar` / `ToolbarGroup` / `ToolbarButton` / `ToolbarSeparator` — the
  editor toolbar: groups of icon tools with hairlines between them, an
  `active` (selected-tool) state via `aria-pressed`, arrow-key navigation,
  and a horizontal or vertical (`orientation`) strip. When the strip outgrows
  its container, trailing children collapse into a "⋯" overflow menu (sized
  live via ResizeObserver) where each tool becomes a labelled row with its
  shortcut and groups become titled sections.
- `InspectorPanel` / `InspectorSection` / `InspectorRow` — the property panel
  of an editor: a titled scrollable column of collapsible sections whose rows
  keep every label/control pair aligned (`stacked` for full-width controls),
  plus an optional pinned footer. Presentation-free inline on desktop (drop
  it in a `FloatingPanel`, a `ResizableLayout` pane or any sidebar); on
  phones it becomes a bottom sheet controlled via `open`/`onClose`.
- `HoldEditable` — **stash system** for groups with more candidate items than
  visible slots: pass the benched items as `stash` and edit mode becomes
  persistent (a drop no longer ends it; a tap outside or Escape does) while a
  popover of tags — one per benched item — opens beside the group. Drag a
  slotted item onto the popover to bench it; drag a tag onto a slot to swap it
  in (the displaced item takes the tag's place in the stash) or onto empty
  group space to append it. Both directions commit through `onStashChange`;
  `stashPlacement` picks the popover's side (`top`/`bottom`/`left`/`right`) —
  deliberately the only customization — and `stashLabel` the tag text.
- `HoldEditable` — wrapping **grid** support: a grid (several distinct rows
  *and* columns, detected from the measured slot geometry) switches the reflow
  to 2D slot-hopping, so a 4×2 stat-tile dashboard rearranges with the same
  gesture as a row or column. Grid cells are assumed roughly equal-sized.
- `HoldEditable` — iOS-springboard "hold to rearrange" for small lists, ported
  from the ai-agent frontend: press-and-hold (1.4s default) picks an item up,
  the rest jump in place, dragging hands slots over and release commits the
  new order via `onReorder`. Layout-agnostic (rows or columns from the
  caller's flex/grid classes); the DOM order is frozen during the drag so
  touch drags survive slot hand-overs. Opt sub-trees out of pickup with
  `data-hold-editable-ignore`.
- `DropZone` / `useFileDrop` — new `paste` option: Ctrl/⌘+V anywhere on the
  page drops clipboard files (screenshots, images copied from other apps) into
  the zone, through the same accept/size/count validation as a drag. Pastes
  aimed at an editable element (inputs, textareas, contenteditable) are left
  alone.
- `Checkbox` — tri-state (checked/unchecked/`indeterminate`) control matching
  `Switch`'s controlled/uncontrolled + labelled-row shape.
- `RadioGroup` / `Radio` — single-choice group with the WAI-ARIA
  roving-tabindex radiogroup pattern (arrow keys move and select, Home/End
  jump to the ends).
- `Textarea` — multi-line input styled to match `Input`, auto-growing between
  `rows` and `maxRows` by default (`autoGrow={false}` for a fixed, manually
  resizable box).
- `Tooltip` — promoted out of `Button` into its own component, and made
  touch-aware: a long-press reveals it and swallows the ensuing tap (so a
  phone user reads an icon button's label without also firing it), with an
  auto-dismiss linger timeout. A plain tap still fires the trigger untouched.
  `Button`'s `tooltip` prop is unchanged.
- `Popover` — click-triggered floating panel for interactive content a
  `Tooltip` can't host (a form, a menu). Flips to the opposite side when the
  preferred one doesn't fit the viewport; becomes a bottom sheet on phones,
  the same desktop/phone split as `Select`.
- `Field` — the label + hint/error wrapper every form re-implements around
  `Input`, `Textarea` and `Select`. Give it `label`/`hint`/`error`/`required`
  and a single control as its child: it generates the control's `id` (or uses
  a caller-supplied `htmlFor`), wires `aria-describedby` to the hint or error
  text and sets `aria-invalid` on error — no hand-rolled ids across a form.
- `Banner` — a persistent inline status/callout (info/success/warning/error),
  the counterpart to `Toast`'s transient floating notification: same type
  vocabulary, plus an optional `title`, an inline `action` (button or link)
  and a dismiss button via `onDismiss`. `icon={false}` drops the leading icon
  for a bare pill; `compact` tightens it for a card or drawer.

### Changed
- `RichInput` — the `disabled` treatment dims the composer's contents instead
  of the whole card, so the surface stays opaque: over a transparent parent
  (e.g. a docked chat drawer) the page no longer bleeds through a disabled
  composer.
- `CharRoll` — multi-digit rolls now step discretely from character to
  character instead of blurring smoothly across the whole distance, so a
  5-digit jump reads as 5 distinct clicks of a real barrel/tape rather than
  one long slide. Single-step moves (an adjacent digit, or any non-digit
  flip) are unaffected — there's no intermediate character to hold on, so
  they keep the original smooth ease.

## [0.24.0]

> A before/after comparison you drag, or that sweeps itself.

### Added
- `SplitView` — two stacked layers (`before`/`after`, any `ReactNode`) divided
  by a draggable handle, full pointer-capture and arrow/Home/End keyboard
  support mirroring `Slider`'s track interaction. An `autoplay` mode sweeps
  the divider back and forth on its own via a rAF loop (same shape as
  `ImageViewer`'s story clock) instead of reacting to the pointer, freezing at
  50% under `prefers-reduced-motion`; pair with `readonly` for a fully passive
  showcase. Docs demo pairs a photo with a canvas-pixelated version of itself.
- Docs: desktop-only phone previews across the site. The homepage grows a
  sticky `PhonePreview` mirroring the whole catalogue, glued to the page
  scroll component by component with gsap ScrollTrigger (piecewise anchor
  mapping, row-merged, `quickTo`-smoothed). Component pages frame their live
  demo in a genuine 390px viewport via the new chrome-less `/preview/:id`
  route, and every full-page demo shows the same route phone-framed beside
  the desktop app — the width-gated rail can't recurse inside its own iframe.

## [0.23.0]

> Build a palette — vertical stripes you can edit, shuffle from colour theory, and theme a subtree with.

### Added

- **`PalettePicker`** — pick and build a colour palette of 3–6 swatches shown
  as vertical stripes. The closed trigger previews the stripes; opening it
  reveals an editor where each swatch is a **native colour picker + hex field +
  per-row randomise**, **＋ Add** appends a colour-theory-pleasing next colour,
  and **Random** regenerates the whole palette from a harmony. Responsive by
  one API: on desktop the editor is a **dropdown anchored above the field**
  (flips below near the top of the viewport); on phones it's an **overlay
  pinned to the bottom of the screen**. Controlled via `value` / `onChange`,
  with `min` / `max` / `harmony` / `inline`. Also exports `PaletteStripes` (the
  stripe preview on its own).
- **`ColorThemeProvider` / `useColorTheme` / `paletteToVars`** — map a palette
  onto CSS custom properties so any subtree reskins without touching component
  code. The accent (swatch 0) drives `--primary` / `--ring` / `--accent` with an
  auto-picked readable foreground, every swatch is exposed as `--palette-N`, and
  an optional `font` sets `--palette-font`. Scoped to a wrapper element by
  default, or `global` to paint `:root`.
- **Colour math in `@gabvdl/ui`** — dependency-free `generatePalette`
  (analogous / complementary / triadic / tetradic / split-complementary /
  monochromatic, any count, deterministic per seed), `randomColor`, and the
  `hexToHsl` / `hslToHex` / `readableTextColor` / `luminance` / `normalizeHex`
  family. New `HSL` / `Harmony` / `GenerateOptions` types.
- New `@gabvdl/ui/palette.css` entry point (dropdown + bottom-sheet motion,
  reduced-motion-safe) and a live component page with three demos: the picker,
  live retheming, and the harmony gallery.

## [0.22.0]

> Pick an icon — search, then scroll a horizontal wall of glyphs.

### Added

- **`IconPicker`** — a searchable grid of icons that scrolls **horizontally**:
  items flow top-to-bottom to fill a fixed number of `rows`, the columns extend
  rightward, and only the visible columns mount (virtualized via
  `@tanstack/react-virtual`), so the full lucide set (~1500 glyphs) filters and
  scrolls smoothly. A `SearchInput` above it matches by icon name (space-split
  terms, all must match); a new query jumps the scroll back to the best matches.
  Controlled through `value` / `onChange` (the icon **name**). It ships **no
  icon set of its own** — pass any `Record<string, svgComponent>` as `icons`
  (e.g. lucide-react's `icons` export) so the library stays tree-shakeable.
  Tunable `rows`, `cellSize`, `gap`, `height`, `emptyLabel`, and `shortcut`
  (⌘K / `/` focuses the search). New `IconSet` / `IconComponent` types and a
  live demo over the whole lucide set on the component page.

## [0.21.0]

> A smooth whoosh to now, instead of a skipped animation.

### Added

- **`catchUp` on `ProgressiveText`, `ProgressiveList`, `ProgressiveTable` and
  `ProgressiveTimelineSlot`** — smoothly *play through* the anchored backlog
  instead of snapping to it. With a `timestamp` (0.20.0), re-opening a page is
  almost always far behind, so the reveal jumped straight to the due position and
  **skipped the animation entirely**. `catchUp` instead runs the tail of that
  backlog quickly but with an **ease-in / ease-out ramp** (smootherstep — zero
  velocity at both ends, so it starts and ends at live speed with a faster bulge
  in between) that settles into live playback: a brief "whoosh to now" rather than
  a hard cut or a full replay. A **number** is the ramp duration in ms
  (`catchUp={700}`); the object form `{ ms, window?, easing? }` bounds how much
  content the ramp covers and swaps the easing curve. `0` / omitted keeps the
  instant jump (the 0.20.0 behaviour), so existing callers are unchanged. Inside a
  `ProgressiveList`/`ProgressiveTimelineSlot` the config is inherited by each
  row's inner `ProgressiveText`; an explicit `catchUp` on the child overrides it.
  New helpers `smootherstep`, `normalizeCatchUp`, `makeCatchUpClock` and the
  `CatchUpConfig`/`CatchUpEasing` types are exported. `useProgressiveSlot()` gains
  a `catchUp` field and `ProgressiveText`'s render `meta` gains `catchingUp`. New
  "smooth eased fast-forward" panel on the ProgressiveTimeline demo, and the
  Agent-console demo eases its live reply in.

## [0.20.0]

> Progressive animations that survive a page change.

### Added

- **`timestamp` on `ProgressiveText`, `ProgressiveList`, `ProgressiveTable` and
  `startedAt` on `ProgressiveTimelineSlot`** — anchor a progressive animation to
  wall-clock time (`Date | number`). On mount the component computes how much of
  the reveal is already due (`now - timestamp`, minus any lead-in `delay`) and
  jumps straight to that point before continuing — so unmounting and remounting
  the subtree (navigating away from a page and back) **resumes the animation
  where it should be** instead of replaying it from the start. It is what makes
  the sequence consistent across page changes: give each item a fixed
  timestamp+delay and every visit lands on the same, correct frame. Omitting the
  prop keeps the classic behaviour (the reveal begins whenever the component
  mounts). Inside a `ProgressiveList`/`ProgressiveTimelineSlot`, children pick up
  the slot's own anchor automatically via the new `elapsedMs` on
  `useProgressiveSlot()`; an explicit `timestamp` on the child overrides it. New
  "consistent across page changes" panel on the ProgressiveTimeline demo, and
  the Agent-console demo now anchors its live reply so switching conversations
  and back resumes it mid-stream.

## [0.19.0]

> Lists that group.

### Added

- **`groupBy` on `VirtualList`, `FuzzyList` and `AnimatedList`** — group a list
  into labelled sections by a **field name** (`groupBy="version"`, i.e. `keyof T`)
  or a function `(item) => key`. A header row is inserted before each group (in
  first-seen group order) and rendered by an optional `renderGroupHeader(key,
  items)` — the default is a small muted label with the group's count. On
  `VirtualList` headers and items share one windowed sequence, so a thousand
  grouped rows still cost a thousand; on `FuzzyList` the grouping tracks the live
  result set (it sections what it's shown, never reorders it); on `AnimatedList`
  headers glide with the rows on a reorder. Group by whatever the items already
  carry and pass them sorted by the same key so each group is one contiguous
  block. List-mode only — ignored when `columns` is set. The shared `GroupBy<T>`
  type is exported from the package root.

## [0.18.0]

> A list that glides when it re-sorts.

### Added

- **`AnimatedList`** — a fit-content, non-virtualized list whose rows glide
  (FLIP) to their new slot when the list is re-sorted. Where `VirtualList smooth`
  needs a bounded-height scroll container and virtualizes, `AnimatedList` renders
  every row and takes its content's height — for a short list that should size to
  its content (a running-agents rail, a live leaderboard). Requires a stable
  `getItemKey`; honors `prefers-reduced-motion`. No CSS import — the transition is
  managed inline.

## [0.17.1]

> The image viewer learns to play.

The version jumps 0.7 → 0.17 to clear a run of stale `0.8`–`0.16` tarballs that
reached the private registry from a branch that never landed; nothing in the
library changed across that gap, and no consumer resolved past `0.11`. (`0.17.0`
was burned on a publish that packed a stale `dist/` — use `0.17.1`.)

### Added

- **Story mode in the image viewer.** `open(media, { story: true })` reads the
  same slides the way Instagram does: a segmented progress bar across the top,
  images held for a few seconds, videos played to their end, tap the left third
  to go back and anywhere else to go forward, press-and-hold (or space) to
  pause, and an auto-close — plus an optional `onComplete` — when the last
  slide finishes. Zoom is off there: a press means pause, not zoom.
- **Video slides.** The viewer is no longer image-only. `open()` still takes a
  list of image URLs, but it now also takes `ViewerMedia` items —
  `{ kind: 'image' | 'video', src, poster?, alt?, durationMs? }` — so a gallery
  can mix stills and clips in one overlay. A clip loops in the plain viewer and
  advances the story in story mode; it starts muted (browsers block unmuted
  autoplay, and a story that shouts on open is a worse default) with play/mute
  controls pinned to the clip itself.
- Two theme tokens for the story bar: `--ds-viewer-story-track` and
  `--ds-viewer-story-fill`.

The story bar is driven imperatively on a rAF loop rather than through React
state — repainting the whole overlay 60×/s to move one bar starves the video
decode. A video slide's bar tracks the clip's own `currentTime`, not wall time,
so a clip that buffers can't leave the bar running ahead of the picture.

### Compatibility

`open(urls, index)` — the original image-only signature — is unchanged, and
every existing call site keeps working untouched. The second argument now also
accepts an options object.

## [Unreleased]

### Added

- `TagFilter` — the row of toggleable filter chips that sits above every
  filterable list in the lab (folders, tags, categories). Single-select by
  default (a chip replaces the selection; clicking it again clears), or
  checkbox-style with `multiple`; a leading All chip (`allLabel` to relabel or
  `false` to drop), per-chip `count`s for live unread/total badges, and a
  no-scrollbar horizontal scroll on phones (`wrap` to line-break instead).
- `FuzzyList` — lazy loading: `onEndReached`/`hasMore`/`loadingMore` (plus
  `loadingIndicator`) forward to the inner `VirtualList`, so a server-paged
  list can search-as-you-scroll. Paging pauses while a query is active — the
  end of a *filtered* list says nothing about the end of the data — unless
  `loadMoreWhileSearching` opts in; the count line reads `N+ items` while more
  pages remain.
- Mailbox demo (`/demos/mail`) — the mail.lab screen rebuilt from the library
  alone: a lazily paged, virtualized inbox over a fake catch-all store,
  quote-aware fuzzy search across everything loaded, folder chips with live
  unread counts, and a reading pane that is a drawer on phones.
- `Select` — the searchable select every project rebuilds from a bare
  `<select>` or a hand-rolled popover. Options carry optional `icon`s,
  `description`s and `disabled`; an anchored dropdown with full keyboard
  navigation (arrows skip disabled options, Enter picks, Escape returns focus)
  on desktop and a scrim-and-sheet picker on phones (via `Modal`, so
  scroll-lock and focus return come for free). A filter input appears
  automatically past 7 options (`searchable` to force either way). Controlled
  or uncontrolled.
- `Switch` — the `role="switch"` toggle every settings page hand-rolls.
  Controlled (`checked` + `onCheckedChange`) or uncontrolled
  (`defaultChecked`), `sm`/`md` sizes, and with `label`/`description` it
  renders the whole settings row with the text tappable too.
- `Slider` — a touch-first range input: full-track pointer capture (tap
  anywhere to jump, then drag), a finger-sized thumb with
  arrow/Page/Home/End keys, step snapping without float dust, an optional
  label/value row (`format` for "250,000 tris"-style captions), and
  `onValueCommit` for fire-once-on-release work.

- `FileEditor` — the caret reads its own `--code-caret` token instead of
  `--foreground`, so apps whose theme vars are raw HSL triplets (Tailwind
  hsl(var(--…)) convention) keep a visible caret.
- `FileEditor` — `headerStart` slot: content before the menu bar (a sidebar
  toggle, a back button) for apps embedding the editor next to a file list.
- `FileEditor` — a generic text-file viewer/editor (the shape ai-agent's file
  tab rebuilds): a menu-bar nav (built-in **File**/**Tools** dropdowns plus
  consumer-supplied menus), line-number gutter, prism syntax highlighting
  driven by new `--code-*` theme tokens (light + dark), submit on blur / Save
  button / ⌘S, and a Preview tab that renders markdown (frontmatter table
  included) or html (sandboxed iframe). The forwarded ref **is** the
  underlying `<textarea>`. Ships with standalone pieces: `CodeArea` (the
  highlighted textarea overlay), `Markdown` (GFM + token-styled elements +
  highlighted code fences), `MenuBar`, `detectLanguage` and the `codeTheme`
  Prism theme. Bash/diff/makefile grammars are grafted from prismjs proper
  (prism-react-renderer doesn't vendor them) via a side-effect module kept
  alive through `sideEffects`.
- `Progress` — the determinate progress bar every queue and upload rebuilds.
  `value`/`max` with a smooth eased fill, an optional label row and formatted
  value (`format` for "212 / 512 frames"-style captions), and an indeterminate
  sweep when the duration is unknown (`indeterminate`, or just omit `value`).
  Colours read from the same `Tone` scale as `StatusBadge`, so a running job's
  bar and pill agree. Sweep keyframes ship in `@gabvdl/ui/progress.css`
  (included in the `styles.css` barrel) and respect `prefers-reduced-motion`.
- `StatTile` + `StatRow` — the dashboard KPI strip. A tile takes `label`,
  `value`, an optional trend `delta` (signed percent chip whose colour follows
  `goodDirection` — errors going *down* is emerald), a `hint` caption, corner
  icon and a loading skeleton; string/number values tick over with the
  `CharRoll` tally animation so live dashboards read as live. `StatRow` lays
  tiles out 2-up on phones, `columns`-up beyond.
- `DataTable` — the service-frontend table: click-to-cycle sortable headers
  (asc → desc → off, `aria-sort`, locale-aware compare with numeric collation,
  nulls always sinking), checkbox multi-select with an indeterminate
  select-all, sticky header, keyboardable row activation, empty/loading
  states — and below `cardBreakpoint` (default 640px) rows collapse into
  label/value cards so wide tables never side-scroll on phones. Controlled or
  uncontrolled sort and selection; `VirtualList` remains the answer past a few
  thousand rows.
- **Full-page demos** on the docs site — `/demos`, a new top-nav section
  proving the pieces compose into real app screens, each card listing its
  bill of materials:
  - **Agent console** (`/demos/chat`) — an ai-agent-style screen:
    `ResizableLayout` conversation/details drawers, an animated transcript
    whose replies stream in with `ProgressiveText`, and a `RichInput` composer
    with guideline chips.
  - **Switchboard** (`/demos/search`) — one `GlobalSearch` palette (⌘K, or a
    bottom sheet on phones) plus an inline `FuzzyList` over the same index,
    fully keyboard- and thumb-driven.
  - **Render queue** (`/demos/jobs`) — a 3d-gen-style service frontend: a
    `StatRow` of live KPIs, a `DataTable` queue advancing one job at a time,
    per-job `Progress`, and `ProgressiveBash` replaying each job's logs in the
    detail drawer.

- `CharRoll` — animates changes to a string or number by rolling each changed
  character vertically, new chars dropping in from the top like the wheels of
  a mechanical tally counter. Digits roll through every intermediate digit
  (wrapping 9 → 0); other characters flip in one step; unchanged characters
  hold still. `stagger` ripples the roll from the end of the string toward the
  start, and `maxRotations` gives the rightmost changed digits extra full
  revolutions for an accelerated odometer feel. `align="end"` (default) pairs
  old/new strings from the last character so numbers keep their columns when
  they grow a digit; `align="start"` suits words. Renders `tabular-nums`,
  exposes the plain value as `aria-label`, and respects
  `prefers-reduced-motion`. Made for live token counts and costs that would
  otherwise just blink to a new value.
- `Tabs` (`Tabs` · `TabsList` · `TabsTrigger` · `TabsContent`) — the tabbed
  panel every app rebuilds, touch-first. The strip **scrolls** instead of
  wrapping and keeps the active tab in view; on touch the panels are
  **swipeable** (axis-locked on the first decisive movement, so a vertical
  scroll is never turned into a tab change, and a gesture starting on the strip
  or inside a horizontally scrollable child is left alone). Three variants —
  `underline`, `pill`, `segmented` — the first and last moving a measured
  indicator between tabs. Full ARIA tabs pattern: roving tabindex, `←`/`→`
  wrapping arrow keys, `Home`/`End`, and `activation="manual"` to move focus
  without selecting (for panels that fetch on select). `keepMounted` keeps an
  inactive panel in the DOM so it holds its scroll and form state.

### Fixed

- `RichInput` — the auto-grow textarea now re-measures when its width changes
  (a `ResizableLayout` drawer resize, a panel that mounts at zero width).
  Before, a composer mounting inside a still-settling panel measured its
  wrapped placeholder at zero width and locked itself at `maxRows` tall even
  though it was empty.

## [0.4.1] - 2026-07-14

> The CLI actually runs

### Fixed

- `gabvdl-changelog` silently did nothing when invoked through the npm `.bin`
  symlink (`npx gabvdl-changelog`): the ESM "am I the entrypoint" check
  compared `import.meta.url` (real path) against `process.argv[1]` (the
  symlink). Both sides now resolve through `realpath`.

## [0.4.0] - 2026-07-14

> One changelog everywhere

### Added

- **`ChangelogPage`** — the full release history as an anchored page
  (`id="v1.2.3"` per release) for a `/changelog` route; same data, same entry
  rendering as the modal. The docs site's new
  [Changelog page](https://ui.gabvdl.xyz/#/changelog) is the live demo.
- **`useChangelog`** — the data layer as a hook: `entries`, `latest`, and a
  `newVersion` + `dismissNewVersion` pair for driving a custom update prompt.
  `watch: true` polls for new versions (pauses while the tab is hidden).
- **`NewVersionToast`** — the "new version → reload" toast standalone, for
  apps that want the prompt without a changelog trigger.
- **`gabvdl-changelog`** — a zero-dependency CLI bundled with the package
  (`npx gabvdl-changelog`). Three modes: `build` regenerates
  `public/changelog.jsonl` from conventional commits (seed once, then one
  bundled version per deploy); `from-md` compiles a curated Keep-a-Changelog
  `CHANGELOG.md` — sections preserved — for published packages like this one;
  `draft` fills `[Unreleased]` from commits since the last release, idempotent
  by short sha, ready for human curation.
- `ChangelogEntry.sections` — optional Keep-a-Changelog categories
  (added/changed/fixed/… plus `breaking`); the modal and page render grouped
  section labels when present, flat bullets otherwise.
- Everything data-side is exported for custom UIs: `parseChangelog`,
  `fetchChangelog`, `watchChangelog`, `latestEntry`, `compareSemver`,
  `isSemver`, and the shared `ChangelogEntryView`.

### Changed

- `Changelog` no longer loads the hosted changelog-widget SDK script — the
  fetch/parse/poll data layer is built in, so it works offline, in dev, and
  with no external dependency. The `sdkUrl` prop is deprecated (accepted,
  ignored).
- Docs: the changelog demo, the new `/changelog` page and the site's own
  update toast all read `public/changelog.jsonl`, generated from this file at
  build time — the hand-maintained copy of the history in `data.ts` (already
  stale at 0.1.4) is gone. The retired pre-npm `0.x` line was dropped from the
  displayed history: its versions (`0.16.0`, …) would out-sort the current
  line; it remains in git history.

## [0.3.0] - 2026-07-14

> Search results that glide

### Added

- **`FuzzyList`** — forwards **`smooth`** (plus `smoothDuration` / `smoothEasing`)
  to its underlying `VirtualList`, so the results can glide to their new slots
  instead of teleporting. A fuzzy list re-ranks on *every keystroke*, which makes
  this the reorder users see most often. Needs a stable `getItemKey`, as ever;
  off by default.
- **`VirtualList`** — the `smooth` reorder is now tunable and legible.
  - `smoothDuration` (ms) and `smoothEasing` set the pace and the curve of the
    glide, published to the CSS as `--ds-virtual-row-duration` /
    `--ds-virtual-row-ease` on each row.
  - A row travelling **up** is now stacked over the rows it overtakes (which are,
    by definition, sliding down to make room), so a swap reads as one card
    passing in *front* of another instead of disappearing behind it. The lift is
    held for exactly the length of the transition and released when the row
    settles.

### Fixed

- **`VirtualList`** — the rows sliding *down* during a `smooth` reorder snapped
  into place instead of gliding; only the climbing rows animated. The rows are
  rendered in a **stable DOM order** now, keyed to a remembered sibling slot,
  instead of in rank order. React was reordering the nodes on every re-sort, and
  re-inserting an element discards the transform it was interpolating from — so
  the browser dropped the transition and the row teleported. Rows are positioned
  purely by `transform`, so pinning the DOM order costs nothing visually (paint
  order is what the rising z-index governs) and every moving row now glides.

### Changed

- **`VirtualList`** — `smooth` defaults are slower and eased in *and* out:
  **520ms** (was 320ms) on a `cubic-bezier(0.65, 0, 0.35, 1)` ease-in-out (was
  the ease-out `cubic-bezier(0.22, 1, 0.36, 1)`). The old feel is
  `smoothDuration={320} smoothEasing="cubic-bezier(0.22, 1, 0.36, 1)"`.

## [0.2.0] - 2026-07-14

> Collection: cards ⇄ list

### Added

- **`Collection`** — the generic "things with a picture and a name" list, with a
  **toggle between a card grid and a compact list**. Give it `items`, a
  `getTitle` and (optionally) a `getImage`; it owns the two layouts, the
  segmented toggle, lazy image loading, and the empty/loading states.
  - Generic by design: `renderMeta` / `renderActions` / `renderOverlay` for
    slots, and `renderCard` / `renderRow` to replace an item outright. Every
    render prop is told which `view` it's in, so a row and a card can differ.
  - The toggle is controlled (`view` + `onViewChange`), uncontrolled
    (`defaultView`), or **persisted** across reloads with `persistKey`.
  - `emptyState` and `noMatchesState` are separate: "this collection has nothing
    in it" and "your search matched none of these" are different messages. The
    search box stays mounted while `loading`, so a typed query survives a
    refetch, and the placeholders are shaped like the view they stand in for
    (a card grid, or a stack of rows).
  - **Composes instead of duplicating**: both views are windowed by `VirtualList`
    (cards included), pictures blur-up load through `ProgressiveImage` only as
    they near the viewport, and passing **`searchKeys`** routes the whole thing
    through `FuzzyList` — adding quote-aware fuzzy search, `<mark>` highlighting
    (in the item titles) and keyboard navigation, with the toggle docked into the
    search bar. No second copy of any of that logic.

- **`VirtualList`: `columns`** — lay the items out as a **card grid** instead of
  a single column, and still window them: items are chunked into rows of N and
  the virtualizer measures one *row* at a time, so a thousand cards cost what a
  thousand rows do. Takes a number or a responsive map
  (`{ base: 2, md: 3, lg: 4 }`); `gap` sets the cell spacing. Defaults to `1`,
  which takes the original single-column code path unchanged.

- **`FuzzyList`: `columns` / `gap`** — forwarded to `VirtualList`, so search
  results can be a card grid. The keyboard cursor becomes 2-D in grid mode: ↑/↓
  move a whole row, ←/→ step one card. Unchanged (±1, ↑/↓ only) in list mode.

### Fixed

- `useMediaQuery` (and everything built on it — `useIsMobile`, `useIsTouch`,
  `usePrefersDark`, `usePrefersReducedMotion`) threw where `window` exists but
  `matchMedia` doesn't — some test DOMs and non-browser renderers. It now
  degrades to `false` (i.e. "no query matches", so a responsive layout falls back
  to its base breakpoint) rather than crashing the component that called it.

## [0.1.5] - 2026-07-14

> Bring your own send button

### Added

- `RichInput`: **`renderSendButton`** — replace the built-in send button
  entirely. Receives `{ canSend, submit }`, so a caller can layer a long-press
  gesture, a split button, or any other custom control on top of the same
  submit path the default button uses.

## [0.1.4] - 2026-07-13

> Drawers that mount collapsed

### Fixed

- `ResizableLayout`: a drawer that *mounted* collapsed reopened at `minSize`
  instead of its `defaultSize` — the panel had no pre-collapse size to restore,
  so `expand()` fell back to the minimum. Its first expand is now seeded with
  `defaultSize`; after that the panel's own memory wins, so a deliberately small
  dragged size still survives a close/open round-trip. Shows up wherever a
  drawer starts closed — e.g. a `Dock` whose panels are all closed, which opened
  as a sliver on the first "+".

## [0.1.3] - 2026-07-13

> Panels open and close like tabs

### Added

- `FloatingPanel`: **`closable`** — the panel closes itself into the `closed`
  placement instead of relying on the parent to unmount it. It stays registered,
  so its `Dock` grows a **"+"** button that brings it back: one closed panel
  reopens on click, several give a small menu. A parent no longer keeps an
  `isOpen` flag per panel, and a closed panel can't become unreachable.
- `FloatingPanel`: `defaultClosed` (start as nothing but a "+" entry),
  `keepMounted` (keep the body alive while closed, so a half-typed draft
  survives), `label`, and `open()` / `close()` / `isClosed()` on the imperative
  handle.
- `Dock`: `tabs: 'always'` to keep the strip up for a lone panel, a close
  affordance on each tab, and the "+" button and its menu.
- `useDock(id)` — a dock's open/closed panels, active tab, and the actions to
  move panels between those states. Its `isEmpty` is what a host layout watches
  to collapse the region holding the dock.
- `ResizableLayout`: desktop **`collapsedSize`** (in pixels, the counterpart of
  `mobileCollapsedSize`) — a collapsed drawer keeps that many pixels on screen
  instead of vanishing, which is what lets a dock stay reachable as just its "+"
  strip. Resolved against the layout's live box, so it holds at any viewport.

### Fixed

- `FloatingPanel`: children no longer remount when a panel moves between
  placements. The body now rides a stable portal holder that is *moved* between
  mount points, so component state genuinely survives float ⇄ dock (as the docs
  already claimed) and close ⇄ open under `keepMounted`.

## [0.1.1] - 2026-07-13

> Mobile drag-resize

### Added

- `ResizableLayout`: mobile `'panel'` sides are now drag-resizable from a grip
  on their inner edge (touch or pointer). The dragged size overrides
  `mobileWidth`/`mobileHeight` and persists per side under the layout's
  `autoSaveId`. Opt out per side with `mobileResizable: false`.
- `RichInput`: new `fill` prop — stretch to the parent's height with the
  textarea taking all the space the chip/toolbar rows leave, instead of
  auto-growing between `minRows`/`maxRows`. For hosting the composer inside a
  resizable panel (e.g. a `FloatingPanel`).

## [0.1.0] - 2026-07-13

> First beta cut

First beta cut — the point where the library stops being a fast-moving grab
bag of components and starts being something you can build on.

### Changed

- Controlled-callback prop names converged on the `on<X>Change` convention
  library-wide. Old names (e.g. per-component one-offs predating the
  convention) are deprecated but kept as aliases — nothing breaks today.
- Docs site's displayed version is now read from the `@gabvdl/ui` package
  itself instead of being hand-typed per page.
- Fixed the build-time props-table generator for components whose props are
  declared as a type alias (`type XProps = { … }`) rather than an inline
  destructured signature — these previously rendered an empty table.

### Added

- First test suite (Vitest + Testing Library), wired into CI alongside the
  existing typecheck/build checks.
- `LICENSE` (MIT) at the repo root and inside `packages/ui`, so the npm
  package carries one.
- This changelog.
- Docs gained a **Getting started** page and a **Theming** page, plus a
  dedicated page for the progressive-timeline system (`ProgressiveTimelineSlot`
  / `useProgressiveSlot`) that had only ever been documented inline on the
  `ProgressiveList` demo.

### Fixed

- `useTheme` in `system` mode: a live OS `prefers-color-scheme` flip updated
  the DOM class but never re-rendered subscribers, so anything reading
  `resolved`/`isDark` (e.g. the `ThemeToggle` icon) went stale until an
  unrelated re-render. The store snapshot now carries the resolved theme.
  Found by the new test suite.

## 0.0.x — beta groundwork (2026-07-11 – 2026-07-13)

Everything below shipped under the `0.0.x` public-alpha line before this
release. Summarized by theme rather than by commit — see `git log` for the
full detail.

### Initial cut

Monorepo scaffold (npm workspaces + turbo): `@gabvdl/ui` as a tree-shakeable
ESM library on shadcn primitives, and `apps/docs` as the catalogue + live demo
site, first art-directed as a cyanotype specimen sheet. Flagship
`ImageViewerProvider` / `useImageViewer` / `ViewableImage` / `ProgressiveImage`
(a full-screen zoom/pan/swipe image viewer, ported from the Sherlock project),
plus `Button`, `Input` and the `cn` class helper.

### Search & lists

`FuzzyList<T>` (Fuse.js fuzzy search over any array, quote-aware exact-match,
debounced, `<mark>` highlighting) and `VirtualList<T>` (windowed/infinite,
TanStack Virtual, smooth-reorder animation) became the shared foundation for
every searchable or long list in the library. `GlobalSearch` assembled them
into a Cmd-K palette, backed by a Vite plugin that walks `packages/ui/src`
with the TypeScript compiler API to emit a build-time search index — one
entry per exported symbol and per prop, each carrying its TSDoc and type. That
same index later grew into the per-component props tables shown under every
usage example. `PhonePreview` (dependency-free iPhone mockup) and `Changelog`
(the changelog-widget SDK, folded into the library) rounded out the wave.

### Progressive animation family

A set of composable reveal primitives: `ProgressiveText` (character-by-character,
diffs against live/streamed text), `ProgressiveList` (item-by-item, append-only
aware), `ProgressiveTable` (header-first, row-by-row) and `ProgressiveBash` (a
replayed, syntax-colored terminal session with catch-up-on-load and sticky
prompts). A `progressive-timeline` context lets nested progressive children
report their own animation duration so a parent list waits for each row's
inner animation before revealing the next — turning a fixed-rate reveal into
an ordered timeline. `FloatingPanel` / `Dock` (drag-to-float, drag-to-dock
windows) shipped alongside as the layout these terminals live in.

### RichInput composer

The ai-agent chat composer, factored into a generic component built from
independent hooks: drafts persisted to storage (`useDraft`), a hold-to-send
undo window, multi-file upload with paste-to-attach (`useFileUpload`) and
drag-and-drop onto the composer, toggleable guideline/tag chips including
exclusive (radio-style) tag groups (`useGuidelines`), `#`-prefix mention
autocomplete (`useMention`), and shell-style input history with reverse search
(`useInputHistory`).

### Shared primitives wave (v0.8)

The wave lifted straight out of the homelab's other projects, each of which
had rewritten the same handful of things independently: `ToastProvider` /
`useToast`, `Modal` / `useModal` / `useConfirm` (with a bottom sheet on
phones), `ThemeToggle` / `useTheme`, `Spinner` / `Skeleton` / `EmptyState`,
`Badge` / `StatusBadge`, `SearchInput` / `DropZone` / `CopyButton` /
`RelativeTime`, a grab-bag of hooks (`useMediaQuery`, `useLocalStorage`,
`useLongPress`, `useCopyToClipboard`, `useIntersection` /
`useInfiniteScroll`, `useScrollLock`, `useEscape`, `useOutsideClick`) and a
`format` module (`relTime`, `fmtDuration`, `fmtBytes`, `fmtNum`, `fmtCost`,
`downloadFile`).

### Layout & navigation

`ResizableLayout` — resizable/collapsible drawers on desktop, swipeable
overlays on mobile, on all four sides, with a per-side `mobileMode` choice
between a focus-taking drawer and a screen-splitting panel. `Nav2D` — joystick
+ 2D-raycast spatial navigation for touch-first interfaces. `IframePreview` —
a full-screen controlled iframe preview with an editable address bar and a
real (non-cached) reload.

### ElementPicker

A page inspector as a data input: hover to draw the devtools box model,
click to select, press-and-hold + drag for the touch equivalent. Hands back
the live DOM node plus a serializable parse (kind, text, selector, hierarchy,
computed styles, HTML) — built to hand an LLM or a bug report the exact piece
of a page you mean.

### Button overhaul

Three size tiers each with an icon-only twin, a `loading` state (spinner
swap, `aria-busy`, `sr-only` status text), an icon slot, and an optional
portalled tooltip that doubles as the accessible name on icon-only buttons.

### Docs redesign

Rebuilt as a serious, simple, light technical theme (single blue accent, no
serif); the catalogue grouped by category; a per-component page pairing the
live demo with a read-only embedded IDE (Sandpack) showing usage and full
source. Later, all 31 component card animations were redrawn on one shared
ease-in-out motion system.

### Publishing to npm

`@gabvdl/ui` moved onto the public npm registry: a GitHub mirror
(`GabrielVidal1/design-system`) runs the tag-triggered release workflow,
publishing a fresh `0.0.x` line with provenance. A follow-up fix worked around
npm's `EOTP` 2FA requirement (classic "Automation" tokens were retired) by
supporting both a bypass-2FA granular token and OIDC trusted publishing.

[Unreleased]: https://github.com/GabrielVidal1/design-system/compare/v0.4.1...HEAD
[0.4.1]: https://github.com/GabrielVidal1/design-system/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/GabrielVidal1/design-system/compare/v0.1.0...v0.4.0
[0.1.0]: https://github.com/GabrielVidal1/design-system/releases/tag/v0.1.0
