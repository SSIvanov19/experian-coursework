"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { resetDemoData } from "@/lib/session-store";

interface AppShellProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/", label: "Dashboard" },
  { href: "/cases/new", label: "New Case" },
  { href: "/network", label: "Network View" },
  { href: "/insights", label: "Demo Insights" },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleReset(): void {
    const confirmed = window.confirm(
      "Reset the current demo session? This clears user-created cases and restores seed data.",
    );

    if (!confirmed) {
      return;
    }

    resetDemoData();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-3 sm:px-5 sm:py-4 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Experian Prototype</p>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">E.Fraud</h1>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex w-full items-center justify-center rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 sm:w-auto"
            >
              Reset Demo Data
            </button>
          </div>
          <nav className="-mx-1 overflow-x-auto pb-1">
            <div className="flex min-w-max gap-2 px-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                      isActive
                        ? "border-blue-200 bg-blue-50 text-blue-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 pb-10 pt-6 sm:px-5 sm:pb-12 sm:pt-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
