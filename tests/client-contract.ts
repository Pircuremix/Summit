// Prove that the lazy module can receive the actual browser model at compile time.
import type { Model, Concept } from '../ui/schema';
import type { render } from '../packages/ui/platform';
type Accepts<T, U extends T> = U;
export type PanelModel = Accepts<Parameters<typeof render>[2], Model>;
export type PanelNodes = Accepts<Parameters<typeof render>[3], Concept[]>;
