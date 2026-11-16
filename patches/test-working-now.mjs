// Smoke test for the local ds-bot "Bots working" patch (v4).
// Pulls the WorkingNow component out of the patched client.js and renders it
// with stub hooks, so the wiring is proven before the app reloads.
import { readFileSync } from "node:fs";

const CLIENT = "/Users/nakfaai/.dsh/profiles/desktop/node_modules/ds-bot/client.js";
const src = readFileSync(CLIENT, "utf8");
const start = src.indexOf("/* bt-working-now v4 */\nfunction WorkingNow");
const end = src.indexOf("function BotRow({ bot, roster,", start);
if (start < 0 || end < 0) throw new Error("WorkingNow v4 not found in client.js");
const body = src.slice(start, end);

const h = (type, props, ...children) => ({ type, props: props ?? {}, children: children.flat() });
const opened = [];
const actions = { openSession: (id) => opened.push(id) };
const t = (key) => key;
const currentPart = (bot) => bot.id;
const workPhrase = (doing) => (doing?.said ? doing.said : doing?.tool ? `tool:${doing.tool}` : "Thinking about it");
const doingOf = (entry) => ({ tool: entry.tool, said: entry.said, note: entry.note, target: entry.target, switching: entry.switching });
const import_react14 = { createElement: h };

const make = new Function("import_react14", "t", "currentPart", "workPhrase", "doingOf", `${body}\nreturn WorkingNow;`);
const WorkingNow = make(import_react14, t, currentPart, workPhrase, doingOf);

// a: own chat running · chips: hidden, working in group "CHIPS NET LAT" · c: idle
const bots = [
  { id: "a", name: "Alpha" },
  { id: "chips", name: "CHIPS", hidden: true },
  { id: "c", name: "Gamma" }
];
const roster = {
  bots,
  byId: Object.fromEntries(bots.map((b) => [b.id, b])),
  roomsById: { room1: { id: "room1", name: "CHIPS NET LAT" } }
};
const status = new Map([["a", { running: true }], ["chips", { running: false }]]);
const activity = { a: { tool: "bash" }, chips: null, c: null };
const work = { rooms: { room1: [{ botId: "chips", tool: "write" }] } };
const props = {
  roster,
  actions,
  wide: true,
  useSessionStatus: (sel) => sel(status),
  useActivity: (sel) => sel(activity),
  useWork: (sel) => sel(work)
};

const wide = WorkingNow(props);
if (!wide || wide.type !== "div" || wide.props.className !== "bt-now") throw new Error("no panel rendered while wide with 2 working bots");
const rows = wide.children.filter((c) => c.type === "button");
if (rows.length !== 2) throw new Error(`expected 2 rows, got ${rows.length}`);
const names = rows.map((r) => r.children[0].children[0]);
const texts = rows.map((r) => r.children[1].children[0]);
if (names.join(",") !== "Alpha,CHIPS") throw new Error(`names ${names}`);
if (texts.join("|") !== "tool:bash|CHIPS NET LAT · tool:write") throw new Error(`texts ${texts}`);
rows[1].props.onClick();
if (opened.join(",") !== "chips") throw new Error(`openSession ${opened}`);

const noWork = WorkingNow({ ...props, useWork: (sel) => sel({ rooms: {} }) });
if (noWork.children.filter((c) => c.type === "button").length !== 1) throw new Error("group-only Bot leaked without group work");

const idle = WorkingNow({ ...props, useSessionStatus: (sel) => sel(new Map()), useWork: (sel) => sel({ rooms: {} }) });
if (idle !== null) throw new Error("panel rendered with nothing running");
const rail = WorkingNow({ ...props, wide: false });
if (rail !== null) throw new Error("panel rendered in the collapsed rail");
const hr = wide.children.find((c) => c.type === "hr");
if (!hr || hr.props.className !== "bt-now-hr") throw new Error("hr line under the rows missing");
const head = wide.children.find((c) => c.type === "div");
if (head.props.className !== "bt-now-head" || !head.children.some((c) => c.children?.[0] === "2")) throw new Error("header or count missing");

console.log(`OK — panel renders 2 rows (${names.join(", ")}), the hidden group Bot is listed as "${texts[1]}", click opens chips, hides when idle and in rail mode`);
