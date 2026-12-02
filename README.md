# LexiLadder

ระบบเรียนภาษาอังกฤษส่วนตัวตามกรอบ **CEFR (A1–C2)** พร้อมคะแนน **IELTS โดยประมาณ**
มีแบบทดสอบวัดระดับ แผนรายวัน 4 สัปดาห์ และการวัดผลต่อเนื่อง ล็อกอินได้เฉพาะเจ้าของ (Google)

**Stack:** Next.js 16 · Supabase (Auth + Postgres) · Vercel · Claude API (ตรวจ Writing/Speaking ถ้าเปิดใช้)

## ระบบทำงานอย่างไร

| ส่วน | รายละเอียด |
|---|---|
| Placement test | Grammar & Vocab 24 ข้อ, Reading 6 บท, Listening 6 คลิป (A1→C2), Writing 1 ชิ้น, Speaking 1 ชิ้น + checklist |
| คิดคะแนน | ผลรวมความแม่นยำต่อระดับหลังหักผลการเดา → ladder score 0–6 → CEFR → IELTS band (ประมาณ) |
| แผนรายวัน | รอบละ 28 วัน ฝึกที่ระดับ i+1 ของแต่ละทักษะ คำใหม่วันละ 8 คำ (spaced repetition) ไวยากรณ์ 2 หัวข้อ/สัปดาห์ |
| วัดผล | Checkpoint วันที่ 6 ของทุกสัปดาห์ และสอบวัดระดับใหม่วันที่ 27 ของรอบ แล้วปรับแผนอัตโนมัติ |
| จุดอ่อน | ทักษะที่คะแนนต่ำสุดได้แบบฝึกเพิ่มในวันที่ 2 และ 4 |
| AI examiner | ถ้าตั้ง `ANTHROPIC_API_KEY` งานเขียน/พูดจะถูกประเมินตามเกณฑ์ CEFR + IELTS พร้อมจุดแก้ไข |

## ติดตั้ง

### 1. Supabase
1. สร้างโปรเจกต์ที่ [supabase.com](https://supabase.com) (หรือ Vercel → Storage → Supabase ซึ่งจะใส่ env ให้อัตโนมัติ)
2. **SQL Editor** → วางไฟล์ [`supabase/schema.sql`](supabase/schema.sql) → แก้ `owner@example.com` เป็น Gmail ของคุณ (2 จุด) → Run
3. **Authentication → Sign In / Providers → Google** → เปิดใช้ แล้วใส่ Client ID / Secret จากข้อ 2
4. **Authentication → URL Configuration**
   - Site URL: `https://<your-app>.vercel.app`
   - Redirect URLs: `https://<your-app>.vercel.app/auth/callback` และ `http://localhost:3000/auth/callback`

### 2. Google OAuth client
1. [Google Cloud Console](https://console.cloud.google.com/apis/credentials) → Create credentials → OAuth client ID → Web application
2. Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. นำ Client ID / Secret ไปใส่ใน Supabase (ข้อ 1.3)

### 3. Environment variables (Vercel → Settings → Environment Variables)

| ชื่อ | ค่า |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL ของ Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key |
| `ALLOWED_EMAIL` | Gmail ของเจ้าของ (ต้องตรงกับใน `schema.sql`) |
| `ANTHROPIC_API_KEY` | (ไม่บังคับ) เปิดการตรวจ Writing/Speaking ด้วย AI |

### 4. Deploy
```bash
npx vercel login
npx vercel --prod
```

## พัฒนาบนเครื่อง
```bash
npm install
npm run dev
```
ถ้าไม่มีไฟล์ `.env.local` ระบบจะรันใน **local mode**: ไม่ต้องล็อกอิน และเก็บข้อมูลไว้ที่ `.data/db.json` (ใช้ตอน dev เท่านั้น ไม่ทำงานใน production)

## ความปลอดภัย
- `src/proxy.ts` ตรวจ session ของ Supabase ทุก request และยอมให้เข้าได้เฉพาะ `ALLOWED_EMAIL`
- `/auth/callback` sign out บัญชีอื่นทันที
- ตาราง `kv` เปิด Row Level Security ให้อ่าน/เขียนได้เฉพาะ user id ของตัวเองที่ล็อกอินด้วยอีเมลเจ้าของ
