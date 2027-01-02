// Coordinates measured on the two transparent illustration sheets.
const peopleArt = scenery('people.png'),
  itemArt = scenery('items.png')
const extraArt = scenery('assets/retro/extras.png')
const extraKeys = ['wood', 'bronze', 'silver', 'gold', 'cat', 'dog']
// See tools/holiday-art.js. Rows 0–2 are collectibles, row 3 is shared by the park and shops.
const festivalSheet = scenery('assets/retro/festivals.png')
const festivalRows = { tet: 0, moon: 1, ween: 2 }
function drawFestivalTile(g, tile, x, y, size) {
  if (!festivalSheet?.naturalWidth) return false
  const smooth = g.imageSmoothingEnabled
  g.imageSmoothingEnabled = false
  g.drawImage(festivalSheet, (tile % 8) * 32, Math.floor(tile / 8) * 32, 32, 32, Math.round(x), Math.round(y), size, size)
  g.imageSmoothingEnabled = smooth
  return true
}
function parkIcon(which) {
  const icon = document.createElement('span')
  icon.className = 'parkIcon'
  icon.setAttribute('aria-hidden', 'true')
  const index = ['lasso', 'paw', 'ticket', 'heart', 'kennel', 'bowl', 'tea', 'clock'].indexOf(which)
  icon.style.backgroundPosition = (-20 * index) + 'px -60px'
  return icon
}
const guestSheet = scenery('assets/retro/neighbors.png')
const shelfKeys =
  'berry cherry pear noodles sponge melon grapes candy banana apple ice cream burger pizza bento shirt pack purse phone player chain watch ear bracelet thread scissors ring betel pastry tea candles pants shoes gem hat kibble pate petMilk'.split(
    ' ',
  )
// The same things seen lying on the square, and the counters the neighbours stand behind: tools/slant-art.js.
// drops-more.png holds everything else there is, in the order of dropKeys: tools/drop-art.js.
const dropKeys = `
  trash cake pearl medal wood bronze silver gold platinum diamond daisy phoenix sunflower rose lotus orchid
  bouquet lasso eggGrass eggCloud eggDragon clover3 clover4 clover5 clover6 cloverUS fishBone glue iceBall
  danceCandy hexCharm towel mirror fortune power focus sprint craft silk sailor jacket dress vest specs sunny
  stars aqua sunhat rosehat beret crown ribbon chef blackhat minerHat angelWings devilWings fairyWings
  butterflyWings heroCape nightCape guitar balloon snowGlobe pickleball badminton waterGun starLantern
  flashlight teddy santaHat springHat springTop springLegs springShoes springBack springHand summerHat summerTop
  summerLegs summerShoes summerBack summerHand autumnHat autumnTop autumnLegs autumnShoes autumnBack autumnHand
  winterHat winterTop winterLegs winterShoes winterBack winterHand retroWatch flipPhone cassette windSkates
  dragonPack keyBronze keySilver keyGold keyPlatinum keyDiamond boxNoel boxTet boxMoon boxWeen boxCream boxLand
  palmHat paperFan pcDesk studyDesk swivelChair fileCabinet printer coffeeBar waterCooler washBasin teaSet tvSet
  fan cabinet bed housePlant bookshelf sofa armchair fridge stove washer roundTable stool wardrobe floorLamp
  aquarium altar piano arcade rugRound rugFlower mat rugPersian painting calendar wallClock windowBox ovalMirror
  fairyLights poster lanternPair wallShelf`.trim().split(/\s+/)
const dropSheet = scenery('assets/retro/drops-iso.png'), moreDrops = scenery('assets/retro/drops-more.png'), counterSheet = scenery('assets/retro/npc-counters.png')
const counterKeys = 'contractor shop registrar police mail homes antique depot supplier tailor salon chief petShop vet garage daily'.split(' ')
function sheetCell(ctx, sheet, col, row, w, h, x, y, k) {
  if (!sheet?.naturalWidth) return false
  const smooth = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sheet, col * w, row * h, w, h, Math.round(x), Math.round(y), Math.round(w * k), Math.round(h * k))
  ctx.imageSmoothingEnabled = smooth
  return true
}
// x and y: the ground below the middle, k: the size of one picture pixel. right: its front looks down-right.
function drawCounter(ctx, key, x, y, k, right) {
  const i = counterKeys.indexOf(key)
  return i >= 0 && sheetCell(ctx, counterSheet, i % 8, Math.floor(i / 8) * 2 + (right ? 1 : 0), 30, 36, x - 15 * k, y - 27 * k, k)
}
// Something that fell on the square. False when there is no picture from that angle.
function paintDrop(ctx, key, x, y, size) {
  if (Object.hasOwn(rideArt, key)) {
    for (const front of [false, true]) drawRide(ctx, key, x + size / 2, y + size * 0.8, size / 40, 0, 5, front)
    return true
  }
  const first = shelfKeys.indexOf(key), i = first < 0 ? dropKeys.indexOf(key) : first
  return i >= 0 && sheetCell(ctx, first < 0 ? moreDrops : dropSheet, i % 10, Math.floor(i / 10), 24, 24, x, y, size / 24)
}
const outfits =
  'shirt silk sailor jacket dress vest specs sunny stars aqua hat sunhat rosehat beret crown ribbon chef blackhat santaHat'.split(
    ' ',
  )
const wardrobe = scenery('assets/retro/wardrobe.png'),
  shelf = scenery('assets/retro/shelf.png'),
  medalSheet = scenery('assets/retro/medals.png'),
  skinSheet = scenery('assets/retro/skins.png'),
  petSheet = scenery('assets/retro/pets.png'),
  bottles = scenery('assets/retro/drinks.png')
// The look residents put together themselves: u.skin is then a list, [skin, hair style, hair colour, swimwear, under 18].
// tools/body-art.js builds the sheets. Swimwear is part of every body, residents under 18 wear a school shirt.
const bodyArt = (() => {
  const bodies = scenery('assets/retro/bodies.png'), wear = scenery('assets/retro/swimwear.png'), hairs = scenery('assets/retro/hair.png'), legs = scenery('assets/retro/legwear.png'), eyes = scenery('assets/retro/eyes.png'), marks = scenery('assets/retro/marks.png')
  const sheets = [bodies, wear, hairs, legs, eyes, marks], dyed = new Map()
  const ready = (u) => Array.isArray(u.skin) && sheets.every((v) => v?.complete && v.naturalWidth)
  // One hair style in one colour: the grey sheet multiplied by the dye, cut back to its own outline.
  const hair = (cut, dye) => tint(cut + '/' + dye, hairs, (cut % 4) * 384, Math.floor(cut / 4) * 128, 384, dye)
  function tint(key, sheet, X, Y, w, dye) {
    if (dyed.has(key)) return dyed.get(key)
    const p = document.createElement('canvas')
    p.width = w
    p.height = 128
    const g = p.getContext('2d'), put = () => g.drawImage(sheet, X, Y, w, 128, 0, 0, w, 128)
    put()
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = townRules.body.dyes[dye][1]
    g.fillRect(0, 0, w, 128)
    g.globalCompositeOperation = 'destination-in'
    put()
    dyed.set(key, p)
    return p
  }
  // Hats that sit deep on the head get hair pressed flat.
  const deep = ['hat', 'sunhat', 'rosehat', 'beret', 'chef', 'blackhat', 'santaHat', 'minerHat', 'springHat']
  const cell = (ctx, sheet, X, Y, x, y, h, frame, dir) => ctx.drawImage(sheet, X + frame * 32, Y + dir * 32, 32, 32, Math.round(x - h / 2), Math.round(y - h), h, h)
  const part = (ctx, u, n, ...at) => cell(ctx, hair(u.skin[1], u.skin[2]), (n + (u.gear?.some((k) => deep.includes(k)) || (u.hat && !u.gear) ? 2 : 0)) * 96, 0, ...at)
  // Where each kind of mark starts in its sheet.
  const { beards, cheeks, brows } = townRules.body, first = [0, beards.length - 1, beards.length + cheeks.length - 2, beards.length + cheeks.length + brows.length - 3]
  const mark = (ctx, kind, n, ...at) => n && cell(ctx, marks, (first[kind] + n - 1) * 96, 0, ...at)
  // Hair hanging behind, then the body and what is painted on the face.
  function under(ctx, u, ...at) {
    const [tone, , , swim, eye, , , cheek, , scar] = u.skin, girl = u.hair ? 1 : 0
    part(ctx, u, 1, ...at)
    cell(ctx, bodies, tone * 96, girl * 128, ...at)
    cell(ctx, eyes, eye * 96, girl * 128, ...at)
    mark(ctx, 1, cheek, ...at)
    mark(ctx, 3, scar, ...at)
    cell(ctx, wear, swim * 96, girl * 128, ...at)
    for (const [i, k] of ['pants', 'shoes'].entries()) if (u.gear?.includes(k)) cell(ctx, legs, i * 96, 0, ...at)
  }
  // Slim and stout: the picture below the neck is cut into left, middle and right, the sides move in or out by one
  // pixel of the art and a column inside each leg goes or doubles. Clothes are in the picture, so they fit by themselves.
  // The picture is 48 pixels of the art wide and high, 4 dots each, with the resident's 32 in the middle.
  const Z = 4, SIDE = 48 * Z, board = () => Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE })
  let plain, shaped
  function build(ctx, u, draw, x, y, h, frame, dir) {
    const kind = u.skin[10]
    if (!kind) return draw(ctx, x, y)
    plain ||= board()
    shaped ||= board()
    const from = plain.getContext('2d'), to = shaped.getContext('2d')
    for (const g of [from, to]) {
      g.clearRect(0, 0, SIDE, SIDE)
      g.imageSmoothingEnabled = false
    }
    draw(from, SIDE / 2, 40 * Z, 32 * Z)
    // The body sinks by one pixel in the middle of a step.
    const neck = (8 + 19 + (frame === 1 ? 0 : 1)) * Z, low = SIDE - neck
    // Columns that go or double: one in each leg from the front, the belly from the side.
    const [l, r] = [[13, 19], [13, 0], [0, 18], [13, 19]][dir].map((v) => v && (v + 8) * Z)
    const put = (a, b, at) => to.drawImage(plain, a, neck, b - a, low, at, neck, b - a, low)
    to.drawImage(plain, 0, 0, SIDE, neck, 0, 0, SIDE, neck)
    const out = kind === 2 ? Z : -Z, begin = l ? l + (out < 0 ? Z : 0) : 0, end = r ? r + (out < 0 ? 0 : Z) : SIDE
    put(begin, end, begin)
    if (l) put(0, out < 0 ? l : l + Z, -out)
    if (r) put(out < 0 ? r + Z : r, SIDE, out < 0 ? r : r + Z)
    ctx.drawImage(shaped, Math.round(x - h / 2) - h / 4, Math.round(y - h) - h / 4, h * 1.5, h * 1.5)
  }
  return { sheets, ready, under, build, over: (ctx, u, ...at) => {
    const beard = u.skin[5]
    if (beard) cell(ctx, tint('beard' + beard + '/' + u.skin[6], marks, (beard - 1) * 96, 0, 96, u.skin[6]), 0, 0, ...at)
    part(ctx, u, 0, ...at)
    // A sign on the forehead shows through every fringe.
    mark(ctx, 2, u.skin[8], ...at)
  } }
})()
// The tailor's outfits. Sheet: one 144 x 192 block a piece, sets down, pieces across, frames of 48 like gear-art.js.
const suitArt = (() => {
  const sheet = scenery('assets/retro/suits.png'), icons = scenery('assets/retro/suit-icons.png')
  const rows = Object.keys(townRules.suits)
  // Trousers, shoes, top, hat, then what hangs behind when seen from the back.
  const order = [2, 3, 1, 0]
  // part 'low' stops below the hair, 'high' draws what comes after it.
  function draw(ctx, gear, x, y, h, frame, dir, front, part, loose) {
    // loose: only what is held ('hand') or hangs behind ('back'), or only what is worn on the body (false).
    if (!sheet?.naturalWidth) return
    const size = (h * 48) / 32
    const put = (i) => {
      for (const k of gear) {
        const piece = townRules.suitOf[k]
        if (piece?.[1] === i) ctx.drawImage(sheet, i * 144 + frame * 48, rows.indexOf(piece[0]) * 192 + dir * 48, 48, 48, Math.round(x - size / 2), Math.round(y - size), size, size)
      }
    }
    if (front && !loose) order.filter((i) => !part || (part === 'high') === (i === 0)).forEach(put)
    if (part === 'low' || loose === false) return
    if (loose !== 'hand' && front === (dir === 3)) put(4)
    if (loose !== 'back' && front === (dir !== 3)) put(5)
  }
  function icon(ctx, key, x, y, size) {
    if (!icons?.naturalWidth) return
    const [season, i] = townRules.suitOf[key], smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(icons, i * 48, rows.indexOf(season) * 48, 48, 48, Math.round(x), Math.round(y), size, size)
    ctx.imageSmoothingEnabled = smooth
  }
  // A rim in the colour of the set, drawn before the resident so nothing ever washes over them.
  let plate
  // Somebody on a ride brings a painter of their own: rider(canvas, x, ground).
  function shine(ctx, look, x, y, h, { age, color }, rider) {
    const gear = (look.gear || []).filter((k) => townRules.suitOf[k])
    if (!gear.length || !sheet?.naturalWidth) return
    const size = Math.ceil(h * (rider ? 2.4 : 2)), still = motionPreference?.matches
    plate ||= document.createElement('canvas')
    plate.width = plate.height = size
    const g = plate.getContext('2d'), dir = look.facing || 0
    g.imageSmoothingEnabled = false
    if (rider) rider(g, size / 2, size * 0.85)
    else {
      // The same long legs as the resident in front of it.
      const paint = (p, d, layer) => {
        const loose = !layer ? undefined : layer === 'core' ? false : layer.endsWith('-back') ? 'back' : 'hand'
        for (const front of loose ? [layer.startsWith('front')] : [false, true]) draw(p, gear, 24, 48, 32, 1, d, front, loose ? 'high' : undefined, loose)
      }
      if (turned.able()) placeFigure(g, turned.get('', paint, dir, 1, true), size / 2, size * 0.85, h / 32)
      else for (const front of [false, true]) draw(g, gear, size / 2, size * 0.85, h, 1, turned.flat[dir], front)
    }
    g.globalCompositeOperation = 'source-atop'
    const beat = still ? 0.6 : 0.5 + 0.5 * Math.sin(age / 130), fade = Math.min(1, age / 200, (townSlay.LIFE - age) / 400)
    const left = Math.round(x - size / 2), top = Math.round(y - size * 0.85)
    ctx.save()
    g.fillStyle = color
    g.fillRect(0, 0, size, size)
    ctx.globalAlpha = fade * (0.6 + 0.4 * beat)
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.drawImage(plate, left + dx, top + dy)
    ctx.restore()
  }
  return { icons, sheet, draw, icon, shine }
})()
function fitLayer(ctx, i, x, y, h, frame = 1, dir = 0) {
  ctx.drawImage(
    wardrobe,
    (i % 6) * 96 + frame * 32,
    Math.floor(i / 6) * 128 + dir * 32,
    32,
    32,
    Math.round(x - h / 2),
    Math.round(y - h),
    h,
    h,
  )
}
// Homes use the buildings of the estate office: cells of landmarks.png, 9 to a row.
const homeCells = { home: 8, hotel: 4, flat: 27, social: 28 }
// Five things to throw or to keep against it, 16 x 16 each, then three spare ones.
const prankSheet = scenery('assets/retro/pranks.png')
const flowerSheet = scenery('assets/retro/flowers.png')
function itemSource(key) {
  if (Object.hasOwn(townRules.flowers, key)) return flowerSheet
  if (townRules.pranks.includes(key)) return prankSheet
  if (townRules.suitOf[key]) return suitArt.icons
  if (townRules.vehicleKeys.includes(key)) return rideSheet
  if (Object.hasOwn(homeCells, key)) return typeof landmarkIcons === 'undefined' ? undefined : landmarkIcons
  if (Object.hasOwn(townDecor.kinds, key)) return homeDecor.sheetOf(key)
  if (key === 'lasso') return festivalSheet
  if (townRules.eggs.includes(key) || townRules.clovers[key] || key === 'fishBone') return wonderUI.art
  if (antiqueKeys.includes(key)) return antiqueSheet
  if (townRules.pets.includes(key)) return petSheet
  if (extraKeys.includes(key)) return extraArt
  if (shelfKeys.includes(key)) return shelf
  if (outfits.includes(key)) return wardrobe
  if (townRules.tonics.includes(key)) return bottles
  return itemArt
}
function dressingMirror(u, key) {
  const mirror = document.createElement('canvas')
  mirror.className = 'kpMirror'
  mirror.width = mirror.height = 96
  const gear = key
    ? (u.gear || []).filter((k) => townRules.goods[k][4] !== townRules.goods[key][4]).concat(key)
    : u.gear
  // Wings and capes are tried on from behind, where they can be seen.
  let facing = gearArt.back.includes(key) || townRules.suitOf[key]?.[1] === 4 ? 7 : 5
  const paint = () => {
    const g = mirror.getContext('2d'), size = mirror.width
    g.clearRect(0, 0, size, size)
    // Every pixel of the picture takes the same whole number of dots on the screen, or faces come out uneven.
    if (Object.hasOwn(suitRides, key)) {
      const k = Math.max(1, Math.floor(size / 50))
      drawRider(g, { ...u, gear, hat: false, snack: false }, key, size / 2, size - 2 * k, 32 * k, facing)
    } else {
      const k = Math.max(1, Math.min(Math.round(size / 44), Math.floor(size / 36)))
      figure(g, { ...u, gear, hat: false, facing, snack: false }, Math.round(size / 2), size - Math.round((size - 36 * k) * 0.5), 32 * k)
    }
  }
  if (typeof ResizeObserver !== 'undefined')
    new ResizeObserver(([seen]) => {
      const size = Math.round(seen.contentRect.width * (window.devicePixelRatio || 1))
      if (size < 20 || size === mirror.width) return
      mirror.width = mirror.height = size
      paint()
    }).observe(mirror)
  for (const sheet of [peopleArt, wardrobe, ...bodyArt.sheets])
    if (!sheet?.naturalWidth) sheet?.addEventListener('load', paint, { once: true })
  mirror.tabIndex = 0
  mirror.title = 'Bấm để xoay người'
  mirror.setAttribute('role', 'button')
  mirror.setAttribute('aria-label', key ? 'Xoay người thử ' + townRules.goods[key][0] : 'Xoay nhân vật')
  mirror.onclick = () => {
    facing = turned.next[facing]
    paint()
  }
  mirror.onkeydown = (e) => {
    if (['Enter', ' '].includes(e.key)) {
      e.preventDefault()
      mirror.click()
    }
  }
  paint()
  return mirror
}
// Boxes, keys and the seal in antique.png, 16 x 16 each, in this order. Drawn by tools/antique-art.js.
const antiqueSheet = scenery('assets/retro/antique.png')
const antiqueKeys = ['platinum', 'diamond', ...Object.keys(townRules.festBoxes), ...townRules.keyKinds, 'seal']
const items = [
  'tem',
  'hat',
  'cake',
  'pearl',
  'trash',
  'buff',
  'home',
  'flat',
  'hotel',
  'lotto',
  'kick',
  'bag',
  'music',
  'dig',
  'gift',
  'medal',
  ...townRules.relics,
  ...Object.keys(townRules.supplies),
  ...townRules.vehicleKeys.filter((k) => !townRules.suitOf[k]),
  ...townRules.pranks,
  ...townRules.flowerKeys,
  ...extraKeys,
  'lasso',
  ...townRules.eggs,
  ...Object.keys(townRules.clovers),
  'fishBone',
  ...antiqueKeys,
  ...townRules.pets,
  ...shelfKeys,
  ...outfits,
  ...townRules.carried,
  ...townRules.suitKeys,
]
const iconRects = [
  [44, 52, 254, 250],
  [320, 53, 301, 236],
  [646, 28, 277, 289],
  [961, 60, 242, 240],
  [35, 342, 263, 281],
  [357, 338, 226, 284],
  [609, 353, 321, 265],
  [944, 326, 291, 300],
  [22, 636, 291, 282],
  [316, 651, 308, 251],
  [646, 650, 263, 260],
  [923, 649, 309, 262],
  [23, 960, 295, 264],
  [337, 935, 267, 292],
  [633, 947, 294, 282],
  [989, 933, 184, 295],
]
function pixelCell(ctx, img, index, x, y, size, feet) {
  const w = img.naturalWidth / 4,
    h = img.naturalHeight / 4
  const scale = size / (feet ? h : Math.max(w, h))
  const dw = Math.round(w * scale),
    dh = Math.round(h * scale)
  const smooth = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(
    img,
    (index % 4) * w,
    Math.floor(index / 4) * h,
    w,
    h,
    Math.round(x + (feet ? -dw : size - dw) / 2),
    Math.round(y + (feet ? -dh : (size - dh) / 2)),
    dw,
    dh,
  )
  ctx.imageSmoothingEnabled = smooth
}
// Rides look to the right in rides.png: 48 x 32 cells, one row each, standing still and two steps.
// rideArt holds the seat and the edges of the picture inside its cell. The keeper's icon uses the edges only.
const rideSheet = scenery('assets/retro/rides.png')
const rideArt = {
  bike: [20, 14, 3, 8, 42, 23],
  iceCart: [20, 14, 2, 7, 43, 24],
  moto: [17, 14, 3, 9, 42, 22],
  scooter: [17, 14, 3, 9, 42, 22],
  sportBike: [17, 14, 3, 9, 42, 22],
  car: [21, 17, 1, 8, 46, 23],
  horse: [19, 13, 1, 3, 45, 28],
  pig: [19, 13, 4, 6, 43, 25],
  rooster: [19, 13, 3, 2, 43, 29],
  dogRide: [19, 13, 3, 4, 43, 27],
  buffalo: [19, 13, 2, 4, 44, 27],
  cyclo: [17, 14, 3, 2, 43, 29],
  paperPlane: [21, 15, 3, 9, 43, 19],
  cloud: [23, 13, 3, 11, 43, 17],
}
const rideRow = Object.keys(rideArt)
// The rides of the tailor's sets have a sheet of their own, one row a season.
const suitRideSheet = scenery('assets/retro/suit-rides.png')
const suitRides = { springRide: [19, 13, 1, 0, 45, 31], summerRide: [19, 13, 0, 8, 47, 24], autumnRide: [19, 13, 1, 0, 44, 32], winterRide: [18, 14, 1, 5, 46, 26] }
const suitRideRow = Object.keys(suitRides)
Object.assign(rideArt, suitRides)
const rideOf = (gear) => gear?.find((k) => Object.hasOwn(rideArt, k))
// The seat lies this many picture pixels above where the hips of a standing resident are.
const HIP = 25
function rideLift(v) {
  const ride = rideOf(v.gear)
  // Standing residents are a little taller than the picture they are made of.
  if (!ride) return turned.able() ? Math.round(5 * (v.size || 1)) : 0
  const hover = townRules.flyers.includes(ride) ? 5 : 0
  return Math.round(Math.max(0, HIP - (31 - rideSeats[ride][1]) + hover) * ((40 * (v.size || 1)) / 32))
}
// Every ride from all eight directions, rendered from solid models by tools/ride-iso-art.js. The left half of a row is
// what the rider hides, the right half what hides the rider: three frames for each of five directions, the ones to the
// left are mirrored. rideSeats: the row, and the saddle in the model: how far ahead of the middle, how high.
const rideIso = scenery('assets/retro/rides-iso.png')
const rideSeats = {
  horse: [-3, 17.5], car: [-4, 11], bike: [-4, 17], iceCart: [-1, 17], moto: [-6, 16], scooter: [-6, 16],
  sportBike: [-6, 16], pig: [-3, 18], rooster: [-3, 18], dogRide: [-3, 18], buffalo: [-3, 18], cyclo: [-10, 17],
  paperPlane: [-3, 15], cloud: [-3, 15], springRide: [-3, 18], summerRide: [-3, 17], autumnRide: [-3, 18], winterRide: [-4, 15],
}
const rideTurn = { col: [0, 2, 2, 4, 1, 1, 3, 3], ahead: [0, 1, 1, 0, 0.707, 0.707, 0.707, 0.707], near: [1, 0, 0, -1, 0.707, 0.707, -0.707, -0.707] }
const rideRows = Object.keys(rideSeats)
// k is the size of one picture pixel, x and y the point on the ground below the middle. front: what lies before the rider.
function drawRide(ctx, key, x, y, k, frame, facing, front) {
  if (!rideIso?.naturalWidth) return
  const smooth = ctx.imageSmoothingEnabled, size = Math.round(64 * k)
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x), Math.round(y))
  if ([1, 4, 6].includes(facing)) ctx.scale(-1, 1)
  ctx.drawImage(rideIso, ((front ? 15 : 0) + rideTurn.col[facing] * 3 + frame) * 64, rideRows.indexOf(key) * 64, 64, 64, Math.round(-32 * k), Math.round(-46 * k), size, size)
  ctx.restore()
  ctx.imageSmoothingEnabled = smooth
}
// Somebody sitting on a ride, in any of eight directions. Below the saddle the ride covers the rider.
function drawRider(ctx, u, ride, x, ground, height, facing = 5, frame = 0, clothesOnly = false) {
  const k = height / 32, [ahead, up] = rideSeats[ride], own = !clothesOnly || Object.hasOwn(suitRides, ride)
  const at = Math.round(x + Math.round(ahead * rideTurn.ahead[facing]) * ([1, 4, 6].includes(facing) ? -1 : 1) * k)
  const seat = ground + Math.round(ahead * rideTurn.near[facing] * 0.5 - up) * k, feet = Math.round(seat + (31 - HIP) * k)
  if (own) drawRide(ctx, ride, x, ground, k, frame, facing, false)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x - height * 1.5, seat - height * 2, height * 3, height * 2 + 3 * k)
  ctx.clip()
  if (clothesOnly) for (const front of [false, true]) suitArt.draw(ctx, u.gear, at, feet, height, 1, turned.flat[facing], front)
  else figure(ctx, { ...u, stride: 0, facing, sitting: true }, at, feet, height)
  ctx.restore()
  if (own) drawRide(ctx, ride, x, ground, k, frame, facing, true)
}
function rideIcon(ctx, key, x, y, size) {
  if (!rideSheet?.naturalWidth) return
  const [, , l, t, w, h] = rideArt[key]
  const k = size / Math.max(w, h)
  const smooth = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(rideSheet, l, rideRow.indexOf(key) * 32 + t, w, h, Math.round(x + (size - w * k) / 2), Math.round(y + (size - h * k) / 2), Math.round(w * k), Math.round(h * k))
  ctx.imageSmoothingEnabled = smooth
}
function paintRelic(ctx, key, x, y, size) {
  const ink = '#382442',
    gold = '#ffc357',
    shine = '#fff3be',
    aqua = '#7cf4ed'
  const block = (color, l, t, w, h) => {
    ctx.fillStyle = color
    ctx.fillRect(l, t, w, h)
  }
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(size / 16, size / 16)
  if (key === 'retroWatch') {
    block(ink, 5, 0, 6, 16)
    for (const y of [1, 3, 11, 13]) block(gold, 6, y, 4, 2)
    block(ink, 2, 3, 12, 10)
    block(gold, 3, 4, 10, 8)
    block(shine, 3, 4, 10, 1)
    block(ink, 4, 5, 8, 5)
    block(aqua, 5, 6, 6, 3)
    for (const x of [6, 8, 9]) block(ink, x, 7, 1, 2)
    block('#cf6a32', 6, 11, 4, 1)
  } else if (key === 'flipPhone') {
    block(ink, 3, 0, 9, 8)
    block('#f987ab', 4, 1, 7, 6)
    block(aqua, 5, 2, 5, 4)
    block(shine, 5, 2, 3, 1)
    block(ink, 5, 7, 9, 8)
    block('#f987ab', 6, 8, 7, 6)
    for (const y of [9, 11, 13]) for (const x of [7, 9, 11]) block(ink, x, y, 1, 1)
    block(gold, 6, 7, 4, 1)
  } else if (key === 'windSkates') {
    block(ink, 3, 1, 6, 9)
    block('#4aa8f0', 4, 2, 4, 7)
    block(ink, 3, 6, 12, 5)
    block('#4aa8f0', 4, 7, 10, 3)
    block(shine, 4, 2, 4, 1)
    block(gold, 5, 4, 3, 1)
    block(gold, 8, 7, 3, 1)
    block('#e2475c', 4, 10, 10, 1)
    for (const x of [3, 7, 11]) {
      block(ink, x, 11, 4, 4)
      block(gold, x + 1, 12, 2, 2)
    }
    for (const [x, y] of [[0, 4], [1, 7], [0, 10]]) block(aqua, x, y, 2, 1)
  } else if (key === 'dragonPack') {
    block(ink, 5, 0, 6, 3)
    block(gold, 6, 1, 4, 1)
    block(ink, 2, 2, 12, 13)
    block('#d8392f', 3, 3, 10, 11)
    block('#ff7a45', 3, 3, 10, 2)
    // Dragon face on the flap: horns, eyes, fangs and a flame.
    block(gold, 4, 4, 1, 2)
    block(gold, 11, 4, 1, 2)
    block('#3c9a5b', 5, 5, 6, 4)
    block(shine, 6, 6, 1, 1)
    block(shine, 9, 6, 1, 1)
    block(ink, 6, 8, 4, 1)
    block(gold, 6, 10, 4, 3)
    block(shine, 7, 11, 2, 2)
    block(ink, 3, 9, 10, 1)
  } else {
    block(ink, 0, 3, 16, 11)
    block('#e66e39', 1, 4, 14, 9)
    block(gold, 1, 4, 14, 2)
    block(ink, 2, 6, 12, 5)
    block(aqua, 3, 7, 10, 3)
    for (const x of [4, 10]) {
      block(ink, x, 7, 2, 3)
      block(shine, x, 8, 1, 1)
    }
    block(ink, 5, 12, 6, 1)
    block(ink, 2, 2, 3, 1)
  }
  block(shine, 12, 1, 3, 1)
  block(shine, 13, 0, 1, 3)
  ctx.restore()
}
function characterIcon(group, index, size = 16) {
  const icon = document.createElement('canvas')
  icon.className = 'itemIcon characterIcon'
  icon.setAttribute('aria-hidden', 'true')
  icon.width = icon.height = 16
  icon.style.width = size + 'px'
  const paint = () => icon.getContext('2d').drawImage(shelf, index * 16, group === 'stat' ? 80 : 64, 16, 16, 0, 0, 16, 16)
  if (shelf?.naturalWidth) paint()
  else shelf?.addEventListener('load', paint, { once: true })
  return icon
}
// Every title has a medal of its own, in four metals.
let medalColumns
function medalIndex(title) {
  if (!title) return -1
  medalColumns ??= new Map(medalTitles(townRules, townEvents).map((name, i) => [name, i]))
  return medalColumns.get(title) ?? -1
}
// Metal of each rank, readable on the square: none, bronze, silver, gold, platinum, diamond.
const rankColors = ['#fff2bd', '#ff9d5c', '#dfe8f7', '#ffd23e', '#6ff2ff', '#f3a6ff']
// The rank of a title over a head: its own medal without the ribbon on the left, one star for each rank above.
// half is half the width of the text, top the upper edge of its line.
function paintRank(ctx, title, rank, mid, top, half, { stars = true, still = false, seed = 0 } = {}) {
  if (!rank) return
  const before = ctx.imageSmoothingEnabled, index = medalIndex(title)
  ctx.save()
  ctx.imageSmoothingEnabled = false
  if (index >= 0 && medalSheet?.naturalWidth) {
    const [sx, sy] = medalRect(index, rank)
    ctx.drawImage(medalSheet, sx + 3, sy + 7, 18, 17, Math.max(0, Math.round(mid - half - 20)), Math.round(top - 3), 18, 17)
  }
  if (stars) {
    const beat = still ? -1 : Math.floor(performance.now() / 260 + seed) % 14
    for (let i = 0; i < rank; i++) {
      // Over the middle of medal and text together, which is also the middle of the name below.
      const x = Math.round(mid - 9 - (rank * 9 - 2) / 2) + i * 9, y = Math.round(top - 9)
      // Rows of a seven pixel star: [left, width].
      const rows = [[3, 1], [3, 1], [0, 7], [1, 5], [1, 5], [1, 2], [0, 0]]
      ctx.fillStyle = '#2b1d2e'
      rows.forEach(([l, w], r) => w && ctx.fillRect(x + l - 1, y + r - 1, w + 2, 3))
      ctx.fillRect(x + 3, y + 4, 4, 3)
      ctx.fillStyle = beat === i ? '#ffffff' : rankColors[rank]
      rows.forEach(([l, w], r) => w && ctx.fillRect(x + l, y + r, w, 1))
      ctx.fillRect(x + 4, y + 5, 2, 1)
    }
  }
  ctx.restore()
  ctx.imageSmoothingEnabled = before
}
function paintItem(ctx, key, x, y, size, grade = 0, title) {
  if (key === 'medal' && medalIndex(title) >= 0 && medalSheet?.naturalWidth) {
    const before = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    const rank = Math.max(1, Math.min(5, grade + 1))
    ctx.drawImage(medalSheet, ...medalRect(medalIndex(title), rank), Math.round(x), Math.round(y), size, size)
    ctx.imageSmoothingEnabled = before
    return
  }
  if (key === 'lasso') return drawFestivalTile(ctx, 24, x, y, size)
  if (townRules.eggs.includes(key)) return wonderUI.eggIcon(ctx, key, x, y, size)
  if (townRules.clovers[key] || key === 'fishBone') return wonderUI.cloverIcon(ctx, key, x, y, size)
  if (townRules.suitOf[key]) return suitArt.icon(ctx, key, x, y, size)
  if (townRules.carried.includes(key)) return gearArt.icon(ctx, key, x, y, size)
  if (Object.hasOwn(townDecor.kinds, key)) return homeDecor.icon(ctx, key, x, y, size)
  if (townRules.relics.includes(key)) return paintRelic(ctx, key, x, y, size)
  if (townRules.vehicleKeys.includes(key))
    return rideIcon(ctx, key, x, y, size)

  const source = itemSource(key)
  if (Object.hasOwn(homeCells, key)) {
    if (!source?.naturalWidth) return
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(source, (homeCells[key] % 9) * 32, Math.floor(homeCells[key] / 9) * 32, 32, 32, Math.round(x), Math.round(y), size, size)
    ctx.imageSmoothingEnabled = smooth
    return
  }
  if (source === prankSheet || source === antiqueSheet) {
    if (!source?.naturalWidth) return
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(source, (source === prankSheet ? townRules.pranks : antiqueKeys).indexOf(key) * 16, 0, 16, 16, Math.round(x), Math.round(y), size, size)
    ctx.imageSmoothingEnabled = smooth
    return
  }
  if (source === flowerSheet) {
    if (!source?.naturalWidth) return
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = size < 32
    ctx.drawImage(source, townRules.flowerKeys.indexOf(key) * 32, 0, 32, 32, x, y, size, size)
    ctx.imageSmoothingEnabled = smooth
    return
  }
  if (source === petSheet) {
    if (!source?.naturalWidth) return
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(source, 96 * townRules.pets.indexOf(key) + 32, 0, 32, 32, x, y, size, size)
    ctx.imageSmoothingEnabled = smooth
    return
  }
  if (source === wardrobe || source === shelf || source === bottles) {
    if (!source?.naturalWidth) return
    const before = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    if (source === wardrobe) fitLayer(ctx, outfits.indexOf(key), x + size / 2, y + size, size)
    else {
      const n = shelfKeys.indexOf(key),
        drink = townRules.tonics.indexOf(key)
      const col = drink >= 0 ? 0 : n % 10,
        row = drink >= 0 ? drink : Math.floor(n / 10)
      ctx.drawImage(source, col * 16, row * 16, 16, 16, Math.round(x), Math.round(y), size, size)
    }
    ctx.imageSmoothingEnabled = before
    return
  }
  const extra = extraKeys.indexOf(key)
  if (extra >= 0) {
    if (!extraArt?.naturalWidth) return
    const cell = extra < 4 ? 16 : 32
    const prior = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(
      extraArt,
      extra < 4 ? extra * 16 : 64 + (extra - 4) * 32,
      0,
      cell,
      cell,
      Math.round(x),
      Math.round(y),
      size,
      size,
    )
    ctx.imageSmoothingEnabled = prior
    return
  }
  const i = items.indexOf(key)
  if (i < 0 || !itemArt?.naturalWidth) return
  if (itemArt.retro) return pixelCell(ctx, itemArt, i, x, y, size, false)
  const rect = iconRects[i],
    ratio = size / Math.max(rect[2], rect[3])
  const w = ratio * rect[2],
    h = ratio * rect[3]
  ctx.drawImage(itemArt, ...rect, x + (size - w) / 2, y + (size - h) / 2, w, h)
}
function stampIcon() {
  const stamp = document.createElement('span')
  stamp.className = 'priceStamp'
  stamp.setAttribute('role', 'img')
  stamp.setAttribute('aria-label', 'tem')
  return stamp
}
// Pictures of the game bar in hud.png, 8 to a row. tools/hud-art.js cuts them in this order.
const hudIcons = ['quests', 'inbox', 'friends', 'bag', 'desk', 'chat', 'map', 'person',
  'daily', 'exercise', 'work', 'heart', 'gift', 'game', 'target', 'dig',
  'recycle', 'rings', 'memory', 'done', 'tour', 'snow', 'splash', 'globe',
  'sun', 'dayCloud', 'moon', 'nightCloud', 'dusk', 'duskCloud', 'glide', 'go',
  'ticket', 'trophy', 'loud', 'cake', 'house', 'purse', 'pet', '',
  'hands', 'ring', 'medal', 'idCard', 'invite', 'gavel', 'wrench', 'bike',
  'plant', 'sofa', 'sign', 'mic', 'deed', 'police', 'bowl', 'aid',
  'calendar', 'camera', 'chart', 'ballot', 'water', 'rope', 'piggy', 'broom',
  'shirt', 'basket', 'paint', 'search', 'jar', 'junk', 'circus', 'lock',
  'rain', 'rainNight', 'snowDay', 'snowNight', 'wind', 'windNight']
function hudIcon(name) {
  const node = document.createElement('i')
  node.className = 'hudIcon'
  node.setAttribute('aria-hidden', 'true')
  paintHudIcon(node, name)
  return node
}
function paintHudIcon(node, name) {
  const at = hudIcons.indexOf(name)
  node.style.setProperty('--x', at % 8)
  node.style.setProperty('--y', at >> 3)
}
// Texts of the game start with an emoji. On screen it becomes a picture of the same pixel style.
const emojiIcons = {
  '❤': 'heart', '♡': 'heart', '🤍': 'heart', '💞': 'friends', '🎁': 'gift', '✉': 'inbox', '📬': 'inbox', '✍': 'quests',
  '🏠': 'house', '🎂': 'cake', '🏅': 'medal', '🔒': 'lock', '🎲': 'game', '💍': 'ring', '🤝': 'hands', '📣': 'loud', '📢': 'loud',
  '🏃': 'exercise', '🧭': 'tour', '📌': 'sign', '⛄': 'snow', '🐶': 'pet', '🛠': 'wrench', '🧾': 'basket', '🧹': 'broom', '💬': 'chat',
  '☀': 'sun', '🌇': 'dusk', '🌙': 'moon', '🌤': 'dayCloud', '🌧': 'rain', '🍃': 'wind', '❄': 'snowDay', '⏳': 'inbox',
}
const emojiStart = new RegExp('^(' + Object.keys(emojiIcons).join('|') + ')\\uFE0F?\\s*', 'u')
function iconText(node, text) {
  const hit = typeof text === 'string' && emojiStart.exec(text)
  if (!hit || node.tagName === 'OPTION') node.textContent = text
  else node.replaceChildren(hudIcon(emojiIcons[hit[1]]), text.slice(hit[0].length))
  return node
}
// The picture of a page, in front of its title.
const pageIcons = {
  quests: 'quests', garage: 'bike', repair: 'wrench', depot: 'junk', secondhand: 'junk', event: 'gift', eventSet: 'gift', zoo: 'circus',
  boarding: 'pet', capture: 'target', petShop: 'pet', petCare: 'bowl', petRace: 'pet', vet: 'aid', chief: 'tour', budget: 'piggy',
  indoor: 'sofa', outdoor: 'plant', decor: 'paint', news: 'quests', police: 'police', mail: 'inbox', loto: 'game', badges: 'medal', rings: 'rings',
  challenge: 'memory', quiz: 'game', desk: 'desk', home: 'house', bag: 'bag', toss: 'target', detail: 'search', estate: 'deed', market: 'basket',
  salon: 'paint', auction: 'gavel', homes: 'house', shop: 'basket', fashion: 'shirt', flair: 'paint', townSign: 'sign', antique: 'jar', unseal: 'search', appraisal: 'search',
  lottery: 'ticket', people: 'person', person: 'idCard', friends: 'friends', inbox: 'inbox', family: 'invite', profile: 'idCard',
  board: 'ballot', townStats: 'chart', paper: 'loud', party: 'cake', meeting: 'mic', album: 'camera', gm: 'wrench', gmPeople: 'wrench', office: 'tour',
  money: 'recycle', record: 'trophy', fuse: 'splash', offer: 'gift', split: 'recycle', eggs: 'pet', landmarks: 'house', guide: 'memory', jobs: 'work',
}
function gripIcon(grip, page) {
  let node = grip.querySelector('.hudIcon')
  const name = pageIcons[page]
  if (!name) return node?.remove()
  if (!node) grip.prepend((node = hudIcon(name)))
  paintHudIcon(node, name)
}
function showStampAmount(node, amount, prefix = '') {
  const text = prefix + townRules.compactTem(amount)
  if (node.textContent !== text || node.childElementCount) node.textContent = text
  node.title = amount.toLocaleString('vi-VN') + ' tem'
  return node
}
function showStampPrice(node, amount, action = 'Mua') {
  showStampAmount(node, amount, action + ' · ')
  node.append(stampIcon())
  return node
}
function itemIcon(key, size = 42, grade = 0, title) {
  const potion = townRules.tonics.indexOf(key)
  if (potion >= 0) {
    const bottle = document.createElement('span')
    bottle.className = 'kpBottle'
    bottle.style.cssText = '--frames:' + [6, 6, 4, 6, 9][potion] + ';--size:' + size + 'px;--row:' + potion
    return bottle
  }
  if (key === 'tem' && !itemArt?.retro) {
    const stamp = document.createElement('img')
    stamp.src = 'tem.svg'
    stamp.alt = 'tem'
    stamp.width = stamp.height = size
    return stamp
  }
  const icon = document.createElement('canvas')
  icon.className = 'itemIcon'
  icon.width = icon.height = size * 2
  icon.style.width = size + 'px'
  icon.setAttribute('aria-hidden', 'true')
  const paint = () => paintItem(icon.getContext('2d'), key, 0, 0, size * 2, grade, title)
  const source = key === 'medal' && medalIndex(title) >= 0 ? medalSheet : itemSource(key)
  if (townRules.carried.includes(key)||townRules.relics.includes(key) || source?.naturalWidth) paint()
  else source?.addEventListener('load', paint, { once: true })
  return icon
}
function itemKey(item) {
  return item.key.startsWith('lot') ? (item.key === 'lot5' ? 'hotel' : 'home') : item.key
}
// One clock drives idle poses and title glints for every visible resident.
let idleTimer
// The square already redraws on the idle clock. No per-player timers or DOM nodes.
const statusSheet = scenery('assets/retro/prank-fx.png')
const statusRows = { work: 0, waiting: 1, music: 2, away: 3, bored: 4, sleep: 5, tired: 6 }
const activityKeys = { '🌱': 'work', '⏳': 'waiting', '🎵': 'music', '📍': 'away' }
function paintStatus(ctx, key, x, y, size, id = 0, now = Date.now()) {
  const row = statusRows[key]
  if (row == null || !statusSheet?.naturalHeight || statusSheet.naturalHeight < 208) return false
  const frame = motionPreference?.matches ? 3 : (Math.floor(now / 200) + id * 3) & 7
  const before = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(statusSheet, frame * 20, 48 + row * 20, 20, 20, Math.round(x-size/2), Math.round(y-size/2), size, size)
  ctx.imageSmoothingEnabled = before
  return true
}
const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
function scheduleIdleFrame(compact) {
  if (
    idleTimer ||
    walking ||
    s.me.rehab ||
    document.hidden ||
    motionPreference?.matches ||
    typeof setTimeout === 'undefined'
  )
    return
  idleTimer = setTimeout(
    () => {
      idleTimer = null
      if (s && !district && !walking && !s.me.rehab && !document.hidden) renderMap()
    },
    compact ? 200 : 110,
  )
}
// The start timestamp keeps jumps in phase for everyone watching the square.
function workoutPose(session, now) {
  const elapsed = Math.max(0, now - session.start)
  const cycle = elapsed / 880
  const phase = motionPreference?.matches ? Math.PI : cycle * 2 * Math.PI
  const swing = Math.cos(phase)
  // Leave the ground as the rope descends, then land after it passes the feet.
  const lift = motionPreference?.matches ? 0 : Math.max(0, (swing + 0.18) / 1.18)
  return {
    state: 'exercise', phase, lift,
    stride: lift > 0.3 ? (Math.round(cycle) % 2 ? 1 : -1) : 0,
    progress: Math.min(1, elapsed / (session.end - session.start)),
  }
}
function drawSkippingRope(ctx, pose, x, y, h) {
  const hands = y - h * 0.28
  const reach = h * 0.33
  const arc = h * (0.64 * Math.cos(pose.phase) - 0.15)
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x - reach, hands)
  ctx.bezierCurveTo(x - h * 0.62, hands + arc * 1.33,
    x + h * 0.62, hands + arc * 1.33, x + reach, hands)
  ctx.lineWidth = 3
  ctx.strokeStyle = '#68381e'
  ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#ffde52'
  ctx.stroke()
  for (const side of [-1, 1]) {
    const grip = Math.round(x + side * reach)
    ctx.fillStyle = '#592f29'
    ctx.fillRect(grip - 3, Math.round(hands) - 2, 6, 5)
    ctx.fillStyle = '#ff7540'
    ctx.fillRect(grip - 2, Math.round(hands) - 1, 4, 3)
  }
  ctx.restore()
}
function idlePose(v, now) {
  if (!v.rehab && v.workout?.end > now) return workoutPose(v.workout, now)
  if (v.rehab || (v.id === s.me.id && walking)) return null
  const elapsed = Math.max(0, now - (v.idleSince ?? now))
  if (elapsed < 400) return null
  const state =
    elapsed >= 615000 ? 'stone' : elapsed >= 600000 ? 'sleep' : elapsed >= 300000 ? 'bored' : 'rest'
  const phase = motionPreference?.matches ? 0 : elapsed / 320 + v.id * 2.4
  const wave = Math.sin(phase)
  const dip =
    state === 'sleep'
      ? 4 + Math.round(3 * wave)
      : state === 'stone'
        ? 0
        : Math.round(2 * wave) + (state === 'bored' ? 2 : 0)
  return { state, dip, phase, id: v.id }
}
// A bed along the paving for whoever sleeps on the square: only the head shows, a blanket covers the rest.
const bedInks = [['#ff9db4', '#e8657f', '#b94663'], ['#8ed2f4', '#4fa6dc', '#3478ac'], ['#ffe08a', '#f0b53c', '#c4862a'], ['#a9e3a0', '#62b868', '#438c50']]
function bedPart(part, id, breath) {
  const inks = bedInks[id % bedInks.length]
  return townMeeting.solid('bed:' + part + (part === 'cover' ? id % bedInks.length + '' + breath : ''), 64, 60, (block) => {
    if (part === 'bed') {
      block(36, 57, 24, 34, 2, ['#c98a4f', '#a9633a', '#7d4529'])
      block(36, 55, 24, 34, 3, ['#fffaf0', '#f3e6cb', '#d9c5a2'])
      block(15, 42, 18, 9, 3, ['#ffffff', '#e6ecf7', '#c3cee4'])
    } else {
      block(18, 45, 24, 5, 4 + breath, ['#ffffff', '#e6ecf7', '#c3cee4'])
      block(36, 54, 24, 18, 4 + breath, inks, (i, j) => (j === 3 + breath ? inks[0] : 0))
    }
  })
}
function beginPose(ctx, pose, x, y, height) {
  ctx.save()
  if (pose.state === 'act') return
  if (pose.state === 'bed') {
    const k = height / 32, smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(bedPart('bed', pose.id, 0), Math.round(x - 31 * k), Math.round(y - 42 * k), Math.round(64 * k), Math.round(60 * k))
    ctx.imageSmoothingEnabled = smooth
    ctx.beginPath()
    ctx.rect(x - 60 * k, y - 80 * k, 120 * k, 75 * k)
    ctx.clip()
    ctx.translate(Math.round(-10 * k), Math.round(12 * k))
    return
  }
  if (pose.state === 'exercise') {
    ctx.translate(0, -Math.round(height * 0.18 * pose.lift))
    if (Math.sin(pose.phase) >= 0) drawSkippingRope(ctx, pose, x, y, height)
    return
  }
  if (pose.state === 'stone') {
    ctx.filter = 'grayscale(1) contrast(0.78) brightness(1.1)'
    return
  }
  if (pose.state === 'lie') {
    ctx.translate(x + height * 0.5, y - height * 0.22)
    ctx.rotate(-Math.PI / 2)
    ctx.translate(-x, -y)
    return
  }
  ctx.translate(x, y)
  if (pose.state === 'sleep') ctx.rotate(0.09 + pose.dip * 0.012)
  if (pose.state === 'bored') ctx.rotate(0.04 * Math.sin(pose.phase / 2))
  ctx.scale(1, 1 - pose.dip / height)
  ctx.translate(-x, -y)
}
function endPose(ctx, pose, x, y, height) {
  if (pose.state === 'exercise') {
    if (Math.sin(pose.phase) < 0) drawSkippingRope(ctx, pose, x, y, height)
    ctx.restore()
    ctx.save()
    ctx.fillStyle = '#352132'
    ctx.fillRect(x - 16, y + 5, 32, 5)
    ctx.fillStyle = '#62ef98'
    ctx.fillRect(x - 15, y + 6, Math.round(30 * pose.progress), 3)
    ctx.restore()
    return
  }
  ctx.restore()
  if (pose.state === 'act') return
  if (pose.state === 'bed') {
    const k = height / 32, smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(bedPart('cover', pose.id, pose.breath), Math.round(x - 31 * k), Math.round(y - 42 * k), Math.round(64 * k), Math.round(60 * k))
    ctx.imageSmoothingEnabled = smooth
    return
  }
  if (pose.state === 'rest' || pose.state === 'lie') return
  ctx.save()
  const top = y - height
  if (pose.state === 'stone') {
    // A chipped stone base and cracks stay fixed while the nameplate stays legible.
    ctx.fillStyle = '#47485a'
    ctx.fillRect(x - 15, y - 2, 30, 5)
    ctx.fillStyle = '#a4acb8'
    ctx.fillRect(x - 13, y - 4, 26, 5)
    ctx.fillStyle = '#dce0e3'
    ctx.fillRect(x - 12, y - 4, 21, 1)
    ctx.fillStyle = '#555969'
    for (const [dx, dy] of [
      [-4, 8],
      [-3, 10],
      [-4, 12],
      [-5, 14],
      [3, 22],
      [2, 24],
      [3, 26],
    ])
      ctx.fillRect(x + dx, top + dy, 2, 2)
  } else if (!paintStatus(ctx, pose.state, x + 21, top + 13, 24, pose.id)) {
    const sleep = pose.state === 'sleep'
    const rise = Math.round(Math.sin(pose.phase) * 2)
    ctx.fillStyle = sleep ? '#263464' : '#774823'
    ctx.fillRect(x + 12, top + 7 + rise, 19, 13)
    ctx.fillRect(x + 13, top + 20 + rise, 3, 3)
    ctx.fillStyle = sleep ? '#deedff' : '#ffe3a5'
    ctx.font = 'bold 11px monospace'
    ctx.textAlign = 'center'
    ctx.fillText(
      sleep ? 'Zz' : '.'.repeat(motionPreference?.matches ? 3 : 1 + (Math.floor(pose.phase) % 3)),
      x + 21,
      top + 17 + rise,
    )
  }
  ctx.restore()
}
// The plain picture from the sheets: four directions, 32 by 32 stretched to h.
// layer: 'behind' and 'front' are the things carried, 'core' is the person with what is worn on the body.
function flatFigure(ctx, u, x, y, h, layer) {
  const core = !layer || layer === 'core'
  if (u.sprite >= 16 && u.sprite <= 20) {
    if (!core) return true
    if (!guestSheet?.naturalWidth) return false
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    const frame = u.stride > 0 ? 2 : u.stride < 0 ? 0 : 1
    ctx.drawImage(guestSheet, ((u.sprite - 16) * 3 + frame) * 32, (u.facing || 0) * 32, 32, 32, x - h / 2, y - h, h, h)
    ctx.imageSmoothingEnabled = smooth
    return true
  }
  if (!peopleArt?.naturalWidth) return false
  const custom = u.sprite == null && u.skin && !Array.isArray(u.skin) && townRules.skins[u.skin] && skinSheet?.naturalWidth
  const index = custom ? u.skin - 1 :
    u.sprite ??
    (u.hair ? 4 : 0) + Math.max(0, ['#ff744f', '#38b8bd', '#9b84ed', '#ffbf35'].indexOf(u.color))
  if (peopleArt.retro && peopleArt.naturalWidth === 384 && peopleArt.naturalHeight === 512) {
    const frame = u.stride > 0 ? 2 : u.stride < 0 ? 0 : 1
    const sx = ((index % 4) * 3 + frame) * 32,
      sy = (Math.floor(index / 4) * 4 + (u.facing || 0)) * 32
    const smooth = ctx.imageSmoothingEnabled
    ctx.imageSmoothingEnabled = false
    const worn = u.gear?.length ? u.gear : null
    // Things on the head turn with it, the rest is carried.
    const carried = !worn ? null : layer ? worn.filter((k) => gearArt.head.includes(k) === core) : worn
    if (layer && !core) {
      // 'behind' and 'front' are what the hands hold, 'behind-back' and 'front-back' what hangs on the back.
      const front = layer.startsWith('front'), onBack = layer.endsWith('-back')
      if (worn) {
        const part = carried.filter((k) => gearArt.back.includes(k) === onBack)
        if (!front) gearArt.draw(ctx, part, x, y, h, frame, u.facing || 0, false)
        suitArt.draw(ctx, worn, x, y, h, frame, u.facing || 0, front, front ? 'high' : undefined, onBack ? 'back' : 'hand')
        if (front) gearArt.draw(ctx, part, x, y, h, frame, u.facing || 0, true)
      }
      ctx.imageSmoothingEnabled = smooth
      return true
    }
    const loose = layer ? false : undefined
    if (worn) gearArt.draw(ctx, carried, x, y, h, frame, u.facing || 0, false)
    if (worn) suitArt.draw(ctx, worn, x, y, h, frame, u.facing || 0, false, undefined, loose)
    const dress = (from, to, g = ctx, ...at) => {
      if (wardrobe?.naturalWidth && worn)
        for (let i = from; i < to; i++) if (worn.includes(outfits[i])) fitLayer(g, i, ...(at.length ? at : [x, y, h]), frame, u.facing || 0)
    }
    if (bodyArt.ready(u)) {
      // Clothes go under the hair, glasses and hats over it.
      const at = [x, y, h, frame, u.facing || 0], head = outfits.indexOf('specs')
      bodyArt.build(ctx, u, (g, X, Y, H = h) => {
        bodyArt.under(g, u, X, Y, H, frame, u.facing || 0)
        dress(0, head, g, X, Y, H)
        if (worn) suitArt.draw(g, worn, X, Y, H, frame, u.facing || 0, true, 'low')
      }, ...at)
      bodyArt.over(ctx, u, ...at)
      dress(head, outfits.length)
      if (worn) suitArt.draw(ctx, worn, ...at, true, 'high', loose)
    } else {
      ctx.drawImage(custom ? skinSheet : peopleArt, sx, sy, 32, 32, Math.round(x - h / 2), Math.round(y - h), h, h)
      dress(0, outfits.length)
      if (worn) suitArt.draw(ctx, worn, x, y, h, frame, u.facing || 0, true, undefined, loose)
    }
    if (worn) gearArt.draw(ctx, carried, x, y, h, frame, u.facing || 0, true)
    ctx.imageSmoothingEnabled = smooth
  } else if (peopleArt.retro) pixelCell(ctx, peopleArt, index, x, y, h, true)
  else {
    const cx = [175, 476, 773, 1065, 175, 476, 773, 1065, 159, 463, 753, 1061, 162, 474, 755, 1065][index]
    const row = Math.floor(index / 4)
    const top = [10, 326, 640, 950][row],
      height = [307, 310, 306, 312][row],
      width = index === 11 ? 280 : 222
    const w = (width * h) / height
    ctx.drawImage(peopleArt, cx - width / 2, top, width, height, x - w / 2, y - h, w, h)
  }
  if (u.bare) return true
  if (u.hat && !u.gear?.includes('hat')) paintItem(ctx, 'hat', x - h * 0.14, y - h * 1.09, h * 0.28)
  if (u.snack) paintItem(ctx, 'cake', x + h * 0.09, y - h * 0.47, h * 0.26)
  return true
}
// k is the size of one picture pixel, x and y the point between the feet.
function placeFigure(ctx, sheet, x, y, k) {
  const w = Math.round(sheet.width * k), h = Math.round(sheet.height * k), smooth = ctx.imageSmoothingEnabled
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(sheet, Math.round(x - w / 2), Math.round(y - h), w, h)
  ctx.imageSmoothingEnabled = smooth
}
const figureSheets = () => [peopleArt, wardrobe, skinSheet, guestSheet, suitArt.sheet, ...bodyArt.sheets]
// Somebody standing or walking in any of eight directions, standing h / 32 dots to a pixel. Keep h a
// multiple of 32, or the pixels come out uneven; the top of the head is at 36 / 32 of h. sitting: the former short legs.
function figure(ctx, u, x, y, h) {
  const facing = u.facing || 0, plain = { ...u, facing: turned.flat[facing] }
  if (!peopleArt?.retro || !turned.able()) return flatFigure(ctx, plain, x, y, h)
  if (!peopleArt.naturalWidth || (u.sprite >= 16 && u.sprite <= 20 && !guestSheet?.naturalWidth)) return false
  const loaded = figureSheets().every((v) => !v || v.complete)
  const stride = u.stride > 0 ? 1 : u.stride < 0 ? -1 : 0
  const key = loaded ? JSON.stringify([u.sprite, u.skin, u.hair, u.color, u.gear, !!u.hat]) : ''
  const sheet = turned.get(key, (g, dir, layer) => flatFigure(g, { ...u, facing: dir, stride, bare: true }, 24, 48, 32, layer), facing, stride + 1, !u.sitting, u.act)
  const k = h / 32, size = 32 * k
  placeFigure(ctx, sheet, x, y, k)
  const top = y - (u.sitting ? 0 : turned.TALL * k)
  if (u.hat && !u.gear?.includes('hat')) paintItem(ctx, 'hat', x - size * 0.14, top - size * 1.09, size * 0.28)
  if (u.snack) paintItem(ctx, 'cake', x + size * 0.09, top - size * 0.47, size * 0.26)
  return true
}
const makeNode = (p, tag, className, text) => {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  p.append(node)
  return node
}
// Day, month and year of birth. value() is 'YYYY-MM-DD', or empty while something is missing.
function birthFields(parent, today, start = [], changed = () => {}) {
  const root = makeNode(parent, 'div', 'birthFields')
  const pick = (label) => {
    const node = makeNode(root, 'select')
    node.setAttribute('aria-label', label + ' sinh')
    node.onchange = () => {
      fillDays()
      changed()
    }
    return node
  }
  const fill = (node, first, list) => {
    const old = node.value
    node.replaceChildren()
    makeNode(node, 'option', '', first).value = ''
    for (const [v, text] of list) makeNode(node, 'option', '', text).value = v
    node.value = list.some(([v]) => String(v) === String(old)) ? old : ''
  }
  const run = (n, from, step = 1) => Array.from({ length: n }, (_, i) => from + i * step)
  const day = pick('Ngày'), month = pick('Tháng'), year = pick('Năm')
  // Only days that exist in the chosen month. Without a year February keeps its 29th.
  const fillDays = () => fill(day, 'Ngày', run(+month.value ? new Date(Date.UTC(+year.value || 2000, +month.value, 0)).getUTCDate() : 31, 1).map((n) => [n, n]))
  const setToday = (now) => fill(year, 'Năm', run(townRules.ageMax - townRules.ageMin + 1, +now.slice(0, 4) - townRules.ageMin, -1).map((n) => [n, n]))
  fill(month, 'Tháng', run(12, 1).map((n) => [n, 'Tháng ' + n]))
  setToday(today)
  fillDays()
  if (start.length) {
    month.value = start[0]
    year.value = start[2] || ''
    fillDays()
    day.value = start[1]
  }
  const value = () => (+day.value && +month.value && +year.value ? year.value + '-' + String(month.value).padStart(2, '0') + '-' + String(day.value).padStart(2, '0') : '')
  return { root, value, setToday }
}
// Skin, hair, eyes and swimwear of a resident. look = { gender, body }, both change in place.
// The make-up artist also sells beards and marks: a shop passes price(part) for the headings and has(part, value) for what is already paid.
function bodyPicker(parent, look, changed = () => {}, { shop, price, has } = {}) {
  const make = makeNode
  const groups = [], root = make(parent, 'div', 'bodyPicker')
  const heading = (box, title, i) => {
    const legend = make(box, 'legend'), name = make(legend, 'span', '', title)
    if (price) make(legend, 'small', '', ' · ' + price(i))
    return name
  }
  const swatches = (title, list, i) => {
    const box = make(root, 'fieldset', 'bodyRow')
    const name = heading(box, title, i)
    const buttons = list.map(([label, color], n) => {
      const b = make(box, 'button', 'bodySwatch')
      b.type = 'button'
      b.style.setProperty('--dye', color)
      b.title = label
      b.setAttribute('aria-label', title + ' · ' + label)
      b.onclick = () => {
        look.body[i] = n
        sync()
        changed()
      }
      return b
    })
    groups.push(() => buttons.forEach((b, n) => {
      b.setAttribute('aria-pressed', String(look.body[i] === n))
      if (has) b.classList.toggle('isPaid', has(i, n))
    }))
    return { name, box }
  }
  swatches('Màu da', townRules.body.tones, 0)
  // Choices shown on the resident's own head. values() may depend on the gender.
  const headTiles = (title, i, values, label, whole) => {
    const box = make(root, 'fieldset', 'bodyRow')
    heading(box, title, i)
    const heads = make(box, 'div', 'bodyHeads'), tiles = []
    let shown
    groups.push(() => {
      if (shown !== look.gender) {
        shown = look.gender
        heads.replaceChildren()
        tiles.length = 0
        values().forEach((value, n) => {
          const b = make(heads, 'button', 'bodyHead')
          b.type = 'button'
          b.title = label(n)
          b.setAttribute('aria-label', label(n))
          const view = make(b, 'canvas')
          view.width = view.height = 40
          b.onclick = () => {
            look.body[i] = value
            sync()
            changed()
          }
          tiles.push([b, view, value])
        })
      }
      for (const [b, view, value] of tiles) {
        const g = view.getContext('2d'), skin = look.body.slice()
        skin[i] = value
        b.setAttribute('aria-pressed', String(look.body[i] === value))
        if (has) b.classList.toggle('isPaid', has(i, value))
        g.clearRect(0, 0, 40, 40)
        if (bodyArt.ready({ skin })) figure(g, { skin, hair: look.gender }, 20, whole ? 38 : 70, whole ? 32 : 64)
      }
    })
    return box
  }
  headTiles('Dáng người', 10, () => townRules.body.builds.map((_, n) => n), (n) => townRules.body.builds[n], true)
  headTiles('Kiểu tóc', 1, () => townRules.body.cuts[look.gender], (n) => 'Kiểu tóc ' + (n + 1))
  swatches('Màu tóc', townRules.body.dyes, 2)
  swatches('Màu mắt', townRules.body.eyes, 4)
  const wear = swatches('Màu đồ bơi', townRules.body.swims, 3).name
  groups.push(() => (wear.textContent = look.gender ? 'Màu bikini' : 'Màu sịp'))
  if (shop) {
    const list = (title, i, names) => headTiles(title, i, () => names.map((_, n) => n), (n) => names[n])
    const beard = list('Râu', 5, townRules.body.beards), dye = swatches('Màu râu', townRules.body.dyes, 6).box
    groups.push(() => {
      beard.hidden = !!look.gender
      dye.hidden = !look.body[5]
    })
    list('Má', 7, townRules.body.cheeks)
    list('Dấu trên trán', 8, townRules.body.brows)
    list('Sẹo', 9, townRules.body.scars)
  }
  function sync() {
    if (!townRules.body.cuts[look.gender].includes(look.body[1])) look.body[1] = townRules.body.plain[look.gender][1]
    if (look.gender) look.body[5] = 0
    groups.forEach((paint) => paint())
  }
  for (const sheet of bodyArt.sheets) if (!sheet?.naturalWidth) sheet?.addEventListener('load', () => root.isConnected && sync())
  sync()
  return { root, sync }
}
// The newcomer turns around by a click on the picture.
let previewSide = 0
const newcomer = { gender: 0, body: townRules.body.plain[0].slice() }
// The town's calendar may run ahead of the real one; index.html corrects this with the first answer of the server.
let townToday = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10)
const newcomerBirth = $('joinBirth') && birthFields($('joinBirth'), townToday, [], () => previewFigure())
const newcomerPicker = $('joinBody') && bodyPicker($('joinBody'), newcomer, () => previewFigure())
function previewFigure() {
  const ctx = $('preview').getContext('2d')
  ctx.clearRect?.(0, 0, 200, 256)
  if (newcomer.gender !== hair) {
    newcomer.gender = hair
    newcomerPicker?.sync()
  }
  const born = townRules.readBirth(newcomerBirth?.value()), size = born ? townRules.sizeAt(townRules.ageOn(...born, townToday)) : 1
  figure(ctx, { hair, color, skin: newcomer.body, facing: previewSide }, 100, 228, peopleArt?.retro ? 32 * Math.round(6 * size) : 222 * size)
}
$('preview').onclick = () => {
  previewSide = turned.next[previewSide]
  previewFigure()
}
if ($('luckyLook')) $('luckyLook').onclick = () => {
  newcomer.body = townRules.randomBody(newcomer.gender)
  newcomerPicker.sync()
  previewFigure()
}
for (const sheet of [peopleArt, ...bodyArt.sheets]) sheet?.addEventListener('load', previewFigure)
previewFigure()
