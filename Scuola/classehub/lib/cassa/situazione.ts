export function situazione(saldo: number, movimenti: boolean, attesa: number) {
  const debito = Math.max(0, -saldo);
  return {
    titolo: !movimenti
      ? "Nessun movimento"
      : saldo < 0
        ? "Da versare"
        : saldo > 0
          ? "Credito disponibile"
          : "In pari",
    suggerito: Math.max(0, debito - attesa),
    coperto: debito > 0 && attesa >= debito,
  };
}
