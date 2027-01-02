// The hidden tasks of the landmarks: the tip for the chief, the answer and the check. Only the server reads this file;
// the riddles and the gifts, which everybody may see, are in landmark.js.
const landmark = require('./landmark')
const flowers = ['daisy', 'phoenix', 'sunflower', 'rose', 'lotus']
// f is what facts() makes of a site.
const tasks = {
  khue: ['Điểm nằm ở trò xây. Cứ chơi thật khéo, và chơi nhiều lần.', 'Được 3 công ở trò xây ít nhất 10 lần', (f) => f.perfect >= 10],
  pagoda: ['Xem mục góp vật liệu. Chỉ một loài hoa là đúng ý vua.', 'Góp ít nhất 9 hoa sen', (f) => (f.goods.lotus || 0) >= 9],
  bridge: ['Để ý ai góp công, không phải góp bao nhiêu. Nam và nữ cần cân nhau.', 'Ít nhất 3 nam và 3 nữ cùng góp công', (f) => f.men >= 3 && f.women >= 3],
  market: ['Đếm số người góp tem, không đếm số tem.', 'Ít nhất 8 cư dân góp tem', (f) => f.payers >= 8],
  church: ['Chọn ngày mà góp công. Xem lịch lễ hội của phố.', 'Góp ít nhất 8 công trong ngày lễ hoặc sự kiện', (f) => f.fest >= 8],
  bitexco: ['Thi với đồng hồ. Rủ cả phố góp dồn vào mấy ngày đầu.', 'Đủ tem và đủ công trong 72 giờ', (f) => f.hours <= 72],
  landmark81: ['Càng đông người có tên trong danh sách góp càng tốt, góp ít cũng tính.', 'Ít nhất 10 cư dân cùng góp', (f) => f.people >= 10],
  lamvien: ['Xem mục góp vật liệu. Hoa nào cũng được, miễn là nhiều.', 'Góp ít nhất 20 bông hoa', (f) => f.flowers >= 20],
  station: ['Thi với đồng hồ, gấp hơn mọi landmark khác. Chuẩn bị tem trước rồi hãy khởi công.', 'Đủ tem và đủ công trong 48 giờ', (f) => f.hours <= 48],
  turtle: ['Giờ góp công mới quan trọng. Hẹn nhau làm khuya.', 'Góp ít nhất 12 công từ 21 giờ đến 5 giờ', (f) => f.night >= 12],
  ngomon: ['Khoan bấm chi ngân sách. Để cư dân tự góp.', 'Không dùng một tem ngân sách nào', (f) => !f.budget],
  dragon: ['Xem đồng hồ của phố, chọn đúng giờ và đúng ngày cuối tuần mà góp công.', 'Góp ít nhất 6 công từ 21 giờ đến 22 giờ thứ bảy hoặc chủ nhật', (f) => f.fire >= 6],
  golden: ['Cần vài người làm thật nhiều công, không cần đông.', 'Có 2 cư dân, mỗi người góp ít nhất 20 công', (f) => f.works.filter((n) => n >= 20).length >= 2],
  ponagar: ['Để ý ai góp công. Rủ các chị em trong phố.', 'Ít nhất 3 nữ cùng góp công', (f) => f.women >= 3],
  halong: ['Xem mục góp vật liệu. Rồng nhả thứ gì thì góp thứ đó.', 'Góp ít nhất 3 bi ngọc', (f) => (f.goods.pearl || 0) >= 3],
  lungcu: ['Để ý ai góp công. Rủ các anh em trong phố.', 'Ít nhất 4 nam cùng góp công', (f) => f.men >= 4],
  buddha: ['Có hai cách góp công: nhanh và chậm. Hãy chọn cách chậm.', 'Góp ít nhất 20 công bằng ca dài, không chơi trò xây', (f) => f.slow >= 20],
  thienmu: ['Giờ góp công mới quan trọng. Hẹn nhau dậy sớm.', 'Góp ít nhất 6 công từ 5 giờ đến 8 giờ sáng', (f) => f.dawn >= 6],
  christ: ['Mỗi người nên góp cả hai thứ, đừng chia nhau.', 'Ít nhất 5 cư dân góp cả tem lẫn công', (f) => f.both >= 5],
  rong: ['Chọn một ngày rồi hẹn cả phố cùng vào góp công.', 'Ít nhất 6 cư dân góp công trong cùng một ngày', (f) => f.crowd >= 6],
  floating: ['Xem mục góp vật liệu. Cần nhiều loại, không cần nhiều món.', 'Góp ít nhất 6 loại vật liệu khác nhau', (f) => Object.keys(f.goods).length >= 6],
  camau: ['Đừng làm dồn. Chia công ra, ngày nào cũng có người góp.', 'Có người góp công trong ít nhất 5 ngày khác nhau', (f) => f.days >= 5],
  terraces: ['Xem trời mà góp công. Trời khô ráo thì chưa cấy được.', 'Góp ít nhất 8 công lúc trời mưa hoặc tuyết', (f) => f.wet >= 8],
}
// After so many buildings without success the chief is told the answer itself.
const PATIENCE = 2
// people: { id: is a man } for everybody on the list of the site.
function facts(now, men) {
  const tally = { ...landmark.newTally(), ...now.tally }, list = Object.entries(now.by), workers = list.filter(([, v]) => v[1])
  return {
    ...tally,
    hours: ((now.full ?? Infinity) - now.from) / landmark.HOUR,
    people: list.length,
    payers: list.filter(([, v]) => v[0]).length,
    both: list.filter(([, v]) => v[0] && v[1]).length,
    works: workers.map(([, v]) => v[1]),
    men: workers.filter(([id]) => men[id]).length,
    women: workers.filter(([id]) => men[id] === false).length,
    flowers: flowers.reduce((n, k) => n + (tally.goods[k] || 0), 0),
    days: Object.keys(tally.days).length,
    crowd: Math.max(0, ...Object.values(tally.days).map((ids) => ids.length)),
  }
}
const solved = (key, now, men) => tasks[key][2](facts(now, men))
const answer = (key) => tasks[key][1]
// What a resident may know beyond the riddles: { key: { tip, answer } }. Answers of opened gifts are for everybody.
function known(state, chief) {
  const out = {}
  for (const key of Object.keys(tasks)) {
    const built = state?.built?.[key], open = built?.secret || (chief && (built?.tries || 0) >= PATIENCE)
    if (open) out[key] = { answer: answer(key) }
    else if (chief) out[key] = { tip: tasks[key][0] }
  }
  return out
}
module.exports = { tasks, PATIENCE, facts, solved, answer, known }
