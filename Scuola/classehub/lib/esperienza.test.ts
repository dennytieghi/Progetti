import { test, expect } from "vitest";
import { fineGiornoRoma, impegni, sezioni, type Stato } from "./agenda";
import { ritorno } from "./auth/ritorno";
import { situazione } from "./cassa/situazione";
import type { PostRow } from "./db/types";
const oggi = "2026-12-15";
const posts = [
  { id: "A", type: "notice", pinned: true },
  { id: "B", type: "deadline", due_date: "2026-12-18", pinned: true },
  { id: "C", type: "poll" },
  { id: "D", type: "deadline", due_date: "2026-12-14" },
] as PostRow[];
const polls: Record<string, Stato> = { C: { fine: "2026-12-15T23:10:00Z", stato: "Vota" } };
test("ordina le date di Roma e ignora le scadenze passate", () => {
  expect(impegni(posts, polls, oggi, true).map((x) => x.giorno)).toEqual([
    "2026-12-16",
    "2026-12-18",
  ]);
});
test("una sola scheda anche per scadenze fissate", () => {
  const s = sezioni(posts, polls, oggi);
  expect(
    Object.values(s)
      .flat()
      .map((x) => x.id),
  ).toEqual(["C", "B", "A", "D"]);
});
test("dopo il voto resta in agenda ma esce dalle azioni", () => {
  const p = { C: { ...polls.C!, stato: "Hai votato" as const } };
  expect(sezioni(posts, p, oggi).completati).toHaveLength(1);
  expect(impegni(posts, p, oggi, false)).toHaveLength(2);
});
test("sondaggi chiusi e archiviati non richiedono azione", () => {
  expect(
    impegni(
      posts.map((p) => ({ ...p, archived: p.id === "B" })),
      { C: { ...polls.C!, stato: "Chiuso" } },
      oggi,
      false,
    ),
  ).toEqual([]);
});
test("ritorno al contenuto della classe", () => {
  for (const path of ["/c/A7K3M9/p/x8k2", "/c/A7K3M9/cassa"]) {
    expect(ritorno(path, "A7K3M9")).toBe(path);
    expect(ritorno(path, "TEST5B")).toBe("");
  }
  expect(ritorno(undefined)).toBe("");
});
test("importi in attesa, parziali o totali", () => {
  expect(situazione(-1250, true, 500)).toEqual({
    titolo: "Da versare",
    suggerito: 750,
    coperto: false,
  });
  expect(situazione(-1250, true, 1250).coperto).toBe(true);
});
test("distingue saldo zero, primo accesso e credito", () => {
  expect(situazione(0, false, 0).titolo).toBe("Nessun movimento");
  expect(situazione(0, true, 0).titolo).toBe("In pari");
  expect(situazione(150, true, 0).titolo).toBe("Credito disponibile");
});

test("fine del giorno scelto, anche al cambio di ora legale", () => {
  expect(fineGiornoRoma("2026-03-29")).toBe("2026-03-29T21:59:59.000Z");
  expect(fineGiornoRoma("2026-10-25")).toBe("2026-10-25T22:59:59.000Z");
});
