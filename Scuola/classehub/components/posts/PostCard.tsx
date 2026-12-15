import Link from "next/link";
import { ArrowRight, Pin } from "lucide-react";
import { POST_TYPE_STYLE } from "./type-style";
import { it } from "@/lib/i18n/it";
import { formatShortDateIt } from "@/lib/format-date";
import type { PostRow } from "@/lib/db/types";
import type { Stato } from "@/lib/agenda";
import { giornoItaliano, aggiungiGiorni } from "@/lib/calendario/calendario";

export function PostCard({
  post,
  classCode,
  poll,
  nuovo,
  primary,
}: {
  post: PostRow;
  classCode: string;
  poll?: Stato;
  nuovo?: boolean;
  primary?: boolean;
}) {
  const style = POST_TYPE_STYLE[post.type],
    Icon = style.icon;
  const oggi = giornoItaliano(new Date().toISOString());
  const fine = poll ? giornoItaliano(poll.fine) : post.due_date?.slice(0, 10);
  const data =
    fine === oggi
      ? "oggi"
      : fine === aggiungiGiorni(oggi, 1)
        ? "domani"
        : fine
          ? formatShortDateIt(fine)
          : "";
  const vota = poll?.stato === "Vota";
  return (
    <Link
      href={`/c/${classCode}/p/${post.slug}`}
      className={
        "block rounded-[19px] border border-hairline bg-white p-4 transition-colors " + style.hover
      }
    >
      <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
        <span
          className={
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 " +
            style.pinBox +
            " " +
            style.pinText
          }
        >
          <Icon size={17} aria-hidden />
          {it.postTypes[post.type]}
        </span>
        {post.pinned && (
          <span className="inline-flex items-center gap-1 text-warning">
            <Pin size={16} />
            In evidenza
          </span>
        )}
        {nuovo && <span className="text-brand">Nuovo</span>}
        <span className="ml-auto font-medium text-ink-soft">
          {post.archived
            ? "Archiviato"
            : fine && fine >= oggi && poll?.stato !== "Chiuso"
              ? "Entro " + data
              : fine
                ? data
                : formatShortDateIt(post.created_at)}
        </span>
      </span>
      <span className="mt-2 block font-display text-[22px] font-bold leading-tight tracking-tight [overflow-wrap:anywhere]">
        {post.title}
      </span>
      {post.body && (
        <span className="mt-1 line-clamp-2 text-ink-soft [overflow-wrap:anywhere]">
          {post.body}
        </span>
      )}
      {poll && (
        <span
          className={
            vota && primary
              ? "mt-4 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand font-semibold text-white"
              : "mt-2 flex items-center gap-2 text-base font-semibold text-brand"
          }
        >
          {vota ? "Vota ora" : poll.stato}
          <ArrowRight size={19} aria-hidden />
        </span>
      )}
    </Link>
  );
}
