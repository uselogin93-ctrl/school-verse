import { ArcRotateCamera, Vector3, Scene, TransformNode } from "@babylonjs/core";
import gsap from "gsap";
import { GameConfig } from "@/core/Config";

export type CameraMode = "third-person" | "first-person";

/**
 * CameraController
 *
 * Per 01_GAME_DESIGN.md §9: "Weighted camera. Camera shake, FOV punch,
 * and follow-lag use eased tweens (gsap/tween.js), never linear motion —
 * linear camera motion reads as broken, not smooth."
 *
 * Per 03_TECHNICAL_ARCHITECTURE.md §1: project picked gsap as the single
 * tweening library (flagged assumption in Step 1 synthesis — doc left
 * this unresolved, gsap chosen for camera/FOV ergonomics).
 *
 * `V` toggles 1st/3rd person per 01_GAME_DESIGN.md §8 control scheme.
 */
export class CameraController {
  public camera: ArcRotateCamera;
  private mode: CameraMode;
  private target: TransformNode;
  private readonly thirdPersonRadius = 6;
  private readonly firstPersonRadius = 0.05;

  constructor(scene: Scene, canvas: HTMLCanvasElement, target: TransformNode) {
    this.target = target;
    this.mode = GameConfig.defaultCameraMode;

    this.camera = new ArcRotateCamera(
      "mainCamera",
      -Math.PI / 2,
      Math.PI / 2.5,
      this.mode === "third-person" ? this.thirdPersonRadius : this.firstPersonRadius,
      target.position.clone(),
      scene
    );

    this.camera.attachControl(canvas, true);
    this.camera.lowerRadiusLimit = this.firstPersonRadius;
    this.camera.upperRadiusLimit = 15;
    this.camera.wheelPrecision = 50;
    this.camera.minZ = 0.05;
    // Babylon's own inertia also smooths input, but we layer gsap eased
    // tweens on top for discrete mode-switch and shake/punch events,
    // since raw inertia alone doesn't satisfy "eased tween" transitions.
    this.camera.inertia = 0.85;
    this.camera.angularSensibilityX = 2000;
    this.camera.angularSensibilityY = 2000;
  }

  public update(): void {
    // Smooth follow: lerp target position each frame (called from the
    // clamped-delta game loop via GameApp, not on raw frame time).
    this.camera.target = Vector3.Lerp(this.camera.target, this.target.position, 0.15);
  }

  public toggleMode(): void {
    this.mode = this.mode === "third-person" ? "first-person" : "third-person";
    const targetRadius = this.mode === "third-person" ? this.thirdPersonRadius : this.firstPersonRadius;

    // Eased tween, never a hard snap — per GDD §9.
    gsap.to(this.camera, {
      radius: targetRadius,
      duration: 0.35,
      ease: "power2.inOut",
    });
  }

  public getMode(): CameraMode {
    return this.mode;
  }

  /** FOV punch for future power-activation/combat feedback (GDD §9). Eased, not linear. */
  public fovPunch(amount = 0.15, duration = 0.2): void {
    const baseFov = this.camera.fov;
    gsap.to(this.camera, {
      fov: baseFov + amount,
      duration: duration / 2,
      ease: "power1.out",
      yoyo: true,
      repeat: 1,
    });
  }
}
