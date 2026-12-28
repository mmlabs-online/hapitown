// The town radio. Everybody hears the same song at the same moment, each at their own volume.
const townMusic = (() => {
  const store = typeof localStorage === 'undefined' ? {} : localStorage
  const saved = +(store.kpVolume ?? 0.5)
  let volume = saved >= 0 && saved <= 1 ? saved : 0.5
  let on = store.kpMusic === '1',
    waiting = false,
    failed = ''
  const player = new Audio()
  player.preload = 'auto'
  let synth, gain, beat, told
  const song = () => townRules.songs[s?.track] || townRules.songs[0]
  // How far into the song the town is, in seconds.
  const place = () => Math.max(0, (Date.now() + offset - s.start) / 1000)

  const plate = document.createElement('div')
  plate.id = 'radio'
  plate.hidden = true
  plate.setAttribute('role', 'group')
  plate.setAttribute('aria-label', 'Nhạc khu phố')
  const button = document.createElement('button')
  button.type = 'button'
  button.onclick = () => toggle()
  const title = document.createElement('span')
  title.className = 'radioTitle'
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = 0
  slider.max = 100
  slider.value = Math.round(volume * 100)
  slider.setAttribute('aria-label', 'Âm lượng nhạc')
  slider.oninput = () => {
    volume = slider.value / 100
    store.kpVolume = volume
    draw()
    sound()
  }
  plate.append(button, title, slider)
  $('townTime').after(plate)

  // Browsers keep quiet until the first touch on the page.
  function wake() {
    waiting = false
    synth?.resume()
    sound()
  }
  function wait() {
    if (waiting) return
    waiting = true
    for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, wake, { once: true })
  }
  // The two house tunes are played note by note instead of from a file.
  function hum(notes) {
    if (!synth) {
      synth = new AudioContext()
      gain = synth.createGain()
      gain.connect(synth.destination)
    }
    if (synth.state === 'suspended') return wait()
    gain.gain.value = volume
    const now = Math.floor((Date.now() + offset - s.start) / 300)
    if (now === beat) return
    beat = now
    const o = synth.createOscillator(), g = synth.createGain(), t = synth.currentTime
    o.frequency.value = notes[((now % 8) + 8) % 8]
    g.gain.value = 0.15
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
    o.connect(g).connect(gain)
    o.start()
    o.stop(t + 0.5)
  }
  function sound() {
    if (!s) return
    const { file, notes, seconds } = song()
    if (!on || !file) player.pause()
    if (!on) return
    if (notes) return hum(notes)
    const url = 'assets/music/' + file + '.m4a'
    if (player.dataset.url !== url) {
      player.dataset.url = url
      player.src = url
      failed = ''
    }
    player.volume = volume
    if (failed) return
    const at = place()
    // The next song is about to be announced.
    if (at >= seconds) return
    if (player.readyState && Math.abs(player.currentTime - at) > 1.5 && !player.seeking) player.currentTime = at
    if (player.paused && !waiting)
      player.play().catch((e) => {
        if (e.name === 'NotAllowedError') wait()
      })
  }
  player.onerror = () => { failed = player.dataset.url }
  player.onloadedmetadata = sound
  function toggle() {
    on = !on
    store.kpMusic = on ? '1' : '0'
    // Turning the sound on at zero would seem broken.
    if (on && !volume) {
      volume = 0.5
      store.kpVolume = volume
      slider.value = 50
    }
    beat = undefined
    synth?.resume()
    sound()
    draw()
    tell()
  }
  // The town shows who is listening in the music room.
  function tell() {
    if (!s?.live || told === on) return
    told = on
    api('listen', { on })
  }
  function draw() {
    plate.hidden = !s?.live
    if (plate.hidden) return
    const { name, by } = song()
    const label = on ? 'Tắt nhạc' : 'Bật nhạc'
    button.className = on ? 'playing' : ''
    if (button.title !== label) {
      button.title = label
      button.setAttribute('aria-label', label)
    }
    const text = '♪ ' + name
    if (title.textContent !== text) title.textContent = text
    title.title = 'Đang phát: ' + name + (by ? ' · ' + by : '')
    title.classList.toggle('quiet', !on)
    slider.style.setProperty('--level', slider.value + '%')
    slider.title = 'Âm lượng ' + slider.value + '%'
    // Beside the clock, whose width changes with the weather.
    const clock = $('townTime').getBoundingClientRect(), left = Math.round(clock.right + 6)
    plate.style.setProperty('--left', left + 'px')
    // An open window may need that room. Then the plate goes below the clock.
    const pane = $('streetService'), edge = pane.hidden ? null : pane.getBoundingClientRect()
    const taken = !!edge && edge.top < clock.bottom && edge.left < left + plate.offsetWidth && edge.right > left
    plate.classList.toggle('below', taken)
    if (taken) {
      plate.style.setProperty('--below', Math.round(clock.bottom + 4) + 'px')
      plate.classList.toggle('squeezed', edge.left < clock.left + plate.offsetWidth)
    } else plate.classList.remove('squeezed')
  }
  setInterval(() => {
    draw()
    if (on && told === undefined) tell()
  }, 500)
  setInterval(sound, 50)
  return { toggle, song, playing: () => on }
})()
