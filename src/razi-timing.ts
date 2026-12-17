// Build-time fallback so dedicated reels can bundle the shared Remotion root.
// The Razi asset-generation workflow replaces this with measured narration timings before rendering Razi.
export const RAZI_DURATIONS = [300, 300, 300, 300, 300] as const;
