import { LogoMark } from "@/components/Nav";
import { GoogleButton } from "./GoogleButton";

const ERRORS: Record<string, string> = {
  denied: "บัญชีนี้ไม่ได้รับอนุญาต ระบบนี้ใช้ได้เฉพาะเจ้าของเท่านั้น",
  exchange: "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง",
  missing_code: "เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm text-center">
        <div className="mb-6 flex justify-center">
          <LogoMark size={56} />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Lexi<span className="text-brand">Ladder</span>
        </h1>
        <p className="mt-2 text-sm text-muted">ไต่บันไดภาษาอังกฤษทีละขั้น A1 → C2 พร้อมแผนรายวันและผลประเมินแบบ CEFR / IELTS</p>
        {error && (
          <div className="mt-6 rounded-xl bg-bad-soft px-4 py-3 text-sm text-bad">{ERRORS[error] ?? ERRORS.exchange}</div>
        )}
        <div className="mt-8">
          <GoogleButton />
        </div>
        <p className="mt-6 text-xs text-muted">Private · owner only</p>
      </div>
    </main>
  );
}
