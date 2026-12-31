import { GameApp } from "@/core/GameApp";

async function bootstrap(): Promise<void> {
  const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement | null;
  const hudRoot = document.getElementById("hud-root") as HTMLElement | null;

  if (!canvas || !hudRoot) {
    throw new Error("[Schoolverse] Required DOM nodes (#renderCanvas / #hud-root) not found.");
  }

  const app = new GameApp(canvas, hudRoot);
  await app.start();
}

bootstrap().catch((err) => {
  console.error("[Schoolverse] Fatal startup error:", err);
  const root = document.getElementById("hud-root");
  if (root) {
    root.innerHTML = `<div class="hud-corner hud-top-left" style="pointer-events:auto;">
      <strong>Startup failed</strong><br/>${String(err?.message ?? err)}
    </div>`;
  }
});
