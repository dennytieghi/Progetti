"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Inbox,
  MessageSquarePlus,
  CalendarDays,
  ChevronDown,
  Settings,
  UserRound,
  Wallet,
} from "lucide-react";
import { it } from "@/lib/i18n/it";
import { FEATURES } from "@/lib/features";
import { cn } from "@/lib/cn";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  badge?: number;
}

function iniziali(nome: string): string {
  const parti = nome.trim().split(/\s+/).filter(Boolean);
  const lettere = parti.slice(0, 2).map((p) => p[0]!.toUpperCase());
  return lettere.join("") || "?";
}

export function AppHeader({
  classCode,
  className,
  displayName,
  isRepresentative,
  openRequestsCount = 0,
  pendingDeclarationsCount = 0,
}: {
  classCode: string;
  className: string;
  displayName: string;
  isRepresentative: boolean;
  openRequestsCount?: number;
  pendingDeclarationsCount?: number;
}) {
  const base = `/c/${classCode}`;
  const pathname = usePathname();

  const items: NavItem[] = isRepresentative
    ? [
        { href: base, label: it.bacheca.titolo, icon: Home },

        ...(FEATURES.richieste
          ? [
              {
                href: `${base}/richieste`,
                label: it.richieste.titoloRep,
                icon: Inbox,
                badge: openRequestsCount,
              },
            ]
          : []),
        {
          href: `${base}/cassa`,
          label: it.cassa.titolo,
          icon: Wallet,
          badge: pendingDeclarationsCount,
        },
        { href: `${base}/impostazioni`, label: "Gestisci", icon: Settings },
      ]
    : [
        { href: base, label: it.bacheca.titolo, icon: Home },
        ...(FEATURES.richieste
          ? [
              {
                href: `${base}/invia-richiesta`,
                label: it.richieste.titoloGenitore,
                icon: MessageSquarePlus,
              },
            ]
          : []),
        { href: `${base}/cassa`, label: it.cassa.titolo, icon: Wallet },
        { href: "/account", label: "Profilo", icon: UserRound },
      ];

  items.splice(1, 0, { href: base + "/calendario", label: "Agenda", icon: CalendarDays });
  // La bacheca è attiva anche sul dettaglio di un post (/p/...).
  function isActive(href: string): boolean {
    if (href === base)
      return (
        pathname === base ||
        pathname.startsWith(base + "/nuovo") ||
        pathname.startsWith(`${base}/p/`)
      );
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const ruolo = isRepresentative ? it.header.ruoloRappresentante : it.header.ruoloGenitore;

  return (
    <>
      {/* Sidebar da md in su */}
      <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col self-start border-r border-hairline bg-paper px-4 py-6 md:flex">
        <p className="font-display text-[20px] font-bold text-brand">{it.app.name}</p>
        {/* -my-2 compensa l'altezza extra del target tocco (min-h-12 = 48px), così lo spazio nella sidebar resta quasi invariato */}
        <Link
          href="/classi"
          className="-my-2 flex min-h-12 items-center text-[15px] leading-snug text-ink-faint underline-offset-4 hover:text-ink hover:underline"
        >
          {className}
        </Link>
        <ul className="flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-2.5 rounded-full px-3.5 py-2 text-[16px] transition-colors",
                    active
                      ? "bg-brand font-semibold text-white"
                      : "text-ink-soft hover:bg-paper-hover hover:text-ink",
                  )}
                >
                  <item.icon className="size-5 shrink-0" aria-hidden />
                  {item.label}
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="ml-auto rounded-full bg-urgente px-2 py-px text-[14px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 flex items-center gap-2.5 border-t border-hairline pt-4">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-[14px] font-bold text-white"
          >
            {iniziali(displayName)}
          </span>
          <span className="min-w-0 text-[15px] leading-snug text-ink-faint">
            <b className="block truncate text-[16px] font-semibold text-ink">{displayName}</b>
            {ruolo}
          </span>
        </div>
      </aside>

      <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-hairline bg-white px-4 py-2 md:hidden">
        <Link
          href="/classi"
          className="flex min-h-12 min-w-0 items-center gap-2 font-semibold"
          aria-label={className + " · Cambia classe"}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand font-display font-bold text-white">
            Ch
          </span>
          <span className="truncate">{className}</span>
          <ChevronDown size={20} className="shrink-0" aria-hidden />
        </Link>
        {isRepresentative && (
          <Link
            href="/account"
            className="grid size-12 shrink-0 place-items-center text-brand"
            aria-label="Profilo"
          >
            <UserRound />
          </Link>
        )}
      </header>
      <nav
        aria-label="Classe"
        className="no-print fixed inset-x-0 bottom-0 z-40 flex border-t border-hairline bg-paper pt-1.5 pb-[calc(.375rem+env(safe-area-inset-bottom))] md:hidden"
      >
        {items.map(({ href, label, icon: Icon, badge }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className="flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[clamp(14px,4vw,16px)] font-medium text-ink-soft aria-[current=page]:font-bold aria-[current=page]:text-brand"
          >
            <span
              className={cn("relative rounded-full px-4 py-1", isActive(href) && "bg-brand-tint")}
            >
              <Icon size={22} aria-hidden />
              {!!badge && (
                <span className="absolute -right-2 -top-1 rounded-full bg-danger px-1.5 text-sm text-white">
                  {badge}
                </span>
              )}
            </span>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
