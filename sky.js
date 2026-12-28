// The town calendar, daylight and seasons. The server uses the clock, the browser also draws the sky.
const townSky=(()=>{
 const HOUR=3600000,DAY=24*HOUR
 // clock: {real, game, speed}. Without one, town time is real time.
 const toGame=(clock,t)=>clock?Math.round(clock.game+(t-clock.real)*clock.speed):t
 // How long until a town time arrives, in real milliseconds.
 const wait=(clock,game,t)=>(game-toGame(clock,t))/(clock?.speed||1)
 const parts=game=>{
  const d=new Date(game+7*HOUR)
  return {year:d.getUTCFullYear(),month:d.getUTCMonth()+1,day:d.getUTCDate(),hour:d.getUTCHours()+d.getUTCMinutes()/60}
 }
 const seasons={
  spring:{name:'Xuân',icon:'🌼',wash:'#ffd86a14',bits:['#ffd21f','#ffe25c','#ffc400']},
  summer:{name:'Hạ',icon:'🌺',wash:'#ffd94d14',bits:['#e8402a','#ff5a36','#d92b1f']},
  autumn:{name:'Thu',icon:'🍂',wash:'#e0772430',bits:['#f2b51d','#e0932a','#ffd04a']},
  winter:{name:'Đông',icon:'🌲',wash:'#6f9cc83a',bits:['#d5e6f4']},
 }
 const seasonOf=month=>month>=2&&month<=4?'spring':month>=5&&month<=7?'summer':month>=8&&month<=10?'autumn':'winter'
 // The season the shops go by: what the GM or a festival put on the square, otherwise the calendar.
 const inSeason=(game,mode)=>mode?seasonKeys[mode]:seasonOf(parts(game).month)
 const seasonKeys=['auto','spring','summer','autumn','winter']
 const ramp=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
 // 0 at noon, 1 at midnight. Summer days are longer, winter days shorter.
 function darkness(hour,month){
  const shift=Math.cos((month-6.5)/12*2*Math.PI)*.6
  return Math.max(1-ramp(hour,4.7-shift,6.7-shift),ramp(hour,17.3+shift,19.3+shift))
 }
 // Rain comes in short showers of 10 to 15 real minutes. Snow keeps six-hour blocks, so there is time to play in it.
 // Everything follows the shared town calendar. speed: town time per real time, set by the GM.
 const modes=['auto','clear','rain','snow','wind'],MINUTE=60000
 const chance=n=>{let x=Math.imul(n^0x5bd1e995,0x27d4eb2d);x^=x>>>15;x=Math.imul(x,0x85ebca6b);return ((x^x>>>13)>>>0)/4294967296}
 const snowing=game=>{
  const slot=Math.floor((game+7*HOUR)/(6*HOUR))
  return seasonOf(parts(game).month)==='winter'&&((slot*37+Math.floor(slot/4)*17)%100+100)%100<50
 }
 // Windy spells of 10 to 20 real minutes, all year round and most often in autumn.
 function gusts(game,speed=1){
  const size=speed>8?6*HOUR:2*HOUR
  const slot=Math.floor((game+7*HOUR)/size),from=slot*size-7*HOUR
  if(chance(slot+611953)>=(seasonOf(parts(from).month)==='autumn'?.6:.4))return null
  const length=Math.min(size,Math.round((10+chance(slot+15485863)*10)*MINUTE*speed))
  const start=from+Math.floor(chance(slot+32452843)*(size-length))
  return {start,end:start+length}
 }
 const blowing=(game,speed)=>{const g=gusts(game,speed);return !!g&&game>=g.start&&game<g.end}
 // The one shower a block may hold, or null. Fast calendars use longer blocks, or the sky would flicker.
 function shower(game,speed=1,back=0){
  const size=speed>8?6*HOUR:2*HOUR
  const slot=Math.floor((game+7*HOUR)/size)-back,from=slot*size-7*HOUR
  const month=parts(from).month
  if(chance(slot)>=(seasonOf(month)==='winter'?.25:month>=5&&month<=10?.35:.15))return null
  const length=Math.min(size,Math.round((10+chance(slot+7919)*5)*MINUTE*speed))
  const start=from+Math.floor(chance(slot+104729)*(size-length))
  return {start,end:start+length}
 }
 // mode and season are the GM's choices, 0 leaves them to the calendar.
 // A chosen season shows its own effect without waiting: snow in winter, otherwise no rain or snow over the petals.
 function weatherAt(game,mode=0,speed=1,season=0){
  if(modes[mode]&&mode!==0)return modes[mode]
  if(season?seasonKeys[season]==='winter':snowing(game))return 'snow'
  if(season)return blowing(game,speed)?'wind':'clear'
  const rain=shower(game,speed)
  if(rain&&game>=rain.start&&game<rain.end)return 'rain'
  return blowing(game,speed)?'wind':'clear'
 }
 // Sun right after rain: 20 real minutes, at most two town hours.
 function rainbowAt(game,speed){
  const span=Math.min(2*HOUR,20*MINUTE*speed)
  for(const back of [0,1]){
   const rain=shower(game,speed,back),since=rain?game-rain.end:-1
   if(since>=0&&since<span&&!snowing(rain.end-1))return Math.min(1,since/span*8,(1-since/span)*4)
  }
  return 0
 }

 // Coordinates are in the 800 x 450 source artwork, before the 2x pixel scale.
 const pools=[
  [148,129,35,8],[321,93,19,5],[533,120,43,10],[695,166,26,7],
  [246,210,50,11],[85,257,21,6],[469,262,23,6],[607,229,36,9],
  [185,337,30,8],[348,303,37,9],[530,371,48,11],[677,352,20,6],[298,385,15,4]
 ]
 let groundLayer
 function paintGround(p,snow){
  let seed=937
  const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
  function box(x,y,w,h,color){
   p.fillStyle=color
   p.fillRect(Math.round(x),Math.round(y),w,h)
  }
  // Irregular horizontal spans follow the perspective of the paving stones.
  function patch(x,y,w,h){
   const shift=rand(10),skew=rand(9)-4
   for(let j=-h;j<=h;j++){
    const edge=Math.sqrt(1-(j/(h+.25))**2)*w
    const wave=Math.sin(j*.48+shift)*w*.13+j*skew*.45
    const l=Math.round(x-edge+wave-rand(4)),r=Math.round(x+edge+wave+rand(4))
    box(l-1,y+j+2,r-l+2,1,snow?'#8598b3':'#715959')
    box(l,y+j+1,r-l,1,snow?'#bbdaed':'#a3d6e3')
    box(l,y+j,r-l,1,snow?(j>h*.55?'#dcefff':'#f8fdff'):(j<0?'#659bae':'#82bace'))
    if(rand(3)===0)box(l+rand(Math.max(1,r-l-9)),y+j,4+rand(6),1,snow?'#cde7f8':'#c7efff')
   }
   if(!snow){
    box(x-w*.6,y-1,Math.round(w*.55),1,'#e6faff')
    box(x+w*.18,y+2,Math.round(w*.4),1,'#d1f3ff')
   }
  }
  if(!snow){
   box(0,0,800,450,'#24476446')
   for(const [x,y,w,h] of pools){
    patch(x,y,w,h)
    if(w>24){
     const side=rand(2)?1:-1
     patch(x+side*(w-3),y+rand(h*2)-h,Math.round(w*.45),Math.ceil(h*.54))
     if(x%2===0)patch(x-side*(w+10),y+3,6,2)
    }
   }
   return
  }
  box(20,57,760,344,'#e6f4ff99')
  // Banks against the hedge, with a gap at the southern gate.
  for(let x=20;x<780;x+=15){
   patch(x,69+rand(4),12+rand(16),5+rand(9))
   if(Math.abs(x-400)>52)patch(x,394-rand(12),14+rand(20),4+rand(6))
  }
  for(let y=82;y<390;y+=10){
   for(const x of [24,776])patch(x,y,12+rand(18),6+rand(7))
  }
  for(const [x,y,w,h] of pools){
   const side=rand(2)?1:-1
   patch(x,y,w+rand(20),h+rand(6))
   for(let i=0,n=rand(3)+2;i<n;i++)patch(x+side*rand(w+14),y+rand(24)-12,8+rand(20),3+rand(6))
   if(x%2===1)patch(x-side*(w+14),y-5,6,2)
  }
  // Small snow caps on roof tiles and hedge tops.
  for(const [a,b] of [[36,110],[132,218],[254,351],[387,449],[490,663],[708,769]]){
   for(let x=a;x<b;x+=4)box(x,18,4,2+rand(4),'#f1faff')
  }
  for(let x=14;x<800;x+=15)if(Math.abs(x-400)>24)patch(x,419,6+rand(3),2)
  for(let i=0;i<1300;i++)box(21+rand(754),80+rand(318),1+rand(4),1+rand(2),'#f5fcffb0')
 }
 function ground(g,width,height,weather,time=0){
  if(weather!=='rain'&&weather!=='snow')return
  if(groundLayer?.weather!==weather){
   groundLayer=document.createElement('canvas')
   groundLayer.width=800;groundLayer.height=450
   groundLayer.weather=weather
   paintGround(groundLayer.getContext('2d'),weather==='snow')
  }
  g.save()
  g.imageSmoothingEnabled=false
  g.drawImage(groundLayer,0,0,width,height)
  if(weather==='rain'){
   g.scale(width/800,height/450)
   for(const [x,y,w] of pools){
    const t=(time+x*31)%950
    const r=1+Math.floor(t/135)
    const cx=x+Math.round(Math.sin(Math.floor((time+x*31)/950)*11+x)*w*.42)
    g.globalAlpha=1-t/950
    g.fillStyle='#e4faff'
    for(const side of [-1,1]){
     g.fillRect(cx-r,y+side*Math.ceil(r/3),r*2,1)
     g.fillRect(cx+side*r,y-1,1,3)
     if(t<200)g.fillRect(cx+side*2,y-3,1,2)
    }
   }
  }
  g.restore()
 }
 function precipitation(g,width,height,weather,time){
  const rain=weather==='rain'
  const count=rain?225:144
  for(let i=0;i<count;i++){
   const near=i%4===0
   const speed=rain?.46+i%7*.044:.037+i%7*.009
   const y=Math.floor((i*197+time*speed)%(height+42))-21
   const drift=rain?-y*.21:Math.sin(time/1120+i*13)*21+time*.014
   const x=Math.floor(((i*353+drift)%width+width)%width)
   if(rain){
    g.globalAlpha=near?.92:.68
    g.fillStyle='#5087a3'
    g.fillRect(x+1,y,2,9)
    g.fillStyle='#e1f7ff'
    for(let j=0;j<(near?4:2);j++)g.fillRect(x-j,y+j*4,2,5)
   }else{
    g.globalAlpha=near?1:.76
    g.fillStyle=near?'#649ac6':'#9fcede'
    g.fillRect(x-1,y,4,4)
    if(near){g.fillRect(x-5,y,11,2);g.fillRect(x,y-5,2,11)}
    g.fillStyle='#ffffff'
    g.fillRect(x-1,y-1,3,3)
    if(near){
     g.fillRect(x-4,y-1,9,2)
     g.fillRect(x-1,y-4,2,9)
     for(const dx of [-2,2])for(const dy of [-2,2])g.fillRect(x+dx,y+dy,2,2)
    }
   }
  }
  g.globalAlpha=1
 }
 // The GM's choice of daylight, 0 follows the clock.
 const lights=[['auto'],['day',0],['dusk',.45],['night',1]]
 function view(game,mode=0,speed=1,season=0,light=0){
  const weather=weatherAt(game,mode,speed,season)

  const {month,day,year,hour}=parts(game),key=seasonOf(month),dark=light?lights[light][1]:darkness(hour,month)
  // Never when the GM fixed the weather.
  const rainbow=mode===0&&!season&&weather==='clear'&&dark<.4?rainbowAt(game,speed):0
  return {month,day,year,hour,key,...seasons[key],dark,weather,rainbow,
   // What falls and tints the square. The date and its season stay as they are.
   look:season?seasonKeys[season]:key,forced:!!season,
   dusk:Math.max(0,1-Math.abs(dark-.45)/.45),
   phase:dark>.7?'Đêm':hour<11?'Sáng':hour<14?'Trưa':dark>.15?'Tối':'Chiều'}
 }
 const two=n=>String(n).padStart(2,'0')
 const label=v=>(v.dark>.6?'🌙':'☀️')+' '+two(v.day)+'/'+two(v.month)+'/'+v.year+' · '+two(Math.floor(v.hour))+':'+two(Math.round(v.hour%1*60)%60)+' · '+v.icon+' '+v.name+(v.weather==='rain'?' · 🌧 Mưa':v.weather==='snow'?' · ❄ Tuyết':v.weather==='wind'?' · 🍃 Gió':v.dark<.5?' · Nắng':'')
 // Slanted beams from the top left, only by day.
 function sunshine(g,width,height,v,time){
  const strength=(1-v.dark*2)*(v.look==='winter'?.6:v.look==='summer'?1.25:1)
  g.save()
  g.fillStyle='#fff2b0'
  for(let i=0;i<5;i++){
   const x=width*(-.08+i*.24)+Math.sin(time/5200+i*1.7)*18,w=width*(.045+i%3*.022)
   g.globalAlpha=strength*(.1+.035*Math.sin(time/2600+i*2.1))
   g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w*1.7+height*.42,height);g.lineTo(x+height*.42,height);g.closePath();g.fill()
  }
  // Motes in the light.
  for(let i=0;i<16;i++){
   g.globalAlpha=strength*.75*Math.max(0,Math.sin(time/900+i*1.9))
   g.fillStyle='#fffbe0'
   g.fillRect(Math.round((i*331+time*.008)%width),Math.round((i*173+Math.sin(time/2100+i)*14+height)%height),3,3)
  }
  g.restore()
 }
 // One falling thing of the season: yellow mai blossom, red phoenix petal, golden leaf or a light flake.
 function bit(g,key,color,x,y,turn,k=1){
  const dot=(dx,dy,w,h,c)=>{g.fillStyle=c;g.fillRect(x+Math.round(dx*k),y+Math.round(dy*k),Math.ceil(w*k),Math.ceil(h*k))}
  if(key==='spring'){
   dot(-1,-5,4,4,color);dot(-5,-1,4,4,color);dot(3,-1,4,4,color);dot(-3,3,4,4,color);dot(1,3,4,4,color)
   dot(-1,-1,4,4,'#e0761c')
  }else if(key==='autumn'){
   if(turn%2){dot(-6,-2,10,5,color);dot(-3,-4,5,9,color);dot(4,0,4,1,'#7a4420');dot(-5,0,8,1,'#a8641f')}
   else{dot(-2,-6,5,10,color);dot(-4,-3,9,5,color);dot(0,4,1,4,'#7a4420');dot(0,-5,1,8,'#a8641f')}
  }else if(key==='summer'){
   if(turn%2){dot(-4,-2,8,5,color);dot(-2,-3,4,7,color)}
   else{dot(-2,-4,5,8,color);dot(-3,-2,7,4,color)}
   dot(-1,-1,2,2,'#ffd35a')
  }else{dot(-2,-2,4,4,'#8fb6d4');dot(-1,-1,3,3,'#ffffff')}
 }
 // The season's falling things, carried sideways when it is windy.
 function drift(g,width,height,v,time){
  const wind=v.weather==='wind',{bits}=seasons[v.look]
  const count=(v.look==='autumn'?66:v.look==='winter'?70:48)*(wind?1.5:1)
  g.globalAlpha=.92
  for(let i=0;i<count;i++){
   const fall=(wind?.06:.035)+i%7*.006
   const y=(i*97+time*fall)%(height+40)-20+(wind?Math.sin(time/420+i)*16:0)
   const x=((i*211+Math.sin(time/1700+i)*26+time*(wind?.3+i%5*.05:.012))%(width+40)+width+40)%(width+40)-20
   bit(g,v.look,bits[i%bits.length],Math.round(x),Math.round(y),Math.floor(time/(wind?130:260)+i),v.look==='winter'?1:i%3===0?2:i%3===1?1.5:1)
  }
  if(wind)for(let i=0;i<9;i++){
   // Long curling gusts.
   const life=(time/1500+i*.37)%1,x=((i*397+Math.floor(time/1500+i*.37)*251)%width)+life*width*.3,y=(i*151+Math.floor(time/1500+i*.37)*83)%height
   g.fillStyle='#ffffff'
   for(let j=0;j<34;j++){
    g.globalAlpha=Math.sin(Math.PI*life)*.6*(1-j/34)
    const curl=j<9?Math.sin(j/9*Math.PI)*-9:0
    g.fillRect(Math.round(x-j*6),Math.round(y+curl+Math.sin(j*.28+i)*5),6,2)
   }
  }
  g.globalAlpha=1
 }
 // Summer nights.
 // Summer has petals by day and fireflies by night, never both.
 const fireflyTime=v=>v.look==='summer'&&v.dark>.5
 function fireflies(g,width,height,v,time){
  for(let i=0;i<30;i++){
   const glow=Math.max(0,Math.sin(time/(700+i%5*130)+i*2.3))*Math.min(1,(v.dark-.5)*4)
   if(glow<.05)continue
   const x=Math.round((i*277+Math.sin(time/2300+i)*46+width)%width),y=Math.round(height*.16+(i*139+Math.cos(time/1900+i*1.3)*34+height)%(height*.78))
   g.globalAlpha=glow*.25;g.fillStyle='#d8ff6a';g.fillRect(x-6,y-6,14,14)
   g.globalAlpha=glow*.45;g.fillRect(x-3,y-3,8,8)
   g.globalAlpha=glow;g.fillStyle='#fbffd0';g.fillRect(x,y,3,3)
  }
  g.globalAlpha=1
 }
 // Light lies on the ground: flat pools with stepped edges, brightest in the middle, like the rest of the pixel art.
 // pools: [x, y, half width, half height, strength]. lifts: the same, a soft shine on something tall that glows.
 const rings=[[1,.1],[.91,.13],[.81,.16],[.7,.2],[.58,.24],[.45,.28],[.3,.3]]
 // One place to make every light larger or stronger.
 const SPREAD=1.18,SHINE=2,WARM='255,200,104'
 function pool(q,[x,y,rx,ry,power=.6],color,strength=1){
  for(const [size,part] of rings){
   const w=rx*size*SPREAD,h=ry*size*SPREAD
   q.fillStyle='rgba('+color+','+Math.min(1,part*power*strength).toFixed(3)+')'
   for(let dy=-Math.floor(h/2)*2;dy<h;dy+=2){
    const half=Math.round(Math.sqrt(Math.max(0,1-((dy+1)/h)**2))*w/2)*2
    if(half)q.fillRect(Math.round(x)-half,Math.round(y)+dy,half*2,2)
   }
  }
 }
 function lift(q,[x,y,rx,ry,power=.5]){
  rx*=SPREAD;ry*=SPREAD
  q.save();q.translate(x,y);q.scale(1,ry/rx)
  const glow=q.createRadialGradient(0,0,1,0,0,rx)
  for(const [at,k] of [[0,1],[.55,.75],[1,0]])glow.addColorStop(at,'rgba(0,0,0,'+Math.min(1,k*power*1.4).toFixed(3)+')')
  q.fillStyle=glow;q.fillRect(-rx,-rx,rx*2,rx*2);q.restore()
 }
 const sheets={}
 function darken(q,width,height,depth,pools,lifts,fresh=true){
  if(fresh){q.fillStyle='rgba(16,22,66,'+depth.toFixed(3)+')';q.fillRect(0,0,width,height)}
  q.globalCompositeOperation='destination-out'
  for(const p of pools)pool(q,p,'0,0,0',SHINE)
  for(const l of lifts)lift(q,l)
  q.globalCompositeOperation='source-over'
 }
 // The colour of the light, warm unless a pool brings its own. Thin enough to leave stones and grass visible.
 const WARMTH=.3
 const tint=(g,pools,dark)=>{for(const p of pools)pool(g,p,p[5]||WARM,dark*WARMTH*SHINE)}
 // Small halos in the air, added to whatever is behind them.
 function shine(g,halos,dark){
  g.save();g.globalCompositeOperation='lighter'
  for(const p of halos)pool(g,p,p[5]||WARM,dark*.3)
  g.restore()
 }
 // The still lights are drawn once and kept, moving ones are cut out of a copy.
 function sheet(name,width,height){
  const at=sheets[name]||=document.createElement('canvas')
  if(at.width!==width||at.height!==height){at.width=width;at.height=height}
  return at
 }
 function night(g,name,width,height,depth,v,{pools=[],lifts=[],moving=[],movingLifts=[],warm=true}){
  if(depth<=.01)return
  const still=sheet(name,width,height),key=[width,height,depth.toFixed(2),v.dark.toFixed(2),pools.join(';'),lifts.join(';')].join('|')
  const glow=warm&&sheet(name+'*',width,height)
  if(still.key!==key){
   still.key=key
   const q=still.getContext('2d')
   q.clearRect(0,0,width,height)
   darken(q,width,height,depth,pools,lifts)
   if(glow){
    const w=glow.getContext('2d')
    w.clearRect(0,0,width,height);tint(w,pools,v.dark)
   }
  }
  if(glow){
   g.drawImage(glow,0,0)
   tint(g,moving,v.dark)
  }
  if(!moving.length&&!movingLifts.length)return g.drawImage(still,0,0)
  const live=sheet(name+'+',width,height),q=live.getContext('2d')
  q.clearRect(0,0,width,height);q.drawImage(still,0,0)
  darken(q,width,height,depth,moving,movingLifts,false)
  g.drawImage(live,0,0)
 }
 // The square darkens in two steps: the ground with its pools first, then a thinner veil over everybody standing on it.
 const VEIL=.45
 const depthOf=(v,most)=>v.dark*most/100
 const veilOf=(v,most)=>depthOf(v,most)*VEIL
 function groundNight(g,width,height,v,{pools,moving,night:most=55}={}){
  night(g,'ground',width,height,1-(1-depthOf(v,most))/(1-veilOf(v,most)),v,{pools,moving})
 }
 // night: strongest darkness in percent, set by the GM. veiled: the ground was darkened before.
 function draw(g,width,height,v,{pools=[],lifts=[],moving=[],movingLifts=[],veiled=false,night:most=55,time=0,falling=true}={}){
  g.save()
  g.fillStyle=seasons[v.look].wash;g.fillRect(0,0,width,height)
  if(v.weather==='clear'&&v.dark<.5)sunshine(g,width,height,v,falling?time:0)
  if(falling&&!fireflyTime(v)&&(v.weather==='clear'||v.weather==='wind'||v.forced&&v.look!=='winter'))drift(g,width,height,v,time)
  if(v.dusk>.02){g.fillStyle='rgba(255,122,46,'+(v.dusk*.2*Math.min(1,most/40)).toFixed(3)+')';g.fillRect(0,0,width,height)}
  night(g,veiled?'veil':'all',width,height,veiled?veilOf(v,most):depthOf(v,most),v,{pools,lifts,moving,movingLifts,warm:!veiled})
  if(v.rainbow>0){
   g.globalAlpha=v.rainbow*.34
   const colors=['#ff5d5d','#ff9d3c','#ffe25a','#6fd66f','#58b7ff','#8a7bff']
   g.lineWidth=Math.round(width/145)
   colors.forEach((color,i)=>{g.strokeStyle=color;g.beginPath();g.ellipse(width/2,height*.62,width*.43-i*g.lineWidth,height*.55-i*g.lineWidth,0,Math.PI,Math.PI*2);g.stroke()})
   g.globalAlpha=1
  }
  if(falling&&fireflyTime(v)&&(v.weather==='clear'||v.weather==='wind'))fireflies(g,width,height,v,time)
  // A shooting star every so often on clear nights, at the same moment for everyone.
  if(falling&&v.weather==='clear'&&v.dark>.75){
   const turn=Math.floor(time/9000),age=time%9000
   if(turn%3===0&&age<900){
    const p=age/900,x=width*(.15+(turn*37%60)/100)+p*width*.22,y=height*(.05+(turn*13%16)/100)+p*height*.16
    for(let i=0;i<22;i++){
     g.globalAlpha=(1-i/22)*Math.min(1,(1-p)*3)
     g.fillStyle=i<3?'#ffffff':'#ffeeb0'
     const size=i<3?5:i<10?3:2
     g.fillRect(Math.round(x-i*7),Math.round(y-i*4),size,size)
    }
    g.globalAlpha=1
   }
  }
  if(falling&&(v.weather==='rain'||v.weather==='snow'))precipitation(g,width,height,v.weather,time)
  g.restore()
 }
 return {modes,seasonKeys,lights,weatherAt,shower,ground,HOUR,DAY,toGame,wait,parts,seasons,seasonOf,inSeason,darkness,view,label,draw,groundNight,shine}
})()
if(typeof module!=='undefined')module.exports=townSky
