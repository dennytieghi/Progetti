"use client";
import { Share2 } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "./CopyButton";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

export function SharePost({ text }: { text: string }) {
  return <Editor key={text} initial={text} />;
}

function Editor({ initial }: { initial: string }) {
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [fallback, setFallback] = useState(false);
  async function share() {
    setFallback(false);
    setBusy(true);
    try {
      if (!navigator.share || (navigator.canShare && !navigator.canShare({ text }))) {
        setFallback(true);
        return;
      }
      await navigator.share({ text });
    } catch (e) {
      if (!(e instanceof Error && e.name === "AbortError")) setFallback(true);
    } finally { setBusy(false); }
  }
  return <div className="space-y-3">
    <label className="block font-semibold">Anteprima modificabile
      <Textarea className="mt-2 text-base font-normal" value={text} rows={7}
        onChange={e => setText(e.target.value)} />
    </label>
    <p className="text-sm text-ink-soft">Controlla il testo e scegli i destinatari. Le modifiche valgono solo per questo messaggio.</p>
    <Button size="lg" type="button" disabled={busy || !text.trim()} onClick={share}>
      <Share2 size={20} /> Condividi
    </Button>
    {fallback && text.trim() && <div className="space-y-2">
      <p role="status">Menu di sistema non disponibile. Scegli un’app o copia il testo.</p>
      <div className="flex flex-wrap gap-2">
        <a className={buttonClasses("secondary")} target="_blank" rel="noopener noreferrer"
          href={"https://wa.me/?text=" + encodeURIComponent(text)}>WhatsApp</a>
        <a className={buttonClasses("secondary")} href={"mailto:?body=" + encodeURIComponent(text)}>Email</a>
      </div>
    </div>}
    {text.trim() && <CopyButton key={text} text={text} label="Copia testo" variant="secondary" />}
    {text !== initial && <Button variant="ghost" type="button" onClick={()=>setText(initial)}>Ripristina testo</Button>}
  </div>;
}
