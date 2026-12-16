import Link from "next/link";
import { ArrowRight, School, KeyRound } from "lucide-react";
export default function LandingPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6 sm:pt-8">
      <div>
        <h1 className="text-[36px] font-bold leading-[1.08] tracking-tight sm:text-[44px]">
          La tua classe,
          <br />
          <span className="text-brand">in un solo posto.</span>
        </h1>
        <p className="mt-4 text-ink-soft">Avvisi, scadenze e sondaggi sempre a portata di mano.</p>
      </div>
      <a href="/prova.html" className="block rounded-2xl bg-brand-tint p-4 text-brand">
        <strong>Prova con dati di fantasia →</strong>
        <span className="block text-base">Esplora entrambi i ruoli senza registrazione.</span>
      </a>
      <form
        action="/entra"
        method="get"
        className="space-y-4 rounded-[22px] border border-hairline bg-white p-5 shadow-sm"
      >
        <div>
          <label
            className="flex items-center gap-2 font-display text-[22px] font-bold"
            htmlFor="codice"
          >
            <KeyRound className="shrink-0 text-brand" />
            Hai un codice classe?
          </label>
          <p id="aiuto" className="mt-1 text-base text-ink-soft">
            Lo trovi nell’invito del rappresentante.
          </p>
        </div>
        <input
          id="codice"
          required
          name="codice"
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={8}
          placeholder="Es. A7K3M9"
          aria-describedby="aiuto"
          className="min-h-14 w-full rounded-xl border-2 border-line px-4 text-xl font-semibold uppercase tracking-widest placeholder:font-normal placeholder:normal-case placeholder:tracking-normal"
        />
        <button className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-brand font-semibold text-white hover:bg-accent-dark">
          Entra nella classe <ArrowRight />
        </button>
      </form>
      <Link
        href="/crea-classe"
        className="flex min-h-20 items-center gap-4 rounded-2xl px-2 hover:bg-brand-tint"
      >
        <School className="shrink-0 text-brand" />
        <span className="flex-1">
          <span className="block text-base text-ink-soft">Sei il rappresentante?</span>
          <b className="text-brand">Crea una nuova classe</b>
        </span>
        <ArrowRight className="text-brand" />
      </Link>
    </div>
  );
}
