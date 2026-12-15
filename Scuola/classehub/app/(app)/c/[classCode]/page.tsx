import Link from "next/link";
import { ListFilter, Plus } from "lucide-react";
import { PostCard } from "@/components/posts/PostCard";
import { Banner } from "@/components/shared/Banner";
import { requireActiveMembership } from "@/lib/auth/require-membership";
import { it } from "@/lib/i18n/it";
import { sezioni } from "@/lib/agenda";
import { caricaDatiBacheca } from "./bacheca-dati";
import { PannelloBacheca } from "./PannelloBacheca";
export const metadata = { title: "Bacheca · ClasseHub" };
const filtri = [
  ["notice", "Avvisi"],
  ["deadline", "Scadenze"],
  ["poll", "Sondaggi"],
  ["material", "Materiali"],
  ["nuovi", "Avvisi nuovi"],
  ["sondaggi", "Da votare"],
  ["scadenze", "Scadenze aperte"],
  ["completati", "Sondaggi conclusi o votati"],
];
export default async function BachecaPage({
  params,
  searchParams,
}: {
  params: Promise<{ classCode: string }>;
  searchParams: Promise<{
    tipo?: string;
    vista?: string;
    limite?: string;
    archiviati?: string;
    eliminato?: string;
  }>;
}) {
  const { classCode } = await params,
    sp = await searchParams,
    base = "/c/" + classCode;
  const ctx = await requireActiveMembership(classCode),
    rep = ctx.isRepresentative;
  const archivio = rep && sp.archiviati === "1";
  const { allPosts, polls, oggi, nuoviPosts } = await caricaDatiBacheca(ctx, {
    includeArchived: archivio,
  });
  const nuovi = new Set(nuoviPosts.map((p) => p.id));
  const { azioni, fissati, novita, completati } = sezioni(allPosts, polls, oggi);
  const filtro = filtri.find(([k]) => k === (sp.vista || sp.tipo));
  const key = filtro?.[0];
  const lista =
    key === "nuovi"
      ? nuoviPosts
      : key === "sondaggi"
        ? azioni.filter((p) => p.type === "poll")
        : key === "scadenze"
          ? azioni.filter((p) => p.type === "deadline")
          : key === "completati"
            ? allPosts.filter((p) => ["Chiuso", "Hai votato"].includes(polls[p.id]?.stato ?? ""))
            : key
              ? allPosts.filter((p) => p.type === key)
              : allPosts;
  const max = Number.isSafeInteger(Number(sp.limite)) ? Math.max(20, Number(sp.limite)) : 20;
  const groups: [string, typeof allPosts][] =
    filtro || archivio
      ? [[filtro?.[1] ?? "Tutti i contenuti", lista]]
      : [
          ["Da fare", azioni],
          ["In evidenza", fissati],
          ["Novità", novita],
          ["Altri sondaggi", completati],
        ];
  const url = (tipo?: string, arch = archivio, limite?: number) => {
    const q = new URLSearchParams();
    if (tipo) q.set("tipo", tipo);
    if (arch) q.set("archiviati", "1");
    if (limite) q.set("limite", String(limite));
    return base + "?" + q;
  };
  let remaining = max;
  return (
    <div className="space-y-5">
      {rep && sp.eliminato === "1" && <Banner tone="success">{it.bacheca.eliminato}</Banner>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-[30px] font-bold">Bacheca</h1>
        {rep && (
          <Link
            href={base + "/nuovo"}
            className="inline-flex min-h-12 items-center gap-1 rounded-2xl bg-brand px-4 font-semibold text-white"
          >
            <Plus size={20} /> Pubblica
          </Link>
        )}
      </div>
      {rep && <PannelloBacheca id={ctx.klass.id} base={base} />}
      <details key={url(key)} className="group rounded-xl open:bg-white open:p-3">
        <summary className="flex min-h-12 list-none items-center gap-2 font-semibold text-brand">
          <ListFilter size={20} />
          {filtro?.[1] ?? "Filtra"}
          {archivio && " · Archivio incluso"}
          <span className="ml-auto text-[15px] font-medium text-ink-soft">
            {lista.length} {lista.length === 1 ? "contenuto" : "contenuti"}
          </span>
        </summary>
        <div className="flex flex-wrap gap-2">
          {filtri.map(([k, label]) => (
            <Link
              key={k}
              href={url(k)}
              className="inline-flex min-h-12 items-center rounded-xl bg-brand-tint px-3 text-base font-semibold text-brand"
            >
              {label}
            </Link>
          ))}
          {rep && (
            <Link
              className="inline-flex min-h-12 items-center px-2 text-brand"
              href={url(key, !archivio)}
            >
              {archivio ? it.bacheca.soloAttivi : it.bacheca.archiviati}
            </Link>
          )}
        </div>
      </details>
      {(filtro || archivio) && (
        <Link className="inline-flex min-h-12 items-center text-brand underline" href={base}>
          Mostra tutto
        </Link>
      )}
      {groups.map(([label, rows]) => {
        const visible = rows.slice(0, remaining);
        remaining -= visible.length;
        if (!visible.length) return null;
        return (
          <section key={label}>
            <h2 className="mb-3 text-[22px] font-bold">{label}</h2>
            <ul className="space-y-3">
              {visible.map((post, i) => (
                <li key={post.id}>
                  <PostCard
                    post={post}
                    classCode={classCode}
                    poll={polls[post.id]}
                    nuovo={nuovi.has(post.id)}
                    primary={!rep && i === 0}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {!lista.length && (
        <p className="rounded-2xl bg-white p-5">
          {filtro
            ? "Nessun contenuto per questo filtro."
            : rep
              ? it.bacheca.vuotaTestoRep
              : it.bacheca.vuotaTesto}
        </p>
      )}
      {lista.length > max && (
        <Link
          className="inline-flex min-h-12 items-center text-brand"
          prefetch={false}
          scroll={false}
          href={url(key, archivio, max + 20)}
        >
          Mostra altri
        </Link>
      )}
    </div>
  );
}
