import type { WordSeed, LessonSeed } from './types.js'

const words: WordSeed[] = [
  // ---- 1 ทักทาย-ลา ----
  { hanzi: '你好', pinyin: 'nǐ hǎo', meaning_th: 'สวัสดี', example_zh: '你好，老师！', example_th: 'สวัสดีครับ/ค่ะ คุณครู' },
  { hanzi: '早上好', pinyin: 'zǎoshang hǎo', meaning_th: 'อรุณสวัสดิ์ (สวัสดีตอนเช้า)', example_zh: '早上好，你吃饭了吗？', example_th: 'สวัสดีตอนเช้า กินข้าวหรือยัง' },
  { hanzi: '晚安', pinyin: 'wǎn ān', meaning_th: 'ราตรีสวัสดิ์', example_zh: '晚安，明天见。', example_th: 'ราตรีสวัสดิ์ เจอกันพรุ่งนี้' },
  { hanzi: '再见', pinyin: 'zàijiàn', meaning_th: 'ลาก่อน, แล้วพบกันใหม่', example_zh: '再见，明天见！', example_th: 'ลาก่อน เจอกันพรุ่งนี้!' },
  { hanzi: '你好吗', pinyin: 'nǐ hǎo ma', meaning_th: 'สบายดีไหม', example_zh: '好久不见，你好吗？', example_th: 'ไม่ได้เจอกันนาน สบายดีไหม' },
  { hanzi: '我很好', pinyin: 'wǒ hěn hǎo', meaning_th: 'ฉันสบายดี', example_zh: '我很好，谢谢。', example_th: 'ฉันสบายดี ขอบคุณ' },
  { hanzi: '你呢', pinyin: 'nǐ ne', meaning_th: 'แล้วคุณล่ะ', example_zh: '我很好，你呢？', example_th: 'ฉันสบายดี แล้วคุณล่ะ' },

  // ---- 2 แนะนำตัว ----
  { hanzi: '我叫', pinyin: 'wǒ jiào', meaning_th: 'ฉันชื่อ...', example_zh: '我叫小美。', example_th: 'ฉันชื่อเสี่ยวเหม่ย' },
  { hanzi: '名字', pinyin: 'míngzi', meaning_th: 'ชื่อ', example_zh: '我的名字是小明。', example_th: 'ชื่อของฉันคือเสี่ยวหมิง' },
  { hanzi: '你叫什么名字', pinyin: 'nǐ jiào shénme míngzi', meaning_th: 'คุณชื่ออะไร', example_zh: '你好，你叫什么名字？', example_th: 'สวัสดี คุณชื่ออะไร' },
  { hanzi: '泰国人', pinyin: 'tàiguó rén', meaning_th: 'คนไทย', example_zh: '我是泰国人。', example_th: 'ฉันเป็นคนไทย' },
  { hanzi: '中国人', pinyin: 'zhōngguó rén', meaning_th: 'คนจีน', example_zh: '他是中国人。', example_th: 'เขาเป็นคนจีน' },
  { hanzi: '哪国人', pinyin: 'nǎ guó rén', meaning_th: 'คนชาติไหน', example_zh: '你是哪国人？', example_th: 'คุณเป็นคนชาติอะไร' },
  { hanzi: '认识你很高兴', pinyin: 'rènshi nǐ hěn gāoxìng', meaning_th: 'ยินดีที่ได้รู้จัก', example_zh: '你好，认识你很高兴。', example_th: 'สวัสดี ยินดีที่ได้รู้จักนะ' },

  // ---- 3 ขอบคุณ ขอโทษ มารยาท ----
  { hanzi: '谢谢', pinyin: 'xièxie', meaning_th: 'ขอบคุณ', example_zh: '谢谢你的帮助。', example_th: 'ขอบคุณที่ช่วยนะ' },
  { hanzi: '不客气', pinyin: 'bú kèqi', meaning_th: 'ไม่ต้องเกรงใจ, ยินดี', example_zh: '不客气，这是我应该做的。', example_th: 'ไม่ต้องเกรงใจ นี่เป็นสิ่งที่ฉันควรทำ' },
  { hanzi: '对不起', pinyin: 'duìbuqǐ', meaning_th: 'ขอโทษ', example_zh: '对不起，我来晚了。', example_th: 'ขอโทษ ฉันมาช้า' },
  { hanzi: '没关系', pinyin: 'méi guānxi', meaning_th: 'ไม่เป็นไร', example_zh: '没关系，请坐。', example_th: 'ไม่เป็นไร เชิญนั่ง' },
  { hanzi: '请', pinyin: 'qǐng', meaning_th: 'กรุณา, เชิญ', example_zh: '请喝茶。', example_th: 'เชิญดื่มชา' },
  { hanzi: '请问', pinyin: 'qǐngwèn', meaning_th: 'ขอถามหน่อย', example_zh: '请问，洗手间在哪儿？', example_th: 'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน' },
  { hanzi: '不好意思', pinyin: 'bù hǎoyìsi', meaning_th: 'ขอโทษนะ, เกรงใจ', example_zh: '不好意思，请让一下。', example_th: 'ขอโทษนะ ขอทางหน่อย' },

  // ---- 4 ตัวเลข 1-10 และบอกราคา ----
  { hanzi: '一二三', pinyin: 'yī èr sān', meaning_th: 'หนึ่ง สอง สาม', example_zh: '一二三，我们走吧！', example_th: 'หนึ่ง สอง สาม ไปกันเถอะ' },
  { hanzi: '四五六', pinyin: 'sì wǔ liù', meaning_th: 'สี่ ห้า หก', example_zh: '这个五块，那个六块。', example_th: 'อันนี้ห้าหยวน อันนั้นหกหยวน' },
  { hanzi: '七八九十', pinyin: 'qī bā jiǔ shí', meaning_th: 'เจ็ด แปด เก้า สิบ', example_zh: '我有八个，他有十个。', example_th: 'ฉันมีแปดอัน เขามีสิบอัน' },
  { hanzi: '多少钱', pinyin: 'duōshao qián', meaning_th: 'ราคาเท่าไร', example_zh: '这个多少钱？', example_th: 'อันนี้ราคาเท่าไร' },
  { hanzi: '太贵了', pinyin: 'tài guì le', meaning_th: 'แพงเกินไป', example_zh: '太贵了，我不买。', example_th: 'แพงไป ฉันไม่ซื้อ' },
  { hanzi: '便宜一点', pinyin: 'piányi yìdiǎn', meaning_th: 'ลดหน่อย, ถูกลงหน่อย', example_zh: '便宜一点，好吗？', example_th: 'ลดหน่อยได้ไหม' },
  { hanzi: '块', pinyin: 'kuài', meaning_th: 'หยวน (คำพูด)', example_zh: '这个十块。', example_th: 'อันนี้สิบหยวน' },
  { hanzi: '这个', pinyin: 'zhège', meaning_th: 'อันนี้', example_zh: '我要这个。', example_th: 'ฉันเอาอันนี้' },

  // ---- 5 สั่งอาหาร ----
  { hanzi: '我要', pinyin: 'wǒ yào', meaning_th: 'ฉันเอา, ฉันต้องการ', example_zh: '我要一碗米饭。', example_th: 'ฉันเอาข้าวหนึ่งชาม' },
  { hanzi: '一个', pinyin: 'yí gè', meaning_th: 'หนึ่งอัน', example_zh: '我要一个包子。', example_th: 'ฉันเอาซาลาเปาหนึ่งลูก' },
  { hanzi: '来一杯水', pinyin: 'lái yì bēi shuǐ', meaning_th: 'ขอน้ำหนึ่งแก้ว', example_zh: '服务员，来一杯水。', example_th: 'พนักงาน ขอน้ำหนึ่งแก้ว' },
  { hanzi: '好吃', pinyin: 'hǎochī', meaning_th: 'อร่อย', example_zh: '这个菜很好吃。', example_th: 'อาหารจานนี้อร่อยมาก' },
  { hanzi: '不要辣', pinyin: 'bú yào là', meaning_th: 'ไม่เอาเผ็ด', example_zh: '我要炒饭，不要辣。', example_th: 'ฉันเอาข้าวผัด ไม่เอาเผ็ด' },
  { hanzi: '买单', pinyin: 'mǎidān', meaning_th: 'เช็กบิล, คิดเงิน', example_zh: '服务员，买单。', example_th: 'พนักงาน เช็กบิลด้วย' },
  { hanzi: '有菜单吗', pinyin: 'yǒu càidān ma', meaning_th: 'มีเมนูไหม', example_zh: '请问，有菜单吗？', example_th: 'ขอถามหน่อย มีเมนูไหม' },
  { hanzi: '我想吃', pinyin: 'wǒ xiǎng chī', meaning_th: 'ฉันอยากกิน', example_zh: '我想吃面条。', example_th: 'ฉันอยากกินก๋วยเตี๋ยว' },
]

const lessons: LessonSeed[] = [
  {
    order: 1,
    title_zh: '你好，再见',
    title_th: 'ทักทายและลา',
    summary_th: 'ทักทายตอนเช้า ถามสบายดีไหม และบอกลาด้วยประโยคสั้นๆ',
    vocab: ['你好', '早上好', '再见', '你好吗', '我很好', '你呢'],
    lines: [
      { speaker: 'A', zh: '你好！早上好！', pinyin: 'nǐ hǎo zǎoshang hǎo', th: 'สวัสดี สวัสดีตอนเช้า', tokens: ['你好', '早上', '好'] },
      { speaker: 'B', zh: '早上好！你好吗？', pinyin: 'zǎoshang hǎo nǐ hǎo ma', th: 'สวัสดีตอนเช้า สบายดีไหม', tokens: ['早上', '好', '你', '好', '吗'] },
      { speaker: 'A', zh: '我很好，你呢？', pinyin: 'wǒ hěn hǎo nǐ ne', th: 'ฉันสบายดี แล้วคุณล่ะ', tokens: ['我', '很', '好', '你', '呢'] },
      { speaker: 'B', zh: '我也很好。', pinyin: 'wǒ yě hěn hǎo', th: 'ฉันก็สบายดีเหมือนกัน', tokens: ['我', '也', '很', '好'] },
      { speaker: 'A', zh: '再见！', pinyin: 'zàijiàn', th: 'ลาก่อน', tokens: ['再见'] },
      { speaker: 'B', zh: '再见！明天见！', pinyin: 'zàijiàn míngtiān jiàn', th: 'ลาก่อน เจอกันพรุ่งนี้', tokens: ['再见', '明天', '见'] },
    ],
    grammar: [
      {
        title_th: 'ถามและตอบว่าสบายดีไหม',
        pattern: '你好吗？ — 我很好，你呢？',
        explain_th:
          'ใช้ 你好吗 ถามคนที่รู้จักกันว่าสบายดีไหม และตอบว่า 我很好 แล้วถามกลับด้วย 你呢 ได้เลย ถ้าเจอคนครั้งแรกหรือคนแปลกหน้า ให้ทักแค่ 你好 ก็พอ เพราะ 你好吗 ใช้กับคนที่คุ้นเคยกันมากกว่า',
        examples: [
          { zh: '你好吗？', pinyin: 'nǐ hǎo ma', th: 'สบายดีไหม' },
          { zh: '我很好，谢谢。', pinyin: 'wǒ hěn hǎo xièxie', th: 'ฉันสบายดี ขอบคุณ' },
          { zh: '我不太好。', pinyin: 'wǒ bú tài hǎo', th: 'ฉันไม่ค่อยสบาย' },
        ],
      },
      {
        title_th: 'ทักทายตามช่วงเวลา',
        pattern: 'ช่วงเวลา + 好',
        explain_th:
          'เติม 好 หลังช่วงเวลาก็ได้คำทักทายทันที เช่น 早上好 (ตอนเช้า) 下午好 (ตอนบ่าย) 晚上好 (ตอนเย็น) ส่วนตอนจะนอนให้พูดว่า 晚安 ในชีวิตจริงคนจีนมักทักสั้นๆ ว่า 你好 ได้ทุกเวลา จึงใช้คำนี้ได้อย่างสบายใจ',
        examples: [
          { zh: '下午好！', pinyin: 'xiàwǔ hǎo', th: 'สวัสดีตอนบ่าย' },
          { zh: '晚上好！', pinyin: 'wǎnshang hǎo', th: 'สวัสดีตอนเย็น' },
          { zh: '晚安！', pinyin: 'wǎn ān', th: 'ราตรีสวัสดิ์' },
        ],
      },
    ],
  },
  {
    order: 2,
    title_zh: '我叫小美',
    title_th: 'แนะนำตัว',
    summary_th: 'บอกชื่อ ถามชื่อ และบอกว่าเป็นคนชาติไหน',
    vocab: ['我叫', '名字', '你叫什么名字', '泰国人', '哪国人', '认识你很高兴'],
    lines: [
      { speaker: 'A', zh: '你叫什么名字？', pinyin: 'nǐ jiào shénme míngzi', th: 'คุณชื่ออะไร', tokens: ['你', '叫', '什么', '名字'] },
      { speaker: 'B', zh: '我叫小美。你呢？', pinyin: 'wǒ jiào xiǎo měi nǐ ne', th: 'ฉันชื่อเสี่ยวเหม่ย แล้วคุณล่ะ', tokens: ['我', '叫', '小美', '你', '呢'] },
      { speaker: 'A', zh: '我叫阿明。', pinyin: 'wǒ jiào ā míng', th: 'ฉันชื่ออาหมิง', tokens: ['我', '叫', '阿明'] },
      { speaker: 'B', zh: '你是哪国人？', pinyin: 'nǐ shì nǎ guó rén', th: 'คุณเป็นคนชาติไหน', tokens: ['你', '是', '哪', '国', '人'] },
      { speaker: 'A', zh: '我是泰国人。', pinyin: 'wǒ shì tàiguó rén', th: 'ฉันเป็นคนไทย', tokens: ['我', '是', '泰国', '人'] },
      { speaker: 'B', zh: '认识你很高兴。', pinyin: 'rènshi nǐ hěn gāoxìng', th: 'ยินดีที่ได้รู้จัก', tokens: ['认识', '你', '很', '高兴'] },
    ],
    grammar: [
      {
        title_th: 'บอกชื่อตัวเอง',
        pattern: '我叫 + ชื่อ',
        explain_th:
          'พูด 我叫 ตามด้วยชื่อ ก็แนะนำตัวได้ทันที และถามชื่อคนอื่นว่า 你叫什么名字 ชื่อภาษาไทยให้พูดออกเสียงไทยตามปกติ หรือถ้าอยากให้คนจีนจำง่ายก็บอกชื่อเล่นสั้นๆ ช้าๆ และพูดซ้ำอีกรอบ',
        examples: [
          { zh: '我叫阿明。', pinyin: 'wǒ jiào ā míng', th: 'ฉันชื่ออาหมิง' },
          { zh: '我叫小美。', pinyin: 'wǒ jiào xiǎo měi', th: 'ฉันชื่อเสี่ยวเหม่ย' },
          { zh: '我叫王大伟。', pinyin: 'wǒ jiào wáng dàwěi', th: 'ฉันชื่อหวังต้าเว่ย' },
        ],
      },
      {
        title_th: 'บอกสัญชาติ',
        pattern: '我是 + ประเทศ + 人',
        explain_th:
          'เอาชื่อประเทศมาใส่หน้า 人 (คน) ก็บอกได้ว่าเป็นคนชาติไหน เช่น 泰国人 คือคนไทย ถ้าอยากถามให้ใช้ 你是哪国人 คำว่า 哪 แปลว่า ไหน ไม่ต้องใส่ 吗 ซ้ำอีก เพราะ 哪 เป็นคำถามอยู่แล้ว',
        examples: [
          { zh: '我是泰国人。', pinyin: 'wǒ shì tàiguó rén', th: 'ฉันเป็นคนไทย' },
          { zh: '他是中国人。', pinyin: 'tā shì zhōngguó rén', th: 'เขาเป็นคนจีน' },
          { zh: '她是日本人。', pinyin: 'tā shì rìběn rén', th: 'เธอเป็นคนญี่ปุ่น' },
        ],
      },
    ],
  },
  {
    order: 3,
    title_zh: '谢谢，对不起',
    title_th: 'ขอบคุณ ขอโทษ มารยาท',
    summary_th: 'คำสุภาพที่ใช้ทุกวัน ทั้งขอบคุณ ขอโทษ และขอถามทาง',
    vocab: ['请问', '请', '谢谢', '不客气', '对不起', '没关系', '不好意思'],
    lines: [
      { speaker: 'A', zh: '请问，这是什么？', pinyin: 'qǐngwèn zhè shì shénme', th: 'ขอถามหน่อย นี่คืออะไร', tokens: ['请问', '这', '是', '什么'] },
      { speaker: 'B', zh: '这是茶，请喝。', pinyin: 'zhè shì chá qǐng hē', th: 'นี่คือชา เชิญดื่ม', tokens: ['这', '是', '茶', '请', '喝'] },
      { speaker: 'A', zh: '谢谢！', pinyin: 'xièxie', th: 'ขอบคุณ', tokens: ['谢谢'] },
      { speaker: 'B', zh: '不客气。', pinyin: 'bú kèqi', th: 'ไม่ต้องเกรงใจ', tokens: ['不', '客气'] },
      { speaker: 'A', zh: '不好意思，对不起。', pinyin: 'bù hǎoyìsi duìbuqǐ', th: 'ขอโทษนะ ขอโทษจริงๆ', tokens: ['不好意思', '对不起'] },
      { speaker: 'B', zh: '没关系。', pinyin: 'méi guānxi', th: 'ไม่เป็นไร', tokens: ['没', '关系'] },
    ],
    grammar: [
      {
        title_th: 'ขอโทษและตอบรับคำขอโทษ',
        pattern: '对不起 / 不好意思 — 没关系',
        explain_th:
          '对不起 ใช้เมื่อทำผิดจริงๆ ส่วน 不好意思 เบากว่า ใช้ตอนขอทาง รบกวน หรือเกรงใจ ผู้ฟังตอบว่า 没关系 (ไม่เป็นไร) ได้เสมอ เคล็ดลับคือเวลาจะเรียกคนหรือเดินผ่านฝูงชนในจีน พูด 不好意思 จะฟังนุ่มนวลกว่า',
        examples: [
          { zh: '对不起，我来晚了。', pinyin: 'duìbuqǐ wǒ lái wǎn le', th: 'ขอโทษ ฉันมาช้า' },
          { zh: '不好意思，请让一下。', pinyin: 'bù hǎoyìsi qǐng ràng yíxià', th: 'ขอโทษนะ ขอทางหน่อย' },
          { zh: '没关系，请坐。', pinyin: 'méi guānxi qǐng zuò', th: 'ไม่เป็นไร เชิญนั่ง' },
        ],
      },
      {
        title_th: 'คำขอร้องสุภาพ 请',
        pattern: '请 + กริยา / 请问 + คำถาม',
        explain_th:
          'ใส่ 请 หน้ากริยาก็กลายเป็นคำเชิญหรือขอร้องที่สุภาพ เช่น 请坐 (เชิญนั่ง) ส่วน 请问 ใช้นำหน้าเวลาจะถามคนแปลกหน้า เช่น ถามทางหรือถามราคา คนจีนมักไม่พูดตอบ 谢谢 ด้วยคำยาวๆ แค่ตอบว่า 不客气 สั้นๆ ก็พอ',
        examples: [
          { zh: '请坐。', pinyin: 'qǐng zuò', th: 'เชิญนั่ง' },
          { zh: '请喝茶。', pinyin: 'qǐng hē chá', th: 'เชิญดื่มชา' },
          { zh: '请问，洗手间在哪儿？', pinyin: 'qǐngwèn xǐshǒujiān zài nǎr', th: 'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน' },
        ],
      },
    ],
  },
  {
    order: 4,
    title_zh: '多少钱？',
    title_th: 'ตัวเลข 1-10 และบอกราคา',
    summary_th: 'นับเลข 1-10 ถามราคา และต่อราคาด้วยประโยคสั้นๆ',
    vocab: ['一二三', '四五六', '七八九十', '多少钱', '太贵了', '便宜一点', '块'],
    lines: [
      { speaker: 'A', zh: '你好，这个多少钱？', pinyin: 'nǐ hǎo zhège duōshao qián', th: 'สวัสดี อันนี้ราคาเท่าไร', tokens: ['你好', '这个', '多少', '钱'] },
      { speaker: 'B', zh: '十块。', pinyin: 'shí kuài', th: 'สิบหยวน', tokens: ['十', '块'] },
      { speaker: 'A', zh: '太贵了！便宜一点。', pinyin: 'tài guì le piányi yìdiǎn', th: 'แพงไป! ลดหน่อย', tokens: ['太', '贵', '了', '便宜', '一点'] },
      { speaker: 'B', zh: '八块，好吗？', pinyin: 'bā kuài hǎo ma', th: 'แปดหยวน ได้ไหม', tokens: ['八', '块', '好', '吗'] },
      { speaker: 'A', zh: '好，我买三个。', pinyin: 'hǎo wǒ mǎi sān gè', th: 'ได้ ฉันซื้อสามอัน', tokens: ['好', '我', '买', '三', '个'] },
      { speaker: 'B', zh: '二十四块。', pinyin: 'èrshísì kuài', th: 'ยี่สิบสี่หยวน', tokens: ['二十四', '块'] },
    ],
    grammar: [
      {
        title_th: 'บอกราคาด้วย 块',
        pattern: 'ตัวเลข + 块',
        explain_th:
          'เลข 1-10 คือ 一 二 三 四 五 六 七 八 九 十 และใส่ 块 ต่อท้ายก็เป็นราคาเป็นหยวนในภาษาพูด เลข 11-19 ใช้ 十 + เลข เช่น 十五 ส่วน 20 ขึ้นไปพูดเลขสองหลักตามลำดับ เช่น 二十八 (ยี่สิบแปด) เทียบกับภาษาไทยได้ง่าย',
        examples: [
          { zh: '五块。', pinyin: 'wǔ kuài', th: 'ห้าหยวน' },
          { zh: '十五块。', pinyin: 'shíwǔ kuài', th: 'สิบห้าหยวน' },
          { zh: '二十八块。', pinyin: 'èrshíbā kuài', th: 'ยี่สิบแปดหยวน' },
        ],
      },
      {
        title_th: 'ต่อราคา',
        pattern: '太 + ADJ + 了 / ADJ + 一点',
        explain_th:
          'ใช้ 太…了 เพื่อบอกว่าอะไรเกินไป เช่น 太贵了 (แพงไป) แล้วตามด้วย 便宜一点 ขอให้ถูกลงอีกหน่อย การต่อราคาทำได้ตามตลาดนัดและร้านเล็กๆ แต่ห้างสรรพสินค้าหรือร้านที่ติดป้ายราคาตายตัวมักไม่ลดให้',
        examples: [
          { zh: '太贵了！', pinyin: 'tài guì le', th: 'แพงไปแล้ว' },
          { zh: '便宜一点，好吗？', pinyin: 'piányi yìdiǎn hǎo ma', th: 'ลดหน่อยได้ไหม' },
          { zh: '太多了，我要少一点。', pinyin: 'tài duō le wǒ yào shǎo yìdiǎn', th: 'เยอะไป ฉันขอน้อยลงหน่อย' },
        ],
      },
    ],
  },
  {
    order: 5,
    title_zh: '我要炒饭',
    title_th: 'สั่งอาหาร',
    summary_th: 'ขอเมนู สั่งอาหาร บอกว่าไม่เอาเผ็ด และเช็กบิล',
    vocab: ['有菜单吗', '我想吃', '我要', '来一杯水', '不要辣', '好吃', '买单'],
    lines: [
      { speaker: 'A', zh: '有菜单吗？', pinyin: 'yǒu càidān ma', th: 'มีเมนูไหม', tokens: ['有', '菜单', '吗'] },
      { speaker: 'B', zh: '有，请看。', pinyin: 'yǒu qǐng kàn', th: 'มีค่ะ เชิญดู', tokens: ['有', '请', '看'] },
      { speaker: 'A', zh: '我想吃炒饭，不要辣。', pinyin: 'wǒ xiǎng chī chǎofàn bú yào là', th: 'ฉันอยากกินข้าวผัด ไม่เอาเผ็ด', tokens: ['我', '想', '吃', '炒饭', '不要', '辣'] },
      { speaker: 'B', zh: '喝什么？', pinyin: 'hē shénme', th: 'ดื่มอะไรคะ', tokens: ['喝', '什么'] },
      { speaker: 'A', zh: '来一杯水。', pinyin: 'lái yì bēi shuǐ', th: 'ขอน้ำหนึ่งแก้ว', tokens: ['来', '一', '杯', '水'] },
      { speaker: 'B', zh: '好的。', pinyin: 'hǎo de', th: 'ได้ค่ะ', tokens: ['好', '的'] },
      { speaker: 'A', zh: '好吃！买单。', pinyin: 'hǎochī mǎidān', th: 'อร่อย! เช็กบิลด้วย', tokens: ['好吃', '买单'] },
    ],
    grammar: [
      {
        title_th: 'สั่งของด้วย 我要 และ 来',
        pattern: '我要 + สิ่งของ / 来 + จำนวน + ลักษณนาม + สิ่งของ',
        explain_th:
          'พูด 我要 แล้วตามด้วยของที่ต้องการก็สั่งได้ทันที หรือใช้ 来 + จำนวน + ลักษณนาม ซึ่งเป็นสำนวนสั่งที่ได้ยินบ่อยในร้านอาหาร ลักษณนามที่ใช้บ่อยคือ 个 (อัน) 杯 (แก้ว) 碗 (ชาม) ถ้าไม่รู้ว่าเรียกว่าอะไร ชี้เมนูแล้วพูด 我要这个 (เอาอันนี้) ก็ได้',
        examples: [
          { zh: '我要一个包子。', pinyin: 'wǒ yào yí gè bāozi', th: 'ฉันเอาซาลาเปาหนึ่งลูก' },
          { zh: '我要一碗米饭。', pinyin: 'wǒ yào yì wǎn mǐfàn', th: 'ฉันเอาข้าวหนึ่งชาม' },
          { zh: '来一杯茶。', pinyin: 'lái yì bēi chá', th: 'ขอชาหนึ่งแก้ว' },
        ],
      },
      {
        title_th: 'ไม่เอา... (ไม่เผ็ด ไม่ใส่ผัก)',
        pattern: '不要 + สิ่งที่ไม่เอา',
        explain_th:
          'ใช้ 不要 ตามด้วยรสหรือส่วนผสมที่ไม่ต้องการ เช่น 不要辣 (ไม่เอาเผ็ด) 不要香菜 (ไม่ใส่ผักชี) อาหารจีนบางภาคเผ็ดมาก จึงควรบอกก่อนสั่ง และเมื่ออิ่มแล้วเรียกพนักงานว่า 服务员 แล้วพูด 买单 เพื่อเช็กบิล',
        examples: [
          { zh: '不要辣。', pinyin: 'bú yào là', th: 'ไม่เอาเผ็ด' },
          { zh: '不要香菜。', pinyin: 'bú yào xiāngcài', th: 'ไม่ใส่ผักชี' },
          { zh: '服务员，买单。', pinyin: 'fúwùyuán mǎidān', th: 'พนักงาน เช็กบิลด้วย' },
        ],
      },
    ],
  },
]

export default { words, lessons }
