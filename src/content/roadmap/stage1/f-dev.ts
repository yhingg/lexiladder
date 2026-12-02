import type { GateForm } from "../types";

// TEMPORARY dev-only gate form for testing the gate UI against units s1u01–s1u03. Deleted in Task 10.
export const form: GateForm = {
  id: "s1f9",
  stage: 1,
  listening: {
    dialogue: {
      title: "A new visitor",
      th: "ผู้มาเยือนคนใหม่",
      lines: [
        { who: "A", en: "Good morning. I'm Anna from the vendor.", th: "" },
        { who: "B", en: "Hi Anna. I'm Niran, the site engineer. Nice to meet you.", th: "" },
        { who: "A", en: "Nice to meet you too. Is the meeting at ten?", th: "" },
        { who: "B", en: "Sorry, could you say that again?", th: "" },
        { who: "A", en: "Is the meeting at ten o'clock?", th: "" },
        { who: "B", en: "No, it's at eleven thirty, on Tuesday.", th: "" },
        { who: "A", en: "OK. What's your phone number?", th: "" },
        { who: "B", en: "It's 081 234 5678.", th: "" },
      ],
    },
    questions: [
      { q: "Anna ทำงานที่ไหน", options: ["vendor", "ไซต์งาน", "ธนาคาร", "โรงแรม"], unit: "s1u01" },
      { q: "Niran ทำงานตำแหน่งอะไร", options: ["site engineer", "project manager", "driver", "receptionist"], unit: "s1u01" },
      { q: "Niran ขอให้ Anna ทำอะไร", options: ["พูดอีกครั้ง", "พูดช้าลง", "สะกดชื่อ", "โทรกลับ"], unit: "s1u02" },
      { q: "ประชุมกี่โมง", options: ["11:30", "10:00", "10:30", "11:00"], unit: "s1u03" },
      { q: "ประชุมวันไหน", options: ["วันอังคาร", "วันพฤหัสบดี", "วันจันทร์", "วันศุกร์"], unit: "s1u03" },
    ],
    dictation: [
      { audio: "Could you say that again, please?", unit: "s1u02" },
      { audio: "The meeting is on Tuesday.", unit: "s1u03" },
    ],
  },
  reading: {
    text: "Hi Niran,\nMy name is Anna. I'm from the cooling vendor. I'm in Bangkok this week. Can we meet on Wednesday at two o'clock? My number is 089 555 1234. Please call me if the time is not OK.\nThanks,\nAnna",
    questions: [
      { q: "Anna มาจากบริษัทแบบไหน", options: ["vendor ระบบทำความเย็น", "ผู้รับเหมาไฟฟ้า", "ธนาคาร", "บริษัทขนส่ง"], unit: "s1u01" },
      { q: "Anna อยากพบวันไหน", options: ["วันพุธ", "วันอังคาร", "วันพฤหัสบดี", "วันศุกร์"], unit: "s1u03" },
      { q: "เวลานัดคือกี่โมง", options: ["14:00", "12:00", "10:00", "16:00"], unit: "s1u03" },
      { q: "ถ้าเวลาไม่สะดวก Niran ควรทำอะไร", options: ["โทรหา Anna", "ส่งอีเมลหาหัวหน้า", "มาตามเวลาเดิม", "ไม่ต้องทำอะไร"], unit: "s1u02" },
    ],
  },
  use: [
    { q: "I ___ a site engineer.", options: ["am", "is", "are", "be"], unit: "s1u01" },
    { q: "___ name is Niran.", options: ["My", "I", "Me", "Mine"], unit: "s1u01" },
    { q: "She ___ from Chiang Mai.", options: ["is", "am", "are", "be"], unit: "s1u01" },
    { q: "___ you speak more slowly, please?", options: ["Could", "Do", "Are", "Is"], unit: "s1u02" },
    { q: "Sorry, could you ___ that again?", options: ["say", "says", "saying", "to say"], unit: "s1u02" },
    { q: "The meeting is ___ Monday.", options: ["on", "at", "in", "to"], unit: "s1u03" },
    { q: "The call is ___ nine o'clock.", options: ["at", "on", "in", "for"], unit: "s1u03" },
    { q: "The project ends ___ March.", options: ["in", "on", "at", "to"], unit: "s1u03" },
  ],
  writing: {
    kind: "writing",
    text: "Write a short email to a new vendor. Introduce yourself and ask for a meeting on a day and time.",
    th: "เขียนอีเมลสั้นถึง vendor ใหม่ แนะนำตัว และขอนัดประชุม บอกวันและเวลา",
    checklist: ["ทักทายและบอกชื่อ", "บอกตำแหน่งงาน", "ขอนัดประชุม (Can we meet…?)", "บอกวันและเวลา"],
  },
  speaking: {
    kind: "speaking",
    text: "Introduce yourself to a new team: your name, your job, and the best time to call you.",
    th: "แนะนำตัวกับทีมใหม่ ชื่อ งานที่ทำ และเวลาที่สะดวกให้โทรหา",
    checklist: ["บอกชื่อ", "บอกงานที่ทำ", "บอกเวลาที่สะดวก"],
  },
};
