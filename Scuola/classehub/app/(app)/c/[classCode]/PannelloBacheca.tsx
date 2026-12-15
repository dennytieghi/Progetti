import Link from "next/link";
import { Users, Wallet, ChevronRight } from "lucide-react";
import { countPendingMemberships, countPendingDeclarations } from "@/lib/db/queries";

export async function PannelloBacheca({ id, base }: { id: string; base: string }) {
  const [iscrizioni, versamenti] = await Promise.all([
    countPendingMemberships(id),
    countPendingDeclarations(id),
  ]);
  if (!iscrizioni && !versamenti) return null;
  return (
    <section>
      <h2 className="mb-2 text-xl font-bold">Da gestire</h2>
      <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-white px-4">
        {iscrizioni > 0 && (
          <Link
            className="flex min-h-16 items-center gap-3 font-semibold"
            href={base + "/impostazioni/approvazioni"}
          >
            <Users className="shrink-0 text-brand" />
            {iscrizioni} {iscrizioni === 1 ? "richiesta di ingresso" : "richieste di ingresso"}
            <ChevronRight className="ml-auto shrink-0" />
          </Link>
        )}
        {versamenti > 0 && (
          <Link className="flex min-h-16 items-center gap-3 font-semibold" href={base + "/cassa"}>
            <Wallet className="shrink-0 text-brand" />
            {versamenti} {versamenti === 1 ? "versamento" : "versamenti"} da verificare
            <ChevronRight className="ml-auto shrink-0" />
          </Link>
        )}
      </div>
    </section>
  );
}
