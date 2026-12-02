import type { Level } from "@/lib/cefr";

export interface Prompt {
  id: string;
  level: Level;
  text: string;
  th: string;
  words?: string;
}

const p = (level: Level, kind: "w" | "s", items: [string, string][], words?: string): Prompt[] =>
  items.map(([text, th], i) => ({ id: `${kind}-${level}-${i + 1}`, level, text, th, words }));

export const WRITING_PROMPTS: Prompt[] = [
  ...p("A1", "w", [
    ["Write about your family. Who are they? What do they do?", "เขียนเกี่ยวกับครอบครัวของคุณ มีใครบ้าง ทำอาชีพอะไร"],
    ["Describe your typical day from morning to night.", "บรรยายกิจวัตรหนึ่งวันของคุณตั้งแต่เช้าถึงค่ำ"],
    ["Write a short message to a friend inviting them to dinner.", "เขียนข้อความสั้น ๆ ชวนเพื่อนไปกินข้าวเย็น"],
    ["Describe your home. How many rooms are there? What do you like about it?", "บรรยายบ้านของคุณ มีกี่ห้อง ชอบอะไร"],
  ], "30–50 words"),
  ...p("A2", "w", [
    ["Write an email to a friend about your last holiday: where you went, what you did, and what you liked.", "เขียนอีเมลเล่าเรื่องวันหยุดครั้งล่าสุดให้เพื่อนฟัง"],
    ["Write a message to your manager explaining why you can't come to work tomorrow.", "เขียนข้อความถึงหัวหน้าอธิบายว่าทำไมพรุ่งนี้มาทำงานไม่ได้"],
    ["Describe a person you admire and explain why.", "บรรยายคนที่คุณชื่นชมและเหตุผล"],
    ["Write a review of a restaurant or café you visited recently.", "เขียนรีวิวร้านอาหารหรือคาเฟ่ที่ไปมาเร็ว ๆ นี้"],
  ], "60–100 words"),
  ...p("B1", "w", [
    ["Some people prefer working from home; others prefer the office. Which do you prefer, and why?", "บางคนชอบทำงานที่บ้าน บางคนชอบออฟฟิศ คุณชอบแบบไหน เพราะอะไร"],
    ["Write an email to a hotel complaining about a problem during your stay and asking for a solution.", "เขียนอีเมลร้องเรียนโรงแรมเรื่องปัญหาระหว่างเข้าพัก และขอให้แก้ไข"],
    ["Describe a difficult decision you made and what happened as a result.", "เล่าการตัดสินใจที่ยากครั้งหนึ่ง และผลที่ตามมา"],
    ["What are the advantages and disadvantages of living in a big city?", "ข้อดีและข้อเสียของการอยู่ในเมืองใหญ่"],
  ], "120–180 words"),
  ...p("B2", "w", [
    ["Essay: Social media does more harm than good. To what extent do you agree or disagree?", "เรียงความ: โซเชียลมีเดียมีโทษมากกว่าประโยชน์ คุณเห็นด้วยแค่ไหน"],
    ["Write a report for your manager proposing one change that would improve productivity in your team.", "เขียนรายงานเสนอการเปลี่ยนแปลงหนึ่งอย่างที่จะเพิ่มประสิทธิภาพทีม"],
    ["Some people think governments should invest more in public transport than in roads. Discuss both views and give your opinion.", "บางคนคิดว่ารัฐควรลงทุนขนส่งสาธารณะมากกว่าถนน อภิปรายทั้งสองมุมและให้ความเห็น"],
    ["Describe a technology that has changed the way you work, and evaluate its impact.", "บรรยายเทคโนโลยีที่เปลี่ยนวิธีทำงานของคุณ และประเมินผลกระทบ"],
  ], "200–260 words (IELTS Task 2 style: 250+)"),
  ...p("C1", "w", [
    ["Essay: Artificial intelligence will create more jobs than it destroys. Critically evaluate this claim.", "เรียงความ: AI จะสร้างงานมากกว่าทำลาย วิเคราะห์ข้อกล่าวอ้างนี้อย่างมีวิจารณญาณ"],
    ["Write a proposal to your company's leadership for a new professional development programme, justifying its cost.", "เขียนข้อเสนอโครงการพัฒนาบุคลากรถึงผู้บริหาร พร้อมเหตุผลเรื่องงบประมาณ"],
    ["To what extent should individuals, rather than governments, be responsible for tackling climate change?", "บุคคลหรือรัฐบาล ควรรับผิดชอบปัญหาโลกร้อนมากกว่ากัน มากน้อยแค่ไหน"],
    ["Review a book, film or podcast that changed your thinking, analysing why it was effective.", "รีวิวหนังสือ/หนัง/พอดแคสต์ที่เปลี่ยนความคิดคุณ วิเคราะห์ว่าทำไมจึงได้ผล"],
  ], "250–320 words"),
  ...p("C2", "w", [
    ["Essay: 'Progress' is a value-laden term that obscures as much as it reveals. Discuss.", "เรียงความ: คำว่า 'ความก้าวหน้า' แฝงค่านิยม และปิดบังพอ ๆ กับที่เปิดเผย อภิปราย"],
    ["Write an article for a professional journal arguing for or against the four-day working week, anticipating counter-arguments.", "เขียนบทความวิชาชีพสนับสนุน/คัดค้านการทำงาน 4 วัน พร้อมรับมือข้อโต้แย้ง"],
    ["Summarise and critique a debate in your field, weighing the strongest arguments on each side.", "สรุปและวิจารณ์ข้อถกเถียงในสายงานของคุณ ชั่งน้ำหนักข้อโต้แย้งที่ดีที่สุดของแต่ละฝ่าย"],
    ["Write a speech to be delivered at a graduation ceremony on the theme of uncertainty.", "เขียนสุนทรพจน์งานรับปริญญาในหัวข้อ 'ความไม่แน่นอน'"],
  ], "300–400 words"),
];

export const SPEAKING_PROMPTS: Prompt[] = [
  ...p("A1", "s", [
    ["Introduce yourself: your name, where you live, your job, and your hobbies.", "แนะนำตัว: ชื่อ ที่อยู่ งาน งานอดิเรก"],
    ["Describe your favourite food and when you eat it.", "เล่าอาหารที่ชอบที่สุดและกินตอนไหน"],
    ["Talk about what you do at the weekend.", "เล่าว่าวันหยุดสุดสัปดาห์ทำอะไร"],
    ["Describe your best friend.", "บรรยายเพื่อนสนิทของคุณ"],
  ]),
  ...p("A2", "s", [
    ["Tell me about the last trip you took. Where did you go? What did you do?", "เล่าทริปครั้งล่าสุด ไปไหน ทำอะไร"],
    ["Describe your job and what you do on a normal working day.", "อธิบายงานของคุณและสิ่งที่ทำในวันทำงานปกติ"],
    ["What are your plans for next month?", "เดือนหน้ามีแผนอะไรบ้าง"],
    ["Talk about a film or series you watched recently.", "เล่าหนังหรือซีรีส์ที่ดูเมื่อเร็ว ๆ นี้"],
  ]),
  ...p("B1", "s", [
    ["Describe a skill you would like to learn and explain why.", "เล่าทักษะที่อยากเรียนรู้และเหตุผล"],
    ["Talk about a problem you solved at work or in your studies.", "เล่าปัญหาที่คุณแก้ไขได้ในงานหรือการเรียน"],
    ["Do you think it's better to live in the city or the countryside? Why?", "อยู่เมืองหรือชนบทดีกว่ากัน เพราะอะไร"],
    ["Describe a memorable event from your childhood.", "เล่าเหตุการณ์ที่น่าจดจำในวัยเด็ก"],
  ]),
  ...p("B2", "s", [
    ["IELTS Part 2: Describe a time you had to adapt to a big change. Say what happened, how you felt, and what you learned.", "IELTS Part 2: เล่าช่วงที่ต้องปรับตัวกับการเปลี่ยนแปลงใหญ่"],
    ["Should companies allow employees to choose their own working hours? Discuss pros and cons.", "บริษัทควรให้พนักงานเลือกเวลางานเองไหม อภิปรายข้อดีข้อเสีย"],
    ["Explain a process or system from your work to someone who knows nothing about it.", "อธิบายกระบวนการหรือระบบในงานให้คนที่ไม่รู้เรื่องเข้าใจ"],
    ["How has technology changed the way people communicate? Is this positive?", "เทคโนโลยีเปลี่ยนการสื่อสารอย่างไร เป็นผลดีไหม"],
  ]),
  ...p("C1", "s", [
    ["IELTS Part 3: Some argue that success is mainly due to luck. To what extent do you agree?", "IELTS Part 3: ความสำเร็จมาจากโชคเป็นหลัก เห็นด้วยแค่ไหน"],
    ["Present a short pitch for a product or idea, anticipating objections.", "นำเสนอไอเดียหรือผลิตภัณฑ์สั้น ๆ พร้อมรับมือข้อคัดค้าน"],
    ["Should governments regulate artificial intelligence? What are the risks of over- and under-regulation?", "รัฐควรควบคุม AI ไหม ความเสี่ยงของการควบคุมมากหรือน้อยเกินไป"],
    ["Reflect on how your values have changed over the last ten years.", "สะท้อนว่าค่านิยมของคุณเปลี่ยนไปอย่างไรใน 10 ปีที่ผ่านมา"],
  ]),
  ...p("C2", "s", [
    ["Is it ever justifiable to break a rule you consider unjust? Build a nuanced argument.", "การฝ่าฝืนกฎที่ไม่ยุติธรรมชอบธรรมไหม สร้างข้อโต้แย้งที่ละเอียดอ่อน"],
    ["Explain an abstract concept from your field using an analogy a child could understand.", "อธิบายแนวคิดนามธรรมในสายงานด้วยการเปรียบเทียบที่เด็กเข้าใจได้"],
    ["Critique a common piece of advice that you think is misleading.", "วิจารณ์คำแนะนำยอดนิยมที่คุณคิดว่าชี้นำผิด"],
    ["Discuss whether cultural globalisation enriches or erodes local identity.", "โลกาภิวัตน์ทางวัฒนธรรมเสริมหรือกัดกร่อนอัตลักษณ์ท้องถิ่น"],
  ]),
];

export function writingFor(level: Level): Prompt[] {
  return WRITING_PROMPTS.filter((w) => w.level === level);
}
export function speakingFor(level: Level): Prompt[] {
  return SPEAKING_PROMPTS.filter((w) => w.level === level);
}
export function findPrompt(id: string): Prompt | undefined {
  return [...WRITING_PROMPTS, ...SPEAKING_PROMPTS].find((x) => x.id === id);
}
