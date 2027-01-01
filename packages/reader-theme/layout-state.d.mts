/** Layout state shared by synchronous bootstrap and the client controller. */
export interface ReaderPreferences {
  left: boolean;
  right: boolean;
  leftWidth: number;
  rightWidth: number;
}

export interface ReaderLayout {
  prefs: ReaderPreferences;
  defaults: ReaderPreferences;
  open: Record<"left" | "right", boolean>;
  desktop: Record<"left" | "right", boolean>;
  width: Record<"left" | "right", number>;
  limits: Record<"left" | "right", number>;
  min: Record<"left" | "right", number>;
  max: Record<"left" | "right", number>;
}

export function calculateLayout(
  saved: unknown,
  hasOutline: boolean,
  viewportWidth: number,
  availableWidth: number,
): ReaderLayout;
export function bootstrapReader(calculate: typeof calculateLayout): void;
