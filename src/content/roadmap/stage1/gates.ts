import type { GateForm } from "../types";

// Three parallel Stage 1 gate forms. Each covers all 10 units, with no shared items between forms.

const s1f1: GateForm = {
  id: "s1f1",
  stage: 1,
  listening: {
    dialogue: {
      title: "A delivery call",
      th: "โทรนัดส่งของ",
      lines: [
        { who: "A", en: "Hello, this is Kate from Cool Air Systems.", th: "สวัสดีค่ะ เคทจากบริษัท Cool Air Systems ค่ะ" },
        { who: "B", en: "Hi Kate. I'm Somchai, the site manager. How can I help?", th: "สวัสดีครับเคท ผมสมชาย ผู้จัดการไซต์งาน มีอะไรให้ช่วยครับ" },
        { who: "A", en: "I'm calling about the chiller delivery. Are you free on Thursday?", th: "โทรมาเรื่องส่งเครื่องทำน้ำเย็นค่ะ วันพฤหัสบดีว่างไหมคะ" },
        { who: "B", en: "Sorry, could you say that again? The line is bad.", th: "ขอโทษครับ พูดอีกครั้งได้ไหมครับ สัญญาณไม่ดี" },
        { who: "A", en: "The chiller delivery. Can we deliver on Thursday?", th: "เรื่องส่งเครื่องทำน้ำเย็นค่ะ ส่งวันพฤหัสบดีได้ไหมคะ" },
        { who: "B", en: "Thursday is fine. Please come at eight thirty.", th: "วันพฤหัสบดีได้ครับ มาแปดโมงครึ่งนะครับ" },
        { who: "A", en: "OK. Where is the loading dock?", th: "ได้ค่ะ จุดขนถ่ายสินค้าอยู่ที่ไหนคะ" },
        { who: "B", en: "It's behind the main building, next to the generator room.", th: "อยู่หลังอาคารหลัก ข้างห้องเครื่องปั่นไฟครับ" },
        { who: "A", en: "Great. Can you sign the delivery note on Thursday?", th: "ดีค่ะ วันพฤหัสบดีช่วยเซ็นใบส่งของได้ไหมคะ" },
        { who: "B", en: "Sure. Please send me the delivery note today.", th: "ได้ครับ ส่งใบส่งของมาให้ผมวันนี้เลยนะครับ" },
      ],
    },
    questions: [
      { q: "Kate ทำงานที่ไหน", options: ["บริษัท vendor ระบบทำความเย็น", "ไซต์งาน", "บริษัทขนส่ง", "ทีมของลูกค้า"], unit: "s1u06" },
      { q: "Somchai ทำงานตำแหน่งอะไร", options: ["ผู้จัดการไซต์งาน", "วิศวกรไฟฟ้า", "คนขับรถ", "ผู้จัดการโครงการ"], unit: "s1u01" },
      { q: "ทำไม Somchai ขอให้พูดอีกครั้ง", options: ["สัญญาณโทรศัพท์ไม่ดี", "เขาไม่ว่าง", "เขาไม่รู้จัก Kate", "เขาอยู่ในประชุม"], unit: "s1u02" },
      { q: "นัดส่งของวันไหน กี่โมง", options: ["วันพฤหัสบดี 8:30", "วันอังคาร 8:30", "วันพฤหัสบดี 8:00", "วันพฤหัสบดี 9:30"], unit: "s1u07" },
      { q: "จุดขนถ่ายสินค้าอยู่ตรงไหน", options: ["หลังอาคารหลัก ข้างห้องเครื่องปั่นไฟ", "หน้าอาคารหลัก", "ข้างประตูทางเข้า", "ชั้นสองของอาคารหลัก"], unit: "s1u05" },
      { q: "Somchai ขอให้ Kate ทำอะไรวันนี้", options: ["ส่งใบส่งของมาให้", "โทรกลับ", "มาที่ไซต์งาน", "เซ็นใบส่งของ"], unit: "s1u08" },
    ],
    dictation: [
      { audio: "Please come at eight thirty.", unit: "s1u03" },
      { audio: "It's behind the main building.", unit: "s1u05" },
    ],
  },
  reading: {
    text: "Subject: Site visit on Monday\n\nDear Somchai,\n\nI'm writing to confirm my visit on Monday, 14 March, at ten o'clock. I have two engineers with me. We want to check the server room and the cooling system. Can we start in the meeting room on the first floor? Please find the visitor list attached. Please let me know if the time is OK.\n\nThanks for your help.\nBest regards,\nKate",
    questions: [
      { q: "Kate เขียนอีเมลมาเพื่ออะไร", options: ["ยืนยันการมาเยี่ยมไซต์งาน", "ยกเลิกการมาเยี่ยม", "ขอเลื่อนวันมาเยี่ยม", "ส่งรายงาน"], unit: "s1u10" },
      { q: "Kate จะมาเมื่อไหร่", options: ["วันจันทร์ 10:00", "วันจันทร์ 14:00", "วันพฤหัสบดี 10:00", "วันจันทร์ 12:00"], unit: "s1u03" },
      { q: "Kate มากับใคร", options: ["วิศวกร 2 คน", "ผู้จัดการไซต์งาน", "คนขับรถ 2 คน", "ทีมไอทีของลูกค้า"], unit: "s1u06" },
      { q: "Kate อยากเริ่มที่ไหน", options: ["ห้องประชุมชั้นหนึ่ง", "ห้องเซิร์ฟเวอร์", "ห้องประชุมชั้นสอง", "ห้องรักษาความปลอดภัย"], unit: "s1u05" },
      { q: "อะไรอยู่ในไฟล์แนบ", options: ["รายชื่อผู้มาเยี่ยม", "แบบงาน", "ตารางงาน", "ใบส่งของ"], unit: "s1u10" },
    ],
  },
  use: [
    { q: "My name ___ Somchai.", options: ["is", "am", "are", "be"], unit: "s1u01" },
    { q: "Sorry, ___ you speak more slowly?", options: ["could", "do", "are", "is"], unit: "s1u02" },
    { q: "The delivery is ___ Friday.", options: ["on", "at", "in", "to"], unit: "s1u03" },
    { q: "He usually ___ work at eight.", options: ["starts", "start", "starting", "is start"], unit: "s1u04" },
    { q: "There ___ three meeting rooms on this floor.", options: ["are", "is", "be", "has"], unit: "s1u05" },
    { q: "She ___ a team of ten engineers.", options: ["has", "have", "is", "are"], unit: "s1u06" },
    { q: "Sorry, I ___ meet on Monday. How about Tuesday?", options: ["can't", "doesn't", "isn't", "not"], unit: "s1u07" },
    { q: "Please ___ the visitor form.", options: ["sign", "signs", "signing", "to sign"], unit: "s1u08" },
    { q: "The truck ___ late yesterday.", options: ["was", "were", "is", "be"], unit: "s1u09" },
    { q: "Please find the report ___.", options: ["attached", "attach", "attaching", "to attach"], unit: "s1u10" },
  ],
  writing: {
    kind: "writing",
    text: "Write an email (30–50 words) to a vendor. Say who you are, confirm a delivery day and time, and ask them to tell you if there is a problem.",
    th: "เขียนอีเมล (30–50 คำ) ถึง vendor บอกว่าคุณเป็นใคร ยืนยันวันและเวลาส่งของ และขอให้แจ้งถ้ามีปัญหา",
    checklist: ["คำขึ้นต้น Dear… และบอกว่าคุณเป็นใคร", "ยืนยันวันและเวลาส่งของ", "ขอให้แจ้งถ้ามีปัญหา (Please let me know if…)", "ลงท้าย Best regards + ชื่อ"],
  },
  speaking: {
    kind: "speaking",
    text: "Give a 1-minute self-introduction: your name, your job, your company or project, and two things you do every day.",
    th: "แนะนำตัว 1 นาที: ชื่อ งานที่ทำ บริษัทหรือโครงการ และสิ่งที่ทำทุกวัน 2 อย่าง",
    checklist: ["บอกชื่อและตำแหน่งงาน", "บอกบริษัทหรือโครงการ", "เล่าสิ่งที่ทำทุกวัน 2 อย่าง", "พูดให้ได้ประมาณ 1 นาที"],
  },
};

const s1f2: GateForm = {
  id: "s1f2",
  stage: 1,
  listening: {
    dialogue: {
      title: "First day on site",
      th: "วันแรกที่ไซต์งาน",
      lines: [
        { who: "A", en: "Good morning. I'm Mia Tan, the new engineer from the client.", th: "อรุณสวัสดิ์ค่ะ ฉันเมีย แทน วิศวกรคนใหม่จากฝั่งลูกค้าค่ะ" },
        { who: "B", en: "Welcome, Mia. I'm Lek, the project coordinator.", th: "ยินดีต้อนรับครับเมีย ผมเล็ก ผู้ประสานงานโครงการ" },
        { who: "A", en: "Nice to meet you. What time do you usually start here?", th: "ยินดีที่ได้รู้จักค่ะ ที่นี่ปกติเริ่มงานกี่โมงคะ" },
        { who: "B", en: "We usually start at seven thirty and finish at five.", th: "ปกติเราเริ่มเจ็ดโมงครึ่งและเลิกห้าโมงเย็นครับ" },
        { who: "A", en: "Is there a canteen on site?", th: "ที่ไซต์มีโรงอาหารไหมคะ" },
        { who: "B", en: "Yes, there is. It's on the ground floor, next to the lift.", th: "มีครับ อยู่ชั้นล่าง ข้างลิฟต์" },
        { who: "A", en: "Thanks. Who is responsible for the power system?", th: "ขอบคุณค่ะ ใครรับผิดชอบระบบไฟฟ้าคะ" },
        { who: "B", en: "Khun Wit. He works for the electrical contractor.", th: "คุณวิทย์ครับ เขาทำงานให้ผู้รับเหมาไฟฟ้า" },
        { who: "A", en: "Can I meet him today?", th: "วันนี้ขอพบเขาได้ไหมคะ" },
        { who: "B", en: "He's busy today. Let's meet him tomorrow at nine.", th: "วันนี้เขาไม่ว่างครับ พบเขาพรุ่งนี้เก้าโมงกันเถอะ" },
      ],
    },
    questions: [
      { q: "Mia ทำงานให้ใคร", options: ["ลูกค้า", "ผู้รับเหมาไฟฟ้า", "vendor", "ทีมไซต์งาน"], unit: "s1u01" },
      { q: "Lek ทำงานตำแหน่งอะไร", options: ["ผู้ประสานงานโครงการ", "ผู้จัดการไซต์งาน", "วิศวกรไฟฟ้า", "รปภ."], unit: "s1u01" },
      { q: "ที่นี่ปกติเริ่มงานกี่โมง", options: ["7:30", "7:00", "8:30", "5:00"], unit: "s1u04" },
      { q: "โรงอาหารอยู่ที่ไหน", options: ["ชั้นล่าง ข้างลิฟต์", "ชั้นหนึ่ง ข้างบันได", "ชั้นล่าง ข้างประตูทางเข้า", "ชั้นสอง ข้างลิฟต์"], unit: "s1u05" },
      { q: "คุณวิทย์รับผิดชอบอะไร", options: ["ระบบไฟฟ้า", "ระบบทำความเย็น", "โรงอาหาร", "ตารางงาน"], unit: "s1u06" },
      { q: "จะพบคุณวิทย์เมื่อไหร่", options: ["พรุ่งนี้ 9:00", "วันนี้ 9:00", "พรุ่งนี้ 7:30", "วันนี้ 17:00"], unit: "s1u07" },
    ],
    dictation: [
      { audio: "We usually start at seven thirty.", unit: "s1u04" },
      { audio: "Let's meet him tomorrow at nine.", unit: "s1u07" },
    ],
  },
  reading: {
    text: "Notice: Site rules for visitors\n\nWelcome to the site. Please sign in at the security office next to the main gate. Visitors must always wear a helmet. Please don't eat or drink in the server room. The canteen is on the ground floor and opens at eleven thirty. Our working hours are 7:30 to 17:00, Monday to Saturday. If you have a problem, please call the site office on 02 555 0101.\n\nThank you,\nSite Team",
    questions: [
      { q: "ผู้มาเยี่ยมต้องลงชื่อที่ไหน", options: ["ห้องรักษาความปลอดภัย", "โรงอาหาร", "สำนักงานไซต์งาน", "ห้องเซิร์ฟเวอร์"], unit: "s1u05" },
      { q: "ผู้มาเยี่ยมต้องทำอะไรเสมอ", options: ["ใส่หมวกนิรภัย", "โทรหาสำนักงานไซต์งาน", "เซ็นใบส่งของ", "มาก่อน 7:30"], unit: "s1u04" },
      { q: "ห้ามทำอะไรในห้องเซิร์ฟเวอร์", options: ["กินและดื่ม", "ใช้โทรศัพท์", "ใส่หมวกนิรภัย", "ถ่ายรูป"], unit: "s1u08" },
      { q: "โรงอาหารเปิดกี่โมง", options: ["11:30", "11:00", "12:30", "7:30"], unit: "s1u03" },
      { q: "ไซต์งานทำงานวันไหนบ้าง", options: ["จันทร์–เสาร์", "จันทร์–ศุกร์", "อังคาร–เสาร์", "ทุกวัน"], unit: "s1u03" },
    ],
  },
  use: [
    { q: "___ you the new engineer?", options: ["Are", "Is", "Do", "Am"], unit: "s1u01" },
    { q: "Could you ___ that, please?", options: ["spell", "spells", "spelling", "to spell"], unit: "s1u02" },
    { q: "The call is ___ ten thirty.", options: ["at", "on", "in", "to"], unit: "s1u03" },
    { q: "We ___ have meetings on Sunday.", options: ["never", "not", "no", "doesn't"], unit: "s1u04" },
    { q: "The generator room is ___ the building.", options: ["behind", "between", "next", "on"], unit: "s1u05" },
    { q: "They ___ two trucks on site today.", options: ["have", "has", "is", "are"], unit: "s1u06" },
    { q: "___ meet after lunch.", options: ["Let's", "Let", "Lets to", "We let"], unit: "s1u07" },
    { q: "___ you call the vendor, please?", options: ["Can", "Are", "Do", "Please"], unit: "s1u08" },
    { q: "We ___ the installation last week.", options: ["finished", "finish", "finishes", "finishing"], unit: "s1u09" },
    { q: "Thanks ___ the information.", options: ["for", "to", "of", "with"], unit: "s1u10" },
  ],
  writing: {
    kind: "writing",
    text: "Write an email (30–50 words) to a colleague. Say you can't come to a meeting, suggest another day and time, and say thank you.",
    th: "เขียนอีเมล (30–50 คำ) ถึงเพื่อนร่วมงาน บอกว่าไปประชุมไม่ได้ เสนอวันและเวลาใหม่ และขอบคุณ",
    checklist: ["คำขึ้นต้น Dear… หรือ Hi…", "บอกว่าไม่สะดวก (Sorry, I can't…)", "เสนอวันและเวลาใหม่ (How about…?)", "ขอบคุณและลงท้าย"],
  },
  speaking: {
    kind: "speaking",
    text: "Give a 1-minute self-introduction: your name and job, your working hours, your working days, and what you usually do at work.",
    th: "แนะนำตัว 1 นาที: ชื่อและงาน เวลาทำงาน วันทำงาน และสิ่งที่มักทำในที่ทำงาน",
    checklist: ["บอกชื่อและตำแหน่งงาน", "บอกเวลาเริ่มและเลิกงาน", "บอกวันทำงาน", "เล่ากิจวัตร 1–2 อย่าง (usually / always)"],
  },
};

const s1f3: GateForm = {
  id: "s1f3",
  stage: 1,
  listening: {
    dialogue: {
      title: "A late delivery",
      th: "ของมาส่งช้า",
      lines: [
        { who: "A", en: "Hello, site office. This is Fon.", th: "สวัสดีค่ะ สำนักงานไซต์งาน ฝนพูดค่ะ" },
        { who: "B", en: "Hi Fon. It's David from Rack Solutions.", th: "สวัสดีครับฝน เดวิดจาก Rack Solutions ครับ" },
        { who: "A", en: "Hi David. The racks didn't arrive yesterday. What happened?", th: "สวัสดีค่ะเดวิด เมื่อวานแร็กไม่มาส่ง เกิดอะไรขึ้นคะ" },
        { who: "B", en: "Sorry, the truck was late because of the rain.", th: "ขอโทษครับ รถบรรทุกมาช้าเพราะฝนตก" },
        { who: "A", en: "Sorry, could you speak a bit more slowly?", th: "ขอโทษค่ะ พูดช้าลงอีกนิดได้ไหมคะ" },
        { who: "B", en: "Of course. The truck was late. It's here now, at the gate.", th: "ได้ครับ รถบรรทุกมาช้า ตอนนี้มาถึงแล้ว อยู่ที่ประตูทางเข้า" },
        { who: "A", en: "OK. How many racks are there?", th: "โอเคค่ะ มีแร็กกี่ตู้คะ" },
        { who: "B", en: "There are thirty racks. Can you check them, please?", th: "มีสามสิบตู้ครับ ช่วยตรวจให้หน่อยได้ไหมครับ" },
        { who: "A", en: "Sure. I can check them at two o'clock.", th: "ได้ค่ะ ฉันตรวจให้ได้ตอนบ่ายสอง" },
        { who: "B", en: "Thank you. I can send you the delivery note by email.", th: "ขอบคุณครับ ผมส่งใบส่งของให้ทางอีเมลได้" },
      ],
    },
    questions: [
      { q: "David ทำงานที่ไหน", options: ["บริษัท vendor แร็ก", "ไซต์งาน", "บริษัทขนส่ง", "ทีมของลูกค้า"], unit: "s1u01" },
      { q: "ทำไมรถบรรทุกมาช้า", options: ["ฝนตก", "รถติด", "รถเสีย", "ไปส่งผิดที่"], unit: "s1u09" },
      { q: "Fon ขอให้ David ทำอะไร", options: ["พูดช้าลง", "พูดอีกครั้ง", "สะกดชื่อ", "โทรกลับ"], unit: "s1u02" },
      { q: "ตอนนี้รถบรรทุกอยู่ที่ไหน", options: ["ที่ประตูทางเข้า", "ที่จุดขนถ่ายสินค้า", "บนถนน", "หลังอาคาร"], unit: "s1u05" },
      { q: "มีแร็กกี่ตู้", options: ["30", "13", "40", "33"], unit: "s1u03" },
      { q: "Fon จะตรวจแร็กกี่โมง", options: ["14:00", "12:00", "10:00", "15:00"], unit: "s1u08" },
    ],
    dictation: [
      { audio: "The truck was late because of the rain.", unit: "s1u09" },
      { audio: "Could you speak a bit more slowly?", unit: "s1u02" },
    ],
  },
  reading: {
    text: "Subject: Weekly update\n\nHi team,\n\nThanks for your hard work this week. We finished the cabling on the second floor on Tuesday. The vendor delivered the chillers on Wednesday, but they were one day late. Next week, we start the power test. The test is on Monday at nine o'clock in the generator room. Please don't be late. Please find the new schedule attached.\n\nBest regards,\nNok\nProject Manager",
    questions: [
      { q: "งานเดินสายชั้นสองเสร็จวันไหน", options: ["วันอังคาร", "วันพุธ", "วันจันทร์", "วันพฤหัสบดี"], unit: "s1u09" },
      { q: "เครื่องทำน้ำเย็นมาส่งเป็นอย่างไร", options: ["ช้าไป 1 วัน", "ตรงเวลา", "เร็วไป 1 วัน", "ยังไม่มาส่ง"], unit: "s1u09" },
      { q: "ทดสอบระบบไฟเมื่อไหร่", options: ["วันจันทร์ 9:00", "วันพุธ 9:00", "วันจันทร์ 10:00", "วันอังคาร 9:00"], unit: "s1u03" },
      { q: "ทดสอบที่ไหน", options: ["ห้องเครื่องปั่นไฟ", "ห้องเซิร์ฟเวอร์", "ห้องประชุม", "ชั้นสอง"], unit: "s1u05" },
      { q: "Nok แนบอะไรมา", options: ["ตารางงานใหม่", "รายงานการทดสอบ", "ใบส่งของ", "แบบงาน"], unit: "s1u10" },
    ],
  },
  use: [
    { q: "I ___ from Rack Solutions.", options: ["am", "is", "are", "be"], unit: "s1u01" },
    { q: "Sorry, could you ___ more slowly?", options: ["speak", "speaks", "speaking", "to speak"], unit: "s1u02" },
    { q: "The project starts ___ June.", options: ["in", "on", "at", "to"], unit: "s1u03" },
    { q: "___ she work on Saturday?", options: ["Does", "Do", "Is", "Are"], unit: "s1u04" },
    { q: "___ there a lift in this building?", options: ["Is", "Are", "Do", "Has"], unit: "s1u05" },
    { q: "He ___ ten years of experience.", options: ["has", "have", "is", "are"], unit: "s1u06" },
    { q: "___ Thursday OK for you?", options: ["Is", "Are", "Do", "Can"], unit: "s1u07" },
    { q: "Please ___ this to the site manager.", options: ["give", "gives", "giving", "to give"], unit: "s1u08" },
    { q: "The trucks ___ on time this morning.", options: ["were", "was", "is", "be"], unit: "s1u09" },
    { q: "I'm writing ___ confirm the meeting.", options: ["to", "for", "at", "with"], unit: "s1u10" },
  ],
  writing: {
    kind: "writing",
    text: "Write an email (30–50 words) to your manager about a delivery yesterday: what arrived, whether it was on time, and one thing you need from them.",
    th: "เขียนอีเมล (30–50 คำ) ถึงหัวหน้าเรื่องของที่มาส่งเมื่อวาน: อะไรมาส่ง ตรงเวลาไหม และขอให้หัวหน้าช่วย 1 อย่าง",
    checklist: ["บอกจุดประสงค์ (I'm writing to…)", "เล่าว่าเมื่อวานมีอะไรมาส่ง (delivered / arrived)", "บอกว่าตรงเวลาหรือสาย (was / were)", "ขอให้ช่วย 1 อย่าง (Can you…? / Please…)"],
  },
  speaking: {
    kind: "speaking",
    text: "Give a 1-minute self-introduction: your name, your job and the people in your team. Then imagine the listener spoke too fast: ask them to say it again and to spell their name.",
    th: "แนะนำตัว 1 นาที: ชื่อ งาน และคนในทีม แล้วสมมติว่าอีกฝ่ายพูดเร็วเกินไป ให้ขอให้พูดอีกครั้งและสะกดชื่อ",
    checklist: ["บอกชื่อ ตำแหน่ง และทีม", "บอกว่าใครอยู่ในทีม (He is… / She has…)", "ขอให้พูดอีกครั้ง (Could you say that again?)", "ขอให้สะกดชื่อ (Could you spell…?)"],
  },
};

export const STAGE1_FORMS: GateForm[] = [s1f1, s1f2, s1f3];
