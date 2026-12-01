import { Application, Sprite, Texture } from "pixi.js";
import {
  CITY_W,
  ROOM_W,
  MAP_H,
  cityArt,
  fixtures,
  roomArt,
  personArt,
  type Facing,
  type Person,
} from "./world-art";

export type WorldStage =
  | "store"
  | "alarm"
  | "alley"
  | "route"
  | "shelter"
  | "blackout"
  | "restored"
  | "night";
export type Direction = "up" | "down" | "left" | "right";

export interface WorldControls {
  setStage(stage: WorldStage): void;
  setDirection(direction: Direction, down: boolean): void;
  setPaused(paused: boolean): void;
  setEscort(active: boolean): void;
  interact(): void;
  destroy(): void;
}
export interface WorldEvents {
  onInteract(): void;
  onPrompt?(text: string, nearby: boolean): void;
}

type Point = { x: number; y: number };
type Target = Point & { label: string; prompt: string; radius: number };
const origin = { x: 91, y: 170 };
const fork = { x: 470, y: 181 };
const door = { x: 693, y: 166 };
const directions: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyW: "up",
  KeyS: "down",
  KeyA: "left",
  KeyD: "right",
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const isRoom = (s: WorldStage) =>
  ["shelter", "blackout", "restored", "night"].includes(s);
function canStand(p: Point, stage: WorldStage) {
  const { x, y } = p;
  const inShop = x >= 17 && x <= 271 && y >= 98 && y <= 194;
  const vestibule = x >= 261 && x <= 292 && y >= 163 && y <= 190;
  const walk = x >= 282 && x <= 752 && y >= 161 && y <= 206;
  if (
    !(inShop || (stage !== "store" && stage !== "alarm" && (vestibule || walk)))
  )
    return false;
  return !fixtures.some(
    ([xx, yy, w, h]) =>
      x > xx - 3 && x < xx + w + 3 && y > yy + 6 && y < yy + h + 3,
  );
}
function nearestValid(p: Point, stage: WorldStage): Point | null {
  if (canStand(p, stage)) return p;
  let best: Point | null = null,
    bestD = Infinity;
  for (
    let y = Math.max(99, Math.round(p.y) - 28);
    y <= Math.min(206, p.y + 28);
    y += 3
  )
    for (
      let x = Math.max(17, Math.round(p.x) - 28);
      x <= Math.min(752, p.x + 28);
      x += 3
    ) {
      const q = { x, y },
        d = distance(p, q);
      if (d < bestD && canStand(q, stage)) {
        best = q;
        bestD = d;
      }
    }
  return best;
}
/** A small fixed grid allows taps from the shop to route around fixtures and through its door. */
function findPath(start: Point, end: Point, stage: WorldStage): Point[] {
  const size = 5,
    columns = Math.ceil(CITY_W / size);
  const goal = nearestValid(end, stage);
  if (!goal) return [];
  const cell = (p: Point) =>
    Math.round(p.y / size) * columns + Math.round(p.x / size);
  const pos = (n: number): Point => ({
    x: (n % columns) * size,
    y: Math.floor(n / columns) * size,
  });
  const first = cell(start),
    queue = [first],
    prev = new Map([[first, -1]]);
  let best = first,
    score = distance(pos(first), goal);
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i],
      p = pos(n),
      d = distance(p, goal);
    if (d < score) {
      best = n;
      score = d;
    }
    if (d <= size * 0.8) break;
    for (const off of [1, -1, columns, -columns]) {
      const next = n + off;
      if (!prev.has(next) && canStand(pos(next), stage)) {
        prev.set(next, n);
        queue.push(next);
      }
    }
  }
  if (score > size * 1.5) return [];
  const path: Point[] = [goal];
  for (let n = best; n !== first; n = prev.get(n)!) path.push(pos(n));
  path.reverse();
  return path.filter((p, i, a) => {
    if (!i || i === a.length - 1) return true;
    const before = a[i - 1],
      after = a[i + 1];
    return !(
      (before.x === p.x && p.x === after.x) ||
      (before.y === p.y && p.y === after.y)
    );
  });
}
function makeScreen() {
  const surface = document.createElement("canvas");
  surface.width = 360;
  surface.height = 220;
  return surface;
}

export async function createWorld(
  host: HTMLElement,
  events: WorldEvents,
): Promise<WorldControls> {
  const surface = makeScreen(),
    c = surface.getContext("2d")!;
  let app: Application | null = null,
    tex: Texture | null = null,
    screenSprite: Sprite | null = null;
  let presentation: HTMLCanvasElement;
  // The same pixel surface can be presented on browsers running without a GPU context.
  try {
    app = new Application();
    await app.init({
      width: 360,
      height: 220,
      preference: "webgl",
      background: 0x202c31,
      antialias: false,
      resolution: 1,
      autoStart: false,
      roundPixels: true,
      powerPreference: "low-power",
      manageImports: false,
    });
    tex = Texture.from(surface);
    tex.source.scaleMode = "nearest";
    screenSprite = new Sprite(tex);
    app.stage.addChild(screenSprite);
    presentation = app.canvas as HTMLCanvasElement;
  } catch {
    app = null;
    tex = null;
    screenSprite = null;
    presentation = surface;
  }
  presentation.style.cssText =
    "display:block;width:100%;height:100%;image-rendering:pixelated;touch-action:none;cursor:crosshair;outline-offset:-3px";
  presentation.tabIndex = 0;
  presentation.setAttribute("role", "application");
  presentation.setAttribute(
    "aria-label",
    "도시 지도. 방향키나 WASD로 이동하고 E로 상호작용합니다.",
  );
  host.appendChild(presentation);

  const art = new Map<WorldStage, HTMLCanvasElement>(),
    sprites = new Map<string, HTMLCanvasElement>();
  let stage: WorldStage = "store",
    player = { ...origin },
    companion = { x: origin.x - 13, y: origin.y + 1 };
  let face: Facing = "right",
    companionFace: Facing = "right",
    paused = false,
    escort = false,
    disposed = false;
  let camX = 0,
    camY = 0,
    scaledW = 360,
    scaledH = 220,
    cssW = 360,
    cssH = 220;
  let path: Point[] = [],
    autoInteract = false,
    queuedStage: WorldStage | null = null;
  let walked = 0,
    companionWalked = 0,
    step = 0,
    active = false,
    companionMoves = false;
  let lastPrompt = "",
    lastAt = performance.now(),
    frame = 0,
    lastPaint = 0,
    forcePaint = true;
  let manual = new Set<Direction>();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function target(): Target | null {
    switch (stage) {
      case "store":
        return {
          x: 137,
          y: 170,
          label: "손님",
          prompt: "생수 건네기",
          radius: 31,
        };
      case "alarm":
        return {
          ...player,
          label: "재난문자",
          prompt: "재난문자 확인",
          radius: 100,
        };
      case "alley":
        return {
          ...fork,
          label: "갈림길의 손님",
          prompt: "손님과 대화",
          radius: 30,
        };
      case "route":
        return {
          ...door,
          label: "지하 대피소",
          prompt: "대피소 들어가기",
          radius: 28,
        };
      default:
        return null;
    }
  }
  function canUse(t: Target) {
    return distance(player, t) <= t.radius;
  }
  function updatePrompt() {
    const t = target(),
      near = Boolean(t && canUse(t)),
      message = t ? (near ? t.prompt : t.label + " 쪽으로 이동") : "";
    const k = stage + ":" + near + message;
    if (k !== lastPrompt) {
      lastPrompt = k;
      events.onPrompt?.(message, near);
    }
  }
  function sprite(role: Person, f: Facing, animation: number) {
    const k = role + f + animation;
    let s = sprites.get(k);
    if (!s) {
      s = personArt(role, f, animation);
      sprites.set(k, s);
    }
    return s;
  }
  function background() {
    const set: WorldStage = isRoom(stage)
      ? stage
      : stage === "store"
        ? "store"
        : "alley";
    let b = art.get(set);
    if (!b) {
      b = isRoom(set)
        ? roomArt(set as "shelter" | "blackout" | "restored" | "night")
        : cityArt(set !== "store");
      art.set(set, b);
    }
    return b;
  }
  function syncCamera() {
    const w = isRoom(stage) ? ROOM_W : CITY_W;
    const center = isRoom(stage)
      ? { x: ROOM_W / 2, y: 122 }
      : { x: player.x + 26, y: player.y - 30 };
    camX =
      scaledW >= w
        ? Math.round((w - scaledW) / 2)
        : Math.round(clamp(center.x - scaledW / 2, 0, w - scaledW));
    camY =
      scaledH >= MAP_H
        ? Math.round((MAP_H - scaledH) / 2)
        : Math.round(clamp(center.y - scaledH / 2, 0, MAP_H - scaledH));
  }
  function resize() {
    const box = host.getBoundingClientRect();
    cssW = Math.max(1, Math.round(box.width) || 360);
    cssH = Math.max(1, Math.round(box.height) || 220);
    const scale = Math.max(0.5, Math.min(cssW / 272, cssH / 223));
    scaledW = clamp(Math.round(cssW / scale), 180, 900);
    scaledH = clamp(Math.round(cssH / scale), 138, 510);
    surface.width = scaledW;
    surface.height = scaledH;
    c.imageSmoothingEnabled = false;
    if (app && tex && screenSprite) {
      tex.source.resize(scaledW, scaledH);
      tex.frame.width = scaledW;
      tex.frame.height = scaledH;
      tex.updateUvs();
      app.renderer.resize(scaledW, scaledH);
      screenSprite.width = scaledW;
      screenSprite.height = scaledH;
    }
    syncCamera();
    forcePaint = true;
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  function drawPerson(role: Person, p: Point, d: Facing, anim = 0) {
    c.drawImage(
      sprite(role, d, anim),
      Math.round(p.x) - 8,
      Math.round(p.y) - 24,
    );
  }
  function marker(t: Target, now: number) {
    const near = canUse(t),
      far = t.x - camX > scaledW - 23 || t.x - camX < 23;
    const mx = Math.round(clamp(t.x - camX, 30, scaledW - 30)),
      my = Math.round(
        clamp(t.y - camY - (stage === "alarm" ? 34 : 35), 22, scaledH - 17),
      );
    const pulse = !reduced && Math.floor(now / 600) % 2 === 1 ? 1 : 0;
    c.save();
    c.translate(mx, my + pulse);
    c.font = 'bold 8px "Apple SD Gothic Neo","Malgun Gothic",sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    const label = t.label + (far ? (t.x > player.x ? "  ›" : "  ‹") : "");
    const width = Math.ceil(c.measureText(label).width + 10);
    c.fillStyle = "#17292c";
    c.fillRect((-width / 2) | 0, -12, width, 12);
    c.fillStyle = near ? "#c0d9a3" : "#deba80";
    c.fillRect((-width / 2) | 0, -12, width, 1);
    c.fillText(label, 0, -5);
    c.fillRect(-3, 1, 7, 1);
    c.fillRect(-2, 2, 5, 1);
    c.fillRect(-1, 3, 3, 1);
    c.fillRect(0, 4, 1, 1);
    c.restore();
  }
  function paint(now: number) {
    syncCamera();
    c.fillStyle = isRoom(stage) ? "#293737" : "#26363a";
    c.fillRect(0, 0, scaledW, scaledH);
    c.save();
    c.translate(-camX, -camY);
    c.drawImage(background(), 0, 0);
    const roles: { role: Person; p: Point; d: Facing; a?: number }[] = [];
    if (isRoom(stage)) {
      roles.push(
        { role: "customer", p: { x: 191, y: 124 }, d: "left" },
        {
          role: "technician",
          p: {
            x: stage === "blackout" || stage === "restored" ? 291 : 217,
            y: stage === "blackout" || stage === "restored" ? 107 : 112,
          },
          d: stage === "blackout" ? "up" : "down",
        },
        { role: "resident", p: { x: 98, y: 105 }, d: "down" },
      );
    } else if (stage === "store" || stage === "alarm")
      roles.push({ role: "customer", p: { x: 137, y: 170 }, d: "left" });
    else if (stage === "alley" || (stage === "route" && !escort))
      roles.push({ role: "customer", p: fork, d: "left" });
    else if (escort)
      roles.push({
        role: "customer",
        p: companion,
        d: companionFace,
        a: companionMoves ? 1 + (Math.floor(companionWalked / 5) % 2) : 0,
      });
    roles.push({ role: "player", p: player, d: face, a: active ? step : 0 });
    roles
      .sort((a, b) => a.p.y - b.p.y)
      .forEach(({ role, p, d, a }) => drawPerson(role, p, d, a));
    if (!isRoom(stage) && stage !== "store") {
      c.fillStyle = "rgba(17,38,48,.1)";
      c.fillRect(camX, camY, scaledW, scaledH);
    }
    c.restore();
    const t = target();
    if (t) marker(t, now);
    if (tex && app) {
      tex.source.update();
      app.render();
    }
    forcePaint = false;
    lastPaint = now;
  }
  function walk(dx: number, dy: number, amount: number) {
    const length = Math.hypot(dx, dy);
    if (length < 0.01) return false;
    const px = player.x,
      py = player.y,
      nx = px + (dx / length) * amount,
      ny = py + (dy / length) * amount;
    if (canStand({ x: nx, y: py }, stage)) player.x = nx;
    if (canStand({ x: player.x, y: ny }, stage)) player.y = ny;
    const moved = distance({ x: px, y: py }, player);
    if (moved > 0.01) {
      walked += moved;
      step = 1 + (Math.floor(walked / 5) % 2);
      face =
        Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? "left"
            : "right"
          : dy < 0
            ? "up"
            : "down";
      return true;
    }
    return false;
  }
  function stopPath() {
    path = [];
    autoInteract = false;
    queuedStage = null;
  }
  function notifyInteraction() {
    const t = target();
    if (paused || !t || !canUse(t)) return;
    stopPath();
    events.onInteract();
    forcePaint = true;
  }
  function go(p: Point, use: boolean) {
    path = findPath(player, p, stage);
    autoInteract = use;
    queuedStage = stage;
    if (use && target() && canUse(target()!)) notifyInteraction();
  }
  function interact() {
    const t = target();
    if (paused || !t) return;
    if (canUse(t)) notifyInteraction();
    else go(t, true);
  }
  function tick(now: number) {
    if (disposed) return;
    const dt = Math.min(0.04, Math.max(0, (now - lastAt) / 1000));
    lastAt = now;
    const cap = dt * 66,
      wasActive = active;
    active = false;
    companionMoves = false;
    if (!paused && !isRoom(stage)) {
      const dx = Number(manual.has("right")) - Number(manual.has("left")),
        dy = Number(manual.has("down")) - Number(manual.has("up"));
      if (dx || dy) {
        stopPath();
        active = walk(dx, dy, cap);
      } else if (path.length) {
        const q = path[0],
          dist = distance(q, player);
        active = walk(q.x - player.x, q.y - player.y, Math.min(cap, dist));
        if (distance(q, player) < 0.6) path.shift();
        else if (!active && cap > 0) stopPath();
      }
      const t = target();
      if (autoInteract && queuedStage === stage && t && canUse(t))
        notifyInteraction();
      if (stage === "route" && escort) {
        const delta = distance(companion, player);
        if (delta > 15) {
          const nx = player.x - companion.x,
            ny = player.y - companion.y,
            advance = Math.min(cap * 1.1, delta - 15);
          companion.x += (nx / delta) * advance;
          companion.y += (ny / delta) * advance;
          companionWalked += advance;
          companionMoves = true;
          companionFace =
            Math.abs(nx) > Math.abs(ny)
              ? nx < 0
                ? "left"
                : "right"
              : ny < 0
                ? "up"
                : "down";
        }
      }
    }
    updatePrompt();
    if (
      forcePaint ||
      active ||
      wasActive ||
      companionMoves ||
      (!reduced && !paused && target() && now - lastPaint >= 550)
    )
      paint(now);
    frame = requestAnimationFrame(tick);
  }
  function setStage(next: WorldStage) {
    if (next === stage) return;
    const prev = stage;
    stage = next;
    stopPath();
    manual.clear();
    active = false;
    step = 0;
    lastPrompt = "";
    if (next === "store") {
      player = { ...origin };
      face = "right";
    } else if (next === "alarm" && prev !== "store") {
      player = { x: 112, y: 170 };
      face = "right";
    } else if (next === "alley" && prev !== "alarm") {
      player = { x: 284, y: 176 };
      face = "right";
    } else if (next === "route") {
      if (prev !== "alley" || distance(player, fork) > 44)
        player = { x: fork.x + 4, y: fork.y };
      companion = { x: fork.x - 8, y: fork.y + 8 };
      face = "right";
      companionFace = "right";
    } else if (isRoom(next)) {
      player = { x: 156, y: 167 };
      face = "up";
    }
    forcePaint = true;
    updatePrompt();
  }
  function setDirection(d: Direction, down: boolean) {
    if (down && !paused && !isRoom(stage)) {
      manual.add(d);
      stopPath();
    } else manual.delete(d);
  }
  function keyDown(e: KeyboardEvent) {
    if (paused || isRoom(stage) || e.altKey || e.ctrlKey || e.metaKey) return;
    const el = e.target as HTMLElement | null;
    if (el?.matches('input,textarea,select,[contenteditable="true"]')) return;
    const dir = directions[e.code];
    if (dir) {
      e.preventDefault();
      setDirection(dir, true);
    } else if ((e.code === "KeyE" || e.code === "Space") && !e.repeat) {
      if (e.code === "Space" && el?.closest("button,a")) return;
      e.preventDefault();
      interact();
    }
  }
  function keyUp(e: KeyboardEvent) {
    const d = directions[e.code];
    if (d) setDirection(d, false);
  }
  function pointer(e: PointerEvent) {
    if (paused || isRoom(stage) || e.button !== 0) return;
    const bounds = presentation.getBoundingClientRect();
    const x = ((e.clientX - bounds.left) * scaledW) / bounds.width,
      y = ((e.clientY - bounds.top) * scaledH) / bounds.height;
    const t = target();
    if (!t) return;
    const wx = x + camX,
      wy = y + camY;
    const markerX = clamp(t.x - camX, 30, scaledW - 30),
      markerY = clamp(t.y - camY - 35, 22, scaledH - 17);
    const hit =
      (Math.abs(wx - t.x) < 17 && wy > t.y - 35 && wy <= t.y + 10) ||
      (Math.abs(x - markerX) < 31 && Math.abs(y - markerY + 4) < 12);
    if (hit) interact();
    else {
      manual.clear();
      go({ x: wx, y: wy }, false);
    }
    presentation.focus({ preventScroll: true });
  }
  function clearKeys() {
    manual.clear();
  }
  window.addEventListener("keydown", keyDown);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", clearKeys);
  presentation.addEventListener("pointerdown", pointer);
  resize();
  paint(lastAt);
  frame = requestAnimationFrame(tick);
  return {
    setStage,
    setDirection,
    interact,
    setEscort(value) {
      escort = value;
      forcePaint = true;
    },
    setPaused(value) {
      paused = value;
      if (value) {
        manual.clear();
        stopPath();
      }
      forcePaint = true;
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", clearKeys);
      presentation.removeEventListener("pointerdown", pointer);
      presentation.remove();
      if (app)
        app.destroy(false, {
          children: true,
          texture: true,
          textureSource: true,
        });
      art.clear();
      sprites.clear();
    },
  };
}
