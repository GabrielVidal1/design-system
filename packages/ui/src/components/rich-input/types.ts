import type { ReactNode } from 'react';

/** A file that has been accepted (and usually uploaded) by the composer. */
export interface RichFile {
  /** Stable identity used for de-dupe and removal. */
  id: string;
  name: string;
  size: number;
  contentType: string;
  /** Optional preview/serve URL — images with a `url` render as a thumbnail. */
  url?: string;
  /** Arbitrary caller payload (e.g. a repo-relative path to weave into the prompt). */
  meta?: unknown;
}

/**
 * A tag the composer can select. In its default form it is a toggle chip; with
 * `kind: 'mention'` it is hidden from the chip row and only reachable by typing
 * the mention prefix (`#` by default) + its {@link slug}.
 *
 * A tag carries no prompt text of its own — the composer only tracks *which*
 * tags are selected and hands them back on {@link RichSendPayload.tags}. What a
 * tag means (a guideline to append, a location to work in, a model to pick) is
 * entirely the caller's business, resolved in its own
 * {@link RichInputProps.composePrompt}.
 */
export interface RichTag {
  id: string;
  label: string;
  /** Alternate label shown while the toggle is off. */
  labelOff?: string;
  /** Whether the toggle starts on. Default false. */
  defaultOn?: boolean;
  /** Leading icon for the chip / mention row. */
  icon?: ReactNode;
  /** `'toggle'` (a chip, default) or `'mention'` (search-only). */
  kind?: 'toggle' | 'mention';
  /**
   * Which cluster a toggle chip renders in:
   * - `'chip'` (default) — a chip in the wrapping chip row, governed by the
   *   master switch (see {@link RichInputProps.masterSwitch}).
   * - `'list'` — a chip in the scrollable, searchable tag list (e.g. a long
   *   list of locations); never affected by the master switch.
   */
  group?: 'chip' | 'list';
  /**
   * Nesting depth, for display only: a chip at depth > 0 is drawn indented
   * behind a `↳` marker. The composer never derives it — a caller with a tag
   * hierarchy computes the visible tags itself and labels their depth.
   */
  depth?: number;
  /**
   * Radio behaviour: tags sharing an `exclusive` key are mutually exclusive —
   * turning one on turns the others in that key off (e.g. a model picker).
   * Turning the active one off again leaves the key with no selection.
   */
  exclusive?: string;
  /** Token typed after the prefix to insert this tag. Defaults to `id`. */
  slug?: string;
  /** One-line blurb shown in the mention menu. */
  description?: string;
  /**
   * What hovering the chip says (its native tooltip) — e.g. a conversation
   * pill's machine, age and last answer. None by default.
   */
  title?: string;
  /**
   * Words and phrases that make {@link RichInputProps.autoTag} suggest this tag
   * when they turn up in the typed text — `['nanobanana', 'generate an image']`.
   * Matching is case-insensitive and whole-word; a multi-word trigger tolerates
   * any run of whitespace between its words, and outranks a single-word one
   * when two tags claim overlapping text.
   *
   * Nothing is inferred: a tag with no `triggers` is never auto-suggested, so a
   * caller opts in tag by tag rather than discovering that every chip in its
   * list now jumps around as it types.
   */
  triggers?: string[];
  /**
   * CSS colour for this tag's auto-tag mark — any colour value
   * (`#0ea5e9`, `var(--color-sky-500)`, `oklch(…)`). Defaults to the theme's
   * primary. Deliberately a raw colour and not a class: it is handed to the
   * mark as a custom property, which no utility class can reach.
   */
  color?: string;
}

/**
 * Wording for the built-in master switch — the leading chip that turns the
 * whole `group: 'chip'` row on and off ({@link RichInputProps.masterSwitch}).
 * The switch renders `<label> on` / `<label> off`, so keep the label a noun.
 */
export interface MasterSwitchConfig {
  /** Default `'Tags'`. */
  label: string;
  /** Alternate noun while the switch is off. */
  labelOff?: string;
  /** Tooltip while on. */
  title?: string;
  /** Tooltip while off. */
  titleOff?: string;
  /** Leading glyph. Defaults to a checklist icon. */
  icon?: ReactNode;
}

/**
 * A saved draft on the composer's drafts shelf (long-press the send button to
 * save one). Everything needed to restore the composer exactly: the text, the
 * ids of the tags that were selected, the attached files, the master switch,
 * and an opaque caller payload captured via `draftExtra` (e.g. a model pick
 * living outside the composer).
 */
export interface RichDraft {
  id: string;
  text: string;
  /** Ids of the tags active when the draft was saved. */
  tags: string[];
  files: RichFile[];
  /** Master switch state (when the composer shows one). */
  masterOn?: boolean;
  /** Caller payload captured by `draftExtra` at save time. */
  extra?: unknown;
  /** Epoch ms. */
  savedAt: number;
}

/**
 * Where a composer keeps its drafts: the live draft under `draft:<draftKey>`
 * (`{text, tags?, masterOn?, files?}`) and the saved-drafts shelf under
 * `drafts:<draftKey>` (a {@link RichDraft} array). Values are JSON strings the
 * store holds as-is. The default is `localStorage` ({@link localDraftStore});
 * pass your own to keep drafts on a server and follow the user across devices.
 *
 * `get` must answer synchronously — keep a local cache and fill it from the
 * server in the background, then call the `subscribe` listeners with each key
 * that changed from elsewhere. The composer takes a changed live draft only
 * while it isn't being typed in (not focused, nothing waiting to be written);
 * otherwise it picks it up on blur — and its own next write wins.
 */
export interface RichDraftStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  /** Called with a key whenever its value changed outside this composer. */
  subscribe?(listener: (key: string) => void): () => void;
}

/** What `onSubmit` receives (and what an un-send restores). */
export interface RichSendPayload {
  /** Raw textarea text. */
  text: string;
  /** The text run through {@link RichInputProps.composePrompt} (the raw text when there is none). */
  prompt: string;
  /** Attached files at submit time. */
  files: RichFile[];
  /**
   * Tags that count as active: toggled on or mention-picked, minus the
   * `group: 'chip'` ones while the master switch is off.
   */
  tags: RichTag[];
}

/**
 * A send held in its un-send window by the *caller* rather than by the
 * composer ({@link RichInputProps.held}): what to show locked under the
 * overlay, and where the window stands.
 */
export interface RichHeldSend {
  /** The text that went out — shown read-only in the composer while held. */
  text: string;
  /** Its attachments. */
  files?: RichFile[];
  /** Its active tags — shown selected in the chip rows. */
  tags?: RichTag[];
  /**
   * When the window opened (`Date.now()` ms). The sweep is drawn from it, so a
   * composer that remounts mid-window picks the progress up where it was.
   */
  startedAt: number;
  /** The window's length in ms. */
  durationMs: number;
  /** Tap on the overlay (or Escape in the composer): take the send back. */
  onCancel: () => void;
}

/** Inputs handed to a custom {@link RichInputProps.composePrompt}. */
export interface ComposeInput {
  text: string;
  /** The active tags — same list as {@link RichSendPayload.tags}. */
  tags: RichTag[];
  files: RichFile[];
}

/**
 * An extra toolbar control, itemized so the reorderable toolbar
 * ({@link RichInputProps.toolbarReorder}) can move and stash it individually.
 * Ids must not collide with the built-in items (`attach`, `spacer`, `history`,
 * `send`, `drafts`).
 */
export interface RichToolbarItem {
  /** Stable id — the persisted toolbar order/stash are lists of these. */
  id: string;
  /** Label shown on the item's stash tag while it is benched. */
  label: string;
  node: ReactNode;
  /**
   * The control as a row of the `+` menu, while it is stashed — a full-width
   * select / switch row built from the `ToolbarMenuRow*` faces (`icon  Label …
   * value ▾`). Without one the menu shows {@link label} beside {@link node}.
   */
  menuNode?: ReactNode;
}

/** What a custom {@link RichInputProps.renderSendButton} is handed. */
export interface RichSendButtonProps {
  /** Whether there's anything to send and nothing is blocking it (upload in flight, `disabled`) — mirrors the built-in button's disabled state. */
  canSend: boolean;
  /** An async `onSubmit` is still in flight — the built-in button shows a spinner. */
  sending: boolean;
  /** Submit exactly as the built-in button would (starts the un-send window). */
  submit: () => void;
  /**
   * Save the composer's content as a {@link RichDraft} and clear it — what the
   * built-in button's long-press menu offers. No-op while there is nothing to
   * save (or when drafts are disabled).
   */
  saveDraft: () => void;
  /**
   * Reorderable-toolbar mode only ({@link RichInputProps.toolbarReorder}): the
   * composer owns the long-press gesture (the toolbar's first-stage hold) and
   * asks the button to render its menu open/closed through this pair — don't
   * run your own long-press when they are present. `onMenuOpenChange` reports
   * a close (outside tap, Escape, an action) and any self-initiated open
   * (e.g. right-click).
   */
  menuOpen?: boolean;
  onMenuOpenChange?: (open: boolean) => void;
}

/** Imperative handle exposed through `ref`. */
export interface RichInputHandle {
  focus: () => void;
  blur: () => void;
  /** Clear the text, attachments and tag selection (and the cached draft). */
  clear: () => void;
  getValue: () => string;
  setValue: (value: string) => void;
  /** Replace the attachment list (e.g. to restore files after an external un-send). */
  setFiles: (files: RichFile[]) => void;
  /** Programmatically submit (starts the un-send window). */
  submit: () => void;
  /**
   * Cancel a submission still inside its un-send window and get the payload
   * back (or `null` if nothing is pending / it already fired).
   */
  cancelSend: () => RichSendPayload | null;
  /**
   * Flip one toggle tag on or off, exactly as a click on its chip would (the
   * selection is marked dirty and persists with the draft) — for a keyboard
   * shortcut or any control living outside the composer. Unknown ids no-op.
   */
  toggleTag: (id: string) => void;
  /**
   * Flip the chip row's master switch, as a click on it would. No-op unless
   * {@link RichInputProps.masterSwitch} is set.
   */
  toggleMasterSwitch: () => void;
}
