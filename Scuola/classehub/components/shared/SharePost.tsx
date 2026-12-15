"use client";
import { Share2 } from "lucide-react";
import { useState, useEffect } from "react";
import { CopyButton } from "./CopyButton";
import { Button } from "@/components/ui/Button";
export function SharePost({ text }: { text: string }) {
  const [supported, setSupported] = useState(false);
  useEffect(() => setSupported(typeof navigator.share === "function"), []);
  return (
    <div className="space-y-2">
      {supported && (
        <Button
          size="lg"
          type="button"
          onClick={async () => {
            try {
              await navigator.share({ text });
            } catch (e) {
              if (!(e instanceof Error && e.name === "AbortError")) setSupported(false);
            }
          }}
        >
          <Share2 size={20} />
          Condividi
        </Button>
      )}
      <CopyButton text={text} variant={supported ? "secondary" : "primary"} />
    </div>
  );
}
