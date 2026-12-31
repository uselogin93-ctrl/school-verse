import { Mesh, Scene, Vector3, KeyboardEventTypes } from "@babylonjs/core";

/**
 * PlayerController
 *
 * Per 01_GAME_DESIGN.md §8 default controls: WASD move, Shift run,
 * Space jump, V camera toggle (handled by CameraController/GameApp),
 * E interact (stubbed, no interactables exist yet in this milestone).
 *
 * Per 02_SCHOOL_BLUEPRINT.md §4: "Player movement — Real collision +
 * gravity, capsule collider." Uses Babylon's moveWithCollisions rather
 * than a physics engine for this milestone (Havok deferred — see Step 1
 * synthesis assumption #5: furniture/interactive physics isn't needed yet).
 *
 * Movement speed/animation-state are driven by the clamped-delta tick
 * from GameLoop, never raw frame time, per 03_TECHNICAL_ARCHITECTURE.md §5.
 */

export type LocomotionState = "idle" | "walking" | "running" | "jumping" | "falling";

const WALK_SPEED = 3.0; // m/s
const RUN_SPEED = 6.5; // m/s
const JUMP_SPEED = 6.0; // m/s initial
const GRAVITY = -18;

export class PlayerController {
  public mesh: Mesh;
  private scene: Scene;

  private keys = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    run: false,
    jump: false,
  };

  private verticalVelocity = 0;
  private isGrounded = true;
  private _state: LocomotionState = "idle";

  // Used by CameraController / GameApp to react to toggles without polling keys itself.
  public onInteractPressed?: () => void;
  public onCameraTogglePressed?: () => void;

  constructor(scene: Scene, mesh: Mesh) {
    this.scene = scene;
    this.mesh = mesh;
    this.bindInput();
  }

  private bindInput(): void {
    this.scene.onKeyboardObservable.add((kbInfo) => {
      const down = kbInfo.type === KeyboardEventTypes.KEYDOWN;
      const key = kbInfo.event.key.toLowerCase();

      switch (key) {
        case "w":
          this.keys.forward = down;
          break;
        case "s":
          this.keys.backward = down;
          break;
        case "a":
          this.keys.left = down;
          break;
        case "d":
          this.keys.right = down;
          break;
        case "shift":
          this.keys.run = down;
          break;
        case " ":
          if (down && !this.keys.jump) this.tryJump();
          this.keys.jump = down;
          break;
        case "e":
          if (down) this.onInteractPressed?.();
          break;
        case "v":
          if (down) this.onCameraTogglePressed?.();
          break;
      }
    });
  }

  private tryJump(): void {
    if (this.isGrounded) {
      this.verticalVelocity = JUMP_SPEED;
      this.isGrounded = false;
    }
  }

  /** Called every clamped-delta tick from GameApp. cameraYaw is the camera's current yaw so movement is camera-relative. */
  public update(deltaSeconds: number, cameraYaw: number): void {
    const moveX = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    const moveZ = (this.keys.forward ? 1 : 0) - (this.keys.backward ? 1 : 0);
    const hasInput = moveX !== 0 || moveZ !== 0;

    let displacement = Vector3.Zero();

    if (hasInput) {
      const speed = this.keys.run ? RUN_SPEED : WALK_SPEED;

      // Camera-relative movement: rotate input vector by camera yaw.
      const forward = new Vector3(Math.sin(cameraYaw), 0, Math.cos(cameraYaw));
      const right = new Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

      const moveDir = forward.scale(moveZ).add(right.scale(moveX)).normalize();
      displacement = moveDir.scale(speed * deltaSeconds);

      // Face movement direction (simple lerp rotation — real smoothing
      // comes from AnimationGroup blending once Phase 3 rigs land).
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      this.mesh.rotation.y = this.lerpAngle(this.mesh.rotation.y, targetAngle, 0.2);
    }

    // Gravity + vertical movement
    this.verticalVelocity += GRAVITY * deltaSeconds;
    displacement.y = this.verticalVelocity * deltaSeconds;

    this.mesh.moveWithCollisions(displacement);

    // Grounded check: if we didn't move down as far as expected, we hit the floor.
    if (this.mesh.position.y <= 0.9001 && this.verticalVelocity <= 0) {
      this.mesh.position.y = 0.9;
      this.verticalVelocity = 0;
      this.isGrounded = true;
    }

    this.updateLocomotionState(hasInput);
  }

  private lerpAngle(from: number, to: number, t: number): number {
    let diff = to - from;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return from + diff * t;
  }

  private updateLocomotionState(hasInput: boolean): void {
    if (!this.isGrounded) {
      this._state = this.verticalVelocity > 0 ? "jumping" : "falling";
    } else if (hasInput) {
      this._state = this.keys.run ? "running" : "walking";
    } else {
      this._state = "idle";
    }
  }

  public get state(): LocomotionState {
    return this._state;
  }

  public get isMovingRun(): boolean {
    return this._state === "running";
  }
}
