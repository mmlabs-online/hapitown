// Things worn on the back or held in one hand, drawn over the walking resident.
// The resident's own frame is 32 x 32. These layers use 48 x 48 with that frame at (8, 16), so wings and balloons have room.
const gearArt = (() => {
  const S = 48
  const ink = '#3b2430'
  // One wing, root at the left edge. The other side is the same picture mirrored.
  const feather = [
    '..........oooo...',
    '.......ooowwwwo..',
    '.....oowwwwwwwwo.',
    '...oowwwwwwwwwwo.',
    '..owwwwwwwwwwwwwo',
    '.owwwwwwwwwwwswwo',
    'owwwwwwwwwwwswwwo',
    'owwwwwwwwwwswwwo.',
    'owwwwwwwwwswwwso.',
    'owwwwwwwwswwwso..',
    '.owwwwwwswwwso...',
    '.owwwwwswwwso....',
    '..owwwswwwso.....',
    '...oowwwwso......',
    '.....oowwo.......',
    '.......oo........',
  ]
  const bat = [
    '............oo...',
    '...........owo...',
    '........ooowwo...',
    '.....ooowwwswoo..',
    '...oowwwwwswwwwo.',
    '..owwwwwwswwwwwwo',
    '.owwwwwwwswwwwwwo',
    'owwwwwwwswwwwwwwo',
    'owwwwwwwswwwwwswo',
    'owwwwwwswwwwwwswo',
    '.owwwwwswwwwwwoso',
    '.owwoowswwwoowoo.',
    '..oo..oswwo..oo..',
    '.......owwo......',
    '........oo.......',
  ]
  const petal = [
    '........oooooo...',
    '......oowwwwwwo..',
    '....oowwwwsswwwo.',
    '...owwwwwsswwwwo.',
    '..owwwwwwwwwwwwo.',
    '.owwwwwwwwwwwwo..',
    '.owswwwwwwwwoo...',
    'owwswwwwwooo.....',
    'owwwwooooo.......',
    'ooooovvvvoo......',
    '.ovvvvvvhhvvo....',
    '.ovvvvvvvhhvo....',
    '..ovvvvvvvvo.....',
    '...oovvvvoo......',
    '.....oooo........',
  ]
  const back = {
    angelWings: { wing: feather, inks: { o: '#6f7fa8', w: '#ffffff', s: '#c3d3f0' } },
    devilWings: { wing: bat, inks: { o: '#2a1326', w: '#a8233c', s: '#5e1430' } },
    fairyWings: { wing: petal, inks: { o: '#3d9c9a', w: '#aef3e2dd', s: '#ffffff', v: '#ffc4ecdd', h: '#ffffff' } },
    butterflyWings: { wing: petal, inks: { o: '#3a2030', w: '#ff9a3c', s: '#ffe08a', v: '#ffc23f', h: '#fff4c4' } },
    heroCape: { cape: ['#7d1524', '#d8343f', '#f0625a', '#ffc64a'] },
    nightCape: { cape: ['#171c40', '#2e3a7a', '#4a5cab', '#c9d7ff'], stars: true },
    guitar: { guitar: true },
    pack: { bag: ['#7a3a1e', '#d9793a', '#f3a65c', '#ffe2a0'] },
    dragonPack: { bag: ['#6d1420', '#d5333a', '#ff7a4d', '#ffd35a'] },
  }
  function stamp(p, art, inks, x, y, mirror) {
    art.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = inks[row[i]]
        if (color) p(x + (mirror ? row.length - 1 - i : i), y + j, 1, 1, color)
      }
    })
  }
  const disc = (p, x, y, rx, ry, color) => propArt.disc(p, x, y, rx, ry, color)

  // dir: 0 down, 1 left, 2 right, 3 up. sway follows the walking frame.
  function paintBack(p, key, dir, sway) {
    const g = back[key]
    if (g.wing) {
      const w = g.wing[0].length,
        // Seen from behind they sit below the head, which is as wide as the body.
        y = (dir === 3 ? 27 : 22) - Math.abs(sway)
      if (dir === 0 || dir === 3) {
        const gap = dir === 3 ? 1 : 3
        stamp(p, g.wing, g.inks, 24 + gap, y, false)
        stamp(p, g.wing, g.inks, 24 - gap - w, y, true)
      } else stamp(p, g.wing, g.inks, dir === 1 ? 27 : 21 - w, y, dir === 2)
      return
    }
    if (g.cape) {
      const [rim, base, light, hem] = g.cape
      const side = dir === 1 ? 1 : dir === 2 ? -1 : 0
      for (let j = 0; j < 12; j++) {
        const half = side ? 3 + Math.floor(j / 3) : 7 + Math.floor(j / 2)
        const x = 24 + side * (4 + Math.floor(j / 2.5)) + (j > 6 ? sway : 0)
        p(x - half - 1, 34 + j, half * 2 + 2, 1, rim)
        p(x - half, 34 + j, half * 2, 1, j > 9 ? hem : base)
        if (j < 10) {
          p(x - Math.ceil(half / 2), 34 + j, 1, 1, light)
          p(x + Math.floor(half / 2), 34 + j, 1, 1, rim)
        }
      }
      if (g.stars) for (const [x, y] of [[20, 37], [27, 39], [22, 42], [18, 41], [29, 42]]) p(x + side * 6, y, 1, 1, '#fff3b0')
      return
    }
    if (g.guitar) {
      const at = dir === 1 ? 6 : dir === 2 ? -6 : 0
      const lean = dir === 2 ? -1 : 1
      for (let i = 0; i < 13; i++) {
        p(23 + at + lean * i, 35 - i, 3, 2, ink)
        p(24 + at + lean * i, 35 - i, 1, 1, '#c98a4a')
      }
      p(35 + at + (lean < 0 ? -24 : 0), 20, 4, 5, ink)
      p(36 + at + (lean < 0 ? -24 : 0), 21, 2, 3, '#8a4a24')
      const x = 24 + at
      disc(p, x - lean * 3, 41, 6, 5, ink)
      disc(p, x + lean, 36, 5, 4, ink)
      disc(p, x - lean * 3, 41, 5, 4, '#e08a3a')
      disc(p, x + lean, 36, 4, 3, '#f0a552')
      disc(p, x - lean, 39, 2, 2, ink)
      return
    }
    const [rim, base, light, buckle] = g.bag
    if (dir === 0) {
      // Seen from the front only the edges show, the straps come in front of the body.
      p(15, 34, 18, 9, rim)
      p(16, 35, 16, 7, base)
      return
    }
    const w = dir === 3 ? 14 : 8,
      x = dir === 3 ? 17 : dir === 1 ? 27 : 13
    p(x, 32, w, 13, rim)
    p(x + 1, 33, w - 2, 11, base)
    p(x + 1, 33, w - 2, 3, light)
    p(x + 2, 39, w - 4, 4, rim)
    p(x + 3, 40, w - 6, 2, light)
    p(x + Math.floor(w / 2) - 1, 36, 2, 2, buckle)
  }
  function paintStraps(p, key) {
    const g = back[key]
    if (g.bag) for (const x of [19, 28]) p(x, 36, 1, 6, g.bag[0])
    if (g.cape) {
      p(19, 35, 10, 1, g.cape[1])
      p(23, 35, 2, 2, g.cape[3])
    }
    if (g.guitar) for (let i = 0; i < 6; i++) p(20 + i, 36 + i, 2, 1, '#6b3a22')
  }

  // Drawn from the hand at (0, 0). box is what the picture needs around it: left, top, width, height.
  const hand = {
    purse: { lift: 3, box: [-5, -4, 11, 12], draw(p) {
      p(-3, -3, 7, 1, ink); p(-3, -2, 1, 3, ink); p(3, -2, 1, 3, ink)
      p(-5, 0, 11, 8, ink); p(-4, 1, 9, 6, '#e0567a'); p(-4, 1, 9, 2, '#ff8ba2'); p(0, 2, 2, 3, '#ffd35a')
    } },
    balloon: { box: [-3, -24, 13, 25], draw(p, sway) {
      for (let i = 0; i < 12; i++) p(Math.round(i / 4), -i, 1, 1, '#8a6d6d')
      const x = 4 + sway
      p(x - 1, -13, 3, 2, '#9c1f33')
      disc(p, x, -18, 5, 6, '#8f1c30'); disc(p, x, -18, 4, 5, '#ee3f4e'); p(x - 2, -22, 2, 3, '#ffc0bd')
    } },
    snowGlobe: { box: [-5, -9, 11, 13], draw(p) {
      disc(p, 0, -4, 5, 5, '#4a6a9a'); disc(p, 0, -4, 4, 4, '#bfe6ff')
      p(-3, -2, 7, 2, '#ffffff'); p(0, -7, 1, 1, '#2f8a55'); p(-1, -6, 3, 2, '#2f8a55'); p(-2, -4, 5, 2, '#3fa568')
      p(-3, -6, 1, 1, '#ffffff'); p(3, -5, 1, 1, '#ffffff'); p(2, -7, 1, 1, '#ffffff')
      p(-4, 1, 9, 3, ink); p(-3, 1, 7, 2, '#b06a3a')
    } },
    pickleball: { box: [-5, -14, 14, 16], draw(p) {
      p(-1, -4, 3, 6, ink); p(0, -4, 1, 5, '#f3f0e6')
      p(-4, -14, 9, 11, ink); p(-5, -12, 11, 7, ink)
      p(-3, -13, 7, 9, '#2f7ad6'); p(-4, -11, 9, 5, '#2f7ad6'); p(-3, -13, 2, 6, '#7fb8ff')
      disc(p, 7, -3, 2, 2, '#7c9a1e'); p(6, -4, 3, 2, '#e4f24a')
    } },
    badminton: { box: [-4, -19, 13, 21], draw(p) {
      p(0, -8, 1, 6, '#6c6f80'); p(-1, -3, 3, 5, ink); p(0, -3, 1, 4, '#e2544c')
      disc(p, 0, -13, 4, 5, '#c2334a'); disc(p, 0, -13, 3, 4, '#fdfbf0')
      for (const i of [-2, 0, 2]) p(i, -16, 1, 7, '#b9c0cc')
      for (const j of [-15, -13, -11]) p(-2, j, 5, 1, '#b9c0cc')
      p(5, -5, 3, 3, '#ffffff'); p(5, -2, 3, 1, '#e2544c'); p(4, -6, 5, 1, '#c9d3e6')
    } },
    waterGun: { box: [-3, -6, 16, 11], draw(p) {
      p(-2, -5, 11, 6, ink); p(9, -4, 3, 3, ink); p(-2, 0, 4, 5, ink)
      p(-1, -4, 9, 4, '#ff9a2e'); p(-1, -4, 9, 1, '#ffd08a'); p(9, -3, 2, 1, '#3cc5e8'); p(-1, 0, 2, 4, '#e2544c')
      p(2, -6, 5, 2, ink); p(3, -6, 3, 2, '#5fdcff'); p(12, -3, 1, 1, '#bff3ff')
    } },
    starLantern: { box: [-6, -17, 13, 19], draw(p) {
      p(0, -7, 1, 9, '#8a5a30')
      const star = ['.....o.....', '....oro....', '....oro....', 'ooooryroooo', '.orryyyrro.', '..oryyyro..', '..oryyyro..', '.orryoyrro.', '.orro.orro.', '.oo.....oo.']
      stamp(p, star, { o: '#8a1c28', r: '#f0474f', y: '#ffe36a' }, -5, -17, false)
    } },
    flashlight: { box: [-3, -5, 14, 7], draw(p) {
      p(-3, -4, 9, 5, ink); p(5, -5, 5, 7, ink)
      p(-2, -3, 7, 3, '#d8343f'); p(-2, -3, 7, 1, '#ff8a7a'); p(1, -4, 2, 1, '#ffd35a')
      p(6, -4, 3, 5, '#b9c0cc'); p(9, -4, 1, 5, '#fff3a8')
    } },
    teddy: { lift: 2, box: [-5, -8, 11, 14], draw(p) {
      disc(p, -3, -6, 2, 2, ink); disc(p, 3, -6, 2, 2, ink); p(-4, -7, 2, 2, '#c98a52'); p(3, -7, 2, 2, '#c98a52')
      disc(p, 0, -4, 4, 3, ink); disc(p, 0, 2, 4, 4, ink); disc(p, 0, 2, 3, 3, '#c98a52'); disc(p, 0, -4, 3, 2, '#d89a60')
      p(-2, -5, 1, 1, ink); p(2, -5, 1, 1, ink); p(-1, -3, 3, 1, '#f3d3a4'); p(-1, 1, 3, 3, '#f3d3a4'); p(-1, -1, 3, 1, '#e2544c')
    } },
  }
  // On top of the head, drawn from the middle of the brim.
  const head = {
    minerHat: { box: [-9, -10, 19, 13], draw(p, dir) {
      p(-8, -7, 17, 8, ink); p(-6, -9, 13, 2, ink); p(-9, 0, 19, 2, ink)
      p(-7, -6, 15, 6, '#f2b632'); p(-5, -8, 11, 2, '#f2b632'); p(-7, -2, 15, 2, '#c98420')
      p(-5, -7, 4, 2, '#ffe08a'); p(-8, 0, 17, 1, '#ffd35a')
      if (dir === 3) return p(-1, -8, 3, 8, '#c98420')
      // The lamp looks where the wearer looks.
      const x = dir === 1 ? -9 : dir === 2 ? 5 : -2
      p(x - 1, -7, 7, 6, ink); p(x, -6, 5, 4, '#fff3a8'); p(x + 1, -5, 3, 2, '#ffffff')
    } },
  }
  const has = (key) => Object.hasOwn(back, key) || Object.hasOwn(hand, key) || Object.hasOwn(head, key)
  // The hand's place in each direction. Facing away it is on the other side, behind the body.
  const grip = [[34, 40], [15, 41], [33, 41], [14, 40]]

  function layer(key, frame, dir, front) {
    const sway = frame - 1
    return propArt.cached('gear:' + [key, frame, dir, front], S, S, (p) => {
      if (back[key]) return front && dir !== 3 ? paintStraps(p, key) : paintBack(p, key, dir, sway)
      if (head[key]) return head[key].draw((a, b, w, h, color) => p(24 + a, 24 + b, w, h, color), dir)
      const x = grip[dir][0]
      const y = grip[dir][1] - (hand[key].lift || 0)
      const mirror = dir === 1 || dir === 3
      hand[key].draw((a, b, w, h, color) => p(x + (mirror ? -a - w + 1 : a), y + b + Math.abs(sway), w, h, color), sway)
    })
  }
  // Called before and after the body is drawn.
  function draw(ctx, gear, x, y, h, frame, dir, front) {
    for (const key of gear) {
      if (!has(key)) continue
      if (head[key]) {
        if (!front) continue
        const size = (h * S) / 32
        ctx.drawImage(layer(key, frame, dir, front), Math.round(x - size / 2), Math.round(y - size), size, size)
        continue
      }
      const away = dir === 3
      // From the front a back item shows on both sides of the body: the item behind, its straps before.
      if (back[key] ? (away ? !front : front && (dir !== 0 || back[key].wing)) : front === away) continue
      const size = (h * S) / 32
      ctx.drawImage(layer(key, frame, dir, front), Math.round(x - size / 2), Math.round(y - size), size, size)
    }
  }
  function icon(ctx, key, x, y, size) {
    let box = (hand[key] || head[key])?.box
    if (!box) box = back[key].wing ? [4, 26, 40, 17] : back[key].guitar ? [14, 19, 26, 28] : back[key].cape ? [10, 33, 29, 14] : [16, 31, 16, 15]
    const side = Math.max(box[2], box[3]) + 2
    const sheet = propArt.cached('gearIcon:' + key, side, side, (p) => {
      const ox = Math.floor((side - box[2]) / 2) - box[0],
        oy = Math.floor((side - box[3]) / 2) - box[1]
      const q = (a, b, w, h, color) => p(a + ox, b + oy, w, h, color)
      if (hand[key] || head[key]) (hand[key] || head[key]).draw(q, 0)
      else paintBack(q, key, 3, 0)
    })
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(sheet, 0, 0, side, side, Math.round(x), Math.round(y), size, size)
    ctx.imageSmoothingEnabled = smooth
  }
  return { has, draw, icon, back: Object.keys(back), hand: Object.keys(hand), head: Object.keys(head) }
})()
