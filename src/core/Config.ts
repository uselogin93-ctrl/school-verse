/**
 * Global config + quality presets.
 * Per 01_GAME_DESIGN.md §8 and 03_TECHNICAL_ARCHITECTURE.md §5:
 * "Low/Medium/High/Ultra, selectable in Settings. Ultra is never the
 *  default — ship Medium as default and let players opt up."
 *
 * Only Medium is meaningfully wired for Milestone 1; the others are
 * stubs the HUD settings dropdown can target later without changing
 * this file's shape.
 */

export type QualityPreset = "low" | "medium" | "high" | "ultra";

export interface QualitySettings {
  renderScale: number; // 1.0 = native resolution
  shadowsEnabled: boolean;
  shadowMapSize: number;
  maxDistantNPCs: number; // placeholder dial for future NPC throttling (05_NPC_BEHAVIOUR.md §3)
}

export const QUALITY_PRESETS: Record<QualityPreset, QualitySettings> = {
  low: { renderScale: 0.75, shadowsEnabled: false, shadowMapSize: 512, maxDistantNPCs: 10 },
  medium: { renderScale: 1.0, shadowsEnabled: true, shadowMapSize: 1024, maxDistantNPCs: 25 },
  high: { renderScale: 1.0, shadowsEnabled: true, shadowMapSize: 2048, maxDistantNPCs: 50 },
  ultra: { renderScale: 1.25, shadowsEnabled: true, shadowMapSize: 4096, maxDistantNPCs: 100 },
};

export const DEFAULT_QUALITY: QualityPreset = "medium";

export const GameConfig = {
  quality: DEFAULT_QUALITY as QualityPreset,
  /** Default camera mode on spawn — GDD §8 supports both but doesn't state a default;
   *  assumption flagged in the Step 1 synthesis: defaulting to 3rd person. */
  defaultCameraMode: "third-person" as "third-person" | "first-person",
};
