import type { LevelOrPre } from "@/lib/cefr";

/**
 * Listening Ladder: 44 small steps from single words to short B1 stories.
 * Item format: "English|Thai meaning|emoji (optional)". Dialogue lines are separated by " / ".
 */
export type LadderBand = "words" | "phrases" | "sentences" | "dialogues" | "stories";

export interface LadderStage {
  n: number;
  band: LadderBand;
  level: LevelOrPre;
  title: string;
  th: string;
  rate: number;
  items: string[];
}

export const BAND_INFO: Record<LadderBand, { th: string; en: string; range: string }> = {
  words: { en: "Words", th: "คำเดี่ยว", range: "ขั้น 1–8" },
  phrases: { en: "Phrases", th: "วลีสั้น", range: "ขั้น 9–16" },
  sentences: { en: "Sentences", th: "ประโยคสั้น", range: "ขั้น 17–26" },
  dialogues: { en: "Dialogues", th: "บทสนทนา", range: "ขั้น 27–36" },
  stories: { en: "Stories", th: "เรื่องสั้น / ข่าว", range: "ขั้น 37–44" },
};

type Raw = Omit<LadderStage, "n">;

const RAW: Raw[] = [
  // ───────────── Words (Pre-A1) ─────────────
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Numbers 1–10", th: "ตัวเลข 1–10",
    items: ["one|หนึ่ง|1️⃣", "two|สอง|2️⃣", "three|สาม|3️⃣", "four|สี่|4️⃣", "five|ห้า|5️⃣", "six|หก|6️⃣", "seven|เจ็ด|7️⃣", "eight|แปด|8️⃣", "nine|เก้า|9️⃣", "ten|สิบ|🔟"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Colours", th: "สี",
    items: ["red|สีแดง|🔴", "blue|สีน้ำเงิน|🔵", "green|สีเขียว|🟢", "yellow|สีเหลือง|🟡", "black|สีดำ|⚫", "white|สีขาว|⚪", "orange|สีส้ม|🟠", "purple|สีม่วง|🟣", "brown|สีน้ำตาล|🟤", "pink|สีชมพู|🌸"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Family", th: "ครอบครัว",
    items: ["mother|แม่|👩", "father|พ่อ|👨", "sister|พี่สาว/น้องสาว|👧", "brother|พี่ชาย/น้องชาย|👦", "baby|ทารก|👶", "grandmother|ยาย/ย่า|👵", "grandfather|ตา/ปู่|👴", "son|ลูกชาย|🧒", "daughter|ลูกสาว|👧🏻", "family|ครอบครัว|👨‍👩‍👧"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Animals", th: "สัตว์",
    items: ["dog|สุนัข|🐶", "cat|แมว|🐱", "bird|นก|🐦", "fish|ปลา|🐟", "horse|ม้า|🐴", "cow|วัว|🐄", "chicken|ไก่|🐔", "elephant|ช้าง|🐘", "monkey|ลิง|🐒", "rabbit|กระต่าย|🐰"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Food and drink", th: "อาหารและเครื่องดื่ม",
    items: ["water|น้ำ|💧", "rice|ข้าว|🍚", "bread|ขนมปัง|🍞", "milk|นม|🥛", "egg|ไข่|🥚", "apple|แอปเปิล|🍎", "banana|กล้วย|🍌", "coffee|กาแฟ|☕", "tea|ชา|🍵", "soup|ซุป|🍲"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "The body", th: "ร่างกาย",
    items: ["head|หัว|🙆", "eye|ตา|👁️", "ear|หู|👂", "nose|จมูก|👃", "mouth|ปาก|👄", "hand|มือ|✋", "foot|เท้า|🦶", "leg|ขา|🦵", "arm|แขน|💪", "hair|ผม|💇"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "At home", th: "ของในบ้าน",
    items: ["house|บ้าน|🏠", "door|ประตู|🚪", "window|หน้าต่าง|🪟", "bed|เตียง|🛏️", "chair|เก้าอี้|🪑", "table|โต๊ะ|🍽️", "phone|โทรศัพท์|📱", "book|หนังสือ|📖", "bag|กระเป๋า|👜", "car|รถยนต์|🚗"],
  },
  {
    band: "words", level: "Pre-A1", rate: 0.7, title: "Actions", th: "คำกริยา",
    items: ["eat|กิน|🍽️", "drink|ดื่ม|🥤", "sleep|นอน|😴", "walk|เดิน|🚶", "run|วิ่ง|🏃", "read|อ่าน|📖", "write|เขียน|✍️", "listen|ฟัง|👂", "sing|ร้องเพลง|🎤", "swim|ว่ายน้ำ|🏊"],
  },

  // ───────────── Phrases (A1) ─────────────
  {
    band: "phrases", level: "A1", rate: 0.75, title: "Colour + thing", th: "สี + สิ่งของ",
    items: ["a red car|รถสีแดง|🚗", "a blue bag|กระเป๋าสีน้ำเงิน|👜", "a black cat|แมวสีดำ|🐈‍⬛", "a white dog|สุนัขสีขาว|🐩", "a green apple|แอปเปิลสีเขียว|🍏", "a yellow banana|กล้วยสีเหลือง|🍌", "a brown chair|เก้าอี้สีน้ำตาล|🪑", "a pink flower|ดอกไม้สีชมพู|🌸", "an orange fish|ปลาสีส้ม|🐠", "a purple hat|หมวกสีม่วง|👒"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "How many?", th: "จำนวน + สิ่งของ",
    items: ["two cats|แมวสองตัว|🐱🐱", "three books|หนังสือสามเล่ม|📚", "four eggs|ไข่สี่ฟอง|🥚", "five apples|แอปเปิลห้าลูก|🍎", "one cup of tea|ชาหนึ่งถ้วย|🍵", "six chairs|เก้าอี้หกตัว|🪑", "seven days|เจ็ดวัน|📅", "eight people|คนแปดคน|👥", "nine birds|นกเก้าตัว|🐦", "ten minutes|สิบนาที|⏱️"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "My family", th: "ครอบครัวของฉัน",
    items: ["my mother|แม่ของฉัน|👩", "my little sister|น้องสาวของฉัน|👧", "my big brother|พี่ชายของฉัน|👦", "my old grandmother|ยายที่แก่แล้วของฉัน|👵", "his father|พ่อของเขา|👨", "her son|ลูกชายของเธอ|🧒", "our baby|ลูกน้อยของเรา|👶", "their house|บ้านของพวกเขา|🏠", "your family|ครอบครัวของคุณ|👨‍👩‍👧", "my best friend|เพื่อนสนิทของฉัน|🤝"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "Places", th: "สถานที่",
    items: ["at school|ที่โรงเรียน|🏫", "at home|ที่บ้าน|🏠", "in the kitchen|ในห้องครัว|🍳", "at the market|ที่ตลาด|🛒", "in the park|ในสวนสาธารณะ|🌳", "at the hospital|ที่โรงพยาบาล|🏥", "on the bus|บนรถเมล์|🚌", "at work|ที่ทำงาน|💼", "in the bedroom|ในห้องนอน|🛏️", "at the beach|ที่ชายหาด|🏖️"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "Time", th: "เวลา",
    items: ["in the morning|ตอนเช้า|🌅", "in the evening|ตอนเย็น|🌇", "at night|ตอนกลางคืน|🌙", "on Monday|วันจันทร์|📅", "every day|ทุกวัน|🔁", "at seven o'clock|ตอนเจ็ดโมง|🕖", "today|วันนี้|📍", "tomorrow|พรุ่งนี้|➡️", "yesterday|เมื่อวาน|⬅️", "next week|สัปดาห์หน้า|🗓️"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "Doing things", th: "ทำกิจกรรม",
    items: ["drink water|ดื่มน้ำ|💧", "eat breakfast|กินอาหารเช้า|🍳", "open the door|เปิดประตู|🚪", "close the window|ปิดหน้าต่าง|🪟", "read a book|อ่านหนังสือ|📖", "watch TV|ดูทีวี|📺", "go to school|ไปโรงเรียน|🏫", "take a shower|อาบน้ำ|🚿", "play football|เล่นฟุตบอล|⚽", "cook dinner|ทำอาหารเย็น|🍲"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "How is it?", th: "ลักษณะและความรู้สึก",
    items: ["very hungry|หิวมาก|😋", "a little tired|เหนื่อยนิดหน่อย|😪", "so happy|มีความสุขมาก|😄", "a big dog|สุนัขตัวใหญ่|🐕", "a small room|ห้องเล็ก|🚪", "very hot|ร้อนมาก|🥵", "too cold|หนาวเกินไป|🥶", "a long day|วันที่ยาวนาน|📆", "a new phone|โทรศัพท์เครื่องใหม่|📱", "an old car|รถเก่า|🚙"],
  },
  {
    band: "phrases", level: "A1", rate: 0.75, title: "Polite words", th: "คำพูดสุภาพในชีวิตประจำวัน",
    items: ["thank you very much|ขอบคุณมาก|🙏", "sit down, please|เชิญนั่งค่ะ/ครับ|🪑", "excuse me|ขอโทษนะ (ขอทาง/เรียก)|🙋", "I'm sorry|ฉันขอโทษ|😔", "good morning|อรุณสวัสดิ์|🌅", "see you later|แล้วพบกันใหม่|👋", "nice to meet you|ยินดีที่ได้รู้จัก|🤝", "you're welcome|ไม่เป็นไร (ตอบขอบคุณ)|😊", "just a moment|รอสักครู่|⏳", "no problem|ไม่มีปัญหา|👌"],
  },

  // ───────────── Sentences (A1 → A2) ─────────────
  {
    band: "sentences", level: "A1", rate: 0.8, title: "About me", th: "แนะนำตัว",
    items: ["My name is Anna.|ฉันชื่อแอนนา", "I am twenty years old.|ฉันอายุยี่สิบปี", "I am from Thailand.|ฉันมาจากประเทศไทย", "This is my brother.|นี่คือพี่ชาย/น้องชายของฉัน", "I live in Bangkok.|ฉันอาศัยอยู่ในกรุงเทพฯ", "I am a student.|ฉันเป็นนักเรียน", "She is my teacher.|เธอเป็นครูของฉัน", "He is very tall.|เขาตัวสูงมาก", "We are good friends.|พวกเราเป็นเพื่อนที่ดีกัน", "I have two sisters.|ฉันมีพี่น้องผู้หญิงสองคน"],
  },
  {
    band: "sentences", level: "A1", rate: 0.8, title: "My day", th: "กิจวัตรประจำวัน",
    items: ["I get up at six.|ฉันตื่นนอนตอนหกโมง", "I brush my teeth.|ฉันแปรงฟัน", "I have breakfast at home.|ฉันกินอาหารเช้าที่บ้าน", "I go to work by bus.|ฉันไปทำงานโดยรถเมล์", "I start work at nine.|ฉันเริ่มงานตอนเก้าโมง", "I have lunch with my friends.|ฉันกินข้าวกลางวันกับเพื่อน", "I go home at five.|ฉันกลับบ้านตอนห้าโมงเย็น", "I cook dinner in the evening.|ฉันทำอาหารเย็นตอนเย็น", "I watch TV after dinner.|ฉันดูทีวีหลังอาหารเย็น", "I go to bed at eleven.|ฉันเข้านอนตอนห้าทุ่ม"],
  },
  {
    band: "sentences", level: "A1", rate: 0.8, title: "Likes and dislikes", th: "ชอบ / ไม่ชอบ",
    items: ["I like coffee.|ฉันชอบกาแฟ", "I don't like milk.|ฉันไม่ชอบนม", "She loves cats.|เธอรักแมว", "He likes playing football.|เขาชอบเล่นฟุตบอล", "Do you like spicy food?|คุณชอบอาหารเผ็ดไหม", "I love Thai food.|ฉันชอบอาหารไทยมาก", "My mother likes cooking.|แม่ของฉันชอบทำอาหาร", "We don't like rainy days.|พวกเราไม่ชอบวันที่ฝนตก", "They like watching movies.|พวกเขาชอบดูหนัง", "My favourite fruit is mango.|ผลไม้ที่ฉันชอบที่สุดคือมะม่วง"],
  },
  {
    band: "sentences", level: "A1", rate: 0.8, title: "Where is it?", th: "อยู่ที่ไหน",
    items: ["The book is on the table.|หนังสืออยู่บนโต๊ะ", "The cat is under the bed.|แมวอยู่ใต้เตียง", "My bag is in the car.|กระเป๋าของฉันอยู่ในรถ", "The bank is next to the school.|ธนาคารอยู่ข้าง ๆ โรงเรียน", "The phone is behind the TV.|โทรศัพท์อยู่หลังทีวี", "The shop is opposite the park.|ร้านอยู่ตรงข้ามสวนสาธารณะ", "My keys are in my pocket.|กุญแจของฉันอยู่ในกระเป๋ากางเกง", "The cup is near the window.|ถ้วยอยู่ใกล้หน้าต่าง", "The toilet is on the left.|ห้องน้ำอยู่ทางซ้าย", "The station is on the right.|สถานีอยู่ทางขวา"],
  },
  {
    band: "sentences", level: "A1", rate: 0.8, title: "Simple questions", th: "คำถามง่าย ๆ",
    items: ["What's your name?|คุณชื่ออะไร", "Where do you live?|คุณอาศัยอยู่ที่ไหน", "How old are you?|คุณอายุเท่าไร", "What time is it?|ตอนนี้กี่โมงแล้ว", "Where is the toilet?|ห้องน้ำอยู่ที่ไหน", "How much is this?|อันนี้ราคาเท่าไร", "What do you do?|คุณทำงานอะไร", "Do you speak English?|คุณพูดภาษาอังกฤษได้ไหม", "Can you help me?|คุณช่วยฉันได้ไหม", "How are you today?|วันนี้คุณเป็นอย่างไรบ้าง"],
  },
  {
    band: "sentences", level: "A1", rate: 0.82, title: "Days and times", th: "วันและเวลา",
    items: ["The shop opens at eight.|ร้านเปิดตอนแปดโมง", "The class is on Tuesday.|ชั้นเรียนมีในวันอังคาร", "I work from Monday to Friday.|ฉันทำงานวันจันทร์ถึงวันศุกร์", "The film starts at half past seven.|หนังเริ่มตอนหนึ่งทุ่มครึ่ง", "My birthday is in May.|วันเกิดของฉันอยู่ในเดือนพฤษภาคม", "We meet every Saturday.|พวกเราเจอกันทุกวันเสาร์", "The bus comes every ten minutes.|รถเมล์มาทุก ๆ สิบนาที", "I'm free on Sunday.|ฉันว่างวันอาทิตย์", "The meeting is at two o'clock.|การประชุมเริ่มตอนบ่ายสองโมง", "It's a quarter to nine.|ตอนนี้แปดโมงสี่สิบห้านาที"],
  },
  {
    band: "sentences", level: "A2", rate: 0.82, title: "Weather and clothes", th: "อากาศและเสื้อผ้า",
    items: ["It's very hot today.|วันนี้ร้อนมาก", "It's raining outside.|ข้างนอกฝนกำลังตก", "Take an umbrella with you.|เอาร่มไปด้วยนะ", "It's cold in the morning.|ตอนเช้าอากาศหนาว", "I need a warm jacket.|ฉันต้องการเสื้อแจ็กเก็ตที่อุ่น ๆ", "She is wearing a red dress.|เธอใส่ชุดเดรสสีแดง", "Put on your shoes.|ใส่รองเท้าของคุณ", "The sky is cloudy.|ท้องฟ้ามีเมฆมาก", "It's windy at the beach.|ที่ชายหาดลมแรง", "These jeans are too small.|กางเกงยีนส์ตัวนี้เล็กเกินไป"],
  },
  {
    band: "sentences", level: "A2", rate: 0.85, title: "Shopping", th: "ซื้อของ",
    items: ["How much are these shoes?|รองเท้าคู่นี้ราคาเท่าไร", "It costs two hundred baht.|ราคาสองร้อยบาท", "Can I pay by card?|ฉันจ่ายด้วยบัตรได้ไหม", "Do you have a bigger size?|คุณมีไซซ์ใหญ่กว่านี้ไหม", "I'm just looking, thanks.|ฉันแค่ดูเฉย ๆ ขอบคุณ", "Where can I try it on?|ฉันลองได้ที่ไหน", "That's too expensive.|นั่นแพงเกินไป", "I'll take this one.|ฉันเอาอันนี้", "Can I have a bag, please?|ขอถุงด้วยได้ไหม", "Is there a discount?|มีส่วนลดไหม"],
  },
  {
    band: "sentences", level: "A2", rate: 0.85, title: "Yesterday", th: "เรื่องเมื่อวาน (อดีต)",
    items: ["I visited my grandmother yesterday.|เมื่อวานฉันไปเยี่ยมยาย", "We watched a film last night.|เมื่อคืนพวกเราดูหนัง", "She went to the market.|เธอไปตลาด", "I didn't sleep well.|ฉันนอนไม่ค่อยหลับ", "He bought a new phone.|เขาซื้อโทรศัพท์เครื่องใหม่", "The train was late.|รถไฟมาช้า", "We had dinner at a nice restaurant.|พวกเรากินอาหารเย็นที่ร้านอาหารดี ๆ", "I called my mother.|ฉันโทรหาแม่", "They played tennis in the afternoon.|พวกเขาเล่นเทนนิสตอนบ่าย", "It rained all day.|ฝนตกทั้งวัน"],
  },
  {
    band: "sentences", level: "A2", rate: 0.85, title: "Plans", th: "แผนในอนาคต",
    items: ["I'm going to visit Japan next year.|ปีหน้าฉันจะไปเที่ยวญี่ปุ่น", "We're meeting at six tomorrow.|พรุ่งนี้พวกเราจะเจอกันตอนหกโมง", "She's going to study English.|เธอจะเรียนภาษาอังกฤษ", "I'll call you tonight.|คืนนี้ฉันจะโทรหาคุณ", "What are you doing this weekend?|สุดสัปดาห์นี้คุณจะทำอะไร", "I'm staying at home on Sunday.|วันอาทิตย์ฉันจะอยู่บ้าน", "They're going to buy a house.|พวกเขากำลังจะซื้อบ้าน", "I think it will rain later.|ฉันคิดว่าเดี๋ยวฝนจะตก", "He's starting a new job next month.|เดือนหน้าเขาจะเริ่มงานใหม่", "Let's have lunch together on Friday.|วันศุกร์ไปกินข้าวกลางวันด้วยกันนะ"],
  },

  // ───────────── Dialogues (A2) ─────────────
  {
    band: "dialogues", level: "A2", rate: 0.88, title: "Greetings", th: "ทักทาย",
    items: [
      "Hi, how are you? / I'm fine, thanks. And you?|ถามว่าสบายดีไหม อีกคนตอบว่าสบายดีและถามกลับ",
      "Where are you from? / I'm from Chiang Mai.|ถามว่ามาจากไหน ตอบว่ามาจากเชียงใหม่",
      "What do you do? / I'm a nurse.|ถามอาชีพ ตอบว่าเป็นพยาบาล",
      "Nice to meet you. / Nice to meet you too.|ทั้งสองคนบอกว่ายินดีที่ได้รู้จัก",
      "Is this your first time here? / Yes, it is.|ถามว่ามาที่นี่ครั้งแรกหรือ ตอบว่าใช่",
      "How was your weekend? / It was great, thanks.|ถามว่าสุดสัปดาห์เป็นอย่างไร ตอบว่าดีมาก",
      "Long time no see! / Yes, it's been a year!|ทักว่าไม่ได้เจอกันนาน อีกคนบอกว่าหนึ่งปีแล้ว",
      "Are you busy today? / Not really, I'm free.|ถามว่าวันนี้ยุ่งไหม ตอบว่าไม่ค่อย ว่างอยู่",
      "Do you live near here? / Yes, just around the corner.|ถามว่าอยู่ใกล้ ๆ นี้ไหม ตอบว่าอยู่แค่หัวมุมถนน",
      "See you tomorrow. / OK, have a good evening.|บอกว่าพรุ่งนี้เจอกัน อีกคนอวยพรให้มีค่ำคืนที่ดี",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.88, title: "At a café", th: "ที่ร้านกาแฟ",
    items: [
      "What can I get you? / A large latte, please.|พนักงานถามว่ารับอะไร ลูกค้าสั่งลาเต้แก้วใหญ่",
      "Hot or iced? / Iced, please.|ถามว่าร้อนหรือเย็น ลูกค้าเลือกเย็น",
      "Anything else? / A piece of chocolate cake.|ถามว่ารับอะไรเพิ่มไหม ลูกค้าสั่งเค้กช็อกโกแลตหนึ่งชิ้น",
      "For here or to go? / To go, please.|ถามว่าทานที่นี่หรือกลับบ้าน ลูกค้าขอกลับบ้าน",
      "That's ninety-five baht. / Here you are.|บอกราคาเก้าสิบห้าบาท ลูกค้ายื่นเงินให้",
      "Is this seat free? / Yes, go ahead.|ถามว่าที่นั่งนี้ว่างไหม อีกคนบอกว่าว่าง เชิญเลย",
      "Can I have less sugar? / Sure, no problem.|ลูกค้าขอหวานน้อย พนักงานบอกว่าได้เลย",
      "Do you have Wi-Fi? / Yes, the password is on the wall.|ถามว่ามีไวไฟไหม ตอบว่ามี รหัสอยู่บนผนัง",
      "Sorry, we don't have any croissants left. / That's OK, I'll have a muffin.|ร้านบอกว่าครัวซองต์หมด ลูกค้าเลยเอามัฟฟินแทน",
      "Could I have the bill, please? / Of course, one moment.|ลูกค้าขอเช็กบิล พนักงานบอกให้รอสักครู่",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.88, title: "In a shop", th: "ในร้านค้า",
    items: [
      "Can I help you? / Yes, I'm looking for a jacket.|พนักงานถามว่าให้ช่วยไหม ลูกค้ากำลังหาเสื้อแจ็กเก็ต",
      "What size are you? / Medium, I think.|ถามไซซ์ ลูกค้าคิดว่าเป็นไซซ์ M",
      "Does it come in black? / Yes, here you are.|ถามว่ามีสีดำไหม พนักงานบอกว่ามีและยื่นให้",
      "How does it fit? / It's a bit tight.|ถามว่าใส่พอดีไหม ลูกค้าบอกว่าคับไปหน่อย",
      "Can I return it if it doesn't fit? / Yes, within seven days.|ถามว่าคืนได้ไหมถ้าใส่ไม่ได้ ตอบว่าคืนได้ภายในเจ็ดวัน",
      "Is it on sale? / Yes, it's twenty percent off.|ถามว่าลดราคาไหม ตอบว่าลดยี่สิบเปอร์เซ็นต์",
      "Where is the fitting room? / It's at the back.|ถามว่าห้องลองอยู่ไหน ตอบว่าอยู่ด้านหลังร้าน",
      "Do you have this in a smaller size? / Let me check.|ถามว่ามีไซซ์เล็กกว่านี้ไหม พนักงานขอไปเช็กก่อน",
      "Cash or card? / Card, please.|ถามว่าจ่ายเงินสดหรือบัตร ลูกค้าจ่ายด้วยบัตร",
      "Would you like a receipt? / Yes, please.|ถามว่ารับใบเสร็จไหม ลูกค้าตอบว่ารับ",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.9, title: "Asking the way", th: "ถามทาง",
    items: [
      "Excuse me, where is the station? / Go straight and turn left.|ถามทางไปสถานี ตอบว่าตรงไปแล้วเลี้ยวซ้าย",
      "Is it far from here? / No, it's about five minutes on foot.|ถามว่าไกลไหม ตอบว่าเดินประมาณห้านาที",
      "How do I get to the museum? / Take bus number twelve.|ถามวิธีไปพิพิธภัณฑ์ ตอบว่าขึ้นรถเมล์สายสิบสอง",
      "Is there a pharmacy near here? / Yes, next to the bank.|ถามว่าแถวนี้มีร้านขายยาไหม ตอบว่ามี อยู่ข้างธนาคาร",
      "Which way is the hospital? / Turn right at the traffic lights.|ถามทางไปโรงพยาบาล ตอบว่าเลี้ยวขวาที่ไฟแดง",
      "Can I walk there? / It's better to take a taxi.|ถามว่าเดินไปได้ไหม ตอบว่านั่งแท็กซี่ดีกว่า",
      "Where can I buy a ticket? / At the machine over there.|ถามว่าซื้อตั๋วที่ไหน ตอบว่าที่ตู้ตรงโน้น",
      "Is this the right way to the beach? / No, it's the other way.|ถามว่าทางนี้ไปชายหาดใช่ไหม ตอบว่าไม่ใช่ ต้องไปอีกทาง",
      "Sorry, I'm lost. / Don't worry, I'll show you on the map.|บอกว่าหลงทาง อีกคนบอกว่าไม่ต้องห่วง จะชี้ให้ดูบนแผนที่",
      "Go past the church and it's on your left. / Thank you so much!|อธิบายว่าเดินผ่านโบสถ์แล้วจะอยู่ทางซ้าย อีกคนขอบคุณมาก",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.9, title: "At the doctor's", th: "ที่คลินิก/หาหมอ",
    items: [
      "What's the problem? / I have a bad headache.|หมอถามว่าเป็นอะไร คนไข้ปวดหัวมาก",
      "How long have you had it? / Since yesterday.|ถามว่าเป็นมานานแค่ไหน ตอบว่าตั้งแต่เมื่อวาน",
      "Do you have a fever? / Yes, a little.|ถามว่ามีไข้ไหม ตอบว่ามีนิดหน่อย",
      "Take this medicine twice a day. / After meals?|หมอบอกให้กินยาวันละสองครั้ง คนไข้ถามว่าหลังอาหารไหม",
      "Are you allergic to anything? / Yes, to penicillin.|ถามว่าแพ้อะไรไหม ตอบว่าแพ้เพนิซิลลิน",
      "My throat hurts when I swallow. / Let me have a look.|คนไข้เจ็บคอเวลากลืน หมอขอตรวจดู",
      "You should rest for two days. / Can I go to work?|หมอแนะนำให้พักสองวัน คนไข้ถามว่าไปทำงานได้ไหม",
      "I'd like to make an appointment. / Is Monday OK?|ขอนัดหมอ เจ้าหน้าที่ถามว่าวันจันทร์ได้ไหม",
      "I hurt my ankle playing football. / Can you move it?|บอกว่าข้อเท้าเจ็บจากการเล่นฟุตบอล หมอถามว่าขยับได้ไหม",
      "Drink lots of water and get some sleep. / OK, thank you, doctor.|หมอแนะนำให้ดื่มน้ำเยอะ ๆ และนอนพัก คนไข้ขอบคุณ",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.9, title: "Making plans", th: "นัดหมายกับเพื่อน",
    items: [
      "Are you free on Saturday? / Yes, why?|ถามว่าวันเสาร์ว่างไหม อีกคนตอบว่าว่าง ถามว่าทำไม",
      "Do you want to see a film? / Sure, which one?|ชวนไปดูหนัง อีกคนตกลงและถามว่าเรื่องอะไร",
      "What time shall we meet? / How about seven?|ถามว่าจะเจอกันกี่โมง อีกคนเสนอหนึ่งทุ่ม",
      "Where shall we meet? / Outside the cinema.|ถามว่าเจอกันที่ไหน ตอบว่าหน้าโรงหนัง",
      "I can't come on Friday. / No problem, let's try next week.|บอกว่าวันศุกร์มาไม่ได้ อีกคนบอกว่าไม่เป็นไร ไว้สัปดาห์หน้า",
      "Let's go to the beach this weekend. / Good idea!|ชวนไปทะเลสุดสัปดาห์นี้ อีกคนบอกว่าความคิดดี",
      "Should I bring anything? / Just bring some snacks.|ถามว่าต้องเอาอะไรไปไหม ตอบว่าเอาขนมมานิดหน่อยก็พอ",
      "Sorry, I'm going to be late. / That's fine, I'll wait.|บอกว่าจะไปสาย อีกคนบอกว่าไม่เป็นไร จะรอ",
      "Do you want to have dinner with us? / I'd love to.|ชวนไปกินข้าวเย็นด้วยกัน อีกคนตอบรับอย่างยินดี",
      "Can we change it to Sunday? / Yes, Sunday is better for me.|ขอเลื่อนเป็นวันอาทิตย์ อีกคนบอกว่าวันอาทิตย์สะดวกกว่า",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.92, title: "On the phone", th: "คุยโทรศัพท์",
    items: [
      "Hello, can I speak to Mark, please? / Sorry, he's not here right now.|ขอสายมาร์ก อีกฝ่ายบอกว่าตอนนี้เขาไม่อยู่",
      "Can I take a message? / Yes, please ask him to call me back.|เสนอรับฝากข้อความ ผู้โทรขอให้เขาโทรกลับ",
      "Who's calling, please? / It's Lisa from the bank.|ถามว่าใครโทรมา ตอบว่าลิซ่าจากธนาคาร",
      "Sorry, I can't hear you. / I'll call you back.|บอกว่าไม่ได้ยิน อีกฝ่ายบอกว่าจะโทรกลับ",
      "Could you speak more slowly? / Of course.|ขอให้พูดช้าลง อีกฝ่ายตอบว่าได้",
      "What's your phone number? / It's oh eight one, two three four, five six seven eight.|ถามเบอร์โทร อีกคนบอกเบอร์ 081-234-5678",
      "I'm calling about the job advert. / Yes, are you interested?|โทรมาเรื่องประกาศรับสมัครงาน อีกฝ่ายถามว่าสนใจไหม",
      "Hold on, please. / OK, I'll wait.|ขอให้รอสาย อีกฝ่ายบอกว่าจะรอ",
      "I'd like to book a table for two. / For what time?|ขอจองโต๊ะสำหรับสองคน ร้านถามว่ากี่โมง",
      "Thanks for calling. / Thank you, goodbye.|ขอบคุณที่โทรมา อีกฝ่ายขอบคุณและบอกลา",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.92, title: "At the hotel", th: "ที่โรงแรม",
    items: [
      "I have a reservation under the name Smith. / Yes, for three nights.|แจ้งว่าจองห้องไว้ชื่อสมิธ พนักงานยืนยันว่าพักสามคืน",
      "What time is breakfast? / From six thirty to ten.|ถามเวลาอาหารเช้า ตอบว่าหกโมงครึ่งถึงสิบโมง",
      "Is breakfast included? / Yes, it is.|ถามว่ารวมอาหารเช้าไหม ตอบว่ารวม",
      "What time is check-out? / At twelve o'clock.|ถามเวลาเช็กเอาต์ ตอบว่าเที่ยงตรง",
      "The air conditioner doesn't work. / I'll send someone up.|แจ้งว่าแอร์เสีย พนักงานจะส่งคนขึ้นไปดู",
      "Could I have an extra towel? / Certainly.|ขอผ้าเช็ดตัวเพิ่ม พนักงานตอบว่าได้แน่นอน",
      "Can I leave my bags here? / Yes, we can keep them for you.|ถามว่าฝากกระเป๋าได้ไหม พนักงานบอกว่ารับฝากได้",
      "Is there a swimming pool? / Yes, on the fifth floor.|ถามว่ามีสระว่ายน้ำไหม ตอบว่ามีที่ชั้นห้า",
      "Could you call a taxi for me? / Sure, where are you going?|ขอให้เรียกแท็กซี่ พนักงานถามว่าจะไปไหน",
      "Here is your key card. / Thank you, which floor?|ยื่นคีย์การ์ดให้ แขกขอบคุณและถามว่าชั้นไหน",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.92, title: "Travelling", th: "การเดินทาง",
    items: [
      "A return ticket to Ayutthaya, please. / That's one hundred baht.|ขอตั๋วไปกลับอยุธยา ราคาหนึ่งร้อยบาท",
      "Which platform does the train leave from? / Platform three.|ถามว่ารถไฟออกชานชาลาไหน ตอบว่าชานชาลาสาม",
      "Is this flight on time? / No, it's delayed by an hour.|ถามว่าเที่ยวบินตรงเวลาไหม ตอบว่าดีเลย์หนึ่งชั่วโมง",
      "Can I see your passport? / Here you are.|ขอดูพาสปอร์ต ผู้โดยสารยื่นให้",
      "Window or aisle seat? / Window, please.|ถามว่าเอาที่นั่งริมหน้าต่างหรือทางเดิน ตอบว่าริมหน้าต่าง",
      "How many bags are you checking in? / Just one.|ถามว่าโหลดกระเป๋ากี่ใบ ตอบว่าใบเดียว",
      "When does the next bus leave? / In twenty minutes.|ถามว่ารถเมล์คันต่อไปออกเมื่อไร ตอบว่าอีกยี่สิบนาที",
      "Where is gate twelve? / Go upstairs and turn right.|ถามทางไปเกตสิบสอง ตอบว่าขึ้นบันไดแล้วเลี้ยวขวา",
      "Do I need to change trains? / Yes, at the next station.|ถามว่าต้องเปลี่ยนรถไฟไหม ตอบว่าต้องเปลี่ยนที่สถานีหน้า",
      "How long does the trip take? / About three hours.|ถามว่าเดินทางนานเท่าไร ตอบว่าประมาณสามชั่วโมง",
    ],
  },
  {
    band: "dialogues", level: "A2", rate: 0.95, title: "At work", th: "ที่ทำงาน",
    items: [
      "Can you send me the report? / Sure, I'll email it now.|ขอให้ส่งรายงาน อีกคนบอกว่าจะส่งอีเมลให้เดี๋ยวนี้",
      "When is the deadline? / This Friday.|ถามกำหนดส่ง ตอบว่าวันศุกร์นี้",
      "Is the meeting still at ten? / No, it moved to eleven.|ถามว่าประชุมยังสิบโมงไหม ตอบว่าเลื่อนเป็นสิบเอ็ดโมง",
      "Could you help me with this? / Of course, what do you need?|ขอให้ช่วยงาน อีกคนถามว่าต้องการอะไร",
      "I'll be working from home tomorrow. / OK, let me know if you need anything.|บอกว่าพรุ่งนี้จะทำงานที่บ้าน อีกคนบอกให้แจ้งถ้าต้องการอะไร",
      "The printer isn't working again. / I'll call IT.|บอกว่าเครื่องพิมพ์เสียอีกแล้ว อีกคนจะโทรเรียกฝ่ายไอที",
      "Who is leading the project? / Sarah from marketing.|ถามว่าใครนำโปรเจกต์ ตอบว่าซาราห์จากฝ่ายการตลาด",
      "Can I take Friday off? / Yes, that should be fine.|ขอลาวันศุกร์ หัวหน้าบอกว่าน่าจะได้",
      "Have you finished the slides? / Almost, give me ten minutes.|ถามว่าทำสไลด์เสร็จหรือยัง ตอบว่าเกือบแล้ว ขออีกสิบนาที",
      "Great job on the presentation! / Thanks, I was a bit nervous.|ชมว่าพรีเซนต์ได้ดีมาก อีกคนขอบคุณและบอกว่าตื่นเต้นนิดหน่อย",
    ],
  },

  // ───────────── Stories (B1) ─────────────
  {
    band: "stories", level: "B1", rate: 0.95, title: "Everyday stories", th: "เรื่องเล่าในชีวิตประจำวัน",
    items: [
      "Last Sunday, Tom woke up late. He missed the bus, so he walked to the market and bought fresh fruit.|ทอมตื่นสาย พลาดรถเมล์ เลยเดินไปตลาดซื้อผลไม้",
      "Every morning, Mai runs in the park before work. She says it gives her energy for the whole day.|ไหมวิ่งในสวนทุกเช้าก่อนทำงาน เธอบอกว่าทำให้มีพลังทั้งวัน",
      "My neighbour has a small garden. She grows tomatoes and chillies, and sometimes she gives some to us.|เพื่อนบ้านปลูกมะเขือเทศกับพริกในสวนเล็ก ๆ และบางครั้งแบ่งให้เรา",
      "Ben forgot his keys at the office. He had to wait outside his flat for two hours until his wife came home.|เบนลืมกุญแจไว้ที่ออฟฟิศ ต้องรอหน้าห้องสองชั่วโมงจนภรรยากลับมา",
      "On rainy days, the café near my house is always full. People come in to drink hot chocolate and wait for the rain to stop.|วันฝนตกร้านกาแฟใกล้บ้านเต็มเสมอ ผู้คนเข้ามาดื่มโกโก้ร้อนรอฝนหยุด",
      "Anna started learning the guitar last year. Now she can play five songs and wants to join a band.|แอนนาเริ่มเรียนกีตาร์ปีที่แล้ว ตอนนี้เล่นได้ห้าเพลงและอยากเข้าวง",
      "Our cat went missing for three days. We were very worried, but then she came back, hungry but happy.|แมวหายไปสามวัน ทุกคนเป็นห่วง แต่สุดท้ายมันกลับมา หิวแต่ร่าเริง",
      "Paul cooks dinner for his family every Friday. This week he tried a new recipe, but it was too salty.|พอลทำอาหารเย็นให้ครอบครัวทุกวันศุกร์ สัปดาห์นี้ลองสูตรใหม่แต่เค็มเกินไป",
      "The library in our town is open until nine. Students go there after school because it is quiet and has free Wi-Fi.|ห้องสมุดเปิดถึงสามทุ่ม นักเรียนชอบไปหลังเลิกเรียนเพราะเงียบและมีไวไฟฟรี",
      "Sara lost her phone on the train. A kind man found it and gave it to the station staff.|ซาร่าทำโทรศัพท์หายบนรถไฟ ผู้ชายใจดีเก็บได้และนำไปให้เจ้าหน้าที่สถานี",
    ],
  },
  {
    band: "stories", level: "B1", rate: 0.95, title: "Travel stories", th: "เรื่องการเดินทาง",
    items: [
      "We planned to visit the mountains, but the road was closed because of heavy rain. So we spent the weekend by the lake instead.|ถนนขึ้นภูเขาปิดเพราะฝนตกหนัก เลยไปพักริมทะเลสาบแทน",
      "Our flight was cancelled, and the airline gave us a hotel room for the night. We finally arrived a day late.|เที่ยวบินถูกยกเลิก สายการบินให้พักโรงแรมหนึ่งคืน และไปถึงช้าไปหนึ่งวัน",
      "In Japan, the trains are always on time. If a train is even one minute late, the company says sorry.|รถไฟในญี่ปุ่นตรงเวลาเสมอ แม้ช้าเพียงนาทีเดียวบริษัทก็ขอโทษ",
      "I travelled alone for the first time last summer. I was nervous at first, but I met lots of friendly people.|ปีที่แล้วไปเที่ยวคนเดียวครั้งแรก ตอนแรกกังวลแต่ได้เจอคนใจดีมากมาย",
      "The hotel looked great online, but when we arrived, the room was small and noisy. We moved to another hotel the next day.|โรงแรมดูดีในเว็บ แต่ห้องจริงเล็กและเสียงดัง วันรุ่งขึ้นจึงย้ายโรงแรม",
      "My brother likes cheap travel. He takes night buses and sleeps in hostels, so he can visit more places.|พี่ชายชอบเที่ยวแบบประหยัด นั่งรถทัวร์กลางคืนและนอนโฮสเทลเพื่อไปได้หลายที่",
      "We got lost in the old town, but it was the best part of the trip. We found a small restaurant with amazing noodles.|หลงทางในเมืองเก่า แต่กลับเป็นช่วงที่ดีที่สุด เพราะเจอร้านก๋วยเตี๋ยวอร่อยมาก",
      "Before you travel abroad, check if you need a visa. Some countries also ask for a return ticket.|ก่อนไปต่างประเทศควรเช็กว่าต้องใช้วีซ่าไหม บางประเทศขอดูตั๋วขากลับด้วย",
      "The tour guide spoke very fast, so I didn't understand everything. Luckily, my friend explained it to me later.|ไกด์พูดเร็วมากจนฟังไม่ทัน โชคดีที่เพื่อนอธิบายให้ฟังทีหลัง",
      "On the island there were no cars, only bicycles. It was quiet, and the air was very clean.|บนเกาะไม่มีรถยนต์ มีแต่จักรยาน เงียบสงบและอากาศบริสุทธิ์มาก",
    ],
  },
  {
    band: "stories", level: "B1", rate: 0.97, title: "Work and study", th: "การงานและการเรียน",
    items: [
      "Nina works in a hospital at night. She sleeps during the day, so she rarely sees her friends.|นีน่าทำงานโรงพยาบาลกะกลางคืน นอนตอนกลางวัน จึงไม่ค่อยได้เจอเพื่อน",
      "James wanted a new job with better pay. He updated his CV and had three interviews in one week.|เจมส์อยากได้งานใหม่ที่เงินดีกว่า อัปเดตเรซูเม่และได้สัมภาษณ์สามที่ในสัปดาห์เดียว",
      "Many companies now let staff work from home two days a week. Workers say they save time and money on travel.|หลายบริษัทให้พนักงานทำงานที่บ้านสัปดาห์ละสองวัน ช่วยประหยัดเวลาและค่าเดินทาง",
      "Lin failed her driving test the first time. She practised every weekend and passed easily a month later.|หลินสอบใบขับขี่ไม่ผ่านครั้งแรก ฝึกทุกสุดสัปดาห์แล้วสอบผ่านง่าย ๆ ในเดือนถัดมา",
      "Our teacher gives us a short quiz every Monday. At first we hated it, but now our marks are much better.|ครูให้ทำควิซทุกวันจันทร์ ตอนแรกไม่ชอบ แต่ตอนนี้คะแนนดีขึ้นมาก",
      "The new manager changed the office layout. Now everyone sits together, and people talk to each other more.|ผู้จัดการคนใหม่จัดออฟฟิศใหม่ให้นั่งรวมกัน ทำให้คนคุยกันมากขึ้น",
      "Tom studies English for twenty minutes every day on the train. After six months, he can understand most podcasts.|ทอมเรียนภาษาอังกฤษบนรถไฟวันละยี่สิบนาที หกเดือนผ่านไปฟังพอดแคสต์เข้าใจเกือบหมด",
      "The shop needed more staff for the holidays, so they hired five students. The students worked mostly at weekends.|ร้านต้องการพนักงานเพิ่มช่วงเทศกาล จึงจ้างนักศึกษาห้าคนทำงานช่วงสุดสัปดาห์",
      "Kate gave a presentation to the whole company. She was nervous, but her boss said it was excellent.|เคทพรีเซนต์ต่อหน้าคนทั้งบริษัท ตื่นเต้นแต่หัวหน้าชมว่ายอดเยี่ยม",
      "Some students study better in groups, while others prefer to work alone. It's important to find what works for you.|บางคนเรียนเป็นกลุ่มได้ดี บางคนชอบเรียนคนเดียว ควรหาวิธีที่เหมาะกับตัวเอง",
    ],
  },
  {
    band: "stories", level: "B1", rate: 0.97, title: "Health and habits", th: "สุขภาพและนิสัย",
    items: [
      "Doctors say adults should sleep seven to nine hours a night. Using your phone in bed can make it harder to fall asleep.|หมอแนะนำให้นอนเจ็ดถึงเก้าชั่วโมง และการเล่นมือถือบนเตียงทำให้หลับยากขึ้น",
      "Drinking enough water helps you concentrate. Many people feel tired simply because they don't drink enough.|การดื่มน้ำพอช่วยให้มีสมาธิ หลายคนรู้สึกเหนื่อยเพียงเพราะดื่มน้ำน้อย",
      "My father started walking ten thousand steps a day. After three months, he lost five kilos and felt much better.|พ่อเริ่มเดินวันละหมื่นก้าว สามเดือนผ่านไปน้ำหนักลดห้ากิโลและรู้สึกดีขึ้นมาก",
      "Eating too much sugar is bad for your teeth and your weight. Try to choose fruit instead of sweets.|น้ำตาลมากเกินไปไม่ดีต่อฟันและน้ำหนัก ควรเลือกกินผลไม้แทนขนมหวาน",
      "Stress can cause headaches and poor sleep. Short breaks and deep breathing can help a lot.|ความเครียดทำให้ปวดหัวและนอนไม่ดี การพักสั้น ๆ และหายใจลึก ๆ ช่วยได้มาก",
      "Lisa stopped drinking coffee after lunch. Now she falls asleep more quickly at night.|ลิซ่าเลิกดื่มกาแฟหลังมื้อกลางวัน ตอนนี้หลับเร็วขึ้นตอนกลางคืน",
      "Washing your hands often is one of the easiest ways to avoid getting sick.|การล้างมือบ่อย ๆ เป็นวิธีที่ง่ายที่สุดวิธีหนึ่งในการป้องกันการเจ็บป่วย",
      "Many office workers have back pain because they sit all day. Experts suggest standing up every thirty minutes.|พนักงานออฟฟิศหลายคนปวดหลังเพราะนั่งทั้งวัน ผู้เชี่ยวชาญแนะนำให้ลุกยืนทุกสามสิบนาที",
      "Cooking at home is usually healthier than eating out, because you know exactly what goes into your food.|ทำอาหารกินเองมักดีต่อสุขภาพกว่ากินข้างนอก เพราะรู้ว่าใส่อะไรลงไปบ้าง",
      "Laughing with friends is good for your health. It reduces stress and makes you feel closer to others.|การหัวเราะกับเพื่อนดีต่อสุขภาพ ลดความเครียดและทำให้รู้สึกใกล้ชิดกัน",
    ],
  },
  {
    band: "stories", level: "B1", rate: 1.0, title: "Technology", th: "เทคโนโลยี",
    items: [
      "My grandmother bought her first smartphone last year. Now she video calls us every weekend.|ยายซื้อสมาร์ตโฟนเครื่องแรกเมื่อปีที่แล้ว ตอนนี้วิดีโอคอลหาเราทุกสุดสัปดาห์",
      "Online shopping is convenient, but it's easy to spend too much. Some people set a monthly limit.|ช้อปออนไลน์สะดวกแต่ใช้เงินเกินได้ง่าย บางคนจึงตั้งงบต่อเดือน",
      "Many people now pay with their phones instead of cash. In some cities, small shops don't even accept coins.|หลายคนจ่ายเงินผ่านมือถือแทนเงินสด บางเมืองร้านเล็ก ๆ ไม่รับเหรียญด้วยซ้ำ",
      "Never share your password with anyone. If you get a strange message asking for it, delete it immediately.|อย่าบอกรหัสผ่านกับใคร ถ้าได้ข้อความแปลก ๆ ขอรหัสให้ลบทิ้งทันที",
      "Teenagers spend an average of seven hours a day looking at screens. Parents are worried about their eyes and sleep.|วัยรุ่นใช้หน้าจอเฉลี่ยวันละเจ็ดชั่วโมง พ่อแม่กังวลเรื่องสายตาและการนอน",
      "Electric cars are becoming cheaper. They are quiet and don't need petrol, but charging can still take a long time.|รถยนต์ไฟฟ้าราคาถูกลง เงียบและไม่ใช้น้ำมัน แต่การชาร์จยังใช้เวลานาน",
      "Our company started using a translation app in meetings. It isn't perfect, but it helps staff from different countries.|บริษัทเริ่มใช้แอปแปลภาษาในการประชุม ยังไม่สมบูรณ์แต่ช่วยพนักงานต่างชาติได้",
      "I turn off notifications when I study. Without them, I can focus for much longer.|ปิดการแจ้งเตือนตอนเรียน ทำให้มีสมาธิได้นานขึ้นมาก",
      "Robots now help in some hospitals. They carry medicine and food, so nurses have more time for patients.|หุ่นยนต์ช่วยงานในโรงพยาบาลบางแห่ง ขนยาและอาหาร พยาบาลจึงมีเวลาดูแลคนไข้มากขึ้น",
      "Always back up your photos. If your phone breaks or gets stolen, you won't lose your memories.|ควรสำรองรูปภาพเสมอ ถ้ามือถือพังหรือถูกขโมยจะได้ไม่เสียความทรงจำ",
    ],
  },
  {
    band: "stories", level: "B1", rate: 1.0, title: "Nature and environment", th: "ธรรมชาติและสิ่งแวดล้อม",
    items: [
      "Our school started a recycling project. Students collect plastic bottles, and the money goes to buy new books.|โรงเรียนเริ่มโครงการรีไซเคิล นักเรียนเก็บขวดพลาสติกแล้วนำเงินไปซื้อหนังสือใหม่",
      "The summer was hotter than usual this year. Some rivers became so low that boats couldn't use them.|ปีนี้ฤดูร้อนร้อนกว่าปกติ แม่น้ำบางสายตื้นจนเรือแล่นไม่ได้",
      "Many supermarkets no longer give free plastic bags. Customers now bring their own cloth bags.|ซูเปอร์มาร์เก็ตหลายแห่งเลิกแจกถุงพลาสติกฟรี ลูกค้าจึงนำถุงผ้ามาเอง",
      "Volunteers cleaned the beach last weekend. They collected more than two hundred kilos of rubbish in one day.|อาสาสมัครเก็บขยะชายหาดเมื่อสุดสัปดาห์ เก็บได้กว่าสองร้อยกิโลในวันเดียว",
      "Planting trees in cities helps keep streets cooler. It also gives birds a place to live.|การปลูกต้นไม้ในเมืองช่วยให้ถนนเย็นลง และเป็นที่อยู่ของนก",
      "Air pollution is often worse in the dry season. On bad days, people are told to wear masks and stay inside.|มลพิษทางอากาศมักแย่ลงในฤดูแล้ง วันที่หนักควรใส่หน้ากากและอยู่ในบ้าน",
      "Turning off lights and air conditioners when you leave a room saves energy and money.|ปิดไฟและแอร์เมื่อออกจากห้องช่วยประหยัดพลังงานและเงิน",
      "Some farmers are using less water by growing different crops. These plants need less rain and grow faster.|เกษตรกรบางคนประหยัดน้ำด้วยการปลูกพืชชนิดอื่นที่ใช้น้ำน้อยและโตเร็ว",
      "Elephants in the national park are protected. Visitors must stay in their cars and keep a safe distance.|ช้างในอุทยานแห่งชาติได้รับการคุ้มครอง นักท่องเที่ยวต้องอยู่ในรถและเว้นระยะปลอดภัย",
      "Taking the train instead of flying produces much less pollution, especially for short trips.|นั่งรถไฟแทนเครื่องบินสร้างมลพิษน้อยกว่ามาก โดยเฉพาะการเดินทางระยะสั้น",
    ],
  },
  {
    band: "stories", level: "B1", rate: 1.0, title: "Short news", th: "ข่าวสั้น",
    items: [
      "A new bridge opened in the city today. It will cut travel time between the two districts by twenty minutes.|สะพานใหม่เปิดวันนี้ ช่วยลดเวลาเดินทางระหว่างสองเขตลงยี่สิบนาที",
      "The local football team won the cup for the first time in thirty years. Thousands of fans celebrated in the streets.|ทีมฟุตบอลท้องถิ่นได้แชมป์ครั้งแรกในรอบสามสิบปี แฟนหลายพันคนฉลองบนถนน",
      "Heavy rain caused flooding in the north. Schools are closed until Monday, and some roads are under water.|ฝนตกหนักทำให้น้ำท่วมภาคเหนือ โรงเรียนปิดถึงวันจันทร์และถนนบางสายจมน้ำ",
      "The price of petrol went up again this week. Taxi drivers say they may need to raise their fares.|ราคาน้ำมันขึ้นอีกในสัปดาห์นี้ คนขับแท็กซี่บอกว่าอาจต้องขึ้นค่าโดยสาร",
      "A museum has found a lost painting that was stolen fifty years ago. It will be shown to the public next month.|พิพิธภัณฑ์พบภาพวาดที่ถูกขโมยไปเมื่อห้าสิบปีก่อน และจะจัดแสดงเดือนหน้า",
      "The government plans to build more bike lanes. They hope more people will cycle to work.|รัฐบาลวางแผนสร้างเลนจักรยานเพิ่ม หวังให้คนปั่นจักรยานไปทำงานมากขึ้น",
      "A ten-year-old girl won a national science prize for her idea to clean dirty water using sand and plants.|เด็กหญิงอายุสิบขวบได้รางวัลวิทยาศาสตร์ระดับประเทศจากไอเดียกรองน้ำด้วยทรายและพืช",
      "Tourist numbers rose by fifteen percent this year. Hotels and restaurants say business is the best since 2019.|นักท่องเที่ยวเพิ่มขึ้นสิบห้าเปอร์เซ็นต์ โรงแรมและร้านอาหารบอกว่าดีที่สุดตั้งแต่ปี 2019",
      "Scientists have discovered a new kind of frog in the rainforest. It is smaller than a coin.|นักวิทยาศาสตร์ค้นพบกบชนิดใหม่ในป่าฝน ตัวเล็กกว่าเหรียญ",
      "The city will close the main road on Sunday for a marathon. Drivers should use other routes.|เมืองจะปิดถนนสายหลักวันอาทิตย์เพื่อจัดมาราธอน ผู้ขับขี่ควรใช้เส้นทางอื่น",
    ],
  },
  {
    band: "stories", level: "B1", rate: 1.0, title: "Opinions", th: "ความคิดเห็น",
    items: [
      "I think everyone should learn to cook. It saves money, and it's healthier than fast food.|คิดว่าทุกคนควรทำอาหารเป็น เพราะประหยัดและดีต่อสุขภาพกว่าฟาสต์ฟู้ด",
      "In my opinion, homework should be shorter. Children also need time to play and rest.|มองว่าการบ้านควรน้อยลง เพราะเด็กต้องมีเวลาเล่นและพักผ่อน",
      "Some people say social media brings us closer. I think it often makes us feel more alone.|บางคนว่าโซเชียลทำให้ใกล้กันมากขึ้น แต่ผู้พูดคิดว่ามักทำให้เหงามากกว่า",
      "I prefer living in a small town. It's quieter and cheaper, although there are fewer jobs.|ชอบอยู่เมืองเล็กเพราะเงียบและค่าครองชีพถูก แม้งานจะน้อยกว่า",
      "Learning a language takes time. You don't need to be perfect; you just need to practise a little every day.|การเรียนภาษาต้องใช้เวลา ไม่ต้องสมบูรณ์แบบ แค่ฝึกทุกวันวันละนิด",
      "I don't agree that money makes people happy. Good friends and health are more important.|ไม่เห็นด้วยว่าเงินทำให้มีความสุข เพื่อนที่ดีและสุขภาพสำคัญกว่า",
      "Public transport should be free for students. It would help families and reduce traffic.|ขนส่งสาธารณะควรฟรีสำหรับนักเรียน ช่วยครอบครัวและลดรถติด",
      "Reading paper books is better for me than reading on a screen. I remember more, and my eyes don't get tired.|อ่านหนังสือกระดาษดีกว่าอ่านบนจอ จำได้มากกว่าและไม่ล้าตา",
      "Working four days a week sounds great, but I'm not sure every company could do it.|ทำงานสัปดาห์ละสี่วันฟังดูดี แต่ไม่แน่ใจว่าทุกบริษัททำได้",
      "Travelling teaches you more than any classroom. You learn to solve problems and understand other cultures.|การเดินทางสอนได้มากกว่าห้องเรียน ได้ฝึกแก้ปัญหาและเข้าใจวัฒนธรรมอื่น",
    ],
  },
];

export const LADDER: LadderStage[] = RAW.map((s, i) => ({ ...s, n: i + 1 }));
export const LADDER_MAX = LADDER.length;

export interface LadderItem {
  key: string;
  en: string;
  th: string;
  emoji?: string;
}

export function stageItems(stage: LadderStage): LadderItem[] {
  return stage.items.map((raw, i) => {
    const [en, th, emoji] = raw.split("|");
    return { key: `ll:${stage.n}#${i}`, en, th, emoji: emoji || undefined };
  });
}

export function findStage(n: number): LadderStage | undefined {
  return LADDER[n - 1];
}
