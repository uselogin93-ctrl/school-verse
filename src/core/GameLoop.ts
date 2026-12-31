/**
 * GameLoop
 *
 * Per 03_TECHNICAL_ARCHITECTURE.md §5 and 01_GAME_DESIGN.md §9:
 * "Fixed-timestep animation/physics updates with deltaTime clamping —
 *  prevents the classic 'alt-tab back and the character flies across
 *  the map' bug; clamp delta to something like 1/30s max per step even
 *  if the real frame gap was longer."
 *
 * This is deliberately the first system built (per 07_DEVELOPMENT_STATUS.md
 * "Next Step" #3) — every locomotion/animation/camera system downstream
 * depends on receiving a sane, clamped delta rather than raw frame time.
 */

export const MAX_DELTA_SECONDS = 1 / 30; // hard clamp ceiling

export type TickCallback = (deltaSeconds: number, elapsedSeconds: number) => void;

export class GameLoop {
  private lastTimeMs: number | null = null;
  private elapsedSeconds = 0;
  private callbacks: Set<TickCallback> = new Set();
  private running = false;

  /** Register a system to receive clamped-delta ticks. Returns an unsubscribe fn. */
  public onTick(cb: TickCallback): () => void {
    this.callbacks.add(cb);
    return () => this.callbacks.delete(cb);
  }

  public start(): void {
    this.running = true;
    this.lastTimeMs = null;
  }

  public stop(): void {
    this.running = false;
  }

  /**
   * Call once per animation/render frame with the raw timestamp
   * (e.g. from Babylon's engine.getDeltaTime() consumer or rAF).
   */
  public tick(rawNowMs: number): void {
    if (!this.running) return;

    if (this.lastTimeMs === null) {
      // First frame: no meaningful delta yet, just establish the baseline.
      this.lastTimeMs = rawNowMs;
      return;
    }

    const rawDeltaSeconds = (rawNowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = rawNowMs;

    // The clamp: this is the entire fix for the tab-out / hitch problem.
    const clampedDelta = Math.min(Math.max(rawDeltaSeconds, 0), MAX_DELTA_SECONDS);

    this.elapsedSeconds += clampedDelta;

    for (const cb of this.callbacks) {
      cb(clampedDelta, this.elapsedSeconds);
    }
  }

  public getElapsedSeconds(): number {
    return this.elapsedSeconds;
  }
}
