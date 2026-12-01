export const SAVE_KEY = "after-siren.first-day.v1";

export type Stage =
  | "shop"
  | "alert"
  | "alley"
  | "route"
  | "entrance"
  | "morning"
  | "afternoon"
  | "night"
  | "report";

export type Route = "escort" | "guide";
export type Morning = "ration-plan" | "share-water";
export type Afternoon = "lend-lamp" | "reassure";
export type Night = "tune-radio" | "rest";
export type ChoiceId =
  | "give-water"
  | "acknowledge"
  | "meet"
  | Route
  | "enter"
  | Morning
  | Afternoon
  | Night;

export interface Stats {
  water: number;
  food: number;
  shelterWater: number;
  fatigue: number;
  trust: number;
  contribution: number;
}

export interface LogEntry {
  id: ChoiceId;
  period: string;
  title: string;
  body: string;
}

export interface GameState {
  version: 1;
  stage: Stage;
  route: Route | null;
  stats: Stats;
  history: LogEntry[];
  decisions: {
    morning: Morning | null;
    afternoon: Afternoon | null;
    night: Night | null;
  };
  lampLoaned: boolean;
}

export interface Choice {
  id: ChoiceId;
  label: string;
  detail: string;
  effect: string;
}

export interface Scene {
  eyebrow: string;
  title: string;
  body: string;
  objective: string;
  location: string;
  choices: Choice[];
}

export function createGame(): GameState {
  return {
    version: 1,
    stage: "shop",
    route: null,
    stats: {
      water: 2,
      food: 1,
      shelterWater: 6,
      fatigue: 0,
      trust: 50,
      contribution: 0,
    },
    history: [],
    decisions: { morning: null, afternoon: null, night: null },
    lampLoaned: false,
  };
}

interface Turn {
  choice: Choice;
  next: Stage;
  record: string;
  changes?: Partial<Stats>;
}

function option(
  id: ChoiceId,
  label: string,
  detail: string,
  effect: string,
  next: Stage,
  record: string,
  changes?: Partial<Stats>,
): Turn {
  return { choice: { id, label, detail, effect }, next, record, changes };
}

interface Chapter extends Omit<Scene, "choices" | "body"> {
  body: string | ((state: GameState) => string);
  period: string;
  turns: Turn[];
}

const chapters: Record<Stage, Chapter> = {
  shop: {
    eyebrow: "평범한 일상",
    title: "늘 오던 손님",
    location: "편의점",
    period: "경보 전",
    body: "아침 교대 시간이다. 노란 점퍼를 입은 손님이 계산대에 동전을 올려놓는다. “오늘도 작은 생수 하나요.” 냉장고의 낮은 진동 소리가 가게 안을 채운다.",
    objective: "계산대 손님에게 생수를 건네세요.",
    turns: [
      option(
        "give-water",
        "생수 건네기",
        "손님이 계산한 생수 한 병을 건넨다.",
        "손님과 대화",
        "alert",
        "노란 점퍼를 입은 손님에게 막 계산한 생수를 건넸다.",
      ),
    ],
  },
  alert: {
    eyebrow: "긴급재난경보",
    title: "계산대 위의 진동",
    location: "편의점",
    period: "경보 수신",
    body: "휴대전화가 계산대 위를 조금씩 밀려간다. 화면에 구청 안내가 떠 있다. “가온동 일대 주민은 상가 지하 대피소로 이동해 주십시오.” 방금까지 들리던 라디오 광고가 뚝 끊긴다.",
    objective: "휴대전화의 안내를 확인하고 골목으로 이동하세요.",
    turns: [
      option(
        "acknowledge",
        "안내 확인하고 출발",
        "안내에 적힌 ‘상가 지하’와 대피 표지의 방향을 확인한다.",
        "목적지 확인",
        "alley",
        "상가 지하 대피소로 이동하라는 가온동 안내를 확인했다.",
      ),
    ],
  },
  alley: {
    eyebrow: "대피 중",
    title: "셔터가 내려간 골목",
    location: "상가 골목",
    period: "골목 진입",
    body: "반쯤 내려온 셔터 아래로 찬 바람이 분다. 벽에 붙은 대피 표지가 모퉁이를 가리킨다. 앞쪽 갈림길에 낯익은 노란 점퍼가 보인다.",
    objective: "대피 표지를 따라 갈림길의 손님에게 가세요.",
    turns: [
      option(
        "meet",
        "손님에게 말 걸기",
        "갈림길에서 멈춰 선 손님을 부른다.",
        "경로 선택",
        "route",
        "갈림길에서 편의점 손님을 다시 만났다.",
      ),
    ],
  },
  route: {
    eyebrow: "골목의 선택",
    title: "“이 계단이 맞나요?”",
    location: "상가 골목",
    period: "골목",
    body: "손님이 벗겨진 벽 페인트와 그 위에 겹쳐 붙은 표지를 번갈아 본다. “김연우예요. 이사 온 지 얼마 안 돼서요.” 지하 입구까지는 모퉁이 하나가 남았다.",
    objective: "연우와 대피소 입구를 찾을 방법을 정하세요.",
    turns: [
      option(
        "escort",
        "보폭을 맞춰 걷는다",
        "연우 곁에 머물며 함께 입구까지 간다.",
        "신뢰 +8 · 피로 +6",
        "entrance",
        "연우와 보폭을 맞춰 어두운 골목을 함께 걸었다.",
        { trust: 8, fatigue: 6 },
      ),
      option(
        "guide",
        "먼저 가서 입구를 알린다",
        "익숙한 골목을 앞서가 입구에서 손을 흔들기로 한다.",
        "피로 +2",
        "entrance",
        "먼저 입구를 찾고 뒤따라오는 연우에게 위치를 알렸다.",
        { fatigue: 2 },
      ),
    ],
  },
  entrance: {
    eyebrow: "대피 중",
    title: "계단 끝의 불빛",
    location: "대피소 입구",
    period: "대피 완료",
    body: (state) =>
      state.route === "escort"
        ? "골목 끝에서 계단의 초록 불빛이 보인다. 연우가 당신의 소매를 놓고 한숨을 고른다. 철문 안쪽에서 누군가 두 사람 몫의 자리를 내준다."
        : "먼저 도착한 계단 앞에서 손을 높이 든다. 모퉁이를 돌아온 연우가 당신을 보고 고개를 끄덕인다. 두 사람 뒤로 철문이 닫힌다.",
    objective: "골목 끝 대피소 입구를 찾아 안으로 들어가세요.",
    turns: [
      option(
        "enter",
        "대피소 들어가기",
        "지하 계단을 내려가 첫날 배급에 합류한다.",
        "첫날 오전 시작",
        "morning",
        "연우와 함께 상가 지하 대피소에 도착했다.",
      ),
    ],
  },
  morning: {
    eyebrow: "첫날 · 오전",
    title: "여섯 병을 어떻게 나눌까",
    location: "지하 대피소",
    period: "오전",
    body: "탁자 위에 공동 생수 여섯 병이 놓여 있다. 종이컵을 들고 선 사람 수는 그보다 많다. 연우가 편의점 영수증과 펜을 꺼낸다. 뒷면엔 이름을 적을 자리가 있다.",
    objective: "배급을 도울 방법을 하나 선택하세요.",
    turns: [
      option(
        "ration-plan",
        "배급표를 만든다",
        "편의점 재고를 세던 경험으로 받을 사람과 남은 병을 기록한다.",
        "신뢰 +7 · 피로 +4 · 기여 +1",
        "afternoon",
        "영수증 뒷면에 배급표를 만들어 모두가 자기 차례를 알 수 있게 했다.",
        { trust: 7, fatigue: 4, contribution: 1 },
      ),
      option(
        "share-water",
        "내 생수를 내놓는다",
        "가방에서 개인 생수 한 병을 꺼내 공동 물자에 보탠다.",
        "개인 식수 −1 · 공동 식수 +1 · 신뢰 +9 · 기여 +1",
        "afternoon",
        "가방 속 생수 한 병을 공동 식수에 보탰다.",
        { water: -1, shelterWater: 1, trust: 9, contribution: 1 },
      ),
    ],
  },
  afternoon: {
    eyebrow: "첫날 · 오후",
    title: "전등이 한 번 깜빡였다",
    location: "지하 대피소",
    period: "오후",
    body: "천장 등이 꺼진다. 시설관리 직원 박 기사가 손바닥으로 벽을 짚으며 공구 상자를 찾는다. 연우 옆에 앉은 아이는 어둠 속에서 엄마의 손을 놓쳤다.",
    objective: "정전이 된 대피소에서 누구를 도울지 정하세요.",
    turns: [
      option(
        "lend-lamp",
        "손전등을 빌려준다",
        "박 기사에게 손전등을 건넨다. 잠시 뒤 통로등 한 줄이 켜진다.",
        "손전등 대여 · 신뢰 +4 · 기여 +1",
        "night",
        "박 기사에게 손전등을 빌려주었다. 통로등 한 줄이 다시 켜졌다.",
        { trust: 4, contribution: 1 },
      ),
      option(
        "reassure",
        "아이 곁에서 말을 건넨다",
        "아이의 이름을 물어 어머니를 찾는다. 연우도 곁에 앉는다.",
        "신뢰 +8 · 피로 +3 · 기여 +1",
        "night",
        "어둠 속에서 아이와 어머니가 서로의 손을 다시 잡을 때까지 함께했다.",
        { trust: 8, fatigue: 3, contribution: 1 },
      ),
    ],
  },
  night: {
    eyebrow: "첫날 · 야간",
    title: "잡음 사이로 들린 한마디",
    location: "지하 대피소",
    period: "야간",
    body: (state) => {
      const light = state.lampLoaned
        ? "다시 켜진 통로등 아래서 박 기사가 라디오 주파수를 맞춘다."
        : "통로는 아직 어둡지만, 아까 그 아이가 어머니 무릎에서 잠들었다.";
      return (
        light +
        " 스피커에서 ‘……이동……’ 한마디가 들리더니 잡음이 덮인다.\n\n출입문 옆에 앉은 주민이 가방을 멘다. “지금 나가라는 거죠?”\n연우가 펜을 멈춘다. “잠깐만요. 저도 ‘이동’만 들었어요.”"
      );
    },
    objective: "다음 방송을 누가 끝까지 들을지 정하세요.",
    turns: [
      option(
        "tune-radio",
        "라디오를 끝까지 듣는다",
        "주민에게 잠시만 기다려 달라고 하고, 다음 방송을 적을 종이를 편다.",
        "신뢰 +3 · 피로 +2 · 기여 +1",
        "report",
        "이동 시각이 아직 정해지지 않았다는 방송을 받아 적어 게시판에 붙였다. 문 앞의 주민이 가방을 내려놓았다.",
        { trust: 3, fatigue: 2, contribution: 1 },
      ),
      option(
        "rest",
        "연우에게 맡기고 쉰다",
        "다음 방송을 받아 적어 달라고 연우에게 부탁하고 담요를 편다.",
        "피로 최대 8 회복",
        "report",
        "연우가 영수증과 펜을 들고 라디오 앞에 자리를 잡았다. 다음 방송을 맡기고 담요를 덮었다.",
        { fatigue: -8 },
      ),
    ],
  },
  report: {
    eyebrow: "첫날 종료",
    title: "첫날 생존 기록",
    location: "지하 대피소",
    period: "첫날 밤",
    body: "야간 당번이 출입 명부의 첫 장을 접는다. 지하 대피소에서 보낸 첫날이 저물었다.",
    objective: "오늘 남긴 선택과 현재 물자를 확인하세요.",
    turns: [],
  },
};

export function getScene(state: GameState): Scene {
  const chapter = chapters[state.stage];
  return {
    eyebrow: chapter.eyebrow,
    title: chapter.title,
    body:
      typeof chapter.body === "function" ? chapter.body(state) : chapter.body,
    objective: chapter.objective,
    location: chapter.location,
    choices: chapter.turns.map((turn) => turn.choice),
  };
}

/** Transitions accept only the current chapter's choices, including after a restore or double tap. */
export function act(state: GameState, id: string): GameState {
  const chapter = chapters[state.stage];
  const turn = chapter.turns.find((item) => item.choice.id === id);
  if (!turn) return state;

  const stats = { ...state.stats };
  for (const [name, amount] of Object.entries(turn.changes ?? {})) {
    const key = name as keyof Stats;
    stats[key] = Math.max(0, Math.min(100, stats[key] + amount));
  }

  const decisions = { ...state.decisions };
  const selected = turn.choice.id;
  if (selected === "ration-plan" || selected === "share-water")
    decisions.morning = selected;
  if (selected === "lend-lamp" || selected === "reassure")
    decisions.afternoon = selected;
  if (selected === "tune-radio" || selected === "rest")
    decisions.night = selected;

  return {
    version: 1,
    stage: turn.next,
    route:
      selected === "escort" || selected === "guide" ? selected : state.route,
    stats,
    decisions,
    lampLoaned: state.lampLoaned || selected === "lend-lamp",
    history: [
      ...state.history,
      {
        id: selected,
        period: chapter.period,
        title: turn.choice.label,
        body: turn.record,
      },
    ],
  };
}

export function getReport(state: GameState) {
  const quote =
    state.route === "escort"
      ? "“골목에서 제 걸음에 맞춰 주셨잖아요. 저도 누가 뒤에 남았는지 한 번 더 보게 되더라고요.”"
      : "“계단 앞에서 손 흔들어 주신 거, 멀리서도 보였어요. 다음엔 제가 거기 서 있을게요.”";
  const receipt =
    state.decisions.morning === "ration-plan"
      ? "연우가 아침에 배급표로 쓴 영수증을 뒤집는다. 빈 귀퉁이에 시간을 적고 당신 손에서 라디오를 받아 든다."
      : "연우가 아침에 물병 옆에 꺼내 두었던 영수증을 펼친다. 뒷면에 시간을 적고 당신 손에서 라디오를 받아 든다.";
  const summary =
    state.decisions.night === "tune-radio"
      ? "“이동 시각은 아직 정해지지 않았습니다.” 이번에는 끝까지 들린다.\n\n들은 문장을 그대로 적어 게시판에 붙인다. 문 앞의 주민이 손가락으로 한 줄을 짚어 읽고는, 발치에 가방을 내려놓는다."
      : receipt +
        " “이번엔 제가 끝까지 듣고 적을게요.”\n\n연우가 라디오 가까이 의자를 당긴다. 당신은 담요를 끌어올리고 눈을 감는다.";
  const actions = state.history.filter(
    ({ period }) => period === "오전" || period === "오후" || period === "야간",
  );
  return { title: "첫날 생존 기록", summary, quote, actions };
}

type Slot = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function readSave(storage?: Slot): GameState | null {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(SAVE_KEY);
    if (!raw) return null;
    const snapshot = JSON.parse(raw);
    if (
      snapshot?.version !== 1 ||
      !Array.isArray(snapshot.history) ||
      snapshot.history.length > 8
    )
      return null;
    let state = createGame();
    for (const entry of snapshot.history) {
      const next = act(state, entry?.id);
      if (next === state) return null;
      state = next;
    }
    // Rebuild canonical resource values from choices so partially damaged snapshots
    // can never grant extra turns or items.
    return snapshot.stage === state.stage ? state : null;
  } catch {
    return null;
  }
}

export function writeSave(state: GameState, storage?: Slot): boolean {
  try {
    (storage ?? globalThis.localStorage).setItem(
      SAVE_KEY,
      JSON.stringify(state),
    );
    return true;
  } catch {
    return false;
  }
}

export function clearSave(storage?: Slot): boolean {
  try {
    (storage ?? globalThis.localStorage).removeItem(SAVE_KEY);
    return true;
  } catch {
    return false;
  }
}
