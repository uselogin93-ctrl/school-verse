import { MeshBuilder, StandardMaterial, Color3, Scene, Mesh } from "@babylonjs/core";

/**
 * Placeholder player mesh.
 *
 * Per 07_DEVELOPMENT_STATUS.md Missing Assets: "First rigged GLB student
 * character" does not exist yet. Per 06_ASSET_PIPELINE_PROMPTS.md §3's
 * registry convention (Status column), this stands in with an explicit
 * placeholder status recorded in public/data/characters/player.json
 * rather than being silently swapped in as if it were final art.
 *
 * Replace in Phase 3 proper: MPFB/Blender/Mixamo pipeline → GLB → this
 * mesh gets swapped for a loaded SkeletalMesh with AnimationGroup
 * blending (idle/walk/run/jump per 04_CHARACTER_BIBLE.md §1).
 */
export function createPlaceholderPlayerMesh(scene: Scene): Mesh {
  const capsule = MeshBuilder.CreateCapsule(
    "placeholder_player__rigged_glb_pending",
    { height: 1.8, radius: 0.35 },
    scene
  );

  const mat = new StandardMaterial("placeholderPlayerMat", scene);
  mat.diffuseColor = new Color3(0.2, 0.45, 0.85); // school-uniform-ish blue, nothing more implied
  capsule.material = mat;

  capsule.position.y = 0.9; // half height, so capsule base sits on ground plane
  capsule.checkCollisions = true;
  capsule.ellipsoid = capsule.getBoundingInfo().boundingBox.extendSize;

  return capsule;
}
