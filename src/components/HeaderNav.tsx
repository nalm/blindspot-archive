"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Scale, ScanEye } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "URL · 글 점검", icon: ScanEye },
  { href: "/archive", label: "아카이브 (8)", icon: BookOpen },
  { href: "/reference", label: "헌법 · 쟁점 사전", icon: Scale },
];

export default function HeaderNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9d1c0] bg-[#f6f3ec]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="group flex items-baseline gap-3">
            <span className="font-editorial text-xl font-bold tracking-tight text-[#1a1917]">
              사각지대 검증실
            </span>
            <span className="hidden border-l border-[#cbc2b0] pl-3 font-mono text-[11px] uppercase tracking-widest text-[#6b6459] md:inline">
              Blindspot X-Ray
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/" || pathname === "/analyze"
                  : item.href === "/archive"
                    ? pathname.startsWith("/archive") ||
                      pathname.startsWith("/doc/")
                    : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    isActive
                      ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                      : "border-[#d8d0bf] bg-[#fdfbf7] text-[#3d3932] hover:border-[#8e8575] hover:bg-[#efeae0]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
