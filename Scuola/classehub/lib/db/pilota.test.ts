import { expect, test, vi } from "vitest";
import { listCashMovementsWithShares, listClassesForUser, openUnvotedPolls } from "./queries";
import { savePhoto } from "../photos";

const db = vi.hoisted(() => ({
  from: vi.fn(), rpc: vi.fn(), storage: { from: vi.fn() },
}));
vi.mock("server-only", () => ({}));
vi.mock("./supabase", () => ({ supabaseServer: async () => db, supabaseAdmin: () => db }));

function response(data: unknown, error: unknown = null) {
  const end = { data, error };
  const chain = { select: () => chain, eq: () => chain, in: () => chain, order: () => end, ...end };
  db.from.mockReturnValueOnce(chain);
}

test("cassa vuota", async () => {
  response([]);
  expect(await listCashMovementsWithShares("c")).toEqual([]);
});
test("lettura fallita non diventa saldo zero", async () => {
  response(null, "offline");
  await expect(listCashMovementsWithShares("c")).rejects.toThrow("Movimenti");
});
test("quote mancanti per errore interrompono il calcolo", async () => {
  response([{ id: "x" }]);
  response(null, "offline");
  await expect(listCashMovementsWithShares("c")).rejects.toThrow("Quote");
});
test("mantiene ruolo e stato associati alla classe giusta", async () => {
  response([{ class_id: "a", role: "parent", status: "pending" },
    { class_id: "b", role: "representative", status: "active" }]);
  response([{ id: "b" }, { id: "a" }]);
  const cards = await listClassesForUser("u");
  expect(cards.map(c => [c.klass.id, c.membership.role, c.membership.status]))
    .toEqual([["a", "parent", "pending"], ["b", "representative", "active"]]);
});
test("errore iscrizioni distinto da utente senza classi", async () => {
  response(null, "offline");
  await expect(listClassesForUser("u")).rejects.toThrow("Iscrizioni");
});
test("201 sondaggi in due gruppi", async () => {
  db.rpc.mockResolvedValueOnce({ data: ["0"] }).mockResolvedValueOnce({ data: ["200"] });
  expect(await openUnvotedPolls(Array.from({ length: 201 }, (_, i) => String(i))))
    .toEqual(new Set(["0", "200"]));
  expect(db.rpc).toHaveBeenCalledTimes(2);
});
test("rifiuta un PDF senza intestazione", async () => {
  expect((await savePhoto("c", new File(["test"], "a.pdf", { type: "application/pdf" }))).ok).toBe(false);
});
test("carica il PDF nella cartella della classe", async () => {
  const upload = vi.fn().mockResolvedValue({ error: null });
  db.storage.from.mockReturnValue({ upload });
  const file = new File(["%PDF-1.4"], "a.pdf", { type: "application/pdf" });
  expect((await savePhoto("c", file)).ok).toBe(true);
  expect(upload).toHaveBeenCalledWith(expect.stringMatching(/^c\/.*\.pdf$/), file, { contentType: file.type });
});
