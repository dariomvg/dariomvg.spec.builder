import Link from "next/link";
import { FileText, LogOut } from "lucide-react";
import { logout } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { navbarConfig } from "@/lib/config";

export async function Navbar() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isAuthenticated = Boolean(data?.claims);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <nav
        aria-label={navbarConfig.ariaLabel}
        className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4"
      >
        <Link
          href={navbarConfig.href}
          className="flex items-center gap-2 rounded-md font-heading text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FileText className="size-5 text-primary" aria-hidden="true" />
          <span>{navbarConfig.brand}</span>
        </Link>

        {isAuthenticated && (
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm">
              <LogOut aria-hidden="true" />
              {navbarConfig.logout}
            </Button>
          </form>
        )}
      </nav>
    </header>
  );
}