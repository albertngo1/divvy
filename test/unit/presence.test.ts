// The presence client against a made-up WebSocket: who gets drawn, and when they go away.
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { connectPresence, type Peer } from "../../src/presence.ts";

const nova = { id: "p1", name: "Nova", color: "#fff" };

function room() {
  const sockets: { onmessage?: (e: { data: string }) => void; onclose?: () => void }[] = [];
  const saved: Record<string, string> = { divvy_pid: "me", divvy_pname: "Me", divvy_pcolor: "#000" };
  Object.assign(globalThis, {
    location: { protocol: "https:", host: "example.test" },
    WebSocket: class { static OPEN = 1; constructor() { sockets.push(this as never); } close() {} },
  });
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true, value: { getItem: (k: string) => saved[k], setItem() {} },
  });
  const on = new Map<string, Peer>();
  const handle = connectPresence({ onPeer: (p) => on.set(p.id, p), onLeave: (id) => on.delete(id), onVote() {} });
  return { on, sockets, handle, say: (m: object) => sockets.at(-1)!.onmessage!({ data: JSON.stringify(m) }) };
}

test("someone who hasn't moved a cursor is not drawn, then appears with their name", () => {
  const r = room();
  r.say({ t: "welcome", peers: [nova] });
  r.say({ t: "join", peer: { ...nova, id: "p2" } });
  assert.equal(r.on.size, 0);
  r.say({ t: "cursor", id: "p1", x: 5, y: 6 });
  assert.deepEqual([...r.on.values()], [{ ...nova, x: 5, y: 6 }]);
});

test("closing one of two tabs doesn't cost the other tab its name", () => {
  const r = room();
  r.say({ t: "welcome", peers: [nova, nova] });
  r.say({ t: "cursor", id: "p1", x: 1, y: 1 });
  r.say({ t: "bye", id: "p1" });
  assert.equal(r.on.size, 0);
  r.say({ t: "cursor", id: "p1", x: 2, y: 2 });
  assert.equal(r.on.get("p1")?.name, "Nova");
});

test("your own second tab is not a stranger", () => {
  const r = room();
  r.say({ t: "cursor", id: "me", x: 1, y: 1 });
  assert.equal(r.on.size, 0);
});

test("people who left while the connection was down are gone after it comes back", () => {
  mock.timers.enable({ apis: ["setTimeout"] });
  const r = room();
  r.say({ t: "welcome", peers: [nova] });
  r.say({ t: "cursor", id: "p1", x: 1, y: 1 });
  r.sockets[0].onclose!();
  mock.timers.tick(1000);
  assert.equal(r.sockets.length, 2);
  r.say({ t: "welcome", peers: [] });
  assert.equal(r.on.size, 0);
  mock.timers.reset();
});
