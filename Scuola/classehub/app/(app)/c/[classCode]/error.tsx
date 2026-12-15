"use client";

export default function ClassError({ reset }: { reset: () => void }) {
  return (
    <section role="alert" className="space-y-4 p-6">
      <h2 className="text-xl font-bold">Dati della classe non disponibili</h2>
      <p>Non è stato possibile caricare la pagina. Riprova tra poco.</p>
      <button className="rounded-lg bg-brand px-5 py-3 text-white"
        onClick={() => reset()}>Riprova</button>
    </section>
  );
}
