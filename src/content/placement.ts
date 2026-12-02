import type { Level } from "@/lib/cefr";

/**
 * Compact question format: "question|correct|wrong|wrong|wrong".
 * The first option is always the correct one; options are shuffled before display.
 */
export type Compact = string;

export interface UseItem {
  id: string;
  level: Level;
  q: Compact;
}

export interface Passage {
  id: string;
  level: Level;
  title: string;
  text: string;
  questions: Compact[];
}

const items = (level: Level, items: Compact[]): UseItem[] =>
  items.map((q, i) => ({ id: `use-${level}-${i + 1}`, level, q }));

export const USE_ITEMS: UseItem[] = [
  ...items("A1", [
    "She ___ a doctor.|is|are|am|be",
    "I ___ coffee every morning.|drink|drinks|drinking|am drink",
    "There ___ two cats in the garden.|are|is|be|am",
    "My brother's wife is my ___.|sister-in-law|aunt|niece|cousin",
    "What time do you usually ___ up?|get|go|make|take",
    "We go to school ___ Monday to Friday.|from|in|at|on",
  ]),
  ...items("A2", [
    "I ___ to Chiang Mai last year.|went|go|have gone|was go",
    "This bag is ___ than that one.|heavier|more heavy|heaviest|heavyer",
    "Were you at home last night? — Yes, I ___.|was|were|did|am",
    "Can I ___ your pen for a minute?|borrow|lend|rent|keep",
    "We ___ dinner when the phone rang.|were having|had|have|are having",
    "I'm not hungry. I've ___ eaten.|already|yet|still|ever",
  ]),
  ...items("B1", [
    "If it ___ tomorrow, we'll cancel the trip.|rains|will rain|rained|would rain",
    "I've lived here ___ 2019.|since|for|from|during",
    "The report ___ by the manager yesterday.|was written|wrote|has written|is writing",
    "She suggested ___ a taxi.|taking|to take|take|took",
    "I'm looking forward ___ you soon.|to seeing|to see|seeing|for seeing",
    "He finally ___ smoking after ten years.|gave up|gave in|gave out|gave away",
  ]),
  ...items("B2", [
    "If I ___ about the traffic, I would have left earlier.|had known|knew|have known|would know",
    "By the time we arrived, the film ___.|had already started|already started|has already started|was already starting",
    "You ___ have told me earlier — I could have helped!|should|must|would|can",
    "She's used to ___ long hours.|working|work|worked|have worked",
    "We need to ___ a decision by Friday.|reach|do|get to|take on",
    "The new policy will ___ affect small businesses.|adversely|adverse|adversity|adversary",
  ]),
  ...items("C1", [
    "Hardly ___ sat down when the phone rang.|had I|I had|did I|have I",
    "___ the bad weather, the event went ahead as planned.|Despite|Although|However|In spite",
    "The findings ___ doubt on earlier research.|cast|threw|put|made",
    "It's high time you ___ responsibility for your actions.|took|take|will take|have taken",
    "Not only ___ late, but he also forgot the documents.|was he|he was|did he be|he did",
    "Her argument was so ___ that nobody could find a flaw in it.|compelling|compelled|compulsive|compulsory",
  ]),
  ...items("C2", [
    "Were the government ___ this policy, unemployment would rise sharply.|to adopt|adopting|adopted|adopt",
    "His remarks were ___ inappropriate given the solemnity of the occasion.|wholly|wholesomely|holy|whole",
    "The negotiations reached an ___ after both sides refused to compromise.|impasse|impetus|impulse|imprint",
    "The minister's speech was full of ___ promises that nobody believed.|hollow|shallow|vacant|barren",
    "Little ___ that the decision would change her life forever.|did she know|she knew|she did know|knew she",
    "The author's latest novel has been ___ by critics as her finest work.|hailed|hauled|heeded|hoisted",
  ]),
];

export const READING: Passage[] = [
  {
    id: "r-A1-1",
    level: "A1",
    title: "About me",
    text: "Hi! My name is Nok. I am 25 years old and I live in Bangkok with my sister. I work in a small café. I start work at 7 a.m. and finish at 3 p.m. After work, I go to the park and walk with my dog, Mali. On Sundays, I visit my parents. They live near the sea.",
    questions: [
      "Who does Nok live with?|Her sister|Her parents|Only her dog|Her friend",
      "What time does Nok finish work?|3 p.m.|7 a.m.|7 p.m.|On Sunday",
      "Where do Nok's parents live?|Near the sea|In a café|In the park|With Nok",
    ],
  },
  {
    id: "r-A1-2",
    level: "A1",
    title: "Library notice",
    text: "NOTICE: The library is open from Monday to Saturday, 9 a.m. to 6 p.m. It is closed on Sunday. You can borrow five books for two weeks. Please be quiet in the reading room. No food or drinks, please. Water is OK.",
    questions: [
      "When is the library closed?|On Sunday|On Saturday|On Monday|Every evening at 9",
      "How many books can you borrow?|Five|Two|Six|Nine",
      "What can you bring into the library?|Water|Food|Coffee|Anything",
    ],
  },
  {
    id: "r-A2-1",
    level: "A2",
    title: "An email from Ploy",
    text: "Hi Tom,\nThanks for your message. Sorry I didn't reply sooner — I was on a business trip in Singapore last week. It was very busy, but I had time to visit Gardens by the Bay on my last evening. It was amazing! Are you free next Saturday? I'd like to try the new Japanese restaurant near my office. It's a bit expensive, but my colleague says the food is excellent. Let me know!\nBest, Ploy",
    questions: [
      "Why didn't Ploy reply sooner?|She was away for work|She was on holiday|She was ill|She lost her phone",
      "When did Ploy visit Gardens by the Bay?|On her last evening in Singapore|Before the trip|Next Saturday|On her first day",
      "What does Ploy want to do next Saturday?|Eat at a new restaurant|Visit her colleague|Go to Singapore|Cook Japanese food",
    ],
  },
  {
    id: "r-A2-2",
    level: "A2",
    title: "Bike sharing",
    text: "Many people in cities now use bike-sharing apps. You find a bike on the street, scan a code with your phone, and ride. When you finish, you leave the bike in a special parking area. It is cheaper than a taxi and better for the environment. However, some users leave bikes in the wrong places, and this can block the pavement for people walking.",
    questions: [
      "How do you start using a shared bike?|Scan a code with your phone|Buy a ticket at a station|Call a taxi|Pay the driver",
      "Which is an advantage of bike sharing?|It is cheaper than a taxi|It is faster than a train|You can keep the bike|It is free for everyone",
      "What problem does the text mention?|Bikes left in the wrong places|Bikes are too expensive|The app often breaks|There are not enough bikes",
    ],
  },
  {
    id: "r-B1-1",
    level: "B1",
    title: "Working from home",
    text: "When Daniel's company allowed staff to work from home, he was delighted. No more two-hour commute! At first, he felt more productive and had more time for exercise. But after a few months, he started to feel lonely and found it difficult to separate work from his private life — he often answered emails late at night. Now he works from home three days a week and goes to the office for the other two. He says this mix gives him the best of both worlds: quiet time to concentrate and the chance to see his colleagues face to face.",
    questions: [
      "What did Daniel like most at first about working from home?|Not having to travel to work|Earning more money|Working late at night|Meeting new people",
      "What problem did he have after a few months?|He found it hard to stop working|His boss was unhappy|His internet was slow|He had to move house",
      "What is Daniel's current arrangement?|A mix of home and office|Full-time at home|Full-time in the office|He changed jobs",
    ],
  },
  {
    id: "r-B1-2",
    level: "B1",
    title: "A market without plastic",
    text: "A small town in northern Thailand has introduced a new rule for its weekly market: sellers can no longer give customers plastic bags. Instead, shoppers are encouraged to bring their own bags or baskets, and sellers wrap food in banana leaves, as people did in the past. Some sellers were worried that customers would stop coming, but the opposite happened. Tourists now visit the market specifically to see the traditional packaging, and sales have actually increased by around 15%.",
    questions: [
      "What is the new rule?|Sellers cannot give plastic bags|Tourists must pay to enter|Food must be cooked at home|Shoppers must buy baskets",
      "What were some sellers afraid of?|Losing customers|Using banana leaves|Paying higher taxes|Too many tourists",
      "What has been the result?|Sales have gone up|The market has closed|Plastic bags came back|Fewer tourists come",
    ],
  },
  {
    id: "r-B2-1",
    level: "B2",
    title: "Sleep and memory",
    text: "For decades, sleep was seen as a passive state in which the brain simply 'switched off'. Research over the past twenty years has overturned that assumption. During deep sleep, the brain appears to replay experiences from the day, strengthening the neural connections that turn short-term memories into long-term ones. In one study, students who slept after learning a list of words remembered significantly more of them the following day than students who stayed awake for the same period, even when the total time between learning and testing was identical. The implication for learners is clear: staying up all night to cram may be counterproductive.",
    questions: [
      "What did people previously believe about sleep?|The brain was inactive|It improved memory|It was harmful|It was only needed by children",
      "Why was the timing identical in the study?|To make sure sleep was the only difference|Because students were tired|To make the test easier|Because the words were difficult",
      "What does the writer suggest about cramming all night?|It may do more harm than good|It is the best strategy|It only works for word lists|It has never been studied",
    ],
  },
  {
    id: "r-B2-2",
    level: "B2",
    title: "The four-day week",
    text: "Advocates of the four-day working week argue that it boosts productivity, morale and staff retention. Trials in several countries have produced encouraging results: many participating firms reported that output held steady or even rose, while employees reported lower levels of stress and burnout. Critics, however, point out that most trials involved office-based companies that volunteered to take part, and were therefore likely to be enthusiastic from the outset. Whether the model can work in sectors such as healthcare or manufacturing, where output is closely tied to hours worked, remains an open question.",
    questions: [
      "According to the trials, what happened to output in many firms?|It stayed the same or increased|It fell sharply|It could not be measured|It depended on salaries",
      "Why do critics question the results?|The companies chose to take part|The trials were too long|Employees were paid more|Only factories took part",
      "What does 'remains an open question' suggest?|It is not yet known|It has been proven false|Everyone agrees|It is illegal",
    ],
  },
  {
    id: "r-C1-1",
    level: "C1",
    title: "Vanishing languages",
    text: "Linguists estimate that of the roughly 7,000 languages spoken today, as many as half could fall silent by the end of the century. Language death rarely occurs through a dramatic event; far more often it is the cumulative result of countless individual decisions, as parents conclude that their children's prospects lie in a dominant national or global language. Each loss, however, entails more than the disappearance of a vocabulary. Languages encode distinctive ways of categorising the world — systems of kinship, spatial orientation or ecological knowledge that may have taken millennia to develop and that rarely survive translation intact.",
    questions: [
      "How does language death typically happen, according to the text?|Gradually, through many personal choices|Through sudden political events|Because of natural disasters|Through government bans",
      "Why do parents often stop passing on a minority language?|They believe another language offers better opportunities|Schools forbid it|It is too difficult to learn|They have forgotten it",
      "What is the writer's main point in the last sentence?|Languages hold unique knowledge that is hard to preserve|Translation is always accurate|Vocabulary is the most important part of a language|Kinship systems are universal",
    ],
  },
  {
    id: "r-C1-2",
    level: "C1",
    title: "The price of 'free'",
    text: "Digital platforms are frequently described as 'free', yet this framing obscures the nature of the exchange. Users pay not with money but with attention, and attention, unlike money, cannot be earned back. Because platform revenues depend on maximising the time users spend engaged, design choices — infinite scroll, variable rewards, autoplay — are optimised less for user wellbeing than for retention. Critics argue that the resulting asymmetry is profound: on one side, teams of engineers armed with vast behavioural datasets; on the other, an individual relying on willpower alone.",
    questions: [
      "What does the writer imply by putting 'free' in quotation marks?|The services are not truly without cost|The services are illegal|Users pay with money|The platforms are charities",
      "Why are features like autoplay used?|To keep users on the platform longer|To improve wellbeing|To save energy|To reduce data use",
      "What 'asymmetry' do critics describe?|An unequal contest between platforms and individuals|A gap between rich and poor users|A conflict between old and young engineers|A disagreement among regulators",
    ],
  },
  {
    id: "r-C2-1",
    level: "C2",
    title: "Rethinking the history of science",
    text: "It is tempting to read the history of science as a steady march from ignorance to enlightenment, in which each generation corrects the errors of its predecessors. Such Whiggish narratives, however, flatten the contingencies that shaped which ideas prevailed. Theories were frequently adopted not because the evidence was decisive but because their proponents occupied influential positions, wrote more persuasively, or simply outlived their rivals. To acknowledge this is not to embrace relativism; it is to recognise that the reliability of scientific knowledge rests on institutional processes of scrutiny, not on the infallibility of any individual or era.",
    questions: [
      "What criticism does the writer make of 'Whiggish narratives'?|They ignore the chance factors behind which ideas succeeded|They exaggerate the errors of past scientists|They are too relativist|They focus too much on institutions",
      "Which factor is NOT mentioned as helping a theory prevail?|Government funding|Its supporters' influence|Persuasive writing|Outliving rivals",
      "What is the writer's position on relativism?|Recognising contingency does not require it|Science is purely relative|Relativism explains scientific progress|It is the only honest view",
    ],
  },
  {
    id: "r-C2-2",
    level: "C2",
    title: "Translating jokes",
    text: "Translators of humour face a peculiarly thankless task. A pun that delights in the original may, rendered literally, leave the reader baffled; rendered freely, it may delight, but at the cost of fidelity. The most celebrated translators have tended to treat such moments not as problems to be solved but as invitations to compensate — sacrificing a joke in one place and inventing an equivalent elsewhere, so that the overall texture of the work is preserved even where its individual threads are not. Purists deplore the practice as a liberty too far; its defenders retort that literal fidelity which produces a lifeless text is itself a form of betrayal.",
    questions: [
      "Why is translating humour described as 'thankless'?|Every approach has a cost that someone will criticise|Translators are poorly paid|Readers never notice jokes|Puns are easy to translate",
      "What does 'compensate' mean in this context?|Add equivalent effects elsewhere in the text|Pay the original author|Remove all the jokes|Explain jokes in footnotes",
      "How do defenders respond to purists?|A literal but lifeless translation is also unfaithful|Purists are right|Humour should never be translated|Fidelity does not matter",
    ],
  },
];

export const LISTENING: Passage[] = [
  {
    id: "l-A1-1",
    level: "A1",
    title: "At a hotel",
    text: "Good morning. Welcome to City Hotel. Your room is number two-oh-five, on the second floor. Breakfast is from six thirty to ten o'clock in the restaurant. The swimming pool is on the top floor. Here is your key. Have a nice stay!",
    questions: [
      "What is the room number?|205|250|215|520",
      "When does breakfast finish?|At 10 o'clock|At 6:30|At 9 o'clock|At 10:30",
      "Where is the swimming pool?|On the top floor|On the second floor|Next to the restaurant|Outside the hotel",
    ],
  },
  {
    id: "l-A1-2",
    level: "A1",
    title: "A phone message",
    text: "Hi Mum, it's Ben. I'm at the supermarket. They don't have any apples today, so I'm buying bananas. I also have milk, bread and eggs. Do you want cheese? Call me back, please. I'm home at six.",
    questions: [
      "Where is Ben?|At the supermarket|At home|At school|At the bank",
      "What is Ben buying instead of apples?|Bananas|Oranges|Cheese|Grapes",
      "When will Ben be home?|At six|At seven|At five|At noon",
    ],
  },
  {
    id: "l-A2-1",
    level: "A2",
    title: "Station announcement",
    text: "Attention, please. The ten fifteen train to Ayutthaya is delayed by about twenty minutes because of a problem with the signals. It will now leave from platform four, not platform two. We are sorry for any inconvenience. Passengers for Lop Buri, please change at Ayutthaya.",
    questions: [
      "Why is the train late?|A signal problem|Bad weather|A missing driver|An accident",
      "Which platform will the train leave from?|Platform 4|Platform 2|Platform 10|Platform 15",
      "What should passengers to Lop Buri do?|Change trains at Ayutthaya|Wait until tomorrow|Take a bus|Go to platform two",
    ],
  },
  {
    id: "l-A2-2",
    level: "A2",
    title: "My weekend",
    text: "So, my weekend was quite busy. On Saturday morning I helped my friend move to her new apartment. It's on the eighth floor and the lift was broken, so we carried everything up the stairs! In the evening we were too tired to cook, so we ordered pizza. On Sunday I stayed at home, read a book and watched a film.",
    questions: [
      "What did the speaker do on Saturday morning?|Helped a friend move|Went shopping|Cooked lunch|Watched a film",
      "Why was it difficult?|The lift wasn't working|It was raining|They had no car|The apartment was far away",
      "What did they have for dinner on Saturday?|Pizza|Nothing|Home-cooked food|Noodles",
    ],
  },
  {
    id: "l-B1-1",
    level: "B1",
    title: "Dental clinic voicemail",
    text: "Hi, this is a message for Sarah from Green Dental Clinic. I'm calling about your appointment on Thursday at two o'clock. Unfortunately, Doctor Lee is going to be away at a conference that day. We can offer you Friday morning at nine thirty, or next Tuesday at four. Could you call us back to let us know which one you prefer? Thanks, bye.",
    questions: [
      "Why is the clinic calling?|To change an appointment|To confirm a payment|To offer a discount|To ask about a conference",
      "Why can't Doctor Lee see Sarah on Thursday?|She will be at a conference|She is ill|The clinic is closed|She is on holiday",
      "Which new time is offered?|Friday at 9:30|Thursday at 4:00|Monday at 2:00|Friday at 2:00",
    ],
  },
  {
    id: "l-B1-2",
    level: "B1",
    title: "Learning the guitar",
    text: "When I started learning the guitar, I made a big mistake: I tried to practise for three hours every Saturday, and then didn't touch it for the rest of the week. I made very slow progress. A teacher told me it's much better to practise for just fifteen or twenty minutes every day. I tried it, and within two months I could play songs I'd never managed before. I think the same is true for learning languages — little and often is the key.",
    questions: [
      "What was the speaker's mistake?|Practising a lot but only once a week|Practising every day|Having no teacher|Choosing the wrong guitar",
      "What did the teacher advise?|Short daily practice|Longer weekend sessions|Learning a different instrument|Taking a break",
      "What is the speaker's main message?|Regular short practice works best|Guitar is easier than languages|Teachers are unnecessary|Three hours is the minimum",
    ],
  },
  {
    id: "l-B2-1",
    level: "B2",
    title: "Running a bakery",
    text: "Interviewer: So, you've been running your own bakery for five years now. What's been the biggest challenge? Owner: Honestly, it's not the baking; it's managing cash flow. In the first year, we were busy every day, so I assumed everything was fine. But I'd underestimated how long some of our corporate clients took to pay their invoices. At one point, we nearly couldn't pay our suppliers, even though on paper we were making a profit. These days I insist on payment within fourteen days, and I keep a reserve of at least three months' costs.",
    questions: [
      "What does the owner say was the biggest challenge?|Managing the flow of money|Baking enough bread|Finding staff|Competition",
      "Why did the bakery nearly have problems paying suppliers?|Some clients paid late|Sales were low|Prices went up|A supplier went bankrupt",
      "What does she do now to prevent problems?|Keeps a cash reserve|Works only with corporate clients|Bakes less|Pays suppliers late",
    ],
  },
  {
    id: "l-B2-2",
    level: "B2",
    title: "Better meetings",
    text: "Today's tip is about meetings. Research suggests that the average office worker spends nearly a third of their week in meetings, and that many of those meetings are considered unproductive by the people who attend them. So before you send out that invitation, ask yourself: could this be an email? If the answer is no, make sure there's a clear agenda, invite only the people who genuinely need to be there, and finish by agreeing who is responsible for each action. You'll be surprised how much time you save.",
    questions: [
      "What does the research suggest?|Many meetings are seen as unproductive|Meetings increase productivity|Workers want more meetings|Emails are too long",
      "What should you ask before arranging a meeting?|Could this be an email?|Who will bring coffee?|How long should it last?|Is the room free?",
      "What should happen at the end of a meeting?|People agree who will do each task|Everyone sends an email|The agenda is written|The next meeting is booked",
    ],
  },
  {
    id: "l-C1-1",
    level: "C1",
    title: "The endowment effect",
    text: "One of the more counterintuitive findings in behavioural economics concerns what's known as the endowment effect. In a classic experiment, half the participants were given a coffee mug and then asked how much they'd sell it for; the other half were asked how much they'd pay to buy one. Rationally, the figures should have been similar. In fact, owners demanded roughly twice what buyers were willing to pay. The mere fact of ownership, it seems, inflates the value we attach to an object — which goes some way towards explaining why people hold on to things, and investments, long after it would be sensible to let them go.",
    questions: [
      "What did the experiment show?|Owners valued the mug much more than buyers|Buyers paid more than owners|Everyone valued the mug equally|People preferred money to mugs",
      "Why does the speaker call the finding 'counterintuitive'?|It goes against what rational behaviour predicts|It was difficult to measure|It used coffee mugs|It was the first experiment of its kind",
      "What real-world behaviour does the effect help to explain?|Keeping things or investments for too long|Spending money impulsively|Saving for retirement|Buying cheap products",
    ],
  },
  {
    id: "l-C1-2",
    level: "C1",
    title: "In praise of boredom",
    text: "Host: Your new book argues that boredom is underrated. That's quite a claim. Author: It is, but I stand by it. We tend to treat boredom as something to be eliminated, and our phones make that remarkably easy. But boredom serves a function: it's a signal that what we're doing isn't meeting our needs, and it pushes us to seek something more meaningful. Several studies have found that people who were made to do a dull task beforehand subsequently came up with more creative ideas. If we never allow ourselves to be bored, we may be short-circuiting that process.",
    questions: [
      "What is the author's main argument?|Boredom has a useful purpose|Boredom should be avoided|Phones make people creative|Dull tasks are pointless",
      "According to the author, what does boredom signal?|What we're doing isn't satisfying us|We need more sleep|We are working too hard|We should use our phones",
      "What does 'short-circuiting that process' mean here?|Stopping boredom from leading to creativity|Speeding up creativity|Making tasks more interesting|Causing technical problems",
    ],
  },
  {
    id: "l-C2-1",
    level: "C2",
    title: "The myth of the lone genius",
    text: "There's a persistent myth that the great innovators were lone geniuses, struck by inspiration in solitary moments. Scrutinise almost any celebrated breakthrough, though, and you'll find it embedded in a dense web of collaborators, rivals and precursors — many of whom arrived at strikingly similar ideas at almost exactly the same time. Historians call this multiple discovery, and its prevalence is telling. It suggests that ideas, far from being the product of singular minds, become, as it were, ripe — contingent on the tools, problems and conversations of their moment. The genius myth isn't merely inaccurate; it distorts how we fund and organise research.",
    questions: [
      "What does 'multiple discovery' suggest?|Ideas emerge when conditions make them possible|Geniuses copy each other|Most discoveries are accidental|Historians exaggerate rivalries",
      "What does the speaker mean by ideas becoming 'ripe'?|Ready to be discovered given the circumstances|Old and outdated|Commercially profitable|Fully tested",
      "Why does the speaker think the genius myth matters?|It affects how research is funded and organised|It discourages young scientists|It is popular in films|It is impossible to disprove",
    ],
  },
  {
    id: "l-C2-2",
    level: "C2",
    title: "Attention and reading",
    text: "I'd take issue with the notion that the decline of long-form reading is simply a matter of shrinking attention spans. That framing, I think, lets the attention merchants off rather lightly. Attention isn't a fixed reservoir that's drained by technology; it's a capacity that's cultivated — or eroded — by habit and environment. Put someone who 'can't concentrate' in a cabin with no signal and a stack of novels, and within a week or so, more often than not, they're reading for hours. What's changed isn't our neurology so much as the ecology in which our attention operates.",
    questions: [
      "What view does the speaker challenge?|That reading declined simply because attention spans got shorter|That people read more today|That novels are too long|That technology is harmless",
      "Why does the speaker mention the cabin with no signal?|To show attention can recover in a different environment|To recommend holidays|To criticise novels|To prove our neurology has changed",
      "What does 'lets the attention merchants off rather lightly' imply?|It underplays the role of companies competing for attention|It blames readers too much|It praises technology companies|It ignores neuroscientists",
    ],
  },
];

/** Speech rate for the browser voice per level (listening). */
export const LISTEN_RATE: Record<Level, number> = {
  A1: 0.8,
  A2: 0.88,
  B1: 0.95,
  B2: 1.0,
  C1: 1.03,
  C2: 1.06,
};

export const PLACEMENT_WRITING_PROMPT = {
  id: "placement-writing",
  text: "Write about a city or town you know well. Describe it, explain what you like and dislike about it, and say whether you would recommend living there and why.",
  th: "เขียนถึงเมืองที่คุณรู้จักดี บรรยายว่าเป็นอย่างไร ชอบและไม่ชอบอะไร และจะแนะนำให้คนอื่นมาอยู่ไหม เพราะอะไร",
  words: "80–200 words",
};

export const PLACEMENT_SPEAKING_PROMPT = {
  id: "placement-speaking",
  text: "Talk about your job or studies: what you do, what you enjoy, what is challenging, and your plans for the future.",
  th: "พูดเรื่องงานหรือการเรียนของคุณ: ทำอะไร ชอบอะไร อะไรยาก และแผนในอนาคต (ประมาณ 1–2 นาที)",
};

/** Self-assessment statements (paraphrased from the CEFR descriptors), 2 per level. */
export const SPEAKING_CAN_DO: { level: Level; text: string }[] = [
  { level: "A1", text: "แนะนำตัวเองและตอบคำถามง่าย ๆ เช่น ชื่อ อายุ ที่อยู่ ได้" },
  { level: "A1", text: "ใช้ประโยคสั้น ๆ ซื้อของหรือสั่งอาหารได้ ถ้าอีกฝ่ายพูดช้า ๆ" },
  { level: "A2", text: "เล่าเรื่องงาน ครอบครัว หรือกิจวัตรประจำวันด้วยประโยคง่าย ๆ ต่อกันได้" },
  { level: "A2", text: "เล่าว่าเมื่อวาน/สุดสัปดาห์ที่แล้วทำอะไร โดยใช้ past tense ได้" },
  { level: "B1", text: "รับมือสถานการณ์ตอนเดินทาง เช่น แจ้งปัญหาที่โรงแรมหรือสนามบิน ได้ด้วยตัวเอง" },
  { level: "B1", text: "เล่าประสบการณ์ ความฝัน เป้าหมาย และให้เหตุผลประกอบสั้น ๆ ได้" },
  { level: "B2", text: "ประชุม/คุยงานกับชาวต่างชาติได้ลื่นไหลพอสมควร โดยไม่ต้องหยุดคิดนาน" },
  { level: "B2", text: "อธิบายมุมมองต่อประเด็นหนึ่ง พร้อมข้อดีข้อเสียของแต่ละทางเลือกได้" },
  { level: "C1", text: "พูดเรื่องซับซ้อนได้คล่อง เลือกคำได้เหมาะกับสถานการณ์โดยไม่ต้องค้นหาคำบ่อย" },
  { level: "C1", text: "นำเสนอหรือโต้แย้งในที่ประชุมได้อย่างมีโครงสร้างและน่าเชื่อถือ" },
  { level: "C2", text: "พูดได้เป็นธรรมชาติ ใช้สำนวนและน้ำเสียงสื่อความหมายแฝงได้" },
  { level: "C2", text: "แก้ไขคำพูดตัวเองระหว่างพูดได้อย่างแนบเนียนจนคนฟังแทบไม่สังเกต" },
];

export const WRITING_SELF_DESCRIPTORS: { level: Level; text: string }[] = [
  { level: "A1", text: "เขียนประโยคสั้น ๆ แยกกัน เช่น I live in Bangkok. It is big." },
  { level: "A2", text: "เขียนประโยคง่าย ๆ เชื่อมด้วย and, but, because ได้ มีผิดบ้างแต่อ่านเข้าใจ" },
  { level: "B1", text: "เขียนเป็นย่อหน้าต่อเนื่อง เล่าเรื่องและให้เหตุผลได้ ใช้ tense หลักได้ค่อนข้างถูก" },
  { level: "B2", text: "เขียนชัดเจน มีรายละเอียด โต้แย้งพร้อมเหตุผลได้ ใช้ connectors หลากหลาย ผิดน้อย" },
  { level: "C1", text: "เขียนเรื่องซับซ้อนได้มีโครงสร้างดี ใช้ศัพท์และโครงสร้างประโยคหลากหลายและแม่นยำ" },
  { level: "C2", text: "เขียนได้ลื่นไหลเป็นธรรมชาติ ปรับสไตล์ตามผู้อ่านได้ แทบไม่มีข้อผิดพลาด" },
];
