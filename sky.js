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
  spring:{name:'Xuân',icon:'🌼',wash:'#ffd86a14',bits:['#ffd21f','#f79bc0','#ffc400','#ffd21f','#fbb6d2']},
  summer:{name:'Hạ',icon:'🌺',wash:'#ffd94d14',bits:['#e8402a','#ff5a36','#d92b1f']},
  autumn:{name:'Thu',icon:'🍁',wash:'#e0772430',bits:['#d8452b','#ee7b2c','#b9332c','#f3a637']},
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
  // The paving ends along the two cut corners at the top, see tools/yard-iso-art.js.
  const top=x=>Math.max(48,104-x/2,x/2-300)
  for(let x=6;x<794;x+=2)box(x,top(x),2,439-Math.round(top(x)),'#e6f4ff99')
  // Banks along all edges, with a gap at the southern gate.
  for(let x=10;x<790;x+=15){
   patch(x,top(x)+8+rand(4),12+rand(16),4+rand(6))
   if(Math.abs(x-400)>52)patch(x,436-rand(8),14+rand(20),3+rand(5))
  }
  // The counters behind the neighbours stay in sight.
  const counter=(x,y)=>y>146&&y<230||x<400&&y>240&&y<322
  for(let y=112;y<432;y+=10)for(const x of [10,790])if(!counter(x,y))patch(x,y,8+rand(14),5+rand(6))
  for(const [x,y,w,h] of pools){
   const side=rand(2)?1:-1
   patch(x,y,w+rand(20),h+rand(6))
   for(let i=0,n=rand(3)+2;i<n;i++)patch(x+side*rand(w+14),y+rand(24)-12,8+rand(20),3+rand(6))
   if(x%2===1)patch(x-side*(w+14),y-5,6,2)
  }
  // Small snow caps on the hedge.
  for(let x=14;x<800;x+=15)if(Math.abs(x-400)>32)patch(x,444,6+rand(3),1)
  for(let i=0;i<1300;i++)box(12+rand(776),108+rand(326),1+rand(4),1+rand(2),'#f5fcffb0')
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
 // Snow: a few crystals close by, smaller ones behind them and soft specks far away. They sway and never hurry.
 function snowfall(g,width,height,time,count,wind){
  for(let i=0;i<count;i++){
   const size=i%14===0?0:i%7===3?1:i%3===0?2:3,[pace,sway]=[[.05,30],[.042,24],[.034,18],[.024,12]][size]
   const p=time/(1300+i%5*170)+i*2.1
   const y=Math.floor((i*197+time*pace*(1+i%4*.12)*(wind?1.5:1))%(height+50))-25
   const x=Math.floor(((i*353+Math.sin(p)*sway+time*(wind?.22+i%5*.03:.012))%(width+50)+width+50)%(width+50))-25
   g.globalAlpha=[1,1,.92,.8][size]
   flake(g,shapes.winter[Math.min(2,size&&size-1)],'#a9d0f0',x,y,0,1,size||width<1000?1:2)
  }
  g.globalAlpha=1
 }
 function precipitation(g,width,height,weather,time){
  if(weather!=='rain')return snowfall(g,width,height,time,144)
  for(let i=0;i<225;i++){
   const near=i%4===0,speed=.46+i%7*.044
   const y=Math.floor((i*197+time*speed)%(height+42))-21
   const x=Math.floor(((i*353-y*.21)%width+width)%width)
   g.globalAlpha=near?.92:.68
   g.fillStyle='#5087a3'
   g.fillRect(x+1,y,2,9)
   g.fillStyle='#e1f7ff'
   for(let j=0;j<(near?4:2);j++)g.fillRect(x-j,y+j*4,2,5)
  }
  g.globalAlpha=1
 }
 // time: the minute of the day the sky shows when the GM has chosen one, -1 to follow the clock. Only the light, the
 // lamps and the moon go by it; the clock on the wall and every rule keep the real hour of the town.
 function view(game,mode=0,speed=1,season=0,time=-1){
  const weather=weatherAt(game,mode,speed,season)

  const {month,day,year,hour}=parts(game),key=seasonOf(month),shown=time<0?hour:time/60%24,dark=darkness(shown,month)
  // Never when the GM fixed the weather.
  const rainbow=mode===0&&!season&&weather==='clear'&&dark<.4?rainbowAt(game,speed):0
  return {month,day,year,hour,shown,key,...seasons[key],dark,weather,rainbow,
   // What falls and tints the square. The date and its season stay as they are.
   look:season?seasonKeys[season]:key,forced:!!season,
   dusk:Math.max(0,1-Math.abs(dark-.45)/.45),
   phase:dark>.7?'Đêm':shown<11?'Sáng':shown<14?'Trưa':dark>.15?'Tối':'Chiều'}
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
 // Mai and peach blossoms, phoenix flowers, maple leaves and snow crystals, drawn dot by dot: a the colour itself, l lit, d shaded, s stem or the heart of a blossom, y stamen, w the pale petal.
 const shapes={
  autumn:[[
   '.......l.......',
   '......lal......',
   '...l..lda..a...',
   '...lalldaaaa...',
   '....lladaaa....',
   'l...lladaaa...a',
   'lla.lladaaa.aaa',
   '.llalladaaaaaa.',
   '..lldaadaadaa..',
   '...lladdddaa...',
   '..llaaddddaad..',
   '.lllaadsdaaadd.',
   '.....a.s.a.....',
   '.......s.......',
   '.......ss......',
  ],[
   '....l....',
   '.l.lda.a.',
   '.llldaaa.',
   'll.ldaa.a',
   'llaldaaaa',
   '.lladdaa.',
   '..lddda..',
   '.laasaad.',
   '....s....',
   '....ss...',
  ]],
  spring:[[
   '.....lll.....',
   '....llall....',
   '....laaal....',
   '.llllaaalaad.',
   '.laaldddaaaa.',
   'llaaaysyaaaad',
   '.laadsssdaad.',
   '..lldysyddd..',
   '..laaadaaad..',
   '..laaadaaaa..',
   '..aaaa.aaad..',
   '...ddd.ddd...',
   '.............',
  ],[
   '....ll...',
   '...laal..',
   '.lalaaa..',
   '.aalydaad',
   '.llysyaad',
   '.laayddd.',
   '.laaaaa..',
   '.aadaaa..',
   '.....d...',
  ],[
   '.ll..',
   'llaa.',
   'laaad',
   '.aad.',
   '..d..',
  ]],
  winter:[[
   '......l......',
   '......l......',
   '....aalaa....',
   '...a..l..a...',
   'll.a..l..a.ll',
   '..ll..l..ll..',
   '.aalllllllaa.',
   '.....ldl.....',
   '.aalllllllaa.',
   '..ll..l..ll..',
   'll.a..l..a.ll',
   '...a..l..a...',
   '....aalaa....',
   '......l......',
   '......l......',
  ],[
   '..ala..',
   '...l...',
   'l..l..l',
   'lllllll',
   '..ldl..',
   'lllllll',
   'l..l..l',
   '...l...',
   '..ala..',
  ],[
   '.l.',
   'lal',
   '.l.',
  ]],
  summer:[[
   '.........w.....',
   '.......wwww....',
   '..aaaawwwwww...',
   '.laaaawwyyww...',
   '.llaaadwywww...',
   '.lllaadwywaddd.',
   '..laaddyydallld',
   '...addyyydaaald',
   '..aaaddyddaaaad',
   '.aaaaadddddaad.',
   '.aalladaaaa....',
   '.alllddaall....',
   '..lld.daall....',
   '.......aald....',
   '........dd.....',
  ],[
   '.....w...',
   '.aa.www..',
   '.laawyw..',
   '.lldyyal.',
   '.aayyyaad',
   '.aadydaad',
   '.alaald..',
   '..l.aad..',
   '....dd...',
  ],[
   '.la..',
   'llaad',
   'laaad',
   '.add.',
   '..d..',
  ]],
 }
 const shades={
  '#ffd21f':['#fff08a','#e09a12'],'#ffc400':['#ffe66b','#cf8410'],'#f79bc0':['#ffd0e2','#d4648f'],'#fbb6d2':['#ffe4ee','#dc7ba2'],'#a9d0f0':['#ffffff','#6fa6d6'],
  '#d8452b':['#f47a4c','#9c2a24'],'#ee7b2c':['#ffa851','#b84f1e'],'#b9332c':['#dd5a44','#7d2028'],'#f3a637':['#ffd067','#c8741f'],
  '#e8402a':['#ff7650','#a92320'],'#ff5a36':['#ff9268','#c23322'],'#d92b1f':['#f55c42','#97191f'],
 }
 // A leaf in the air. lean slides its rows sideways, turn is how much of its width shows, -1 to 1: the far side is darker.
 // The width stays odd, so the stem in the middle is never skipped.
 function flake(g,rows,color,x,y,lean,turn,k=1){
  const [lit,dim]=shades[color],back=turn<0,w=rows[0].length,h=rows.length,wide=Math.round(w*Math.abs(turn))|1
  const ink={a:back?dim:color,l:back?color:lit,d:dim,s:'#7a4420',y:'#ffd35a',w:back?'#f3c9a0':'#fff0cf'}
  for(let j=0;j<h;j++){
   const left=x+(Math.round((j-h/2)*lean)-(wide>>1))*k
   for(let i=0,from=0,was='.';i<=wide;i++){
    const at=i<wide?Math.floor((i+.5)*w/wide):0,mark=i<wide?rows[j][back?w-1-at:at]:'.'
    if(mark===was&&i<wide)continue
    if(was!=='.'){g.fillStyle=ink[was];g.fillRect(left+from*k,y+(j-(h>>1))*k,(i-from)*k,k)}
    from=i;was=mark
   }
  }
 }
 // The season's falling things, carried sideways when it is windy.
 function drift(g,width,height,v,time){
  const wind=v.weather==='wind',{bits}=seasons[v.look],kinds=shapes[v.look]
  g.globalAlpha=.92
  if(v.look==='winter')snowfall(g,width,height,time,wind?80:56,wind)
  else for(let i=0,count=(v.look==='autumn'?46:40)*(wind?1.5:1);i<count;i++){
   // Swings from side to side, leaning into the swing, and slowly turns over. The big ones are near and fall faster.
   const close=i%5===0,near=close||i%5<3,p=time/(wind?420:near?1150:900)+i*2.4,swing=Math.sin(p)
   const y=(i*97+time*(close?.045:near?.032:.022)*(wind?1.7:1)*(1+i%5*.08))%(height+60)-30-Math.abs(swing)*(close?14:near?9:5)
   const x=((i*211+swing*(close?46:near?32:20)+time*(wind?.24+i%5*.04:.008))%(width+60)+width+60)%(width+60)-30
   const spin=Math.cos(time/(wind?330:1500+i%4*260)+i*1.7),turn=(spin<0?-1:1)*(Math.abs(spin)<.25?.55:Math.abs(spin)<.55?.8:1)
   flake(g,near?kinds[0]:kinds[1+i%(kinds.length-1)],bits[i%bits.length],Math.round(x),Math.round(y),Math.cos(p)*(v.look==='autumn'?.4:.2),turn,close?2:1)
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
 function draw(g,width,height,v,{pools=[],lifts=[],moving=[],movingLifts=[],veiled=false,rays=true,wash=true,night:most=55,time=0,falling=true}={}){
  g.save()
  if(wash){g.fillStyle=seasons[v.look].wash;g.fillRect(0,0,width,height)}
  if(rays&&v.weather==='clear'&&v.dark<.5)sunshine(g,width,height,v,falling?time:0)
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
 return {modes,seasonKeys,weatherAt,shower,ground,HOUR,DAY,toGame,wait,parts,seasons,seasonOf,inSeason,darkness,view,label,draw,groundNight,shine}
})()
if(typeof module!=='undefined')module.exports=townSky
