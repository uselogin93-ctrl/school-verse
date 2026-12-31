import { Vector3 } from "@babylonjs/core";
import { SceneManager } from "@/engine/SceneManager";
import { CameraController } from "@/engine/CameraController";
import { createPlaceholderPlayerMesh } from "@/player/PlayerMesh";
import { PlayerController } from "@/player/PlayerController";
import { HUD } from "@/ui/HUD";
import { GameLoop } from "@/core/GameLoop";
import { QUALITY_PRESETS, QualityPreset, GameConfig } from "@/core/Config";

/**
 * GameApp — top-level composition root for Milestone 1.
 *
 * Wires: SceneManager (rendering) → PlayerController (input/movement)
 * → CameraController (eased follow) → HUD (UI state), all driven by
 * GameLoop's clamped-delta ticks. This is the "Game Application" layer
 * from 03_TECHNICAL_ARCHITECTURE.md §2 (bootstrap, configuration, lifecycle).
 */
export class GameApp {
  private sceneManager: SceneManager;
  private cameraController!: CameraController;
  private playerController!: PlayerController;
  private hud: HUD;
  private gameLoop: GameLoop;

  private fpsAccumulator = 0;
  private fpsFrameCount = 0;
  private fpsUpdateInterval = 0.5; // seconds

  constructor(canvas: HTMLCanvasElement, hudRoot: HTMLElement) {
    this.sceneManager = new SceneManager(canvas);
    this.hud = new HUD(hudRoot);
    this.gameLoop = new GameLoop();
  }

  public async start(): Promise<void> {
    await this.sceneManager.init();

    const scene = this.sceneManager.getScene();
    const canvas = this.sceneManager.engine.getRenderingCanvas() as HTMLCanvasElement;

    // Enable gravity + collisions at the scene level (Babylon's built-in
    // collision system; Havok deferred per Step 1 synthesis assumption #5).
    scene.gravity = new Vector3(0, 0, 0); // gravity applied manually in PlayerController for clamped-delta control
    scene.collisionsEnabled = true;

    const playerMesh = createPlaceholderPlayerMesh(scene);
    this.playerController = new PlayerController(scene, playerMesh);
    this.cameraController = new CameraController(scene, canvas, playerMesh);

    this.playerController.onCameraTogglePressed = () => {
      this.cameraController.toggleMode();
      this.hud.setCameraMode(this.cameraController.getMode());
    };

    this.playerController.onInteractPressed = () => {
      // Stub: no interactables exist in this milestone (interaction/
      // system is a later phase per 06_ASSET_PIPELINE_PROMPTS.md §5).
      console.info("[Schoolverse] Interact pressed — no interactables in Milestone 1.");
    };

    this.hud.onQualityChange((preset: QualityPreset) => this.applyQuality(preset));
    this.hud.setCameraMode(this.cameraController.getMode());

    this.gameLoop.onTick((dt) => this.onTick(dt));
    this.gameLoop.start();

    this.sceneManager.engine.runRenderLoop(() => {
      this.gameLoop.tick(performance.now());
      scene.render();
    });
  }

  private onTick(deltaSeconds: number): void {
    const cameraYaw = this.cameraController.camera.alpha + Math.PI / 2;
    this.playerController.update(deltaSeconds, -cameraYaw);
    this.cameraController.update();

    // FPS readout, updated a few times a second rather than every frame
    // (pure UI concern, not subject to the physics clamp).
    this.fpsAccumulator += deltaSeconds;
    this.fpsFrameCount += 1;
    if (this.fpsAccumulator >= this.fpsUpdateInterval) {
      const fps = this.fpsFrameCount / this.fpsAccumulator;
      this.hud.setFps(fps);
      this.fpsAccumulator = 0;
      this.fpsFrameCount = 0;
    }
  }

  private applyQuality(preset: QualityPreset): void {
    GameConfig.quality = preset;
    const settings = QUALITY_PRESETS[preset];
    this.sceneManager.engine.setHardwareScalingLevel(1 / settings.renderScale);
    console.info(`[Schoolverse] Quality preset applied: ${preset}`, settings);
  }
}
