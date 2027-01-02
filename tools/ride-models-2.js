const { ball, box, rod, slab, both } = require('./ride-kit')
const { legs, saddle, eyes, tyre, swing } = require('./ride-parts')

const red = '#ed3841', gold = '#ffbf35', cream = '#fff1cf', dark = '#423045', silver = '#ccd6e5'
const white = '#fffaff', mint = '#49d7bc', blue = '#439dde', navy = '#254999'
const glow = { glow: true, thin: true }, soft = { soft: 2 }
const pad = (x, z, w) => box([x, 0, z - 1], [5, w, 1], dark, { r: 1 })
const bars = (x, z) => [
  rod([x, -6, z], [x, 6, z], 0.9, silver),
  ...both((m) => rod([x, m * 6, z], [x - 2, m * 6, z], 1.1, dark)),
]
const cycle = (cart) => ({ seat: [cart ? -1 : -10, 17], make: (f) => {
  const x = cart ? -1 : -10, h = x + 10, paint = '#16877f'
  return [
    ...tyre(-14, 0, 6.5, 1.4, silver, swing(f)),
    rod([-14, 0, 6.5], [x, 0, 15], 1, paint), rod([x, 0, 15], [x + 3, 0, 6], 1, paint),
    rod([-14, 0, 6.5], [h + 4, 0, 6], 1, paint), rod([x, 0, 13], [h, 0, 15], 1, paint),
    rod([h + 4, 0, 6], [h, 0, 20], 1, silver), ...bars(h, 20), pad(x, 17, 2.8),
    ...both((m) => ball([x + 3 + m * swing(f) * 2, m * 3, 6 + m], [2, 1, 0.8], dark)),
    ...cart ? [
      ...tyre(13, 0, 7, 1.4, silver, swing(f)),
      box([-13, 0, 18], [6.5, 6, 5], (X, Y, Z) => Z < 16 || Z > 21 ? red : cream),
      box([-13, 0, 23], [7, 6.6, 1], mint),
      ...both((m) => [rod([-13, m * 6.8, 15], [-13, m * 6.8, 19], 0.5, gold, { r2: 2 }),
        ball([-13, m * 6.7, 21], [2.8, 1.5, 2.8], '#ff8495')]),
      ball([-19.5, 0, 19], [1, 3, 3], '#ff8495'),
    ] : [
      box([12, 0, 6], [10, 8, 1], paint), box([9, 0, 10], [5, 7, 2], '#ac2942'),
      box([4, 0, 14], [1.5, 7, 5], red), box([21, 0, 9], [1, 8, 3], red),
      ...both((m) => [...tyre(11, m * 9, 7, 1.5, silver, swing(f)),
        rod([5, m * 7, 9], [6, m * 7, 24], 0.9, gold),
        rod([5, m * 7, 15], [15, m * 7, 14], 0.8, gold)]),
      box([11, 0, 25], [9, 10, 2.5], (X, Y, Z) => Z < 24.6 ? gold : Math.abs(Y) > 7 ? red : '#ff5554', { r: 2.4 }),
      box([22, 0, 9], [0.5, 3, 1], gold),
    ],
  ]
} })

const motor = (paint, vespa = false, sport = false) => ({ seat: [-6, 16], make: (f) => [
  ...both((m) => tyre(m * 13, 0, 6, sport ? 2.8 : 2, silver, swing(f))),
  rod([-13, 0, 6], [6, 0, 6], 1.6, silver),
  rod([13, 0, 6], [9, 0, 19], 1.4, silver),
  ball([13, 0, 11.6], [5, 3, 1.5], paint),
  box([-10, 0, 12], [9, 4, 2.5], paint, { r: 2 }),
  ball([-7, 0, 10], [6, 4.4, 4], paint), pad(-6, 16, 3.7),
  box([-19, 0, 13], [1.5, 2.8, 1.3], '#ff4540', glow),
  box([-18.5, 0, 10], [0.6, 2.4, 1.2], cream),
  rod([-15, -3, 7], [-4, -3, 6], 1.3, silver),
  box([2, 0, 6], [6, 3.3, 1.6], paint, { r: 1 }),
  rod([5, 0, 7], [10, 0, 16], 2.5, vespa ? mint : cream, { r2: 3.4 }),
  ...sport ? [ball([4.5, 0, 12], [7, 5, 5.6], (X, Y, Z) => Math.abs(Z - X * 0.55 - 10) < 0.9 ? cream : paint),
    slab([[9, 17], [15, 18], [7, 23]], 0, 3, '#83c9e6')] : [],
  ...vespa ? [ball([9, 0, 13], [2.8, 5, 5], mint)] : [ball([-1, 0, 8], [3.5, 4.6, 3.5], '#716882')],
  ...bars(7, 20), box([11, 0, 19], [4, 3.6, 2.8], paint, { r: 2 }),
  ball([14.7, 0, 19], [1.6, 2.4, 2], '#fff49f', glow),
] })

const violet = '#6655b5'
const pink = '#ff9da6', tan = '#ec944a', grey = '#625870', blush = '#f86d86'
// Paint the catchlight on the eye so it stays visible at an angle.
const brightEyes = (...args) => eyes(...args).filter((p, i) => i % 2 === 0).map((p) => ({
  ...p, color: (x, y, z) => z > args[2] + 0.65 && x > args[0] && Math.abs(y) >= args[1] ? white : '#211524',
}))
const beast = (color, foot, features, cloth = red, width = 6, face = brightEyes(18.35, 4.3, 19.2, 1.65)) => ({ seat: [-3, 18], make: (f) => [
  ball([-3, 0, 10], [13, width, 6.5], color, soft),
  rod([7, 0, 10], [12, 0, 16], 5, color, soft),
  ball([13, 0, 17], [6.8, 7, 6.6], color, soft),
  ...legs(f, [6, -11, 3.6, 8], 1.95, color, foot, 4.4),
  ...saddle(-3, width, 16.5, cloth, gold),
  ...face, ...features(swing(f)),
] })
const nose = (color) => [
  ball([19, 0, 15.6], [3.2, 4.4, 3], color),
  ...both((m) => ball([21.9, m * 1.7, 16.1], [0.65, 0.8, 1], dark, glow)),
]
const ears = (color, inner, height = 26) => both((m) => [
  rod([11, m * 4, 21], [9, m * 5.6, height], 2.5, color, { r2: 0.6 }),
  rod([13, m * 4.5, 22], [10, m * 5.6, height - 1], 1.2, inner, { r2: 0.4 }),
])
const pig = beast(pink, '#743c54', (s) => [
  ...nose(blush), ...ears(blush, pink),
  rod([-15, 0, 11], [-18, s, 14], 1, blush), rod([-18, s, 14], [-20, s, 12], 1, pink),
  ball([-19, s, 11], [1.4], pink),
], red, 7)
const dogRide = beast(tan, cream, (s) => [
  ...ears(tan, cream, 27), ball([18, 0, 15], [4, 5.6, 3.6], cream),
  ball([21.6, 0, 16.4], [1.3, 2, 1.3], dark, glow),
  ball([21.4, 0, 13.6], [0.8, 1.2, 1.4], blush),
  rod([-14, 0, 10], [-18, s * 2, 16], 2.6, tan, { r2: 3.5, ...soft }),
  rod([-18, s * 2, 16], [-14, s * 2, 19], 3.3, cream, { r2: 2, ...soft }),
])
const buffalo = beast(grey, dark, (s) => [
  ...nose('#493e55'), ball([22, 0, 13.8], [0.9, 1.6, 1.6], gold),
  ...both((m) => [rod([11, m * 4, 21], [10, m * 9, 23], 2.2, silver, { r2: 1.6 }),
    rod([10, m * 9, 23], [8, m * 10, 28], 1.6, cream, { r2: 0.4 }),
    ball([10, m * 7, 18], [2, 2.6, 1.4], grey)]),
  rod([-14, 0, 12], [-19, s * 3, 5], 1.2, grey), ball([-19, s * 3, 4], [2, 2, 3], dark),
])
const springRide = beast('#cf2636', gold, (s) => [
  rod([-14, 0, 11], [-19, s * 2, 18], 2, red), ball([-19, s * 2, 19], [3.7], gold),
  ball([10, 0, 17], [5, 8.5, 8.6], gold),
  ball([13, 0, 24], [2.4, 2.4, 3.6], gold),
  ...both((m) => [
    ball([13, m * 6, 22], [3], gold), ball([17, m * 4, 19], [2.6, 3.6, 3.8], white),
    ball([19, m * 4.4, 19.5], [1.6, 2, 2.2], dark, glow),
    ball([20, m * 5, 20.6], [0.8], white, glow),
    ball([12, m * 7, 14], [3.4], gold),
  ]),
  box([19, 0, 13], [2.6, 5, 2.6], dark, { r: 2 }),
  box([20, 0, 16], [2.8, 5.6, 1.7], red, { r: 1.6 }),
  box([21.5, 0, 13.6], [1.1, 4, 1], (X, Y) => Math.abs(Y) > 2 ? cream : dark), ball([19, 0, 11], [3, 5, 1.5], red),
], '#20975c', 6, [])
const autumnRide = beast(white, cream, (s) => [
  ball([-16, s, 12], [4], white),
  ...both((m) => [
    rod([12, m * 3, 21], [7 + s, m * 5, 27], 2.4, white, { r2: 1.9 }),
    rod([14, m * 3, 22], [8.6 + s, m * 5, 27], 1.1, pink),
    ball([18, m * 5, 16], [1, 1.3, 0.8], pink),
  ]),
  ball([19.8, 0, 17], [0.8, 1.2, 0.8], blush),
  ball([12, 0, 10], [2], gold),
], violet)
const rooster = { seat: [-3, 18], make: (f) => [
  ball([-3, 0, 11], [12, 6, 5.5], tan, soft), rod([6, 0, 10], [12, 0, 18], 5, tan, soft),
  ball([13, 0, 18], [6.6, 6.6, 6.4], cream, soft), ...brightEyes(18.3, 4, 19.6, 1.55),
  rod([18, 0, 17], [22.4, 0, 16], 2.5, gold, { r2: 0.4 }),
  ball([18, 0, 13], [1.7, 1.8, 3], red),
  ...[9, 13, 16].map((x) => ball([x, 0, x === 13 ? 25 : 23], [2.6, 2, 3], red, soft)),
  ...saddle(-3, 6, 16.5, red, gold),
  ...both((m) => {
    const d = m * swing(f) * 2
    return [rod([-3, m * 3, 9], [-3 + d, m * 3, 1.4], 1.3, gold),
      rod([-4 + d, m * 3, 1.3], [1 + d, m * 3, 1.3], 1.2, gold),
      ball([-4, m * 6, 10 + swing(f)], [7, 2, 3], (X, Y, Z) => Z < 9 + swing(f) ? gold : tan)]
  }),
  ...[0, 1, 2].flatMap((i) => {
    const c = [navy, '#116878', mint][i], z = 14 + i * 4 + swing(f)
    return both((m) => {
      const y = m * (2 - i) * 2.4
      return [rod([-12, 0, 11], [-17, y, z], 2.3, c), rod([-17, y, z], [-21, y, z - 4], 2, c, { r2: 1 })]
    })
  }),
] }
const paperPlane = { seat: [-3, 15], make: (f) => [
  // Two folded wings and a deep central keel taper to the same point.
  { near: (x, y, z) => {
    const w = (22 - x) / 4, a = Math.abs(y), h = z - 10 + x * (0.06 - swing(f) * 0.025)
    return Math.max(x - 22, -21 - x + a * 0.4, a - w,
      Math.min(Math.abs(h - a * 0.53) - 0.8, Math.max(a - 1.2, h, -h - w * 0.85)))
  }, color: (x, y, z) => Math.abs(y) < 1.3 ? '#9cb4dd' : y > 0 ? white : cream },
  box([-3, 0, 12.5], [5, 2, 2.5], '#c0eaff', { r: 1.8 }),
] }
const cloud = { seat: [-3, 15], make: (f) => [
  ...[-14, -2, 11].map((x, i) => ball([x, 0, 7], [8, 8, 5.6 + (i === 1 ? 0 : swing(f) * 0.6)], (X, Y, Z) => Z < 5 ? gold : '#ffe38a', soft)),
  ...both((m) => [-10, 4, 15].map((x, i) => ball([x, m * 5, 7 + swing(f) * (i - 1)], [5.6, 5, 5.1],
    (X, Y, Z) => Math.abs(Math.hypot(X - x, Z - 7 - swing(f) * (i - 1)) - 2.8) < 0.8 ? '#ff983b' : '#ffda67', soft))),
  ball([-3, 0, 10], [7, 7, 5], '#fff0a5', soft),
] }
const summerRide = { seat: [-3, 17], make: (f) => [
  ball([0, 0, 10], [14, 6, 6.8], (x, y, z) => z < 9 ? cream : blue, soft),
  ball([11, 0, 13], [7.5, 6.5, 6.5], blue, soft), ...brightEyes(16.9, 4.1, 15, 1.65),
  ball([17, 0, 11], [5.8, 4, 2.6], (x, y, z) => z < 11 ? white : blue, soft),
  rod([-7, 0, 10], [-18, 0, 14 + swing(f)], 5, blue, { r2: 2, ...soft }),
  slab([[3, 15], [4, 22], [10, 17]], 0, 1.4, navy),
  ...both((m) => [
    rod([-17, 0, 14 + swing(f)], [-21, m * 7, 16 + swing(f)], 2.6, navy, { r2: 0.7 }),
    rod([6, m * 4, 11], [1, m * 9, 6 + swing(f)], 2.4, navy, { r2: 0.9 }),
    ...[-10, -2, 6, 13].map((x, i) => ball([x + swing(f), m * 4, 2.8], [4.6, 4.6, 2.6 + (i % 2) * (0.9 + swing(f) * 0.5)],
      (X, Y, Z) => Z > 5 ? white : '#36cbc9', soft)),
  ]),
] }
const winterRide = { seat: [-4, 15], make: (f) => [
  box([-2, 0, 10], [17, 8, 4], navy, { r: 3 }), pad(-4, 15, 6),
  box([-17, 0, 16], [2, 8, 8], '#4776da', { r: 2 }),
  box([-17, 0, 24], [3, 9, 1.6], white, { r: 1.5 }),
  rod([13, 0, 10], [18, 0, 20], 2, navy), box([16, 0, 14], [2, 8, 5], navy, { r: 2 }),
  box([17, 0, 20], [2.5, 8, 2], gold, { r: 2 }),
  rod([-19, 0, 11], [-19, 0, 21], 0.8, white), rod([18, 0, 10], [18, 0, 18], 0.8, white),
  ...both((m) => [rod([-19, -4, 16 + m * 3], [-19, 4, 16 - m * 3], 0.8, white),
    rod([18, -3, 14 + m * 3], [18, 3, 14 - m * 3], 0.8, white)]),
  ...both((m) => [
    rod([-20, m * 6, 1.2], [15, m * 6, 1.2], 1.2, gold),
    rod([15, m * 6, 1.2], [21, m * 6, 6], 1.2, gold),
    rod([21, m * 6, 6], [19, m * 6, 10], 1.2, gold),
    ...[-12, 8].map((x) => rod([x, m * 6, 1], [x, m * 6, 7], 1, gold)),
    rod([-16, m * 8, 8], [14, m * 8, 8], 0.8, gold),
    rod([-14, m * 8, 14], [14, m * 8, 14], 1, white),
    rod([-5, m * 8, 7], [-5, m * 8, 16], 0.8, white),
    ...[-1, 1].map((d) => rod([-5 + d * 3, m * 8, 9], [-5 - d * 3, m * 8, 14], 0.7, white)),
    ball([19 + swing(f), m * 7, 17], [2], gold),
  ]),
] }

module.exports = {
  iceCart: cycle(true), moto: motor(red), scooter: motor(mint, true), sportBike: motor('#ff8527', false, true),
  pig, rooster, dogRide, buffalo, cyclo: cycle(false), paperPlane, cloud, springRide, summerRide, autumnRide, winterRide,
}
