import type { LessonSeed, WordSeed } from './types.js'

const words: WordSeed[] = [
  // ---- 6 ซื้อของ/ต่อราคา ----
  { hanzi: '这个', pinyin: 'zhège', meaning_th: 'อันนี้', example_zh: '我要这个。', example_th: 'ฉันเอาอันนี้' },
  { hanzi: '那个', pinyin: 'nàge', meaning_th: 'อันนั้น', example_zh: '那个多少钱？', example_th: 'อันนั้นราคาเท่าไร' },
  { hanzi: '有没有', pinyin: 'yǒu méiyǒu', meaning_th: 'มี...ไหม', example_zh: '有没有大的？', example_th: 'มีอันใหญ่ไหม' },
  { hanzi: '可以便宜吗', pinyin: 'kěyǐ piányi ma', meaning_th: 'ลดราคาได้ไหม', example_zh: '买两个，可以便宜吗？', example_th: 'ซื้อสองชิ้น ลดราคาได้ไหม' },
  { hanzi: '大', pinyin: 'dà', meaning_th: 'ใหญ่', example_zh: '这个太大了。', example_th: 'อันนี้ใหญ่เกินไป' },
  { hanzi: '小', pinyin: 'xiǎo', meaning_th: 'เล็ก', example_zh: '有没有小一点的？', example_th: 'มีอันเล็กกว่านี้ไหม' },
  { hanzi: '贵', pinyin: 'guì', meaning_th: 'แพง', example_zh: '这个很贵。', example_th: 'อันนี้แพงมาก' },
  { hanzi: '可以刷卡吗', pinyin: 'kěyǐ shuākǎ ma', meaning_th: 'รูดบัตรได้ไหม', example_zh: '在这里可以刷卡吗？', example_th: 'ที่นี่รูดบัตรได้ไหม' },

  // ---- 7 ถามทาง ----
  { hanzi: '在哪里', pinyin: 'zài nǎlǐ', meaning_th: 'อยู่ที่ไหน', example_zh: '银行在哪里？', example_th: 'ธนาคารอยู่ที่ไหน' },
  { hanzi: '怎么走', pinyin: 'zěnme zǒu', meaning_th: 'ไปทางไหน, ไปอย่างไร', example_zh: '去机场怎么走？', example_th: 'ไปสนามบินไปอย่างไร' },
  { hanzi: '直走', pinyin: 'zhí zǒu', meaning_th: 'เดินตรงไป', example_zh: '直走五分钟就到。', example_th: 'เดินตรงไปห้านาทีก็ถึง' },
  { hanzi: '左转', pinyin: 'zuǒ zhuǎn', meaning_th: 'เลี้ยวซ้าย', example_zh: '在红绿灯左转。', example_th: 'เลี้ยวซ้ายที่ไฟแดง' },
  { hanzi: '右转', pinyin: 'yòu zhuǎn', meaning_th: 'เลี้ยวขวา', example_zh: '到路口右转。', example_th: 'ถึงสี่แยกให้เลี้ยวขวา' },
  { hanzi: '远', pinyin: 'yuǎn', meaning_th: 'ไกล', example_zh: '地铁站远吗？', example_th: 'สถานีรถไฟใต้ดินไกลไหม' },
  { hanzi: '近', pinyin: 'jìn', meaning_th: 'ใกล้', example_zh: '酒店离这里很近。', example_th: 'โรงแรมอยู่ใกล้ที่นี่มาก' },
  { hanzi: '地铁站', pinyin: 'dìtiězhàn', meaning_th: 'สถานีรถไฟใต้ดิน', example_zh: '地铁站在前面。', example_th: 'สถานีรถไฟใต้ดินอยู่ข้างหน้า' },

  // ---- 8 เรียกรถ-เดินทาง ----
  { hanzi: '出租车', pinyin: 'chūzūchē', meaning_th: 'แท็กซี่', example_zh: '我在路边等出租车。', example_th: 'ฉันรอแท็กซี่อยู่ริมถนน' },
  { hanzi: '打车', pinyin: 'dǎchē', meaning_th: 'เรียกแท็กซี่, นั่งแท็กซี่', example_zh: '这里可以打车吗？', example_th: 'ที่นี่เรียกแท็กซี่ได้ไหม' },
  { hanzi: '请到', pinyin: 'qǐng dào', meaning_th: 'ไปส่งที่...ด้วย', example_zh: '请到火车站。', example_th: 'ไปส่งที่สถานีรถไฟด้วย' },
  { hanzi: '停在这里', pinyin: 'tíng zài zhèlǐ', meaning_th: 'จอดตรงนี้', example_zh: '请停在这里。', example_th: 'กรุณาจอดตรงนี้' },
  { hanzi: '多久', pinyin: 'duōjiǔ', meaning_th: 'นานแค่ไหน', example_zh: '到那里要多久？', example_th: 'ไปถึงที่นั่นใช้เวลานานแค่ไหน' },
  { hanzi: '机场', pinyin: 'jīchǎng', meaning_th: 'สนามบิน', example_zh: '机场离市中心很远。', example_th: 'สนามบินอยู่ไกลจากใจกลางเมืองมาก' },
  { hanzi: '火车站', pinyin: 'huǒchēzhàn', meaning_th: 'สถานีรถไฟ', example_zh: '火车站在哪里？', example_th: 'สถานีรถไฟอยู่ที่ไหน' },
  { hanzi: '几点', pinyin: 'jǐ diǎn', meaning_th: 'กี่โมง', example_zh: '现在几点？', example_th: 'ตอนนี้กี่โมง' },

  // ---- 9 โรงแรม ----
  { hanzi: '我订了房间', pinyin: 'wǒ dìng le fángjiān', meaning_th: 'ฉันจองห้องไว้แล้ว', example_zh: '你好，我订了房间，住两晚。', example_th: 'สวัสดี ฉันจองห้องไว้แล้ว พักสองคืน' },
  { hanzi: '几晚', pinyin: 'jǐ wǎn', meaning_th: 'กี่คืน', example_zh: '你住几晚？', example_th: 'คุณพักกี่คืน' },
  { hanzi: '房卡', pinyin: 'fángkǎ', meaning_th: 'คีย์การ์ดห้อง', example_zh: '这是你的房卡。', example_th: 'นี่คือคีย์การ์ดห้องของคุณ' },
  { hanzi: '早餐', pinyin: 'zǎocān', meaning_th: 'อาหารเช้า', example_zh: '早餐几点开始？', example_th: 'อาหารเช้าเริ่มกี่โมง' },
  { hanzi: 'WiFi密码', pinyin: 'wifi mìmǎ', meaning_th: 'รหัสผ่านไวไฟ', example_zh: '请问，WiFi密码是多少？', example_th: 'ขอถามหน่อย รหัสไวไฟคืออะไร' },
  { hanzi: '退房', pinyin: 'tuì fáng', meaning_th: 'เช็กเอาต์', example_zh: '我想明天早上退房。', example_th: 'ฉันอยากเช็กเอาต์พรุ่งนี้เช้า' },
  { hanzi: '空调坏了', pinyin: 'kōngtiáo huài le', meaning_th: 'แอร์เสีย', example_zh: '房间的空调坏了。', example_th: 'แอร์ในห้องเสีย' },
  { hanzi: '行李', pinyin: 'xíngli', meaning_th: 'กระเป๋าสัมภาระ', example_zh: '我可以放行李吗？', example_th: 'ฉันฝากกระเป๋าได้ไหม' },

  // ---- 10 ไม่สบาย-ขอความช่วยเหลือ ----
  { hanzi: '我不舒服', pinyin: 'wǒ bù shūfu', meaning_th: 'ฉันไม่สบาย', example_zh: '我今天不舒服。', example_th: 'วันนี้ฉันไม่สบาย' },
  { hanzi: '头疼', pinyin: 'tóuténg', meaning_th: 'ปวดหัว', example_zh: '我头疼，想休息。', example_th: 'ฉันปวดหัว อยากพัก' },
  { hanzi: '药', pinyin: 'yào', meaning_th: 'ยา', example_zh: '我要买药。', example_th: 'ฉันต้องการซื้อยา' },
  { hanzi: '救命', pinyin: 'jiùmìng', meaning_th: 'ช่วยด้วย!', example_zh: '救命！有人受伤了！', example_th: 'ช่วยด้วย! มีคนบาดเจ็บ!' },
  { hanzi: '请帮我', pinyin: 'qǐng bāng wǒ', meaning_th: 'ช่วยฉันด้วย', example_zh: '请帮我叫出租车。', example_th: 'ช่วยเรียกแท็กซี่ให้ฉันหน่อย' },
  { hanzi: '我听不懂', pinyin: 'wǒ tīng bu dǒng', meaning_th: 'ฉันฟังไม่เข้าใจ', example_zh: '对不起，我听不懂。', example_th: 'ขอโทษ ฉันฟังไม่เข้าใจ' },
  { hanzi: '请说慢一点', pinyin: 'qǐng shuō màn yìdiǎn', meaning_th: 'กรุณาพูดช้าลงหน่อย', example_zh: '请说慢一点，好吗？', example_th: 'กรุณาพูดช้าลงหน่อย ได้ไหม' },
  { hanzi: '你会说英语吗', pinyin: 'nǐ huì shuō yīngyǔ ma', meaning_th: 'คุณพูดภาษาอังกฤษได้ไหม', example_zh: '请问，你会说英语吗？', example_th: 'ขอถามหน่อย คุณพูดภาษาอังกฤษได้ไหม' },
]

const lessons: LessonSeed[] = [
  {
    order: 6,
    title_zh: '买东西',
    title_th: 'ซื้อของและต่อราคา',
    summary_th: 'ถามหาของ ต่อราคา และถามว่าจ่ายด้วยบัตรได้ไหม',
    vocab: ['有没有', '大', '这个', '贵', '可以便宜吗', '可以刷卡吗'],
    lines: [
      { speaker: 'A', zh: '有没有大的？', pinyin: 'yǒu méiyǒu dà de', th: 'มีอันใหญ่ไหม', tokens: ['有没有', '大', '的'] },
      { speaker: 'B', zh: '有，这个大。', pinyin: 'yǒu zhège dà', th: 'มี อันนี้ใหญ่', tokens: ['有', '这个', '大'] },
      { speaker: 'A', zh: '太贵了，可以便宜吗？', pinyin: 'tài guì le kěyǐ piányi ma', th: 'แพงไป ลดได้ไหม', tokens: ['太', '贵', '了', '可以', '便宜', '吗'] },
      { speaker: 'B', zh: '可以，七十块。', pinyin: 'kěyǐ qīshí kuài', th: 'ได้ เจ็ดสิบหยวน', tokens: ['可以', '七十', '块'] },
      { speaker: 'A', zh: '我要这个，可以刷卡吗？', pinyin: 'wǒ yào zhège kěyǐ shuā kǎ ma', th: 'ฉันเอาอันนี้ รูดบัตรได้ไหม', tokens: ['我要', '这个', '可以', '刷卡', '吗'] },
      { speaker: 'B', zh: '可以。', pinyin: 'kěyǐ', th: 'ได้ค่ะ', tokens: ['可以'] },
    ],
    grammar: [
      {
        title_th: 'ถามหาของ: 有没有 + ของ',
        pattern: '有没有 + ของ (+ 的)？',
        explain_th:
          'ใช้ถามว่าร้านมีของที่ต้องการไหม เติม 的 หลังคำคุณศัพท์ เช่น 大的 (อันใหญ่) 小的 (อันเล็ก) ถ้าชี้ของไปด้วยจะสื่อสารง่ายมาก ตอบรับว่า 有 (มี) และปฏิเสธว่า 没有 (ไม่มี)',
        examples: [
          { zh: '有没有小的？', pinyin: 'yǒu méiyǒu xiǎo de', th: 'มีอันเล็กไหม' },
          { zh: '有没有水？', pinyin: 'yǒu méiyǒu shuǐ', th: 'มีน้ำไหม' },
          { zh: '有没有别的颜色？', pinyin: 'yǒu méiyǒu bié de yánsè', th: 'มีสีอื่นไหม' },
        ],
      },
      {
        title_th: 'ขออนุญาต/ต่อราคา: 可以 + ...吗？',
        pattern: '可以 + การกระทำ + 吗？',
        explain_th:
          '可以...吗 แปลว่า "...ได้ไหม" ใช้ขออนุญาตทุกเรื่อง รวมถึงต่อราคาและถามวิธีจ่ายเงิน ตลาดนัดและร้านเล็ก ๆ ต่อราคาได้ แต่ห้างและร้านแบรนด์มักราคาคงที่ นอกจากนี้ในจีนคนนิยมจ่ายด้วยมือถือ (Alipay/WeChat) จึงควรถามก่อนว่า 可以刷卡吗',
        examples: [
          { zh: '可以刷卡吗？', pinyin: 'kěyǐ shuā kǎ ma', th: 'รูดบัตรได้ไหม' },
          { zh: '可以试试吗？', pinyin: 'kěyǐ shìshi ma', th: 'ขอลองได้ไหม' },
          { zh: '可以拍照吗？', pinyin: 'kěyǐ pāizhào ma', th: 'ถ่ายรูปได้ไหม' },
        ],
      },
    ],
  },
  {
    order: 7,
    title_zh: '问路',
    title_th: 'ถามทาง',
    summary_th: 'ถามทางไปสถานีรถไฟใต้ดินและห้องน้ำ แล้วฟังคำบอกทางง่าย ๆ',
    vocab: ['地铁站', '在哪里', '直走', '左转', '右转', '远', '怎么走'],
    lines: [
      { speaker: 'A', zh: '请问，地铁站在哪里？', pinyin: 'qǐngwèn dìtiězhàn zài nǎlǐ', th: 'ขอถามหน่อย สถานีรถไฟใต้ดินอยู่ที่ไหน', tokens: ['请问', '地铁站', '在', '哪里'] },
      { speaker: 'B', zh: '直走，然后左转。', pinyin: 'zhí zǒu ránhòu zuǒ zhuǎn', th: 'เดินตรงไป แล้วเลี้ยวซ้าย', tokens: ['直走', '然后', '左转'] },
      { speaker: 'A', zh: '远吗？', pinyin: 'yuǎn ma', th: 'ไกลไหม', tokens: ['远', '吗'] },
      { speaker: 'B', zh: '不远，很近。', pinyin: 'bù yuǎn hěn jìn', th: 'ไม่ไกล ใกล้มาก', tokens: ['不', '远', '很', '近'] },
      { speaker: 'A', zh: '厕所怎么走？', pinyin: 'cèsuǒ zěnme zǒu', th: 'ห้องน้ำไปทางไหน', tokens: ['厕所', '怎么走'] },
      { speaker: 'B', zh: '右转就是。', pinyin: 'yòu zhuǎn jiù shì', th: 'เลี้ยวขวาก็ถึง', tokens: ['右转', '就', '是'] },
    ],
    grammar: [
      {
        title_th: 'ถามที่ตั้ง: 请问 + สถานที่ + 在哪里？',
        pattern: '请问 + สถานที่ + 在哪里？',
        explain_th:
          'ขึ้นต้นด้วย 请问 (ขอถามหน่อย) ให้สุภาพ แล้วตามด้วยชื่อสถานที่และ 在哪里 (อยู่ที่ไหน) ถ้าออกเสียงสถานที่ไม่ชัด ให้เปิดชื่อสถานที่ภาษาจีนในแผนที่มือถือแล้วชี้ให้ดู จะเข้าใจตรงกันที่สุด',
        examples: [
          { zh: '请问，地铁站在哪里？', pinyin: 'qǐngwèn dìtiězhàn zài nǎlǐ', th: 'ขอถามหน่อย สถานีรถไฟใต้ดินอยู่ที่ไหน' },
          { zh: '请问，银行在哪里？', pinyin: 'qǐngwèn yínháng zài nǎlǐ', th: 'ขอถามหน่อย ธนาคารอยู่ที่ไหน' },
          { zh: '请问，出口在哪里？', pinyin: 'qǐngwèn chūkǒu zài nǎlǐ', th: 'ขอถามหน่อย ทางออกอยู่ที่ไหน' },
        ],
      },
      {
        title_th: 'ถามและฟังเส้นทาง: 怎么走',
        pattern: '去 + สถานที่ + 怎么走？',
        explain_th:
          'ใช้ 怎么走 ถามว่าไปทางไหน คำตอบที่ได้ยินบ่อยคือ 直走 (ตรงไป) 左转 (เลี้ยวซ้าย) 右转 (เลี้ยวขวา) และ 就是 (ก็ถึงแล้ว) คนจีนมักบอกทางโดยใช้ 红绿灯 (ไฟแดง) หรือ 路口 (สี่แยก) เป็นจุดสังเกต ให้ฟังคำเหล่านี้ไว้',
        examples: [
          { zh: '去火车站怎么走？', pinyin: 'qù huǒchēzhàn zěnme zǒu', th: 'ไปสถานีรถไฟไปทางไหน' },
          { zh: '一直走，右转就是。', pinyin: 'yìzhí zǒu yòu zhuǎn jiù shì', th: 'เดินตรงไปเรื่อย ๆ เลี้ยวขวาก็ถึง' },
          { zh: '离这里远吗？', pinyin: 'lí zhèlǐ yuǎn ma', th: 'ห่างจากที่นี่ไกลไหม' },
        ],
      },
    ],
  },
  {
    order: 8,
    title_zh: '打车',
    title_th: 'เรียกรถและเดินทาง',
    summary_th: 'บอกคนขับแท็กซี่ให้ไปสนามบิน ถามเวลา และขอให้จอด',
    vocab: ['打车', '请到', '机场', '多久', '停在这里'],
    lines: [
      { speaker: 'A', zh: '我要打车，请到机场。', pinyin: 'wǒ yào dǎchē qǐng dào jīchǎng', th: 'ฉันจะนั่งแท็กซี่ ไปส่งที่สนามบินด้วย', tokens: ['我要', '打车', '请到', '机场'] },
      { speaker: 'B', zh: '好，上车吧。', pinyin: 'hǎo shàng chē ba', th: 'ได้ ขึ้นรถเลย', tokens: ['好', '上车', '吧'] },
      { speaker: 'A', zh: '要多久？', pinyin: 'yào duōjiǔ', th: 'ใช้เวลานานแค่ไหน', tokens: ['要', '多久'] },
      { speaker: 'B', zh: '大概四十分钟。', pinyin: 'dàgài sìshí fēnzhōng', th: 'ประมาณสี่สิบนาที', tokens: ['大概', '四十', '分钟'] },
      { speaker: 'A', zh: '好，停在这里，谢谢。', pinyin: 'hǎo tíng zài zhèlǐ xièxie', th: 'ได้ จอดตรงนี้ ขอบคุณ', tokens: ['好', '停在这里', '谢谢'] },
      { speaker: 'B', zh: '到了，一百块。', pinyin: 'dào le yìbǎi kuài', th: 'ถึงแล้ว หนึ่งร้อยหยวน', tokens: ['到', '了', '一百', '块'] },
    ],
    grammar: [
      {
        title_th: 'บอกปลายทาง: 请到 + สถานที่',
        pattern: '请到 + สถานที่',
        explain_th:
          'พูด 请到 ตามด้วยชื่อสถานที่ก็บอกคนขับได้ทันที คนขับแท็กซี่เรียกว่า 师傅 (shīfu) เป็นคำเรียกที่สุภาพ ควรเปิดที่อยู่ภาษาจีนในมือถือให้ดูด้วย และถ้าอยากให้คิดตามมิเตอร์ให้พูดว่า 请打表 (qǐng dǎbiǎo) หรือใช้แอปเรียกรถอย่าง 滴滴 (DiDi) จะสะดวกกว่า',
        examples: [
          { zh: '请到机场。', pinyin: 'qǐng dào jīchǎng', th: 'ไปส่งที่สนามบินด้วย' },
          { zh: '请到火车站。', pinyin: 'qǐng dào huǒchēzhàn', th: 'ไปส่งที่สถานีรถไฟด้วย' },
          { zh: '请到这个地址。', pinyin: 'qǐng dào zhège dìzhǐ', th: 'ไปส่งที่ที่อยู่นี้ด้วย' },
        ],
      },
      {
        title_th: 'ถามเวลาและบอกให้จอด',
        pattern: '要 + 多久 / 几点 + ...？ / 请停在这里',
        explain_th:
          '要多久 ใช้ถามระยะเวลาที่ต้องใช้ ส่วน 几点 ใช้ถามว่ากี่โมง เมื่อถึงที่หมายให้พูด 请停在这里 (กรุณาจอดตรงนี้) ได้เลย เวลาจะลงรถควรดูว่ารถคันที่มาตรงกับเลขทะเบียนในแอปก่อนเสมอ',
        examples: [
          { zh: '到火车站要多久？', pinyin: 'dào huǒchēzhàn yào duōjiǔ', th: 'ไปถึงสถานีรถไฟใช้เวลานานแค่ไหน' },
          { zh: '火车几点开？', pinyin: 'huǒchē jǐ diǎn kāi', th: 'รถไฟออกกี่โมง' },
          { zh: '请停在这里。', pinyin: 'qǐng tíng zài zhèlǐ', th: 'กรุณาจอดตรงนี้' },
        ],
      },
    ],
  },
  {
    order: 9,
    title_zh: '住酒店',
    title_th: 'โรงแรม',
    summary_th: 'เช็กอินด้วยห้องที่จองไว้ ถามเรื่องอาหารเช้า และแจ้งว่าแอร์เสีย',
    vocab: ['我订了房间', '几晚', '早餐', '房卡', '空调坏了'],
    lines: [
      { speaker: 'A', zh: '你好，我订了房间。', pinyin: 'nǐ hǎo wǒ dìng le fángjiān', th: 'สวัสดี ฉันจองห้องไว้แล้ว', tokens: ['你好', '我', '订', '了', '房间'] },
      { speaker: 'B', zh: '住几晚？', pinyin: 'zhù jǐ wǎn', th: 'พักกี่คืนคะ', tokens: ['住', '几晚'] },
      { speaker: 'A', zh: '两晚。有早餐吗？', pinyin: 'liǎng wǎn yǒu zǎocān ma', th: 'สองคืน มีอาหารเช้าไหม', tokens: ['两', '晚', '有', '早餐', '吗'] },
      { speaker: 'B', zh: '有。这是房卡。', pinyin: 'yǒu zhè shì fángkǎ', th: 'มีค่ะ นี่คีย์การ์ดห้อง', tokens: ['有', '这', '是', '房卡'] },
      { speaker: 'A', zh: '空调坏了。', pinyin: 'kōngtiáo huài le', th: 'แอร์เสีย', tokens: ['空调', '坏', '了'] },
      { speaker: 'B', zh: '对不起，我马上来。', pinyin: 'duìbuqǐ wǒ mǎshàng lái', th: 'ขอโทษค่ะ เดี๋ยวฉันไปเดี๋ยวนี้', tokens: ['对不起', '我', '马上', '来'] },
    ],
    grammar: [
      {
        title_th: 'เช็กอิน: 我订了 + ... / 住 + จำนวน + 晚',
        pattern: '我订了 + ห้อง / 住 + จำนวน + 晚',
        explain_th:
          'ตอนเช็กอินพูดว่า 我订了房间 (ฉันจองห้องไว้) แล้วบอกจำนวนคืนด้วย 住...晚 พนักงานมักขอ 护照 (หนังสือเดินทาง) และอาจเก็บ 押金 (เงินมัดจำ) ให้เตรียมพาสปอร์ตไว้ให้พร้อม ส่วนตอนเช็กเอาต์ใช้คำว่า 退房',
        examples: [
          { zh: '我订了房间。', pinyin: 'wǒ dìng le fángjiān', th: 'ฉันจองห้องไว้แล้ว' },
          { zh: '我住三晚。', pinyin: 'wǒ zhù sān wǎn', th: 'ฉันพักสามคืน' },
          { zh: '这是我的护照。', pinyin: 'zhè shì wǒ de hùzhào', th: 'นี่คือพาสปอร์ตของฉัน' },
        ],
      },
      {
        title_th: 'แจ้งของเสีย: ...坏了',
        pattern: 'สิ่งของ + 坏了',
        explain_th:
          '坏了 แปลว่า "เสียแล้ว/พังแล้ว" วางหลังสิ่งของได้เลย เช่น 空调坏了 (แอร์เสีย) ถ้ามีปัญหาให้โทรหรือลงไปแจ้งที่แผนกต้อนรับ (前台 qiántái) แล้วพูดประโยคสั้น ๆ นี้ พนักงานจะเข้าใจทันที',
        examples: [
          { zh: '空调坏了。', pinyin: 'kōngtiáo huài le', th: 'แอร์เสีย' },
          { zh: '电视坏了。', pinyin: 'diànshì huài le', th: 'ทีวีเสีย' },
          { zh: '灯坏了。', pinyin: 'dēng huài le', th: 'ไฟเสีย' },
        ],
      },
    ],
  },
  {
    order: 10,
    title_zh: '我不舒服',
    title_th: 'ไม่สบายและขอความช่วยเหลือ',
    summary_th: 'บอกอาการ ขอให้ช่วย และบอกว่าฟังไม่เข้าใจให้พูดช้าลง',
    vocab: ['我不舒服', '头疼', '药', '请帮我', '我听不懂', '请说慢一点', '你会说英语吗'],
    lines: [
      { speaker: 'A', zh: '我不舒服，头疼。', pinyin: 'wǒ bù shūfu tóuténg', th: 'ฉันไม่สบาย ปวดหัว', tokens: ['我', '不', '舒服', '头疼'] },
      { speaker: 'B', zh: '你吃药了吗？', pinyin: 'nǐ chī yào le ma', th: 'คุณกินยาหรือยัง', tokens: ['你', '吃', '药', '了', '吗'] },
      { speaker: 'A', zh: '没有。请帮我。', pinyin: 'méiyǒu qǐng bāng wǒ', th: 'ยังไม่ได้กิน ช่วยฉันด้วย', tokens: ['没有', '请帮我'] },
      { speaker: 'B', zh: '我们去医院，快一点。', pinyin: 'wǒmen qù yīyuàn kuài yìdiǎn', th: 'เราไปโรงพยาบาลกัน เร็วหน่อย', tokens: ['我们', '去', '医院', '快', '一点'] },
      { speaker: 'A', zh: '我听不懂，请说慢一点。', pinyin: 'wǒ tīng bu dǒng qǐng shuō màn yìdiǎn', th: 'ฉันฟังไม่เข้าใจ กรุณาพูดช้าลงหน่อย', tokens: ['我', '听不懂', '请', '说', '慢', '一点'] },
      { speaker: 'B', zh: '对不起。你会说英语吗？', pinyin: 'duìbuqǐ nǐ huì shuō yīngyǔ ma', th: 'ขอโทษ คุณพูดภาษาอังกฤษได้ไหม', tokens: ['对不起', '你', '会', '说', '英语', '吗'] },
    ],
    grammar: [
      {
        title_th: 'บอกอาการ: 我 + ส่วนของร่างกาย + 疼',
        pattern: '我 + ส่วนของร่างกาย + 疼',
        explain_th:
          'ใช้ 疼 (เจ็บ/ปวด) ต่อจากส่วนของร่างกายเพื่อบอกอาการ หรือพูดกว้าง ๆ ว่า 我不舒服 (ฉันไม่สบาย) ก็ได้ ในจีนเบอร์ฉุกเฉินคือ 120 (รถพยาบาล) และ 110 (ตำรวจ) ส่วนยาทั่วไปซื้อได้ที่ร้านขายยา 药店 (yàodiàn)',
        examples: [
          { zh: '我头疼。', pinyin: 'wǒ tóu téng', th: 'ฉันปวดหัว' },
          { zh: '我肚子疼。', pinyin: 'wǒ dùzi téng', th: 'ฉันปวดท้อง' },
          { zh: '我喉咙疼。', pinyin: 'wǒ hóulóng téng', th: 'ฉันเจ็บคอ' },
        ],
      },
      {
        title_th: 'ขอความช่วยเหลือ: 请 + ...',
        pattern: '救命！/ 请帮我 + ... / 请说慢一点',
        explain_th:
          'ถ้าเหตุฉุกเฉินให้ตะโกน 救命 (ช่วยด้วย) ส่วนเรื่องทั่วไปใช้ 请帮我 (ช่วยฉันหน่อย) ตามด้วยสิ่งที่ต้องการ หากฟังไม่ทันให้พูด 我听不懂 และ 请说慢一点 ซึ่งสุภาพและได้ผลดี หรือถามว่า 你会说英语吗 เพื่อหาคนที่สื่อสารได้',
        examples: [
          { zh: '救命！', pinyin: 'jiùmìng', th: 'ช่วยด้วย!' },
          { zh: '请帮我打电话。', pinyin: 'qǐng bāng wǒ dǎ diànhuà', th: 'ช่วยโทรศัพท์ให้ฉันหน่อย' },
          { zh: '请说慢一点，我听不懂。', pinyin: 'qǐng shuō màn yìdiǎn wǒ tīng bu dǒng', th: 'กรุณาพูดช้าลงหน่อย ฉันฟังไม่เข้าใจ' },
        ],
      },
    ],
  },
]

export default { words, lessons }
