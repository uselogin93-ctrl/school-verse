import { QualityPreset, GameConfig } from "@/core/Config";
import type { CameraMode } from "@/engine/CameraController";

/**
 * Minimal HUD overlay.
 *
 * Per 01_GAME_DESIGN.md §8: HUD is listed among the required screens.
 * This milestone only needs it reachable and rendering — full inventory/
 * powers/map/journal screens are later phases (06 §5 Phase 5+).
 *
 * Health/energy values are placeholder stats, not wired to a real
 * StudentProfile yet (no character creation exists in this milestone),
 * per Step 1 synthesis assumption #8 (save/progression deferred).
 */
export class HUD {
  private root: HTMLElement;
  private healthFill!: HTMLDivElement;
  private energyFill!: HTMLDivElement;
  private fpsLabel!: HTMLDivElement;
  private cameraModeLabel!: HTMLDivElement;
  private qualitySelect!: HTMLSelectElement;

  constructor(rootEl: HTMLElement) {
    this.root = rootEl;
    this.render();
  }

  private render(): void {
    const topLeft = document.createElement("div");
    topLeft.className = "hud-corner hud-top-left";
    topLeft.innerHTML = `
      <div class="hud-bar-row">
        <span class="hud-bar-label">HP</span>
        <div class="hud-bar-track"><div class="hud-bar-fill health" style="width:100%"></div></div>
      </div>
      <div class="hud-bar-row">
        <span class="hud-bar-label">Energy</span>
        <div class="hud-bar-track"><div class="hud-bar-fill energy" style="width:100%"></div></div>
      </div>
      <div class="hud-fps">FPS: --</div>
      <div class="hud-camera-mode">Camera: third-person</div>
      <span class="hud-placeholder-tag">placeholder stats — no profile yet</span>
    `;
    this.root.appendChild(topLeft);

    this.healthFill = topLeft.querySelector(".hud-bar-fill.health")!;
    this.energyFill = topLeft.querySelector(".hud-bar-fill.energy")!;
    this.fpsLabel = topLeft.querySelector(".hud-fps")!;
    this.cameraModeLabel = topLeft.querySelector(".hud-camera-mode")!;

    const topRight = document.createElement("div");
    topRight.className = "hud-corner hud-top-right";
    topRight.innerHTML = `
      <label for="qualitySelect" style="display:block; margin-bottom:4px; opacity:0.8;">Quality</label>
      <select id="qualitySelect" class="hud-select">
        <option value="low">Low</option>
        <option value="medium" selected>Medium</option>
        <option value="high">High</option>
        <option value="ultra">Ultra</option>
      </select>
    `;
    this.root.appendChild(topRight);

    this.qualitySelect = topRight.querySelector("#qualitySelect")!;
    this.qualitySelect.value = GameConfig.quality;
  }

  public onQualityChange(cb: (preset: QualityPreset) => void): void {
    this.qualitySelect.addEventListener("change", () => {
      cb(this.qualitySelect.value as QualityPreset);
    });
  }

  public setHealthPercent(pct: number): void {
    this.healthFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  public setEnergyPercent(pct: number): void {
    this.energyFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  public setFps(fps: number): void {
    this.fpsLabel.textContent = `FPS: ${fps.toFixed(0)}`;
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraModeLabel.textContent = `Camera: ${mode}`;
  }
}
