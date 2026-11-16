#!/usr/bin/env python3
"""Local patch for ds-bot: a "Bots working" list under the Main Bot row.

The installed ds-bot package ships only the generated client.js (its src/client
is not published), so this patch edits client.js by hand and is idempotent:
run it again after every `npm i` / plugin update that replaces the file.

v2 adds a visible horizontal rule under the running-Bot rows; v3 makes it red;
v4 also lists Bots that are working inside a group chat (and hidden Bots), not
only Bots whose own chat is running.

Usage: python3 ds-bot-working-now.py [path/to/client.js]
"""
import sys, os, shutil, time

CLIENT = sys.argv[1] if len(sys.argv) > 1 else (
    "/Users/nakfaai/.dsh/profiles/desktop/node_modules/ds-bot/client.js"
)
MARK = "bt-working-now v4"
MARK_V3 = "bt-working-now v3"
MARK_V2 = "bt-working-now v2"
MARK_V1 = "bt-working-now v1"

CSS_ANCHOR = (
    '.bt-row-preview{font-size:13px;line-height:18px;color:var(--bt-ink-2);'
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
)
CSS_ADD = "\n".join([
    "",
    "/* bt-working-now v4 */",
    ".bt-now{display:flex;flex-direction:column;gap:2px;padding:6px 8px 8px;border-bottom:1px solid var(--bt-line)}",
    ".bt-now-head{display:flex;align-items:center;gap:6px;padding:2px 4px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--bt-ink-2)}",
    ".bt-now-count{margin-left:auto;font-size:11px;opacity:.7}",
    ".bt-now-dot{width:6px;height:6px;border-radius:50%;background:var(--bt-green);flex:none;animation:bt-bob 1.6s ease-in-out infinite}",
    ".bt-now-row{display:flex;flex-direction:column;gap:1px;text-align:left;background:none;border:0;border-radius:6px;padding:4px 6px;cursor:pointer;color:inherit;font:inherit;min-width:0}",
    ".bt-now-row:hover{background:var(--bt-hover)}",
    ".bt-now-name{font-size:13px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bt-now-do{font-size:12px;line-height:16px;color:var(--bt-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".bt-now-hr{height:1px;border:0;background:#ff3d6e;margin:4px 4px 2px}",
])

COMPONENT_ANCHOR = "function BotRow({ bot, roster,"
COMPONENT_ADD = """/* bt-working-now v4 */
function WorkingNow({ roster, actions, useSessionStatus, useActivity, useWork, wide }) {
  const ownText = useSessionStatus ? useSessionStatus((map) => JSON.stringify(roster.bots.filter((bot) => map.get(currentPart(bot))?.running === true).map((bot) => bot.id))) : "[]";
  const ownIds = JSON.parse(ownText);
  const roomText = useWork ? useWork((work) => JSON.stringify(Object.entries(work.rooms ?? {}).map(([roomId, entries]) => ({ roomId, entries: entries.map((entry) => ({ botId: entry.botId, doing: doingOf(entry) })) })))) : "[]";
  const rooms = JSON.parse(roomText);
  const inGroup = {};
  for (const room of rooms) {
    for (const item of room.entries) if (inGroup[item.botId] === void 0) inGroup[item.botId] = { roomId: room.roomId, doing: item.doing };
  }
  const ids = roster.bots.filter((bot) => ownIds.includes(bot.id) || inGroup[bot.id] !== void 0).map((bot) => bot.id);
  const actsText = useActivity ? useActivity((map) => JSON.stringify(Object.fromEntries(ids.map((id) => [id, map[id] ?? null])))) : "{}";
  const acts = JSON.parse(actsText);
  const line = (id) => {
    if (acts[id]) return workPhrase(acts[id]);
    const group = inGroup[id];
    if (!group) return t("Working");
    const roomName = roster.roomsById?.[group.roomId]?.name ?? t("a group chat");
    return roomName + " \u00b7 " + workPhrase(group.doing);
  };
  if (!wide || ids.length === 0) return null;
  return (0, import_react14.createElement)(
    "div",
    { className: "bt-now", role: "region", "aria-label": t("Bots working") },
    (0, import_react14.createElement)(
      "div",
      { className: "bt-now-head" },
      (0, import_react14.createElement)("span", { className: "bt-now-dot", "aria-hidden": true }),
      t("Bots working"),
      (0, import_react14.createElement)("span", { className: "bt-now-count" }, String(ids.length))
    ),
    ids.map((id) => {
      const bot = roster.byId[id];
      if (!bot) return null;
      const text = line(id);
      return (0, import_react14.createElement)(
        "button",
        { key: id, type: "button", className: "bt-now-row", "data-bot-id": id, title: bot.name + " · " + text, onClick: () => actions.openSession(id) },
        (0, import_react14.createElement)("span", { className: "bt-now-name" }, bot.name),
        (0, import_react14.createElement)("span", { className: "bt-now-do" }, text)
      );
    }),
    (0, import_react14.createElement)("hr", { className: "bt-now-hr" })
  );
}
"""

RENDER_ANCHOR = (
    'main ? (0, import_react14.createElement)(BotRow, { ...rowProps, bot: main, '
    'marked: markedUnread[main.id] === true }) : roster.ready ? null : '
    '(0, import_react14.createElement)("div", { className: "bt-hint" }, t("Setting up your Main Bot\u2026")),'
)
RENDER_ADD = RENDER_ANCHOR + """
      (0, import_react14.createElement)(WorkingNow, { roster, actions: rowActions, useSessionStatus: props.useSessionStatus, useActivity: props.useActivity, useWork: props.useWork, wide }),"""

# v1 -> v2 upgrade (the hr rule + the hr element, marker bumped)
UPGRADE = [
    (
        "/* bt-working-now v1 */\n.bt-now{display:flex;",
        "/* bt-working-now v2 */\n.bt-now{display:flex;",
        "css marker",
    ),
    (
        '.bt-now-do{font-size:12px;line-height:16px;color:var(--bt-ink-2);'
        'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.bt-now-do{font-size:12px;line-height:16px;color:var(--bt-ink-2);'
        'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n'
        '.bt-now-hr{height:1px;border:0;background:currentColor;opacity:.22;margin:4px 4px 2px}',
        "css hr rule",
    ),
    (
        "/* bt-working-now v1 */\nfunction WorkingNow",
        "/* bt-working-now v2 */\nfunction WorkingNow",
        "component marker",
    ),
    (
        '        (0, import_react14.createElement)("span", { className: "bt-now-do" }, text)\n'
        '      );\n'
        '    })\n'
        '  );',
        '        (0, import_react14.createElement)("span", { className: "bt-now-do" }, text)\n'
        '      );\n'
        '    }),\n'
        '    (0, import_react14.createElement)("hr", { className: "bt-now-hr" })\n'
        '  );',
        "hr element",
    ),
]


# v2 -> v3: the hr line turns red and the marker moves on
UPGRADE_V2 = [
    (
        "/* bt-working-now v2 */\n.bt-now{display:flex;",
        "/* bt-working-now v3 */\n.bt-now{display:flex;",
        "css marker",
    ),
    (
        ".bt-now-hr{height:1px;border:0;background:currentColor;opacity:.22;margin:4px 4px 2px}",
        ".bt-now-hr{height:1px;border:0;background:#ff3d6e;margin:4px 4px 2px}",
        "css red hr",
    ),
    (
        "/* bt-working-now v2 */\nfunction WorkingNow",
        "/* bt-working-now v3 */\nfunction WorkingNow",
        "component marker",
    ),
]

# v3 -> v4: also count Bots working inside a group chat (useWork rooms)
SIG_OLD = """function WorkingNow({ roster, actions, useSessionStatus, useActivity, wide }) {
  const idsText = useSessionStatus ? useSessionStatus((map) => JSON.stringify(roster.bots.filter((bot) => map.get(currentPart(bot))?.running === true).map((bot) => bot.id))) : "[]";
  const ids = JSON.parse(idsText);"""
SIG_NEW = """function WorkingNow({ roster, actions, useSessionStatus, useActivity, useWork, wide }) {
  const ownText = useSessionStatus ? useSessionStatus((map) => JSON.stringify(roster.bots.filter((bot) => map.get(currentPart(bot))?.running === true).map((bot) => bot.id))) : "[]";
  const ownIds = JSON.parse(ownText);
  const roomText = useWork ? useWork((work) => JSON.stringify(Object.entries(work.rooms ?? {}).map(([roomId, entries]) => ({ roomId, entries: entries.map((entry) => ({ botId: entry.botId, doing: doingOf(entry) })) })))) : "[]";
  const rooms = JSON.parse(roomText);
  const inGroup = {};
  for (const room of rooms) {
    for (const item of room.entries) if (inGroup[item.botId] === void 0) inGroup[item.botId] = { roomId: room.roomId, doing: item.doing };
  }
  const ids = roster.bots.filter((bot) => ownIds.includes(bot.id) || inGroup[bot.id] !== void 0).map((bot) => bot.id);"""

LINE_OLD = "  if (!wide || ids.length === 0) return null;"
LINE_NEW = """  const line = (id) => {
    if (acts[id]) return workPhrase(acts[id]);
    const group = inGroup[id];
    if (!group) return t("Working");
    const roomName = roster.roomsById?.[group.roomId]?.name ?? t("a group chat");
    return roomName + " \u00b7 " + workPhrase(group.doing);
  };
  if (!wide || ids.length === 0) return null;"""

UPGRADE_V3 = [
    (
        "/* bt-working-now v3 */\n.bt-now{display:flex;",
        "/* bt-working-now v4 */\n.bt-now{display:flex;",
        "css marker",
    ),
    ("/* bt-working-now v3 */\nfunction WorkingNow", "/* bt-working-now v4 */\nfunction WorkingNow", "component marker"),
    (SIG_OLD, SIG_NEW, "component group work"),
    (LINE_OLD, LINE_NEW, "row text"),
    ("      const text = workPhrase(acts[id]);", "      const text = line(id);", "row text call"),
    (
        "useActivity: props.useActivity, wide }),",
        "useActivity: props.useActivity, useWork: props.useWork, wide }),",
        "render useWork",
    ),
]


def apply(text, anchor, addition, label):
    n = text.count(anchor)
    if n != 1:
        raise SystemExit(f"anchor for {label} found {n} times, expected 1 — patch not applied")
    return text.replace(anchor, addition, 1)


def main():
    src = open(CLIENT, encoding="utf-8").read()
    if MARK in src:
        print(f"already patched: {CLIENT}")
        return
    backup = CLIENT + ".bak-" + time.strftime("%Y%m%d-%H%M%S")
    shutil.copy2(CLIENT, backup)
    out = src
    chain = []
    if MARK_V1 in out:
        for old, new, label in UPGRADE:
            out = apply(out, old, new, label)
        chain.append("v1")
    if MARK_V2 in out:
        for old, new, label in UPGRADE_V2:
            out = apply(out, old, new, label)
        chain.append("v2")
    if MARK_V3 in out:
        for old, new, label in UPGRADE_V3:
            out = apply(out, old, new, label)
        chain.append("v3")
    if chain:
        mode = "upgraded " + "+".join(chain) + " -> v4"
    else:
        out = apply(out, CSS_ANCHOR, CSS_ANCHOR + "\n" + CSS_ADD, "css")
        out = apply(out, COMPONENT_ANCHOR, COMPONENT_ADD + COMPONENT_ANCHOR, "component")
        out = apply(out, RENDER_ANCHOR, RENDER_ADD, "render")
        mode = "fresh apply"
    open(CLIENT, "w", encoding="utf-8").write(out)
    print(f"patched {CLIENT} ({mode}, +{len(out) - len(src)} bytes)")
    print(f"backup {backup}")


if __name__ == "__main__":
    main()
