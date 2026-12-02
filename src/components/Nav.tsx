import Link from "next/link";
import { LOCAL_MODE } from "@/lib/db";

const LINKS = [
  { href: "/", label: "วันนี้" },
  { href: "/plan", label: "แผน" },
  { href: "/listen", label: "ฝึกฟัง" },
  { href: "/vocab", label: "คำศัพท์" },
  { href: "/progress", label: "ผลลัพธ์" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <LogoMark />
          <span>
            Lexi<span className="text-brand">Ladder</span>
          </span>
        </Link>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-2.5 py-1.5 font-medium text-muted hover:bg-white hover:text-ink">
              {l.label}
            </Link>
          ))}
          {!LOCAL_MODE && (
            <form action="/auth/signout" method="post">
              <button className="rounded-lg px-2.5 py-1.5 font-medium text-muted hover:bg-white hover:text-ink" title="Sign out">
                ออก
              </button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}

export function LogoMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="14" fill="#4338ca" />
      <path d="M22 12v40M42 12v40" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M22 44h20M22 32h20" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".55" />
      <path d="M22 20h20" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
