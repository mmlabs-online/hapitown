// The wishing spirit's well, the eggs and the town's shared works: rules used by the town and the browser.
// The town rolls every result itself, the browser only shows the odds. Drawing and pages are in wonder-ui.js.
const townWonder = (() => {
  const R = typeof module !== 'undefined' ? require('./rules') : townRules
  const NEED = 3, STARS = 3
  // Things without a grade climb from one kind to the next.
  const ladders = [R.boxes, R.keyKinds, R.eggs, ['daisy', 'sunflower', 'rose', 'lotus', 'orchid']]
  const nextKind = Object.fromEntries([...ladders.flatMap((l) => l.slice(0, -1).map((k, i) => [k, l[i + 1]])), ['phoenix', 'rose']])
  const graded = (k) => !!R.goods[k][4]
  const relic = (o) => R.relics.includes(o.k)
  // Souvenirs, things in use and broken things stay out of the well.
  const accepts = (o) => !!R.goods[o.k] && o.k !== 'tem' && !o.worn && o.placed == null && !o.broken && !R.isSouvenir(o)
  // How good a thing counts, 0 to 5.
  const rank = (o) => (relic(o) ? 5 : graded(o.k) ? o.grade || 0 : Math.max(0, R.boxes.indexOf(o.k), R.keyKinds.indexOf(o.k), R.eggs.indexOf(o.k)))
  // The same kind and grade fuse together, whatever their stars.
  const same = (o) => o.k + '/' + (o.grade || 0)
  const kin = (o) => same(o) + '/' + (o.star || 0)
  // What the first of the three becomes: [kind, grade, star], or nothing at the top.
  // Every grade has three stars before the next grade.
  function above(o) {
    if (graded(o.k)) {
      const grade = relic(o) ? 5 : o.grade || 0, star = o.star || 0
      return star < STARS ? [o.k, grade, star + 1] : grade < R.grades.length - 1 ? [o.k, grade + 1, 0] : null
    }
    return nextKind[o.k] ? [nextKind[o.k], 0, 0] : null
  }
  const fusable = (o) => accepts(o) && !!above(o)
  const perk = (works, key) => (works?.[key]?.level || 0) * kinds[key].step
  const cut = (n, works) => Math.max(1, Math.ceil((n * (100 - perk(works, 'shrine'))) / 100))
  function fuseFee(o, cfg, works) {
    if (relic(o)) return cut(cfg.fuseRelic * ((o.star || 0) + 1), works)
    if (R.flowerKeys.includes(o.k)) return cut(Math.ceil(cfg.fuseFee / 4), works)
    return cut(cfg.fuseFee * 2 ** rank(o), works)
  }
  // Chance in percent: harder with every grade and star, better with a lucky resident and one clover.
  function fuseOdds(o, luck, clover, cfg) {
    const base = cfg.fuseRate - cfg.fuseHard * rank(o) - 5 * (graded(o.k) ? o.star || 0 : STARS)
    const lucky = Math.floor((Math.max(0, luck) * cfg.fuseLuck) / 100), leaf = R.clovers[clover] || 0
    return { base, lucky, leaf, total: Math.max(1, Math.min(cfg.fuseMax, base + lucky + leaf)) }
  }
  // What a star adds for good, also after the next grade: points for things worn, speed for rides.
  const starGain = (o) => (relic(o) ? 3 : 1)
  // Stars count a quarter of a grade each for what an offering brings.
  const mean = (list) => list.reduce((n, o) => n + Math.min(5, rank(o) + (o.star || 0) / 4), 0) / list.length
  const offerFee = (list, cfg, works) => cut(cfg.offerFee * 2 ** Math.floor(mean(list)), works)
  // Chances in 1/10000 for each grade. Nine in ten keep the mean grade, the tenth is shared by the grades above.
  function offerRow(grade) {
    const share = [70, 20, 7, 2, 1].slice(0, 5 - grade), all = share.reduce((a, b) => a + b, 0)
    return R.grades.map((_, i) => (i < grade ? 0 : i === grade ? (all ? 9000 : 10000) : (1000 * share[i - grade - 1]) / all))
  }
  function offerOdds(list) {
    const at = mean(list), low = Math.floor(at), rest = at - low, a = offerRow(low), b = offerRow(Math.min(5, low + 1))
    const odds = a.map((n, i) => Math.round(n * (1 - rest) + b[i] * rest))
    odds[low] += 10000 - odds.reduce((x, y) => x + y, 0)
    return odds
  }
  const draw = (odds, roll) => odds.findIndex((n) => (roll -= n) < 0)
  // What may come up. Three pets bring a pet, three pets of the holidays one of the holidays.
  const wear = Object.keys(R.goods).filter((k) => graded(k) && R.goods[k][2] && !R.pets.includes(k) && !R.vehicleKeys.includes(k) && !R.suitOf[k])
  const rides = R.vehicleKeys.filter((k) => R.goods[k][2] && !R.suitOf[k])
  function pool(list, roll) {
    if (list.every((o) => R.festive[o.k])) return Object.keys(R.festive)
    if (list.every((o) => R.pets.includes(o.k))) return R.pets
    return roll < 82 ? wear : roll < 90 ? rides : R.pets.filter((k) => !R.festive[k])
  }
  // Eggs: chances for tier 1 to 4, then for each grade, in percent.
  const eggs = {
    eggGrass: { tiers: [70, 24, 5, 1], grades: [60, 25, 10, 4, 1, 0] },
    eggCloud: { tiers: [30, 45, 20, 5], grades: [35, 32, 20, 9, 3, 1] },
    eggDragon: { tiers: [0, 25, 50, 25], grades: [0, 35, 35, 20, 8, 2] },
  }
  // Works the whole town pays for. Each level helps everybody for good.
  const LEVELS = [1, 3, 8]
  const kinds = {
    playground: { name: 'Khu trò chơi giữa sân', step: 1, say: (n) => 'Thêm ' + n + ' lượt mỗi ngày ở trò giữa sân' },
    clinic: { name: 'Trạm thú y phường', step: 20, say: (n) => 'Phí khám thú cưng giảm ' + n + '%' },
    reserve: { name: 'Vườn thú hoang', step: 3, say: (n) => 'Bắt thú ở công viên dễ hơn ' + n + '%' },
    shrine: { name: 'Miếu Giếng Thần', step: 10, say: (n) => 'Phí dung hợp và hiến tế giảm ' + n + '%' },
  }
  const workCost = (level, cfg) => (level < LEVELS.length ? cfg.workCost * LEVELS[level] : 0)
  const vetFee = (cfg, works) => Math.ceil((cfg.vetFee * (100 - perk(works, 'clinic'))) / 100)
  return { NEED, STARS, LEVELS, accepts, rank, same, kin, fuseOdds, starGain, above, fusable, fuseFee, offerFee, offerOdds, mean, draw, pool, eggs, kinds, perk, workCost, vetFee, graded, relic }
})()
if (typeof module !== 'undefined') module.exports = townWonder
