import type { Level } from "@/lib/cefr";

export interface Resource {
  name: string;
  url: string;
  note: string;
}

/** Free, level-appropriate material for daily reading & listening practice. */
export const RESOURCES: Record<"reading" | "listening", Record<Level, Resource[]>> = {
  reading: {
    A1: [
      { name: "British Council – A1 reading", url: "https://learnenglish.britishcouncil.org/skills/reading/a1-reading", note: "บทอ่านสั้นพร้อมแบบฝึกหัด" },
      { name: "News in Levels – Level 1", url: "https://www.newsinlevels.com/level/level-1/", note: "ข่าวง่าย ๆ มีเสียงอ่าน" },
    ],
    A2: [
      { name: "British Council – A2 reading", url: "https://learnenglish.britishcouncil.org/skills/reading/a2-reading", note: "อีเมล ประกาศ บทความสั้น" },
      { name: "News in Levels – Level 2", url: "https://www.newsinlevels.com/level/level-2/", note: "ข่าวระดับ 2" },
      { name: "Breaking News English (Level 1–2)", url: "https://breakingnewsenglish.com/", note: "ข่าวเดียวกันหลายระดับ" },
    ],
    B1: [
      { name: "British Council – B1 reading", url: "https://learnenglish.britishcouncil.org/skills/reading/b1-reading", note: "บทความ B1 พร้อมคำถาม" },
      { name: "VOA Learning English", url: "https://learningenglish.voanews.com/", note: "ข่าวภาษาง่าย มีบทอ่านและเสียง" },
      { name: "News in Levels – Level 3", url: "https://www.newsinlevels.com/level/level-3/", note: "ข่าวระดับ 3" },
    ],
    B2: [
      { name: "British Council – B2 reading", url: "https://learnenglish.britishcouncil.org/skills/reading/b2-reading", note: "บทความ B2 พร้อมคำถาม" },
      { name: "BBC News – Technology / Business", url: "https://www.bbc.com/news", note: "อ่านข่าวจริง 1 ข่าว" },
      { name: "Breaking News English (Level 4–5)", url: "https://breakingnewsenglish.com/", note: "ข่าวระดับสูงพร้อมกิจกรรม" },
    ],
    C1: [
      { name: "British Council – C1 reading", url: "https://learnenglish.britishcouncil.org/skills/reading/c1-reading", note: "บทความ C1 พร้อมคำถาม" },
      { name: "The Guardian – The Long Read", url: "https://www.theguardian.com/news/series/the-long-read", note: "บทความยาวเชิงวิเคราะห์" },
      { name: "The Conversation", url: "https://theconversation.com/", note: "บทความจากนักวิชาการ" },
    ],
    C2: [
      { name: "The Guardian – The Long Read", url: "https://www.theguardian.com/news/series/the-long-read", note: "บทความยาวเชิงวิเคราะห์" },
      { name: "Aeon Essays", url: "https://aeon.co/essays", note: "เรียงความปรัชญา/วิทยาศาสตร์" },
      { name: "The Conversation", url: "https://theconversation.com/", note: "บทความจากนักวิชาการ" },
    ],
  },
  listening: {
    A1: [
      { name: "British Council – A1 listening", url: "https://learnenglish.britishcouncil.org/skills/listening/a1-listening", note: "บทสนทนาสั้นพร้อมสคริปต์" },
      { name: "News in Levels – Level 1 (video)", url: "https://www.newsinlevels.com/level/level-1/", note: "ฟังข่าวช้า ๆ" },
    ],
    A2: [
      { name: "British Council – A2 listening", url: "https://learnenglish.britishcouncil.org/skills/listening/a2-listening", note: "บทสนทนาชีวิตประจำวัน" },
      { name: "ESL-Lab (Easy)", url: "https://www.esl-lab.com/", note: "บทฟังแยกระดับพร้อมแบบทดสอบ" },
    ],
    B1: [
      { name: "British Council – B1 listening", url: "https://learnenglish.britishcouncil.org/skills/listening/b1-listening", note: "บทฟัง B1 พร้อมสคริปต์" },
      { name: "VOA Learning English (audio)", url: "https://learningenglish.voanews.com/", note: "ข่าวอ่านช้าพร้อม transcript" },
      { name: "BBC Learning English", url: "https://www.bbc.co.uk/learningenglish/", note: "6 Minute English" },
    ],
    B2: [
      { name: "British Council – B2 listening", url: "https://learnenglish.britishcouncil.org/skills/listening/b2-listening", note: "บทฟัง B2 พร้อมสคริปต์" },
      { name: "BBC Learning English – 6 Minute English", url: "https://www.bbc.co.uk/learningenglish/", note: "พอดแคสต์ 6 นาทีพร้อม transcript" },
      { name: "TED-Ed", url: "https://ed.ted.com/", note: "วิดีโอสั้นสอนเรื่องต่าง ๆ" },
    ],
    C1: [
      { name: "British Council – C1 listening", url: "https://learnenglish.britishcouncil.org/skills/listening/c1-listening", note: "บทฟัง C1 พร้อมสคริปต์" },
      { name: "TED Talks", url: "https://www.ted.com/talks", note: "เปิด subtitle ภาษาอังกฤษ" },
      { name: "BBC Radio 4 – podcasts", url: "https://www.bbc.co.uk/sounds/category/factual", note: "สารคดีเสียง" },
    ],
    C2: [
      { name: "BBC Radio 4 – In Our Time", url: "https://www.bbc.co.uk/programmes/b006qykl", note: "อภิปรายเชิงวิชาการ" },
      { name: "TED Talks (no subtitles)", url: "https://www.ted.com/talks", note: "ลองฟังโดยไม่เปิด subtitle" },
      { name: "The Economist podcasts", url: "https://www.economist.com/podcasts", note: "ข่าวเศรษฐกิจและการเมือง" },
    ],
  },
};
