let district=true
const sites=['Nhà đất','Chung cư','Nhà Đào','Nhà Mơ','Khách sạn Sao','Tạp hóa','Thời trang','Nhà Trúc','Nhà Thông','Sân khu phố','Chợ phố','Sân chiếu phim','Nhà hát','Sân bóng','Đình làng','Ủy ban','Đồn công an','Nhà văn hóa','Phòng truyền thống','Công viên','Phòng nhạc','Trung tâm bảo trợ','Nhà ở xã hội','Đấu giá nhà đất','Đấu giá vật phẩm','Quầy vé số','Bưu điện']
const lotIds=[0,0,1,2,5,0,0,3,4,0,0]
function visit(i){
 if(s.live&&townUI.visit(i))return
 if(i===9)return enterArea(9)
 if(i===10)return market(0)
 if(i>10)return openVenue(i)
 mode='visit'
 visit.current=i
 $('title').textContent=sites[i]
 content.replaceChildren()
 note.textContent=''
 if(!box.open)box.showModal()
 const me=s.me
 const home=s.lots.find(l=>l.until||l.owner===me.id&&l.rooms===2)
 const address=me.flat?'Căn hộ A'+me.flat:home?home.name+(home.until?' · thuê đến '+new Date(home.until).toLocaleString('vi-VN'):''):'Chưa đăng ký'
 function line(t){const p=document.createElement('p');p.textContent=t;content.append(p)}
 function button(t,fn){const el=document.createElement('button');el.textContent=t;el.onclick=fn;content.append(el);return el}
 if(i===5||i===6){
 content.append(itemIcon(i===5?'cake':'hat',84))
 if(i===5){
 showStampPrice(button('',()=>api('pack')),2,'Mua bánh mang về')
 if(me.cakes)button('Dùng bánh ('+me.cakes+')',()=>api('eat'))
 }
 line(i===5?'Bánh quy cầm tay, hiện trên sân trong 10 phút.':'Mũ đỏ đội khi ra sân. Mua một lần, dùng mãi.')
 if(i===6&&me.hasHat)button(me.hat?'Cất mũ':'Đội mũ',()=>api('hat'))
 else showStampPrice(button('',()=>api(i===5?'snack':'hat')),i===5?2:5,i===5?'Mua bánh':'Mua mũ')
 return
 }
 line('Nơi ở của bạn · '+address)
 if(i===0||i===1){
 line('Chung cư luôn còn căn. Trả căn hộ được hoàn đủ 10 tem.')
 if(me.flat)button('Trả căn hộ · +10 tem',()=>api('returnFlat',{flat:me.flat}))
 else if(!home)button('Đăng ký căn hộ · 10 tem',()=>api('flat'))
 if(i===1)return
 line('Mỗi người có một chỗ ở và có thể kinh doanh thêm một khách sạn. Mua hoặc thuê sẽ tự đăng ký địa chỉ.')
 }
 for(const l of s.lots){
 if(i!==0&&lotIds[i]!==l.id)continue
 content.append(document.createElement('hr'))
 line(l.name+' · '+(l.ownerName||'Thị trấn')+' · '+l.occupied+'/'+l.rooms+' phòng đã thuê')
 if(l.auction){button('Vào phòng đấu giá',()=>market(1));continue}
 const action=(action,price)=>api('property',{id:l.id,version:l.version,action,price})
 if(l.owner===me.id){
 if(l.rooms===8){
 const field=document.createElement('input')
 field.value=l.name;field.maxLength=24;field.setAttribute('aria-label','Tên khách sạn')
 content.append(field)
 button('Đổi tên khách sạn',()=>api('property',{id:l.id,version:l.version,action:'rename',name:field.value}))
 }
 button('Đăng bán hoặc đấu giá',()=>market(3))
 line('Đặt 0 để ngừng rao. Khách đang thuê được ở đến hết hạn khi đổi chủ.')
 for(const [key,title,v] of [['sale','Giá bán',l.sale],['rate','Giá thuê 7 ngày',l.rent]]){
 const input=document.createElement('input')
 input.type='number';input.min=0;input.max=9999;input.value=v;input.setAttribute('aria-label',title)
 content.append(input);button(title,()=>action(key,input.valueAsNumber));content.append(document.createElement('br'))
 }
 }else{
 if(l.sale){
 if(l.occupied)line('Hợp đồng đang thuê được giữ nguyên. Chủ cũ giữ tiền đã thu.')
 if(l.rooms===8||(!home&&!me.flat))showStampPrice(button('',()=>action('buy')),l.sale)
 else line('Đang bán · '+l.sale+' tem. Cần trả chỗ ở hiện tại trước khi mua.')
 }
 if(l.rent&&l.occupied<l.rooms&&!home&&!me.flat)button('Thuê 7 ngày · '+l.rent+' tem',()=>action('rent'))
 if(!l.sale&&!l.rent)line('Chưa mở bán hoặc cho thuê.')
 }
 }
 content.scrollTop=0
}

// What gives light on the square, as flat pools on the ground: [x, y, half width, half height, strength].
const squareLamps=[
 // Lanterns along the eaves, each with a patch on the paving below.
 ...[584,728,872,1016,1160,1300].flatMap(x=>[[x,28,30,20,.75],[x,134,52,12,.85]]),
 // Podium, notice board, radio, lottery stall, the fair's two counters, supplier's lamp and the gate.
 [512,160,72,16,.85],[1040,162,104,18,.85],[1190,162,68,15,.85],[1308,162,72,16,.85],
 [1444,152,92,18,.85],[1552,214,56,14,.85],[800,888,84,16,.85],[893,846,46,14,.8]
]
const squareLifts=[[512,104,62,66,.5],[1040,104,104,62,.55],[1190,118,64,52,.45],[1308,104,66,66,.55],[1484,96,120,104,.5]]
const gameNow=()=>townSky.toGame(s?.clock,Date.now()+offset)
const seasonLook=()=>s.cfg.seasonMode||townSeasons.shows[s.show?.key]?.season||0
// The sky as everybody sees it, with whatever the GM has switched on.
const weatherNow=()=>townSky.weatherAt(gameNow(),s.cfg.weatherMode,s.clock?.speed,seasonLook())
// How large the GM wants residents on the square. Rooms keep their own scale.
// In rooms 40 becomes 48 and the canvas doubles it: three screen pixels for each drawn one, next to furniture at two.
const figureScale=()=>area===9?s?.live?(s.cfg?.figure||100)/100:1:area>=0?1.2:1
const skyNow=()=>townSky.view(gameNow(),s.cfg.weatherMode,s.clock?.speed,seasonLook(),s.cfg.lightMode)
// Leaves, paving and edges follow the same season as the things falling from the sky.
const squarePicture=()=>s?.live?townTheme.picture(courtyard,skyNow().look):courtyard
function paintSquareBase(){
 if(!paintPhoto(squarePicture()))drawSquare()
 if(s.live)townSky.ground(c,plaza.width,plaza.height,weatherNow(),motionPreference?.matches?0:Date.now()+offset)
}
// The middle of the square is the heart of the game: the widest and brightest light of all.
const centerLight=[[800,482,280,108,1],[800,482,170,64,.7]]
const guestHere=()=>s.live&&townEvents.host(gameNow(),s.show)
function lampsNow(){
 const pools=[...squareLamps,...centerLight],lifts=[...squareLifts,[800,400,150,150,.95]]
 // Everybody who works on the square stands in a small light of their own.
 if(s.live)for(const t of squareLife.roles)if(!['quiz','awards','bulletin'].includes(t.role)&&(t.role!=='event'||guestHere()))pools.push([t.x,t.feet,40,13,.9])
 if(guestHere()){pools.push([townEvents.spot.x-86,townEvents.spot.y-4,76,16,.65]);lifts.push([townEvents.spot.x-86,100,68,66,.5])}
 if(s.live&&(s.party||s.meeting)){pools.push([230,190,176,20,.6],[230,290,190,52,.5]);lifts.push([230,100,190,100,.6])}
 if(s.live)for(const o of s.outdoors||[])if(o.placed&&(o.k==='streetLight'||o.k==='lanternPole')){
  const {x,y}=homeDecor.foot(o);pools.push([x,y,o.k==='streetLight'?92:64,o.k==='streetLight'?30:21,.95]);lifts.push([x,y-44,30,56,.6])
 }
 return {pools,lifts}
}
// Engines carry a headlight on the ground ahead of them.
const engines=['iceCart','moto','scooter','car','sportBike']
function headlights(actors){
 return actors.flatMap(v=>{
  const ride=v.gear?.find(k=>engines.includes(k))
  // Whoever dances or sleeps has left the vehicle.
  if(!ride||squarePlay.emote(s.fx||[],v.id,Date.now()+offset))return []
  const side=v.facing===1||v.facing!==2&&v.rideLeft?-1:1,k=v.size||1,big=ride==='car'
  return [[v.x,v.y,(big?44:30)*k,10*k,.6],[v.x+side*(big?74:58)*k,v.y+1,(big?48:38)*k,(big?15:12)*k,1]]
 })
}
// Lanterns, torches and other shining things that residents wear: rules.js holds the list.
function gearLights(actors){
 const pools=[],lifts=[],halos=[]
 for(const v of actors){
  // A slay is all behind the resident: the night opens around them and no light lies over them.
  if(v.shine){const k=v.size||1;lifts.push([v.x,v.y-24*k,72*k,72*k,1]);continue}
  for(const key of v.gear||[]){
  const glow=townRules.glows[key]
  if(!glow)continue
  const [w,h,power,color,beam]=glow,k=v.size||1,hand=gearArt.hand.includes(key)||townRules.goods[key]?.[4]==='Cầm tay'
  const riding=v.gear.some(x=>townRules.vehicleKeys.includes(x)),dir=riding?(v.facing===1||v.facing!==2&&v.rideLeft?1:2):v.facing||0
  const lift=riding?14*k:0,[dx,dy]=beam?[[0,1],[-1,0],[1,0],[0,-1]][dir]:[0,0]
  if(beam){
   // A narrow start at the feet that opens into a wide patch ahead.
   pools.push([v.x+dx*30*k,v.y+dy*13*k,26*k,9*k,power*.6,color],[v.x+dx*74*k,v.y+dy*31*k,w*k,h*k,power,color])
  }else pools.push([v.x,v.y,w*k,h*k,power,color])
  lifts.push([v.x,v.y-20*k-lift,26*k,32*k,.45])
  // Where the light itself sits on the body.
  const turned=riding&&rideResting(v.id)?0:dir
  const at=hand?[[13,-24],[-12,-24],[12,-24],[-13,-24]][turned]:key==='minerHat'?[[0,-34],[-9,-34],[9,-34],null][turned]:[0,-26]
  if(key==='flashlight')at[1]=-12
  if(at)halos.push([v.x+at[0]*k,v.y+at[1]*k-lift,(hand||beam?16:28)*k,(hand||beam?16:28)*k,hand||beam?.75:.35,color])
  }
 }
 return {pools,lifts,halos}
}
function drawGroundNight(actors=[]){
 if(s.live)townSky.groundNight(c,plaza.width,plaza.height,skyNow(),{pools:lampsNow().pools,moving:[...headlights(actors),...gearLights(actors).pools],night:s.cfg.nightDark})
}
function drawSky(width,height,lights,falling=true){
 if(!s.live)return
 const now=Date.now()+offset
 townSky.draw(c,width,height,skyNow(),{...lights,night:s.cfg.nightDark,time:now%1e7,falling:falling&&!motionPreference?.matches})
}
// In the square the clock is a small wooden sign with a picture of the sky.
function hudClock(at,v){
 if(!at.querySelector('.hudIcon')){
  const text=document.createElement('span')
  text.append(document.createElement('b'),document.createElement('small'))
  at.replaceChildren(hudIcon('sun'),text)
 }
 const cloudy=v.weather!=='clear'
 const falling={rain:['rain','rainNight'],snow:['snowDay','snowNight'],wind:['wind','windNight']}[v.weather]
 paintHudIcon(at.querySelector('.hudIcon'),falling?falling[v.dark>.6?1:0]:v.dark>.6?cloudy?'nightCloud':'moon':v.dark>.2?cloudy?'duskCloud':'dusk':cloudy?'dayCloud':'sun')
 const two=n=>String(n).padStart(2,'0')
 const sky={rain:'Mưa',snow:'Tuyết',wind:'Gió'}[v.weather]||(v.dark<.5?'Nắng':'Trời quang')
 at.querySelector('b').textContent=two(Math.floor(v.hour))+':'+two(Math.round(v.hour%1*60)%60)+' · '+sky
 at.querySelector('small').textContent=v.name+' · '+two(v.day)+'/'+two(v.month)+'/'+v.year
 at.setAttribute('aria-label',townSky.label(v))
}
function showTime(){
 const at=$('townTime')
 if(!at)return
 at.hidden=!s?.live
 if(at.hidden)return
 const v=skyNow()
 if(!district&&area===9)hudClock(at,v)
 else at.textContent=townSky.label(v)
 // The map has no idle animation, so it follows the light here.
 if(district&&!zooming&&!document.hidden&&!s.me.rehab)renderMap()
}
if(typeof setInterval!=='undefined')setInterval(showTime,1000)

// Golden ring behind residents wearing the whole super-rare set, then light and sparks above the night.
function drawAura(x,y,now,above,scale=1){
 const still=motionPreference?.matches,t=still?0:now%1e7/600,beat=.8+Math.sin(t)*.2
 c.save()
 if(scale!==1){c.translate(x,y);c.scale(scale,scale);c.translate(-x,-y)}
 if(!above){
  for(const [w,h,color,line] of [[27,10,'#a8620f',5],[27,10,'#ffd75e',3],[20,7,'#fff3be',1]]){
   c.strokeStyle=color;c.lineWidth=line;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.stroke()
  }
 }
 const glow=c.createRadialGradient(x,y-24,3,x,y-24,56)
 glow.addColorStop(0,'rgba(255,206,72,'+(beat*(above?.32:.75)).toFixed(2)+')');glow.addColorStop(1,'rgba(255,180,40,0)')
 c.fillStyle=glow;c.fillRect(x-56,y-80,112,112)
 if(above)for(let i=0;i<10;i++){
  const rise=(t*.3+i/10)%1,side=Math.sin(i*2.4+t*.5)*26,size=i%3?3:4
  c.globalAlpha=1-rise*rise;c.fillStyle=i%2?'#fff3be':'#ffc21f'
  c.fillRect(Math.round(x+side),Math.round(y+4-rise*70),size,size)
 }
 c.restore()
}
let area=-1,zooming=false,destination=null,walking=false
let pos={x:240,y:196},lastSync=0
const held=new Set()
const directions={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const counter=['Mua & thuê nhà','Nhận căn hộ','Xem nhà','Xem nhà','Xem khách sạn','Mua đồ','Mua quần áo','Xem nhà','Xem nhà','','Mua bán đồ','Xem phim','Xem kịch','Sút bóng','Thắp hương, gieo quẻ','Làm giấy tờ','Xem biên bản','Đọc tin','Xem bảng vàng','Bắt thú, tưới cây','Chọn nhạc','Chỗ ở, việc chung','Đăng ký nhà ở','Nhà đang rao','Đấu giá vật phẩm','Mua vé số','Gửi thư']
function world(){return district?townView:area===9?plaza:room}
function renderMap(){
 if(!s||zooming)return
 for(const l of s.lots){const site=lotIds.indexOf(l.id);if(site>0)sites[site]=l.name}
 if(renderMap.previous!==area){
  // The map and the rooms share the frame of the square. Only the neighbours stay outside.
  $('playfield').classList.add('inSquare')
  $('playfield').classList.toggle('elsewhere',area!==9)
  historyPanel.hidden=false
  floatingChat.enter(true,'',{x:1,y:1})
  log.scrollTop=log.scrollHeight
  renderMap.previous=area
 }
 $('locationName').textContent=district?'Bản đồ khu phố':sites[area]
 $('switchMap').hidden=district
 $('guide').textContent=(offline?'Bản thử cá nhân · ':'')+(district?'Chọn một địa điểm trên bản đồ để ghé thăm.':
 'Chạm vào người hoặc đồ vật để đi tới. Dùng WASD / phím mũi tên để đi, E để tương tác và Esc để quay lại.')
 const {width,height}=world()
 const scale=world()===room?2:1
 if(map.width!==width*scale||map.height!==height*scale){
  map.width=width*scale;map.height=height*scale
  c.setTransform(scale,0,0,scale,0,0)
 }
 if(area!==9)clearSpeech()
 // Show the courtyard behind housing registration without granting access to its activities.
 if(district&&s.level==='shelter'&&box.open){
  $('locationName').textContent=sites[9]
  c.save();c.scale(townView.width/plaza.width,townView.height/plaza.height)
  paintSquareBase()
  drawGroundNight()
  propArt.yard(c)
  drawSky(plaza.width,plaza.height,{...lampsNow(),veiled:true})
  c.restore()
  return
 }
 if(district)return drawDistrict()
 map.style.cursor=''
 if(area===9){paintSquareBase();drawGroundNight([...(s.live?townUI.actors():s.online).filter(v=>v.area===9&&v.id!==s.me.id),...s.me.hidden&&!walking?[]:[{...s.me,size:(s.me.size||1)*figureScale(),facing:walking?facing:0,x:pos.x,y:pos.y}]]);if(s.live)townMeeting.paint(c,stageState(),Date.now()+offset);squareProps();neighborsDraw();drawYardObjects();if(s.live)townUI.draw()}else interior(area)
 const gate=width/2,base=world().bottom
 if(area===9)for(const x of [gate-48,gate+38]){r(x,base,10,40,'#91492f');r(x-2,base-3,14,6,'#e78048')}
 if(area===9)r(gate-38,base+2,76,40,'#fce2a6')
 board(gate-33,base+8,66,18);c.fillStyle='#3b2418';c.font='bold 10px system-ui';c.textAlign='center';c.fillText('Lối ra ↓',gate,base+20)
 const actors=(s.live?townUI.actors():s.online).filter(v=>v.area===area&&v.id!==s.me.id)
 if(!s.me.hidden||walking||area!==9)actors.push({...s.me,size:(s.me.size||1)*figureScale(),facing:walking?facing:0,stride:walking?Math.round(Math.sin(performance.now()/65)*2):0,x:Math.round(pos.x),y:Math.round(pos.y),snack:s.me.snack>s.now})
 const compact=area===9&&actors.length>40
 const now=Date.now()+offset
 let animate=false
 if(area===9)for(const key of standing)actors.push({prop:key,y:propArt.spots[key].y})
 if(area===9&&s.live&&(s.snowman||snowing()))actors.push({snowman:true,y:squarePlay.spot.y+26})
 const fx=s.live&&area===9?s.fx||[]:[]
 actors.sort((a,b)=>a.y-b.y).forEach(v=>{
  if(v.prop)return drawStanding(v.prop)
  if(v.snowman)return squarePlay.drawSnowman(c,s.snowman)
  if(fx.length&&!motionPreference?.matches){const up=squarePlay.lift(fx,v.id,now);if(up){oval(v.x,v.y,9,3,'#3b2a4455');v.y-=Math.round(up);v.flying=up}}
  const hold=fx.length?squarePlay.hold(fx,v.id,now):null
  if(hold?.kind==='danceCandy'){const d=squarePlay.dance(now,motionPreference?.matches);v.facing=d.facing;v.stride=d.stride;if(d.up){oval(v.x,v.y,9,3,'#3b2a4455');v.y-=Math.round(d.up);v.flying=Math.round(d.up)}}
  const roll=fx.length?squarePlay.tumble(fx,v,now,motionPreference?.matches):null
  if(roll){v.x=roll.x;v.y=roll.y-roll.up;v.flying=roll.up;v.facing=roll.facing;v.stride=roll.stride}
  if(fx.length)v.burnt=squarePlay.burnt(fx,v.id,now)
  if(v.burnt&&hold?.kind==='bolt'&&!motionPreference?.matches)v.x+=Math.round(Math.sin(now/26)*1.6)
  const act=fx.length&&!roll&&!v.burnt&&!hold&&!(v.id===s.me.id&&walking)?squarePlay.emote(fx,v.id,now):null
  let glove=false
  if(act){
   // Whoever rides gets off first.
   v.gear=squarePlay.danceGear(v.gear||[],act.style)
   const e=squarePlay.emotePose(act,now,motionPreference?.matches)
   const floor={x:v.x,ground:v.y,size:v.size||1}
   if(act.what==='dance')squarePlay.drawStage(c,act,floor)
   squarePlay.drawSpotFloor(c,act,{...floor,x:v.x+(e.dx||0)},now,motionPreference?.matches)
   if(act.what==='sing'){
    // Up on the crate with both hands free for the instrument.
    squarePlay.drawStage(c,act,floor)
    v.gear=v.gear.filter(k=>townRules.goods[k]?.[4]!=='Cầm tay'&&k!=='guitar')
    v.flying=Math.round(squarePlay.BOX*floor.size);v.y-=v.flying
   }
   v.facing=e.facing;v.stride=e.stride;v.x+=e.dx||0;v.lie=e.lie;v.tilt=e.tilt;v.roll=e.roll;glove=e.glove
   if(e.up){if(e.up>0)oval(v.x,v.y,9,3,'#3b2a4455');v.y-=Math.round(e.up);v.flying=Math.round(e.up)}
  }
  const show=fx.length?squarePlay.slay(fx,v.id,now):null
  if(show){
   // A slay shows the whole set, hidden pieces too.
   if(v.suit)v.gear=townRules.inSuit(v.gear||[],v.suit)
   const color=townRules.suits[v.suit]?.[3]||'#ffd95a'
   v.shine={age:now-show.at,color}
   squarePlay.drawBeams(c,{x:v.x,ground:v.y,size:v.size||1},now-show.at,color,motionPreference?.matches)
  }
  const pose=roll||v.burnt||show||hold&&!hold.slow?null:act?(v.lie?{state:'lie'}:null):idlePose(v,now)
  if(v.aura)drawAura(v.x,v.y,now,false,v.size)
  if(v.title||liveLook(v.look)||pose?.state!=='stone')animate=true
  player({...v,compact,pose})
  if(glove)squarePlay.drawGlove(c,{x:v.x,y:v.y-Math.abs(v.stride||0),size:v.size||1},v.facing)
  if(act?.what==='sing')squarePlay.drawInstrument(c,act,{x:v.x,y:v.y,size:v.size||1},now,motionPreference?.matches)
  if(s.live)townUI.gear(v)
 })
 if(animate)scheduleIdleFrame(compact)
 // No ring under somebody on a crate, on a carpet or asleep.
 if(area===9&&!(fx.length&&!walking&&squarePlay.emote(fx,s.me.id,now))&&!(fx.length&&squarePlay.tumble(fx,{id:s.me.id,...pos},now,false))){
  c.strokeStyle='#226541';c.lineWidth=2;c.beginPath()
  c.ellipse(pos.x,pos.y+1,14*figureScale(),4*figureScale(),0,0,Math.PI*2);c.stroke()
 }
 if(area===9){
  const worn=gearLights(actors.filter(v=>!v.prop&&!v.snowman))
  drawSky(plaza.width,plaza.height,{...lampsNow(),moving:[...headlights(actors.filter(v=>!v.prop&&!v.snowman)),...worn.pools],movingLifts:worn.lifts,veiled:true})
  if(s.live)townSky.shine(c,worn.halos,skyNow().dark*1.6)
  for(const v of actors)if(v.aura)drawAura(v.x,v.y,now,true,v.size)
  if(fx.length)squarePlay.draw(c,fx,id=>{const v=actors.find(x=>x.id===id&&!x.prop);return v&&{x:v.x,y:v.y+(v.flying||0)-Math.round(20*((v.size||1)-1)),ground:v.y+(v.flying||0),size:v.size||1,moving:v.id===s.me.id&&walking,night:skyNow().dark>.4}},now,motionPreference?.matches)
  if(s.live&&!motionPreference?.matches)scheduleIdleFrame(compact)
  if(s.town)paintTownSign(c,s.town,plaza.width/2,3,{boards:false})
  drawYardSigns()
 }
 drawPrompt()
 if(area===9)drawSpeech(actors.filter(v=>!v.prop&&!v.snowman))
}
function syncPosition(){
 lastSync=performance.now()
 return api('move',{area,...pos})
}
async function enterArea(i,instant=false){
 if(!district||zooming||!s)return
 if(s.live&&s.level==='shelter'&&![0,1,2,3,4,7,8,21,22,23].includes(i))return townUI.show('home')
 hovered=-1
 zooming=true
 const {x,y}=addresses[i]
 const reduced=instant||window.matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!reduced&&map.animate){
  map.style.transformOrigin=x/12.8+'% '+y/7.2+'%'
  const zoom=scale=>{
   const shift=n=>clamp(50-n,-(100-n)*(scale-1),n*(scale-1))
   return 'translate('+shift(x/12.8)+'%,'+shift(y/7.2)+'%) scale('+scale+')'
  }
  const effect=map.animate([{transform:zoom(1)},{transform:zoom(2.6),opacity:1,offset:.8},{transform:zoom(4),opacity:0}],{duration:520,easing:'ease-in'})
  await effect.finished.catch(()=>{})
 }
 zooming=false
 district=false
 area=i
 pos={x:400,y:250}
 if(i===9)pos=spawnInSquare(s.me.id,s.live?townUI.actors():s.online)
 renderMap()
 if(!reduced&&map.animate)map.animate([{opacity:0},{opacity:1}],{duration:180})
 syncPosition()
}
function leaveArea(){
 const hold=s.live&&area===9?squarePlay.hold(s.fx,s.me.id,Date.now()+offset):null
 if(hold&&!hold.slow)return
 if(s.live)squareLife.reset()
 held.clear()
 destination=null
 district=true
 area=-1
 renderMap()
 syncPosition()
}
$('switchMap').onclick=$('toMap').onclick=leaveArea
$('chatToggle').onclick=()=>floatingChat.toggle()
let facing=0
function walk(){
 if(s.live)squareLife.clear()
 if(walking)return
 walking=true
 let prev=performance.now()
 function step(now){
  if(s?.me?.rehab||district||box.open||join.open){held.clear();destination=null;walking=false;return}
  const bounds=world()
  // Glue slows, ice and dancing stop. The keys have to be pressed again afterwards.
  const hold=s.live&&area===9?squarePlay.hold(s.fx,s.me.id,Date.now()+offset):null
  if(hold&&!hold.slow){held.clear();destination=null;walking=false;renderMap();syncPosition();return}
  const speed=(hold?.slow??1)*(s.me.speed||1)*(area===9?370:190)*Math.min(.05,(now-prev)/1000)
  prev=now
  let dx=0,dy=0
  for(const key of held){dx+=directions[key][0];dy+=directions[key][1]}
  if(destination){dx=destination.x-pos.x;dy=destination.y-pos.y}
  if(dx||dy)facing=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0)
  const distance=Math.hypot(dx,dy)
  const scale=distance?(destination?Math.min(speed,distance):speed)/distance:0
  pos.x=clamp(pos.x+dx*scale,bounds.left,bounds.right)
  pos.y=clamp(pos.y+dy*scale,bounds.top,bounds.bottom)
  const arrived=destination&&distance<=speed?destination.target:null
  if(destination&&distance<=speed)destination=null
  if(pos.y>=bounds.bottom-1&&Math.abs(pos.x-bounds.width/2)<=38){walking=false;leaveArea();return}
  renderMap()
  if(!destination&&!held.size){
   walking=false
   renderMap()
   const synced=syncPosition()
   if(arrived?.id==='wild'||arrived?.role==='zoo')synced.then(()=>{
    if(!walking&&!district&&area===(arrived.id==='wild'?19:9)&&distanceTo(arrived)<40)interact(arrived)
   })
   else if(arrived&&(yardObjects.includes(arrived)||arrived.id==='pickup'||arrived.id==='snowman'||arrived.role==='garage'||arrived.role==='quiz'))synced.then(()=>{if(!walking&&area===9&&distanceTo(arrived)<45)interact(arrived)})
   else if(arrived)interact(arrived)
   return
  }
  if(now-lastSync>200)syncPosition()
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
window.addEventListener('keydown',e=>{
 if(s?.me?.rehab||district||box.open||join.open||!directions[e.code]||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return
 e.preventDefault()
 held.add(e.code);destination=null;walk()
})
window.addEventListener('keyup',e=>held.delete(e.code))
window.addEventListener('blur',()=>held.clear())
map.onclick=e=>{
 if(zooming||!s||box.open||join.open)return
 if(s.live)squareLife.clear()
 const {width,height,left,right,top,bottom}=world()
 const x=e.offsetX/map.clientWidth*width,y=e.offsetY/map.clientHeight*height
 if(district){
  const id=destinationAt(x,y)
  // Homes beyond the original five have no room of their own, so they open as a window.
  if(id>=townMap.EXTRA){hovered=-1;townUI.show('estate',id-townMap.EXTRA)}
  else if(id>=0)enterArea(id)
  return
 }
 if(y>=bottom-10&&Math.abs(x-width/2)<(area===9?80:50)){leaveArea();return}
 const target=hitTarget(x,y)
 if(s.live&&!target&&townUI.touchPet(x,y))return
 if(target){approach(target);return}
 destination={x:clamp(x,left,right),y:clamp(y,top,bottom)}
 walk()
}
