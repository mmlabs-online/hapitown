// The festival square and the shared garden: what belongs to the whole town and grows with everybody's help.
// Shared by the authoritative town and the browser. The actions are in live.js, the windows in commons-ui.js.
const townCommons = (() => {
  const node = typeof module !== 'undefined'
  const seasons = node ? require('./seasons') : townSeasons, events = node ? require('./events') : townEvents
  const HOUR = 3600000
  // One occasion at a time. gifts: what a resident may bring, in the order of commons.png. goals: what the town reaches at each step.
  const themes = {
    noel: {
      name: 'Cây thông Noel', icon: '🎄', verb: 'Treo lên cây', where: 'trên cây thông', treat: 'cake',
      about: 'Mỗi cư dân treo một món mỗi ngày. Cây càng nhiều đồ, đêm càng lung linh.',
      gifts: ['Châu đỏ', 'Châu vàng', 'Ngôi sao', 'Hộp quà', 'Chuông vàng'], goals: ['Cây lên đèn', 'Quà chất đầy gốc cây', 'Đêm Noel rực rỡ'],
    },
    tet: {
      name: 'Nồi bánh chưng', icon: '🧧', verb: 'Góp cho nồi bánh', where: 'bên nồi bánh chưng', treat: 'tea',
      about: 'Cả phố góp củi, lá, gạo nếp để nấu bánh chưng dưới gốc cây nêu. Bánh chín thì chia cho người góp.',
      gifts: ['Bó củi', 'Lá dong', 'Gạo nếp', 'Bánh gói sẵn', 'Cành đào'], goals: ['Nồi bánh lên lửa', 'Nước sôi, thơm mùi lá dong', 'Bánh chín, cả phố chia nhau'],
    },
    moon: {
      name: 'Đèn trung thu', icon: '🏮', verb: 'Treo đèn', where: 'trên dây đèn', treat: 'pastry',
      about: 'Mỗi người treo một chiếc đèn quanh ông sao lớn, chờ trăng lên rồi cùng rước.',
      gifts: ['Đèn ông sao', 'Đèn lồng đỏ', 'Đèn kéo quân', 'Đèn hoa sen', 'Đèn cá chép'], goals: ['Dây đèn sáng', 'Đoàn rước đông vui', 'Đêm trăng phá cỗ'],
    },
    ween: {
      name: 'Bí ngô khổng lồ', icon: '🎃', verb: 'Bày ra quảng trường', where: 'quanh trái bí lớn', treat: 'candy',
      about: 'Khắc một trái bí rồi đặt quanh trái bí khổng lồ. Càng đông bí, ma càng ít dám tới.',
      gifts: ['Bí cười', 'Bí nhe răng', 'Bí ngạc nhiên', 'Bí ma trắng', 'Ma nhí'], goals: ['Bí lớn thắp nến', 'Vòng bí khép kín', 'Đêm hội xin kẹo'],
    },
    picnic: {
      name: 'Dã ngoại quảng trường', icon: '🧺', verb: 'Góp vào mâm', where: 'trên bãi cỏ', treat: 'melon',
      about: 'Ngày thường, cả phố góp đồ ăn cho buổi dã ngoại. Cuối tuần có thêm chợ phiên. Mỗi tuần một mâm mới.',
      gifts: ['Dưa hấu', 'Bánh mì', 'Nước cam', 'Bắp nướng', 'Con diều'], goals: ['Đủ món khai tiệc', 'Mâm đầy ắp', 'Tiệc cả phố'],
    },
  }
  // Week days are counted from Monday.
  const weekday = (game) => (((seasons.dayOf(game) + 3) % 7) + 7) % 7
  // An event of the GM without a guest of its own leaves the holiday of the calendar in place.
  // The occasion of the square: the holiday the calendar or the GM is running, or the picnic of this week.
  function occasion(game, show) {
    const host = events.host(game, show) || events.host(game), key = host && themes[host.key] ? host.key : 'picnic'
    return { key, id: key === 'picnic' ? 'picnic:' + Math.floor((seasons.dayOf(game) + 3) / 7) : host.id, market: key === 'picnic' && weekday(game) > 4 }
  }
  const STEPS = 3
  const goals = (cfg) => [1, 3, 6].map((n) => n * cfg.festivalGoal)
  const steps = (count, cfg) => goals(cfg).filter((n) => count >= n).length
  // What step n gives each contributor.
  const reward = (n, cfg) => n * cfg.festivalPrize

  // seed and yield are in stamps at 100 percent; a flower gives itself instead of stamps.
  const crops = {
    carrot: { name: 'Cà rốt', seed: 3, hours: 8, gain: 7 },
    tomato: { name: 'Cà chua', seed: 5, hours: 16, gain: 12 },
    corn: { name: 'Bắp', seed: 8, hours: 24, gain: 18 },
    melon: { name: 'Dưa hấu', seed: 12, hours: 48, gain: 28 },
    sunflower: { name: 'Hướng dương', seed: 5, hours: 20, flower: 'sunflower' },
    rose: { name: 'Hoa hồng', seed: 10, hours: 40, flower: 'rose' },
  }
  const known = (key) => typeof key === 'string' && Object.hasOwn(crops, key)
  // Each watering shortens the whole growth; only the first MOST count.
  const MOST = 6
  const length = (bed, cfg) => crops[bed.k].hours * HOUR * (1 - Math.min(90, Math.min(MOST, bed.drops) * cfg.gardenBoost) / 100)
  const ready = (bed, cfg) => bed.at + length(bed, cfg)
  const grown = (bed, t, cfg) => Math.max(0, Math.min(1, (t - bed.at) / Math.max(1, length(bed, cfg))))
  const stage = (bed, t, cfg) => { const f = grown(bed, t, cfg); return f >= 1 ? 2 : f >= .35 ? 1 : 0 }
  const gain = (key, cfg) => Math.round((crops[key].gain || 0) * cfg.gardenGain / 100)
  return { themes, occasion, goals, steps, reward, STEPS, crops, known, MOST, ready, grown, stage, gain }
})()
if (typeof module !== 'undefined') module.exports = townCommons
