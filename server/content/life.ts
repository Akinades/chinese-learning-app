import type { LevelContent } from './types.js'
import a from './life-a.js'
import b from './life-b.js'

const life: LevelContent = {
  level: 'LIFE',
  key: 'life',
  title: 'ภาษาจีนใช้จริงในชีวิตประจำวัน',
  description: 'ประโยคและคำศัพท์ที่ใช้บ่อยในสถานการณ์จริง: ทักทาย สั่งอาหาร ซื้อของ ถามทาง เดินทาง โรงแรม ฉุกเฉิน',
  words: [...a.words, ...b.words].filter((w, i, arr) => arr.findIndex((x) => x.hanzi === w.hanzi) === i),
  lessons: [...a.lessons, ...b.lessons],
}
export default life
