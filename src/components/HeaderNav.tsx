"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LogOut, Scale, ScanEye } from "lucide-react";
import { GoogleLogoIcon, useAuth } from "@/components/AuthProvider";

const NAV_ITEMS = [
  { href: "/", label: "URL · 글 점검", mobileLabel: "URL 점검", icon: ScanEye },
  { href: "/archive", label: "아카이브 (12)", mobileLabel: "아카이브", icon: BookOpen },
  { href: "/reference", label: "헌법 · 쟁점 사전", mobileLabel: "헌법 사전", icon: Scale },
];

export default function HeaderNav() {
  const pathname = usePathname();
  const { user, loading, logout, startGoogleLogin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9d1c0] bg-[#f6f3ec]/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2.5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="group flex items-baseline gap-3">
              <span className="font-editorial text-xl font-bold tracking-tight text-[#1a1917] sm:text-2xl">
                사각지대 검증실
              </span>
              <span className="hidden border-l border-[#cbc2b0] pl-3 font-mono text-xs uppercase tracking-widest text-[#6b6459] md:inline">
                Blindspot X-Ray
              </span>
            </Link>

            {/* Mobile compact auth button */}
            <div className="sm:hidden">
              {!loading &&
                (user ? (
                  <button
                    type="button"
                    onClick={() => void logout()}
                    title={`${user.email} 로그아웃`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#cfc7b6] bg-[#fdfbf7] px-2.5 py-1.5 text-xs font-semibold text-[#3d3932] hover:bg-[#efeae0]"
                  >
                    <span className="max-w-[72px] truncate">{user.name}</span>
                    <LogOut className="h-3.5 w-3.5 text-[#756e62]" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startGoogleLogin(pathname || "/")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm border border-[#c7bfb0] bg-[#ffffff] px-2.5 py-1.5 text-xs font-semibold text-[#1a1917] shadow-2xs hover:bg-[#f5f2eb]"
                  >
                    <GoogleLogoIcon className="h-3.5 w-3.5" />
                    <span>로그인</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <nav className="grid flex-1 grid-cols-3 gap-1.5 sm:flex sm:flex-none sm:items-center sm:gap-2">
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
                    className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-2 text-xs font-semibold transition-colors sm:px-3.5 sm:py-2 sm:text-sm ${
                      isActive
                        ? "border-[#1a1917] bg-[#1a1917] text-[#fdfbf7]"
                        : "border-[#d8d0bf] bg-[#fdfbf7] text-[#3d3932] hover:border-[#8e8575] hover:bg-[#efeae0]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                    <span className="sm:hidden">{item.mobileLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Desktop auth button */}
            <div className="hidden border-l border-[#d8d0bf] pl-2.5 sm:flex sm:items-center">
              {loading ? (
                <div className="h-9 w-24 animate-pulse rounded-sm bg-[#e9e3d5]" />
              ) : user ? (
                <div className="inline-flex items-center gap-2 rounded-sm border border-[#d8d0bf] bg-[#fdfbf7] py-1 pr-1.5 pl-2.5">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full border border-[#d6cebc]"
                    />
                  ) : (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#243b53] text-xs font-bold text-[#fdfbf7]">
                      {user.name.slice(0, 1)}
                    </span>
                  )}
                  <span
                    className="max-w-[96px] truncate text-xs font-semibold text-[#1a1917]"
                    title={user.email}
                  >
                    {user.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    title="로그아웃"
                    className="inline-flex cursor-pointer items-center gap-1 rounded-sm px-2 py-1 text-xs font-semibold text-[#6e675c] transition-colors hover:bg-[#efeae0] hover:text-[#9b3d26]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">로그아웃</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => startGoogleLogin(pathname || "/")}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-[#c7bfb0] bg-[#ffffff] px-3 py-2 text-xs font-semibold text-[#1a1917] shadow-2xs transition-colors hover:border-[#8e8575] hover:bg-[#faf8f3] sm:text-sm"
                >
                  <GoogleLogoIcon className="h-4 w-4 shrink-0" />
                  <span>Google 로그인</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
