"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { regradeGate } from "@/app/actions";

export function Regrade({ attemptId }: { attemptId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const run = () =>
    start(async () => {
      setError("");
      const r = await regradeGate(attemptId);
      if (r.error) setError(r.error);
      else router.refresh();
    });
  return (
    <div className="space-y-2">
      <button type="button" onClick={run} disabled={pending} className="btn-primary">
        {pending ? "กำลังตรวจ… อาจใช้เวลาสักครู่" : "ตรวจอีกครั้ง"}
      </button>
      {error && <p className="text-sm text-bad">{error}</p>}
    </div>
  );
}
