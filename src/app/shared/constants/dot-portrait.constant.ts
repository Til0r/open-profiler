/** Tuning values for the dot-matrix portrait. Distances are fractions of the portrait width. */
export class DotPortraitConstant {
  /** Dots across the portrait; the rows follow from the image aspect ratio. */
  public static readonly COLUMNS = 88;
  /** Viewport width from which the portrait is drawn as dots (below it the photo stays as is). */
  public static readonly MIN_VIEWPORT_PX = 768;
  /** Media query for devices with a real pointer, the only ones that get the cursor effect. */
  public static readonly FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
  public static readonly REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

  /** Reach of the cursor push. */
  public static readonly REPEL_RADIUS = 0.16;
  /** How far a dot at the cursor is pushed. */
  public static readonly REPEL_FORCE = 0.05;
  /** Pull of each dot back to its place. */
  public static readonly SPRING = 0.1;
  /** Velocity kept each frame; lower settles faster. */
  public static readonly DAMPING = 0.78;
  /** Speed and offset under which the animation stops. */
  public static readonly REST_EPSILON = 0.02;

  /** Cells not lighter than the background by at least this get no dot. */
  public static readonly MIN_CONTRAST = 0.06;
  /** Luminance percentile treated as the brightest tone; contrast is stretched up to it. */
  public static readonly HIGHLIGHT_PERCENTILE = 0.8;
  /** Below 1 lifts the mid tones so the face keeps its shape. */
  public static readonly CONTRAST_GAMMA = 0.6;
  /** Dot radius as a fraction of the cell: base plus contrast-driven part. */
  public static readonly RADIUS_BASE = 0.1;
  public static readonly RADIUS_RANGE = 0.5;
}
