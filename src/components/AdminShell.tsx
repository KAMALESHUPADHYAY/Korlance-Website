"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Settings,
} from "lucide-react";
import { KorlanceLogo } from "./KorlanceLogo";

export function AdminShell({
  children,
  adminEmail,
}: {
  children: React.ReactNode;
  adminEmail?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems = [
    { href: "/admin", label: "Registrations & Stats", icon: LayoutDashboard },
    { href: "/admin/settings", label: "Pricing, Batches & Stipend", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f4f6fb]">
      {/* Navy Sidebar */}
      <aside className="w-full lg:w-68 bg-[#0b1633] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="border-b border-slate-800 px-6 py-5">
            <KorlanceLogo size={36} lightText subtitle="Admin Console" />
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "korlance-gradient text-white shadow-md"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800/70 hover:text-white"
            >
              <ExternalLink className="h-4 w-4" />
              View Public Site
            </Link>
          </nav>
        </div>

        <div className="border-t border-slate-800 p-4">
          {adminEmail ? (
            <div className="mb-3 truncate px-2 text-xs text-slate-400">
              Signed in as <span className="font-semibold text-slate-200">{adminEmail}</span>
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">{children}</main>
    </div>
  );
}
