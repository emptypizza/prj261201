import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  SAVE_KEY,
  act,
  clearSave,
  createGame,
  getReport,
  getScene,
  readSave,
  writeSave,
  type ChoiceId,
  type GameState,
} from "../src/game.ts";

function memorySlot() {
  const records = new Map<string, string>();
  return {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => {
      records.set(key, value);
    },
    removeItem: (key: string) => {
      records.delete(key);
    },
  };
}

function advance(state: GameState, id: ChoiceId): GameState {
  assert.ok(getScene(state).choices.some((choice) => choice.id === id));
  const next = act(state, id);
  assert.notEqual(next, state);
  assert.equal(
    act(next, id),
    next,
    "a duplicate tap keeps the already committed state",
  );
  const slot = memorySlot();
  assert.equal(writeSave(next, slot), true);
  assert.deepEqual(
    readSave(slot),
    next,
    "the checkpoint restores the complete state",
  );
  return next;
}

test("every street route and set of shelter turns reaches one first-day report", () => {
  const quotesByRoute = new Map();
  for (const route of ["escort", "guide"] as const) {
    for (const morning of ["ration-plan", "share-water"] as const) {
      for (const afternoon of ["lend-lamp", "reassure"] as const) {
        for (const night of ["tune-radio", "rest"] as const) {
          let run = createGame();
          const path: ChoiceId[] = [
            "give-water",
            "acknowledge",
            "meet",
            route,
            "enter",
            morning,
            afternoon,
            night,
          ];
          for (const id of path) run = advance(run, id);
          assert.equal(run.stage, "report");
          assert.deepEqual(run.decisions, { morning, afternoon, night });
          assert.equal(run.lampLoaned, afternoon === "lend-lamp");
          assert.equal(run.stats.water, morning === "share-water" ? 1 : 2);
          assert.equal(
            run.stats.shelterWater,
            morning === "share-water" ? 7 : 6,
          );
          assert.equal(run.stats.contribution, night === "tune-radio" ? 3 : 2);
          assert.ok(
            Object.values(run.stats).every(
              (value) => value >= 0 && value <= 100,
            ),
          );
          const report = getReport(run);
          assert.equal(report.actions.length, 3);
          assert.deepEqual(
            report.actions.map((entry) => entry.period),
            ["오전", "오후", "야간"],
          );
          if (night === "tune-radio") {
            assert.match(
              report.summary,
              /이동 시각은 아직 정해지지 않았습니다/,
            );
            assert.match(report.summary, /주민.*가방을 내려놓는다/);
          } else {
            assert.match(report.summary, /이번엔 제가 끝까지 듣고 적을게요/);
            assert.equal(
              report.summary.includes("배급표"),
              morning === "ration-plan",
            );
          }
          quotesByRoute.set(route, report.quote);
          assert.deepEqual(getScene(run).choices, []);
        }
      }
    }
  }
  assert.notEqual(quotesByRoute.get("escort"), quotesByRoute.get("guide"));
});

test("pausing on an unanswered choice preserves the fork, and invalid actions cannot skip stages", () => {
  const slot = memorySlot();
  const fork = (["give-water", "acknowledge", "meet"] as const).reduce(
    advance,
    createGame(),
  );
  writeSave(fork, slot);
  const restored = readSave(slot)!;
  assert.equal(restored.route, null);
  assert.deepEqual(
    getScene(restored).choices.map((choice) => choice.id),
    ["escort", "guide"],
  );
  assert.equal(act(restored, "enter"), restored);
  assert.equal(act(restored, "rest"), restored);
  clearSave(slot);
  assert.equal(readSave(slot), null);
});

test("corrupt or unavailable storage is recoverable; resource values follow actual decisions", () => {
  const slot = memorySlot();
  for (const value of [
    "{",
    "null",
    '{"version":2,"history":[]}',
    '{"version":1,"stage":"report","history":[]}',
    '{"version":1,"stage":"alert","history":[null]}',
  ]) {
    slot.setItem(SAVE_KEY, value);
    assert.equal(readSave(slot), null);
  }
  const tampered = act(createGame(), "give-water");
  tampered.stats.water = 100;
  writeSave(tampered, slot);
  assert.equal(readSave(slot)?.stats.water, 2);
  const fail = () => {
    throw new Error("storage disabled");
  };
  const unavailable = { getItem: fail, setItem: fail, removeItem: fail };
  assert.equal(writeSave(createGame(), unavailable), false);
  assert.equal(readSave(unavailable), null);
  assert.equal(clearSave(unavailable), false);
});
