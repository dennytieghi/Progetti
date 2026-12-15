import type { PostRow } from "./db/types";
import { giornoItaliano } from "./calendario/calendario";
export type Stato = { fine: string; stato: "Vota" | "Hai votato" | "Chiuso" | "Aperto" };
export function impegni(
  posts: PostRow[],
  polls: Record<string, Stato>,
  oggi: string,
  personali: boolean,
) {
  return posts
    .flatMap((post) => {
      if (post.archived) return [];
      const p = polls[post.id];
      const giorno =
        post.type === "deadline"
          ? post.due_date?.slice(0, 10)
          : post.type === "poll" && p && p.stato !== "Chiuso" && (!personali || p.stato === "Vota")
            ? giornoItaliano(p.fine)
            : null;
      return giorno && giorno >= oggi ? [{ post, giorno }] : [];
    })
    .sort(
      (a, b) => a.giorno.localeCompare(b.giorno) || Number(b.post.pinned) - Number(a.post.pinned),
    );
}
export function sezioni(posts: PostRow[], polls: Record<string, Stato>, oggi: string) {
  const azioni = impegni(posts, polls, oggi, true).map((x) => x.post);
  const ids = new Set(azioni.map((p) => p.id));
  const altri = posts.filter((p) => !ids.has(p.id));
  return {
    azioni,
    fissati: altri.filter((p) => p.pinned),
    novita: altri.filter((p) => !p.pinned && !polls[p.id]),
    completati: altri.filter((p) => !p.pinned && !!polls[p.id]),
  };
}

/** In Italia alle 20 UTC il cambio tra ora solare e legale è già avvenuto. */
export function fineGiornoRoma(data: string) {
  const sera = new Date(data + "T20:00:00Z");
  const ora = Number(
    new Intl.DateTimeFormat("it-IT", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "Europe/Rome",
    }).format(sera),
  );
  return new Date(sera.getTime() + (24 - ora) * 3600000 - 1000).toISOString();
}
