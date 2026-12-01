import "./style.css";
import {
  act,
  clearSave,
  createGame,
  getReport,
  getScene,
  readSave,
  writeSave,
  type Stage,
} from "./game";
import { icon } from "./icons";
import { GameAudio } from "./audio";
import { getConversation } from "./conversations";
import type { createWorld, WorldStage } from "./world";

const base = import.meta.env.BASE_URL;
const art = (name: string) => base + "art/" + name;
const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const saved = readSave();
let state = saved ?? createGame();
let playing = Boolean(saved);
let saveOK = true;
let nearby = false;
let world: Awaited<ReturnType<typeof createWorld>> | undefined;
let initializing = false,
  worldError = false,
  sceneOpen = false;
let panel:
  | "help"
  | "history"
  | "scene"
  | "night-result"
  | "reset"
  | "inventory"
  | null = null;
let prompt = "";
const sound = new GameAudio();
const dialog = $<HTMLDialogElement>("drawer");
const interactive = () =>
  ["shop", "alert", "alley", "entrance"].includes(state.stage);
const reportOpen = () => state.stage === "report";
const groups: Record<Stage, number> = {
  shop: 0,
  alert: 0,
  alley: 1,
  route: 1,
  entrance: 1,
  morning: 2,
  afternoon: 2,
  night: 2,
  report: 2,
};
const times: Record<Stage, string> = {
  shop: "07:48",
  alert: "07:51",
  alley: "07:55",
  route: "07:58",
  entrance: "08:04",
  morning: "09:10",
  afternoon: "15:26",
  night: "21:40",
  report: "22:05",
};
const chapters = ["새봄편의점", "상가 골목", "지하 대피소"];
const positions = [
  "가온동 · 새봄편의점",
  "가온동 · 상가 골목",
  "가온동 · 지하 대피소",
];
const inventory = [
  {
    id: "water",
    name: "생수",
    unit: "병",
    detail:
      "가방에 챙겨 둔 작은 생수. 첫날 오전 배급 때 공동 식수에 보탤 수 있다.",
  },
  {
    id: "ration",
    name: "비상식량",
    unit: "개",
    detail: "다음 끼니를 위해 챙긴 비상식량 한 봉지.",
  },
  {
    id: "flashlight",
    name: "손전등",
    unit: "개",
    detail: "작은 휴대용 손전등. 정전이 되면 시설관리 직원에게 빌려줄 수 있다.",
  },
];
function mapStage(): WorldStage {
  switch (state.stage) {
    case "shop":
      return "store";
    case "alert":
      return "alarm";
    case "alley":
    case "route":
      return "alley";
    case "entrance":
      return "route";
    case "morning":
      return "shelter";
    case "afternoon":
      return "blackout";
    default:
      return state.lampLoaned ? "restored" : "night";
  }
}
$("app").innerHTML = `
<header class="mast"><div class="mast-inner">
  <a class="brand" href="#playfield" aria-label="AFTER SIREN 경보 이후 게임 화면"><img src="${base}siren.svg" alt=""/><span class="wordmark">AFTER SIREN</span><i></i><span class="brand-ko">경보 이후</span></a>
  <nav aria-label="게임 메뉴"><button class="navitem active" data-ui="play">${icon("play", 14)} 플레이</button><button class="navitem" data-ui="history">${icon("book", 16)} 생존 기록</button></nav>
  <div class="header-utils"><button id="sound-btn" class="square" data-ui="sound"></button><button class="square" aria-label="조작 안내 및 설정" title="조작 안내 및 설정" data-ui="help">${icon("settings")}</button></div>
</div></header>
<main class="console">
  <div class="page-head"><div class="page-titles"><span class="day">DAY 01</span><h1>첫날 생존 일지</h1></div><span class="save-status" id="save-status"></span></div>
  <div class="layout"><div class="left-column">
    <section class="panel field" id="playfield" tabindex="-1" aria-label="현장 화면">
      <div class="panel-head"><div class="panel-title">${icon("screen")}<h2>현장 화면</h2></div><div class="location" id="location"></div></div>
      <div class="screen" id="screen">
        <div id="keyart"></div><div id="world"></div>
        <div id="clock-hud"></div><button class="screen-expand" data-ui="expand" aria-label="현장 화면 확대" title="현장 화면 확대">${icon("expand", 16)}</button>
        <div id="screen-ui"></div>
      </div>
      <div class="control-strip"><div class="signal-bars"><i></i><i></i><i></i><i></i></div><span id="field-status"></span><button data-ui="help" class="quiet">${icon("controls", 16)} 조작 안내</button></div>
      <div id="touch-controls"></div><div class="choice-result" id="choice-result"></div>
    </section>
    <section class="panel route"><div class="panel-title">${icon("steps")}<h2>진행 경로</h2></div><ol id="route"></ol></section>
    <section class="panel recent"><div class="panel-head"><div class="panel-title">${icon("log")}<h2>현장 기록</h2></div><button data-ui="history" class="quiet">전체 기록 ${icon("arrow", 13)}</button></div><div id="recent"></div></section>
  </div><aside class="rail">
    <section class="panel survivor"><div class="panel-head"><div class="panel-title">${icon("user")}<h2>생존자 상태</h2></div><span class="unit-label">STATUS</span></div><div id="survivor"></div></section>
    <section class="panel inventory"><div class="panel-head"><div class="panel-title">${icon("bag")}<h2>소지품</h2></div><span class="unit-label" id="slots"></span></div><div id="inventory"></div></section>
    <section class="panel objective"><div class="panel-title">${icon("target")}<h2>현재 목표</h2></div><p id="objective"></p></section>
  </aside></div>
</main><div class="sr-only" role="status" id="announce"></div>`;

function drawAudio() {
  const button = $("sound-btn");
  button.innerHTML = icon(sound.enabled ? "sound" : "mute");
  button.setAttribute("aria-label", sound.enabled ? "소리 끄기" : "소리 켜기");
  button.setAttribute("aria-pressed", String(sound.enabled));
  button.title = button.getAttribute("aria-label")!;
}
function countItem(i: number) {
  return [state.stats.water, state.stats.food, state.lampLoaned ? 0 : 1][i];
}
function choiceResult() {
  const last = state.history.at(-1);
  if (!last) return "";
  const before = state.history
    .slice(0, -1)
    .reduce((s, entry) => act(s, entry.id), createGame());
  const metrics = [
    ["water", "개인 식수", "병"],
    ["shelterWater", "공동 식수", "병"],
    ["fatigue", "피로", ""],
    ["trust", "신뢰", ""],
    ["contribution", "기여", "회"],
  ] as const;
  const changes = metrics.flatMap(([key, label, unit]) => {
    const value = state.stats[key],
      diff = value - before.stats[key];
    return diff
      ? [
          `<span>${label} ${value}${unit} (${diff > 0 ? "+" : ""}${diff})</span>`,
        ]
      : [];
  });
  return changes.length
    ? `<strong>${last.title}</strong>` + changes.join("")
    : "";
}
function drawHud() {
  const scene = getScene(state),
    group = groups[state.stage];
  $("location").innerHTML = icon("pin", 14) + positions[group];
  $("save-status").innerHTML =
    icon(!playing ? "save" : saveOK ? "check" : "info", 15) +
    (!playing
      ? "로컬 자동 저장"
      : saveOK
        ? "자동 저장됨"
        : "이 기기에서 저장할 수 없음");
  $("clock-hud").innerHTML =
    "<i></i><span>DAY 01</span><b>/</b><span>" + times[state.stage] + "</span>";
  $("field-status").textContent = !playing
    ? "현장 대기"
    : reportOpen()
      ? "첫날 기록 완료"
      : interactive()
        ? "탐색 중"
        : "선택 대기";
  $("route").innerHTML = chapters
    .map(
      (name, i) =>
        `<li class="${i === group ? "current" : i < group ? "done" : ""}" ${i === group ? 'aria-current="step"' : ""}><span class="route-index">${i < group ? icon("check", 13) : "0" + (i + 1)}</span><span>${name}</span></li>`,
    )
    .join("");
  const bars = [
    { name: "체력", v: 100, theme: "green", icon: "heart" },
    { name: "피로", v: state.stats.fatigue, theme: "orange", icon: "bolt" },
    {
      name: "공동체 신뢰",
      v: state.stats.trust,
      theme: "blue",
      icon: "people",
    },
  ];
  $("survivor").innerHTML =
    `<div class="identity"><img alt="초록색 앞치마를 입은 편의점 직원" src="${art("clerk.png")}"/><div><span class="identity-tag">플레이어</span><h3>편의점 직원</h3><span class="condition"><i></i>${state.stats.fatigue > 8 ? "피로 누적" : "안정"}</span></div></div><div class="bars">${bars.map((b) => `<div class="stat ${b.theme}"><div class="stat-top"><span>${icon(b.icon, 15)}${b.name}</span><span class="num"><strong>${b.v}</strong> / 100</span></div><div class="track" role="meter" aria-label="${b.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${b.v}"><div style="width:${b.v}%"></div></div></div>`).join("")}</div>`;
  $("slots").textContent =
    inventory.filter((_, i) => countItem(i) > 0).length + " / 8 슬롯";
  $("inventory").innerHTML =
    inventory
      .map(
        (item, i) =>
          `<button class="item ${countItem(i) ? "" : "loaned"}" data-item="${i}" aria-label="${item.name} ${countItem(i)}${item.unit}, 설명"><div class="item-art"><img src="${art(item.id + ".png")}" alt=""/><span>×${countItem(i)}</span></div><span class="item-name">${item.name}</span></button>`,
      )
      .join("") +
    '<div class="item empty" aria-label="빈 슬롯 미리보기"><div class="item-art">+</div><span class="item-name">빈 슬롯</span></div>';
  $("objective").textContent = !playing
    ? "새봄편의점에서 아침 근무를 시작하세요."
    : scene.objective;
  $("recent").innerHTML = state.history.length
    ? state.history
        .slice(-2)
        .reverse()
        .map(
          (entry) =>
            `<div class="log-line"><b>${entry.period}</b><span>${entry.body}</span></div>`,
        )
        .join("")
    : '<div class="log-line"><b>07:48</b><span>새봄편의점 아침 교대 시간. 가온동의 하루가 시작된다.</span></div>';
  $("choice-result").innerHTML = choiceResult();
  drawAudio();
}
function refreshInteraction() {
  const control = $("interact-btn") as HTMLButtonElement | null;
  if (!control) return;
  control.disabled = !world && !worldError;
  control.innerHTML =
    icon("hand", 14) +
    " " +
    (nearby || worldError
      ? getScene(state).choices[0].label
      : world
        ? "표식까지 이동"
        : "현장 불러오는 중");
  if (prompt) control.title = prompt;
}
function renderScreen() {
  const scene = getScene(state);
  $("screen").classList.toggle("in-game", playing);
  $("screen").classList.toggle("is-report", reportOpen());
  $("world").hidden = !playing || reportOpen();
  $("keyart").hidden = playing && !reportOpen() && !worldError;
  let html = "";
  if (!playing) {
    html = `<div class="cover"><div class="chapter"><span></span>PROLOGUE <b>/</b> 프롤로그</div><h2>경보 이전의 아침</h2><p>가온동 새봄편의점. 평소와 같은 아침 근무가 시작된다.</p><button class="primary" data-ui="start">${icon("play", 14)} 근무 시작</button></div>`;
  } else if (reportOpen()) {
    const report = getReport(state);
    html = `<div class="report-cover"><div class="chapter"><span></span>DAY 01 COMPLETE</div><h2>${report.title}</h2><blockquote>${report.quote}<cite>김연우 · 편의점 손님</cite></blockquote><button class="primary" data-ui="history">${icon("book", 16)} 첫날 기록 보기</button><button class="secondary" data-ui="reset">다시 플레이</button></div>`;
  } else if (interactive()) {
    html = `<div class="explore-hud"><div><span class="chapter">${scene.eyebrow}</span><h2>${scene.title}</h2><p>${scene.objective}</p></div><button class="field-action" id="interact-btn" data-ui="interact"></button></div>`;
  } else {
    html = `<div class="turn-hud"><div><span class="chapter">${scene.eyebrow}</span><h2>${scene.title}</h2></div><button class="primary" data-ui="scene">행동 선택</button></div>`;
  }
  $("screen-ui").innerHTML = html;
  $("touch-controls").innerHTML =
    playing && interactive()
      ? `<div class="mobile-pad" aria-label="이동 방향">${["left", "up", "down", "right"].map((dir, i) => `<button data-dir="${dir}" aria-label="${["왼쪽", "위", "아래", "오른쪽"][i]}으로 이동">${["◀", "▲", "▼", "▶"][i]}</button>`).join("")}</div><span>방향을 눌러 이동</span>`
      : "";
  refreshInteraction();
}
function updateAmbience() {
  const room = groups[state.stage] === 2;
  const outage =
    state.stage === "afternoon" ||
    (state.stage === "night" && !state.lampLoaned);
  sound.texture(
    playing && !reportOpen() && !document.hidden,
    room ? (outage ? "outage" : "shelter") : "street",
  );
}
function render() {
  drawHud();
  renderScreen();
  if (world && playing && !reportOpen()) {
    world.setEscort(state.route === "escort");
    world.setStage(mapStage());
    world.setPaused(Boolean(panel) || !interactive());
  }
  updateAmbience();
}
function titleRow(kicker: string, title: string) {
  return `<div class="dialog-head"><div><div class="chapter"><span></span>${kicker}</div><h2 id="dialog-title">${title}</h2></div><button class="square" data-ui="dismiss" aria-label="닫기">${icon("close")}</button></div>`;
}
function openPanel(which: NonNullable<typeof panel>, itemIndex = 0) {
  panel = which;
  sceneOpen = which === "scene";
  world?.setPaused(true);
  const scene = getScene(state);
  let html = "";
  if (which === "scene") {
    html =
      titleRow(scene.eyebrow, scene.title) +
      `<p class="prose">${scene.body}</p><div class="choices">${scene.choices.map((choice, i) => `<button data-choice="${choice.id}" class="choice"><span class="choice-n">0${i + 1}</span><span><strong>${choice.label}</strong><small>${choice.detail}</small><em>${choice.effect}</em></span>${icon("arrow", 15)}</button>`).join("")}</div>`;
    const conversation = getConversation(state);
    if (conversation.length)
      html += `<details class="conversation"><summary>주변 사람과 대화</summary>${conversation.map((line, i) => `<button data-talk="${i}" aria-expanded="false">${line.question}</button><blockquote id="talk-${i}" hidden>${line.answer}<cite>${line.speaker}</cite></blockquote>`).join("")}</details>`;
  } else if (which === "night-result") {
    const title =
      state.decisions.night === "tune-radio" ? "두 번째 방송" : "연우의 차례";
    html =
      titleRow("첫날 · 야간", title) +
      `<p class="prose">${getReport(state).summary}</p><button class="primary bottom-action" data-ui="history">${icon("book", 16)} 첫날 기록 보기</button>`;
  } else if (which === "history") {
    html = titleRow("DAY 01", reportOpen() ? "첫날 생존 기록" : "생존 기록");
    if (reportOpen()) {
      const r = getReport(state);
      html += `<blockquote class="report-quote">${r.quote}<cite>김연우 · 편의점 손님</cite></blockquote><p class="prose">${r.summary}</p><div class="report-stats"><div>개인 식수<b>${state.stats.water}병</b></div><div>공동 식수<b>${state.stats.shelterWater}병</b></div><div>공동체 기여<b>${state.stats.contribution}회</b></div></div><h3 class="subhead">대피소에서 한 일</h3>${r.actions.map((entry) => `<p class="ledger"><b>${entry.period}</b><span>${entry.body}</span></p>`).join("")}<h3 class="subhead">대피 경로</h3>`;
    }
    const entries = reportOpen() ? state.history.slice(0, 5) : state.history;
    html += entries.length
      ? entries
          .map(
            (entry) =>
              `<p class="ledger"><b>${entry.period}</b><span>${entry.body}</span></p>`,
          )
          .join("")
      : '<p class="prose">새봄편의점 아침 교대 시간. 근무를 시작하면 이곳에 대화와 선택이 기록됩니다.</p>';
    html +=
      '<button class="secondary bottom-action" data-ui="dismiss">게임 화면으로</button>';
  } else if (which === "help") {
    html =
      titleRow("CONTROLS", "조작 안내 및 설정") +
      `<div class="help-list"><p><strong>이동</strong><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 또는 방향키</span></p><p><strong>상호작용</strong><span>표식 가까이에서 <kbd>E</kbd> 또는 화면 버튼</span></p><p><strong>터치</strong><span>갈 곳을 누르거나 화면 방향 패드 사용</span></p><p><strong>대피소</strong><span>오전·오후·야간에 한 번씩 행동 선택</span></p><p><strong>저장</strong><span>경보·이동·선택이 끝날 때 이 기기에 자동 저장</span></p></div><button class="secondary" data-ui="sound">${icon(sound.enabled ? "sound" : "mute", 16)} 게임 소리 ${sound.enabled ? "켜짐" : "꺼짐"}</button>${playing ? '<button class="secondary" data-ui="reset">처음부터 시작</button>' : ""}`;
  } else if (which === "reset") {
    html =
      titleRow("DAY 01", "다시 근무를 시작할까요?") +
      '<p class="prose">이 기기에 저장된 이번 첫날 기록을 지우고 새봄편의점에서 다시 시작합니다.</p><div class="dialog-actions"><button class="secondary" data-ui="dismiss">돌아가기</button><button class="primary" data-ui="confirm-reset">새로 시작</button></div>';
  } else {
    const item = inventory[itemIndex];
    html =
      titleRow("INVENTORY", item.name) +
      `<div class="item-info"><img src="${art(item.id + ".png")}" alt=""><div><strong>보유 ${countItem(itemIndex)}${item.unit}</strong><p>${item.detail}</p>${item.id === "flashlight" && state.lampLoaned ? "<p>박 기사에게 대여 중</p>" : ""}</div></div>`;
  }
  $("drawer-content").innerHTML = html;
  dialog.setAttribute("aria-labelledby", "dialog-title");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog
    .querySelector<HTMLElement>(".dialog-head button")
    ?.focus({ preventScroll: true });
}
function dismiss() {
  if (dialog.open) dialog.close();
  panel = null;
  sceneOpen = false;
  world?.setPaused(!playing || reportOpen() || !interactive());
}
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  dismiss();
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dismiss();
  }
});
async function ensureWorld() {
  if (world || initializing || !playing || reportOpen()) return;
  initializing = true;
  try {
    const { createWorld } = await import("./world");
    world = await createWorld($("world"), {
      onPrompt: (text, active) => {
        prompt = text;
        nearby = active;
        refreshInteraction();
      },
      onInteract: () => {
        if (!panel && playing && interactive()) openPanel("scene");
      },
    });
    worldError = false;
  } catch (error) {
    console.error("현장 렌더러를 시작할 수 없습니다.", error);
    worldError = true;
    $("announce").textContent =
      "이 브라우저에서는 장면 선택 방식으로 진행합니다.";
  } finally {
    initializing = false;
    render();
  }
}
function start() {
  dismiss();
  playing = true;
  saveOK = writeSave(state);
  sound.cue("start");
  render();
  void ensureWorld();
}
function commitChoice(id: string) {
  if (!sceneOpen) return;
  const next = act(state, id);
  if (next === state) return;
  dismiss();
  state = next;
  nearby = false;
  prompt = "";
  saveOK = writeSave(state);
  const cue =
    state.stage === "alert"
      ? "alert"
      : state.stage === "afternoon"
        ? "blackout"
        : id === "tune-radio"
          ? "radio"
          : reportOpen()
            ? "finish"
            : "step";
  sound.cue(cue);
  $("announce").textContent =
    state.history.at(-1)!.body + " " + getScene(state).objective;
  render();
  if (reportOpen()) openPanel("night-result");
}
document.addEventListener("click", async (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>(
    "[data-ui],[data-choice],[data-item],[data-talk]",
  );
  if (!button) return;
  if (button.dataset.talk !== undefined) {
    const reply = $("talk-" + button.dataset.talk);
    reply.hidden = !reply.hidden;
    button.setAttribute("aria-expanded", String(!reply.hidden));
    return;
  }
  if (button.dataset.choice) {
    commitChoice(button.dataset.choice);
    return;
  }
  if (button.dataset.item !== undefined) {
    openPanel("inventory", Number(button.dataset.item));
    return;
  }
  switch (button.dataset.ui) {
    case "start":
      start();
      break;
    case "play":
      dismiss();
      $("playfield").focus({ preventScroll: true });
      break;
    case "dismiss":
      dismiss();
      break;
    case "help":
      openPanel("help");
      break;
    case "history":
      openPanel("history");
      break;
    case "scene":
      openPanel("scene");
      break;
    case "interact":
      if (worldError) openPanel("scene");
      else world?.interact();
      break;
    case "sound":
      sound.toggle();
      drawAudio();
      updateAmbience();
      if (panel === "help") openPanel("help");
      break;
    case "reset":
      openPanel("reset");
      break;
    case "confirm-reset":
      dismiss();
      clearSave();
      state = createGame();
      nearby = false;
      world?.destroy();
      world = undefined;
      worldError = false;
      start();
      break;
    case "expand":
      if (document.fullscreenElement)
        await document.exitFullscreen().catch(() => {});
      else if ($("playfield").requestFullscreen) {
        try {
          await $("playfield").requestFullscreen();
        } catch {
          $("playfield").classList.toggle("maximized");
        }
      } else $("playfield").classList.toggle("maximized");
      break;
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("playfield").classList.remove("maximized");
  if (
    worldError &&
    !panel &&
    playing &&
    interactive() &&
    e.key.toLowerCase() === "e"
  )
    openPanel("scene");
});
type Direction = "left" | "right" | "up" | "down";
const touchDir = new Map<number, Direction>();
document.addEventListener("pointerdown", (e) => {
  const button = (e.target as HTMLElement).closest<HTMLElement>("[data-dir]");
  if (!button || !world || panel) return;
  e.preventDefault();
  button.setPointerCapture(e.pointerId);
  const direction = button.dataset.dir as Direction;
  touchDir.set(e.pointerId, direction);
  world.setDirection(direction, true);
});
function stopDirection(e: PointerEvent) {
  const direction = touchDir.get(e.pointerId);
  if (direction) {
    world?.setDirection(direction, false);
    touchDir.delete(e.pointerId);
  }
}
document.addEventListener("pointerup", stopDirection);
document.addEventListener("pointercancel", stopDirection);
document.addEventListener("visibilitychange", () => {
  updateAmbience();
});
render();
if (playing) void ensureWorld();
