/**
 * The Prism instance the file editor highlights with: prism-react-renderer's
 * own, plus the grammars it doesn't vendor (bash, diff, makefile — see
 * `prism-grammars.ts`).
 *
 * Everything here is an explicit import + call, never a bare side-effect
 * import reading a global: ES module order then guarantees the grammars are
 * registered after prism-react-renderer has evaluated and before any
 * component renders, however a consumer's bundler splits the chunks.
 */
import { Prism } from 'prism-react-renderer';

import { registerExtraGrammars } from './prism-grammars';

let registered = false;

/** Register the extra grammars once; cheap to call from every render path. */
export function ensurePrismGrammars(): void {
  if (registered) return;
  registerExtraGrammars(Prism);
  registered = true;
}
