import {
  Engine,
  WebGPUEngine,
  Scene,
  Color4,
  HemisphericLight,
  DirectionalLight,
  Vector3,
  MeshBuilder,
  StandardMaterial,
  Color3,
} from "@babylonjs/core";
import { QUALITY_PRESETS, GameConfig } from "@/core/Config";

/**
 * SceneManager
 *
 * Per 03_TECHNICAL_ARCHITECTURE.md §1: "WebGL baseline; WebGPU optional,
 * feature-detect at startup" and 07_DEVELOPMENT_STATUS.md risk note:
 * "WebGPU availability varies by browser/GPU — code must feature-detect
 *  and fall back to WebGL; never assume WebGPU is present."
 */
export class SceneManager {
  public engine!: Engine | WebGPUEngine;
  public scene!: Scene;
  private canvas: HTMLCanvasElement;
  private usingWebGPU = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
  }

  public async init(): Promise<void> {
    this.engine = await this.createEngine();
    this.scene = new Scene(this.engine);
    // Placeholder sky color — stands in for the real campus environment
    // until 02_SCHOOL_BLUEPRINT.md's masterplan/buildings are modeled (Phase 2).
    this.scene.clearColor = new Color4(0.53, 0.72, 0.9, 1);

    this.setupLighting();
    this.setupPlaceholderGround();

    window.addEventListener("resize", () => this.engine.resize());
  }

  private async createEngine(): Promise<Engine | WebGPUEngine> {
    const webGPUSupported = await WebGPUEngine.IsSupportedAsync.catch(() => false);

    if (webGPUSupported) {
      try {
        const engine = new WebGPUEngine(this.canvas, { antialias: true });
        await engine.initAsync();
        this.usingWebGPU = true;
        console.info("[Schoolverse] WebGPU engine initialized.");
        return engine;
      } catch (err) {
        console.warn("[Schoolverse] WebGPU init failed, falling back to WebGL.", err);
      }
    }

    console.info("[Schoolverse] Using WebGL engine (WebGPU unavailable or failed).");
    return new Engine(this.canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
    });
  }

  public isUsingWebGPU(): boolean {
    return this.usingWebGPU;
  }

  private setupLighting(): void {
    const hemi = new HemisphericLight("hemiLight", new Vector3(0, 1, 0), this.scene);
    hemi.intensity = 0.6;

    const sun = new DirectionalLight("sunLight", new Vector3(-0.5, -1, -0.3), this.scene);
    sun.intensity = 0.8;

    const quality = QUALITY_PRESETS[GameConfig.quality];
    sun.shadowEnabled = quality.shadowsEnabled;
  }

  /**
   * Flat, clearly-placeholder ground plane standing in for the campus
   * masterplan (02_SCHOOL_BLUEPRINT.md §1) until that art exists.
   * Gridded material makes it visually obvious this is a stand-in,
   * per 07_DEVELOPMENT_STATUS.md: "Placeholder assets must be clearly
   * labeled ... never presented as finished."
   */
  private setupPlaceholderGround(): void {
    const ground = MeshBuilder.CreateGround(
      "placeholder_ground__campus_masterplan_pending",
      { width: 100, height: 100, subdivisions: 20 },
      this.scene
    );

    const mat = new StandardMaterial("placeholderGroundMat", this.scene);
    mat.diffuseColor = new Color3(0.35, 0.55, 0.35);
    mat.wireframe = false;
    mat.specularColor = new Color3(0.05, 0.05, 0.05);
    ground.material = mat;
    ground.checkCollisions = true;
    ground.receiveShadows = true;
  }

  public getEngine(): Engine | WebGPUEngine {
    return this.engine;
  }

  public getScene(): Scene {
    return this.scene;
  }
}
