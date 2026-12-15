import "server-only";
import {
  openUnvotedPolls,
  listMyReadPostIds,
  listPosts,
  scadenzeSondaggi,
  isPollClosed,
} from "@/lib/db/queries";
import type { ClassContext } from "@/lib/auth/require-membership";
import type { Stato } from "@/lib/agenda";
import { giornoItaliano } from "@/lib/calendario/calendario";

export async function caricaDatiBacheca(ctx: ClassContext, opts: { includeArchived: boolean }) {
  const allPosts = await listPosts(ctx.klass.id, opts);
  const attivi = allPosts.filter((p) => !p.archived);
  const ids = attivi.filter((p) => p.type === "poll").map((p) => p.id);
  const candidati = attivi.filter(
    (p) => p.type === "notice" && Date.parse(p.created_at) >= Date.now() - 7 * 86400000,
  );
  const [visti, aperti, info] = await Promise.all([
    listMyReadPostIds(
      ctx.user.id,
      candidati.map((p) => p.id),
    ),
    openUnvotedPolls(ids),
    scadenzeSondaggi(ids),
  ]);
  const polls: Record<string, Stato> = {};
  for (const p of info)
    polls[p.post_id] = {
      fine: p.closes_at,
      stato: isPollClosed(p)
        ? "Chiuso"
        : !aperti.has(p.post_id)
          ? "Hai votato"
          : ctx.membership.muted
            ? "Aperto"
            : "Vota",
    };
  const oggi = giornoItaliano(new Date().toISOString());
  return { allPosts, attivi, polls, oggi, nuoviPosts: candidati.filter((p) => !visti.has(p.id)) };
}
