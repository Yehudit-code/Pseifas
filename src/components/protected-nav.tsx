"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { logout } from "@/features/auth/actions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/dashboard", label: "לוח שידוכים" },
  { href: "/candidates", label: "מועמדים" },
] as const;

export function ProtectedNav({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link
          href="/dashboard"
          className="font-heading text-xl font-semibold tracking-tight"
        >
          פסיפס
        </Link>
        <nav
          aria-label="ניווט ראשי"
          className="order-3 flex w-full gap-1 sm:order-none sm:w-auto"
        >
          {LINKS.map((link) => {
            const active =
              pathname === link.href ||
              pathname.startsWith(`${link.href}/`) ||
              (link.href === "/dashboard" && pathname.startsWith("/proposals"));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex min-w-0 items-center gap-2">
          {email ? (
            <span
              dir="ltr"
              title={email}
              className="max-w-36 truncate text-sm text-muted-foreground sm:max-w-56"
            >
              {email}
            </span>
          ) : null}
          <form action={logout}>
            <Button type="submit" variant="outline">
              התנתקות
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
