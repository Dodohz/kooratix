// رأس الصفحة (Header)
import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-primary-light">كورة</span>
          <span className="text-xl font-bold text-white">لايف</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-slate-400">
          <Link href="/" className="hover:text-white">
            المباريات
          </Link>
        </nav>
      </div>
    </header>
  );
}
