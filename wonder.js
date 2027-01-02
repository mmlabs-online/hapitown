// The wishing spirit's well, the eggs and the town's shared works: rules used by the town and the browser.
// The town rolls every result itself, the browser only shows the odds. Drawing and pages are in wonder-ui.js.
const townWonder = (() => {
  const R = typeof module !== 'undefined' ? require('./rules') : townRules
  const NEED = 3, STARS = 3
  // Taking a thing apart leaves this many jars of bones.
  const BONES = 3
  const bone = (o) => o.k === 'fishBone'
  // Things without a grade climb from one kind to the next.
  const ladders = [R.boxes, R.keyKinds, R.eggs, ['daisy', 'sunflower', 'rose', 'lotus', 'orchid']]
  const nextKind = Object.fromEntries([...ladders.flatMap((l) => l.slice(0, -1).map((k, i) => [k, l[i + 1]])), ['phoenix', 'rose']])
  const graded = (k) => !!R.goods[k][4]
  const relic = (o) => R.relics.includes(o.k)
  // Souvenirs, things in use and broken things stay out of the well.
  const accepts = (o) => !!R.goods[o.k] && o.k !== 'tem' && !o.worn && o.placed == null && !o.broken && !R.isSouvenir(o)
  // How good a thing counts, 0 to 5.
  const rank = (o) => (relic(o) ? 5 : graded(o.k) ? o.grade || 0 : Math.max(0, R.boxes.indexOf(o.k), R.keyKinds.indexOf(o.k), R.eggs.indexOf(o.k)))
  // The same kind fuses together. Which grades may go along: goes().
  const same = (o) => o.k
  const kin = (o) => o.k + '/' + (o.grade || 0) + '/' + (o.star || 0)
  // How many things one try takes, the first one included. Clothes are many and cheap, pets and rides are not.
  const need = (o, cfg) => (!graded(o.k) || relic(o) ? NEED : R.pets.includes(o.k) || R.vehicleKeys.includes(o.k) ? cfg.fusePets : cfg.fuseWear)
  // What the first of them becomes: [kind, grade, star], or nothing at the top.
  // Every grade has three stars before the next grade.
  function above(o) {
    if (graded(o.k)) {
      const grade = relic(o) ? 5 : o.grade || 0, star = o.star || 0
      return star < STARS ? [o.k, grade, star + 1] : grade < R.grades.length - 1 ? [o.k, grade + 1, 0] : null
    }
    return nextKind[o.k] ? [nextKind[o.k], 0, 0] : null
  }
  const fusable = (o) => accepts(o) && !!above(o)
  // Steps climbed so far. Nothing that stands higher than the first thing is used up for it.
  const step = (o) => (graded(o.k) ? (o.grade || 0) * (STARS + 1) + (o.star || 0) : 0)
  const higher = (main, o) => !bone(o) && step(o) > step(main)
  // Bones stand in for clothes, rides and pets only: keys, boxes and super-rare things stay as rare as they are.
  const goes = (main, o) => (bone(o) ? graded(main.k) && !relic(main) : same(o) === same(main) && !higher(main, o))
  // What is left of a thing that is taken apart: the same one, a whole grade lower. A whole grade is four fusions,
  // more than the bones pay for, so taking apart and fusing again never brings a profit.
  const below = (o) => (accepts(o) && graded(o.k) && !relic(o) && !R.pets.includes(o.k) && o.grade > 0 ? { ...o, grade: o.grade - 1 } : null)
  // less: percent off, a gift of the landmark.
  const cut = (n, less = 0) => Math.max(1, Math.ceil((n * (100 - Math.min(90, less))) / 100))
  function fuseFee(o, cfg, less) {
    if (relic(o)) return cut(cfg.fuseRelic * ((o.star || 0) + 1), less)
    if (R.flowerKeys.includes(o.k)) return cut(Math.ceil(cfg.fuseFee / 4), less)
    // The things that go along may be plain, so the high grades cost more instead.
    return cut(cfg.fuseFee * 2 ** rank(o) * (graded(o.k) && rank(o) >= 3 ? cfg.fuseHigh : 1), less)
  }
  // Chance in percent: harder with every grade and star, better with a lucky resident and one clover. more: from the landmark.
  function fuseOdds(o, luck, clover, cfg, more = 0) {
    const base = more + cfg.fuseRate - cfg.fuseHard * rank(o) - 5 * (graded(o.k) ? o.star || 0 : STARS)
    const lucky = Math.floor((Math.max(0, luck) * cfg.fuseLuck) / 100), leaf = R.clovers[clover] || 0
    return { base, lucky, leaf, total: Math.max(1, Math.min(cfg.fuseMax, base + lucky + leaf)) }
  }
  // What a star adds for good, also after the next grade: points for things worn, speed for rides.
  const starGain = (o) => (relic(o) ? 3 : 1)
  // Stars count a quarter of a grade each for what an offering brings.
  const mean = (list) => list.reduce((n, o) => n + Math.min(5, rank(o) + (o.star || 0) / 4), 0) / list.length
  const offerFee = (list, cfg, less) => cut(cfg.offerFee * 2 ** Math.floor(mean(list)), less)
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
  // Bones do not count here. Three jars of bones are like three plain things.
  const pets = (list) => list.some((o) => !bone(o)) && list.every((o) => bone(o) || R.pets.includes(o.k))
  function pool(list, roll) {
    if (pets(list)) return list.every((o) => bone(o) || R.festive[o.k]) ? Object.keys(R.festive) : R.pets
    return roll < 82 ? wear : roll < 90 ? rides : R.pets.filter((k) => !R.festive[k])
  }
  // Eggs: chances for tier 1 to 4, then for each grade, in percent.
  const eggs = {
    eggGrass: { tiers: [70, 24, 5, 1], grades: [60, 25, 10, 4, 1, 0] },
    eggCloud: { tiers: [30, 45, 20, 5], grades: [35, 32, 20, 9, 3, 1] },
    eggDragon: { tiers: [0, 25, 50, 25], grades: [0, 35, 35, 20, 8, 2] },
  }
  return { NEED, STARS, BONES, bone, step, higher, goes, below, pets, accepts, rank, same, kin, need, fuseOdds, starGain, above, fusable, fuseFee, offerFee, offerOdds, mean, draw, pool, eggs, graded, relic }
})()
if (typeof module !== 'undefined') module.exports = townWonder
