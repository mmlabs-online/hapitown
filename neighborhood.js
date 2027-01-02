const {addresses}=townMap
let hovered=-1
function destinationAt(x,y){
 return townMap.at(x,y,s?.lots)
}
function scenery(file){
 if(typeof Image==='undefined')return null
 const img=new Image()
 img.onload=()=>{if(s)renderMap()}
 img.retro=typeof retroPack!=='undefined'&&retroPack[file]===true
 if(img.retro){
  img.onerror=()=>{
   img.onerror=null
   img.retro=false
   img.src=file
  }
  img.src='assets/retro/'+file
 }else img.src=file
 return img
}
const landmarkIcons=scenery('assets/retro/landmarks.png')
const courtyard=scenery('assets/retro/yard-iso.png')
function paintPhoto(img,size=plaza){
 if(!img?.naturalWidth)return false
 c.imageSmoothingEnabled=!img.retro
 map.style.imageRendering=img.retro?'pixelated':''
 c.drawImage(img,0,0,size.width,size.height)
 return true
}
// The name plates of the last frame can be pointed at as well as the buildings. x and y are on the canvas.
let mapPlates=[]
function mapPick(x,y){
 const plate=[...mapPlates].reverse().find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)
 if(plate)return plate.site
 const p=isoTown.toMap(x,y)
 return destinationAt(p.x,p.y)
}
// Two steps of nearness: the wheel, the button, and dragging the map while it is near.
const smallMap=()=>!!map.clientWidth&&map.clientWidth<700
function mapZoom(near,x,y){
 isoTown.look(near?smallMap()?3:2:1,x,y)
 showMapZoom()
 if(district&&s&&!zooming)renderMap()
}
function showMapZoom(){
 const near=isoTown.camera.zoom>1
 $('mapZoom').textContent=near?'Xem cả phố':'Phóng gần'
 map.style.touchAction=district&&near?'none':''
}
$('mapZoom').onclick=()=>mapZoom(isoTown.camera.zoom===1)
let mapDrag=null,mapDragged=false
map.addEventListener?.('wheel',e=>{
 if(!district||!s||zooming||Math.abs(e.deltaY)<4)return
 e.preventDefault()
 if(e.deltaY<0!==isoTown.camera.zoom>1)mapZoom(e.deltaY<0,e.offsetX/map.clientWidth*1280,e.offsetY/map.clientHeight*720)
},{passive:false})
map.addEventListener?.('pointerdown',e=>{
 mapDragged=false
 if(district&&isoTown.camera.zoom>1&&e.button===0)mapDrag={x:e.clientX,y:e.clientY,from:{...isoTown.camera}}
})
map.addEventListener?.('pointermove',e=>{
 if(!mapDrag||!district)return
 const dx=e.clientX-mapDrag.x,dy=e.clientY-mapDrag.y
 if(!mapDragged&&Math.hypot(dx,dy)<6)return
 if(!mapDragged)map.setPointerCapture?.(e.pointerId)
 mapDragged=true;hovered=-1
 const k=1280/map.clientWidth/isoTown.camera.zoom
 isoTown.pan(mapDrag.from.x-dx*k,mapDrag.from.y-dy*k)
 renderMap()
})
for(const type of ['pointerup','pointercancel'])map.addEventListener?.(type,()=>{mapDrag=null})
map.onmousemove=e=>{
 if(!district||!s||zooming||mapDrag&&mapDragged)return
 const next=mapPick(e.offsetX/map.clientWidth*1280,e.offsetY/map.clientHeight*720)
 if(next!==hovered){hovered=next;hoverAt=performance.now();renderMap()}
}
map.onmouseleave=()=>{hovered=-1;if(district&&s&&!zooming)renderMap()}
function plaque(x,y,label,width,bg=ink,size=16){
 r(x-width/2,y,width,24,bg)
 c.textAlign='center';c.font='bold '+size+'px system-ui';c.fillStyle=white;c.fillText(label,x,y+17,width-8)
}
function fitText(text,width){
 if(c.measureText(text).width<=width)return text
 for(const size of [11,10]){
  c.font='bold '+size+'px system-ui'
  if(c.measureText(text).width<=width+(size===10?8:0))return text
 }
 let short=[...text]
 while(short.length>1&&c.measureText(short.join('')+'…').width>width)short.pop()
 return short.join('').trimEnd()+'…'
}
// A small wooden plate, the same as the names on the square. tone: true for green, or a colour of its own.
function board(x,y,w,h,tone){
 const [edge,face,light,foot]=tone===true?['#1c3b2e','#2f7a58','#4c9a72','#1f5a40']:tone?[tone[0],tone[1],tone[2],tone[0]]:['#5f3f28','#efd9ae','#f8ebcb','#c49a6c']
 x=Math.round(x)
 r(x+1,y,w-2,h,edge);r(x,y+1,w,h-2,edge)
 r(x+1,y+1,w-2,h-2,face);r(x+2,y+1,w-4,1,light);r(x+1,y+h-3,w-2,2,foot)
}
// The state of a home written straight on the map: the colour of its tag, made light.
const tagInk={'#b8322c':'#ff9c8a','#2c7a5e':'#7ff0b8','#c77a16':'#ffd75e','#36697a':'#8fe0ff'}
const plates={hover:true,square:['#6d1f1a','#c8463a','#e2705c'],mine:['#6b430d','#e0a437','#f6cc6d'],public:['#4a2b1a','#8a5532','#b07544']}
// A name on a post over the roof, with the state of a home beside it. (x, y) is where the post meets the roof.
function mapLabel(site,x,y,label,tone,{tag,color,size=11,skip}={}){
 const h=size+7
 c.font='bold '+size+'px system-ui';c.textAlign='left'
 const text=fitText(label,size*(site>=townMap.MARK?15:10)),wide=Math.ceil(c.measureText(text).width)+12
 c.font='bold '+(size-1)+'px system-ui'
 const side=tag?Math.ceil(c.measureText(tag).width)+9:0,w=wide+side
 let left=Math.round(clamp(x-w/2,2,1278-w)),top=Math.round(Math.max(2,y-h-5))
 // Step aside for the plates already hanging there; the post stays over the roof.
 const taken=(l,t)=>mapPlates.some(p=>l<p.x+p.w+1&&p.x<l+w+1&&t<p.y+p.h&&p.y<t+h)
 const free=[[0,0],[-10,0],[10,0],[-20,0],[20,0],[-30,0],[30,0],[0,-9],[-20,-9],[20,-9],[-40,0],[40,0],[-34,-9],[34,-9],[0,-18],[-24,-18],[24,-18]].find(([a,b])=>Math.abs(a)<w/2-4&&!taken(left+a,top+b))
 if(!free&&skip&&tone!==plates.hover)return top
 if(free&&tone!==plates.hover){left+=free[0];top+=free[1]}
 const focus=tone===plates.hover
 if(focus){
  r(Math.round(x)-1,top+h-1,2,Math.max(6,Math.round(y)-top-h+1),'#5f3f28')
  board(left,top,w,h,tone)
  if(tag){r(left+wide,top+2,side-2,h-4,color);c.fillStyle='#fff';c.fillText(tag,left+wide+3,top+size+1)}
 }
 // Only the words, with a dark edge, until the place is pointed at.
 const write=(words,at,ink,font)=>{
  c.font='bold '+font+'px system-ui'
  if(!focus){c.lineJoin='round';c.lineWidth=3.5;c.strokeStyle='#1d1220';c.strokeText(words,at,top+size+1)}
  c.fillStyle=ink;c.fillText(words,at,top+size+1)
 }
 write(text,left+6,focus?'#fff4e6':tone===plates.mine?'#ffd75e':tone===plates.square?'#ffc2b0':'#ffffff',size)
 if(tag&&!focus)write(tag,left+wide+1,tagInk[color]||'#ffe27a',size-1)
 mapPlates.push({site,x:left,y:top,w,h})
 return top
}
// A little sign of wood and paper with a tip that points at the place. t runs from 0 to 1 while it opens.
// Rows are [text, value, icon]: the text to the left, the value in bold to the right.
// at is the middle of a building on the canvas: its x, the top of its roof and its foot.
function mapCard(at,{title,sub,rows},t=1){
 const bold='bold 13px system-ui',plain='12px system-ui',icon=16
 const wide=(text,font)=>{c.font=font;return c.measureText(text).width}
 let w=Math.max(wide(title,'bold 14px system-ui')+28,wide(sub,plain)+24)
 for(const [text,value,mark] of rows)w=Math.max(w,wide(text,plain)+(value?wide(value,bold)+14:0)+(mark?icon+3:0)+24)
 w=Math.min(300,Math.ceil(w/2)*2)
 const HEAD=27,h=HEAD+22+rows.length*20+(rows.length?6:3),cx=at.x,above=at.foot+h+14>664&&at.top-h>4
 const x=Math.round(clamp(cx-w/2,6,1274-w)),y=Math.round((above?at.top-h-2:Math.min(at.foot+12,706-h))+(1-t)*(above?6:-6))
 const tip=Math.round(clamp(cx,x+16,x+w-16)),foot=above?y+h:y
 c.save()
 c.globalAlpha=t
 // Soft shadow, then the frame with its corners cut.
 r(x+3,y+4,w,h,'#2a18124d')
 const box=(d,color)=>{r(x+d+2,y+d,w-d*2-4,h-d*2,color);r(x+d,y+d+2,w-d*2,h-d*2-4,color)}
 box(0,'#3b2418');box(2,'#b9824e');box(4,'#5f3a22');box(5,'#f7e8c6')
 r(x+7,y+5,w-14,HEAD-5,'#8a5532');r(x+5,y+7,w-10,HEAD-7,'#8a5532');r(x+7,y+5,w-14,2,'#b07544');r(x+5,y+HEAD-2,w-10,2,'#5f3a22')
 for(const px of [x+8,x+w-11]){r(px,y+14,3,3,'#e9c27a');r(px+1,y+15,2,2,'#6b4024')}
 for(let i=0;i<8;i++){
  const half=8-i,ty=above?foot-2+i:foot+1-i
  r(tip-half-2,ty,half*2+4,1,'#3b2418');r(tip-half,ty,half*2,1,i<2?'#b9824e':'#c8925c')
 }
 c.textAlign='center';c.font='bold 14px system-ui'
 c.fillStyle='#3b2418';c.fillText(fitText(title,w-30),x+w/2,y+21)
 c.font='bold 14px system-ui'
 c.fillStyle='#fff4dc';c.fillText(fitText(title,w-30),x+w/2,y+20)
 c.font=plain;c.fillStyle='#8a5a36';c.fillText(sub,x+w/2,y+HEAD+15)
 rows.forEach(([text,value,mark],n)=>{
  const top=y+HEAD+22+n*20
  for(let i=x+12;i<x+w-12;i+=4)r(i,top,2,1,'#d3b184')
  c.textAlign='left';c.font=plain;c.fillStyle='#6b4630';c.fillText(text,x+12,top+15)
  if(!value)return
  if(mark)paintItem(c,mark,x+w-12-icon,top+3,icon)
  c.textAlign='right';c.font=bold;c.fillStyle=mark?'#a8481f':'#3b2418';c.fillText(value,x+w-12-(mark?icon+3:0),top+15)
 })
 c.restore()
}
const homeKind=l=>l.kind==='hotel'?'Khách sạn':townRules.homeKinds[l.kind]
const tems=n=>n.toLocaleString('vi-VN')
// When a hotel goes under the hammer again, short enough for a card.
const hotelTime=t=>new Date(t).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
function homeFacts(l){
 const {deal}=townMap.status(l,s.me.id,s.listings)
 const owner=l.owner&&s.roster.find(v=>v.id===l.owner)?.name
 const free=l.rates.filter((v,i)=>v&&!l.occupied.includes(i)),rows=[]
 if(owner)rows.push(['Chủ nhà',owner])
 if(deal)rows.push([deal.end?'Đang đấu giá':'Đang rao bán',tems(deal.price),'tem'])
 else if(l.kind==='hotel'&&!l.owner&&l.retry)rows.push(['Phiên đấu giá tới',hotelTime(l.retry)])
 else if(!l.owner&&l.sale)rows.push(['Giá bán',tems(l.sale),'tem'])
 if(deal?.end)rows.push(['Còn lại',Math.max(1,Math.ceil((deal.end-Date.now()-offset)/60000))+' phút'])
 if(l.kind==='hotel'&&l.owner&&l.end)rows.push(['Đấu giá lại',hotelTime(l.end)])
 if(free.length)rows.push([free.length+' phòng trống, mỗi ngày từ',tems(Math.min(...free)),'tem'])
 return {title:l.name,sub:homeKind(l)+(l.address!==l.name?' · '+l.address:''),rows}
}
function placeFacts(id){
 const here=s.online.filter(v=>v.area===id&&!v.hidden).length
 return {title:sites[id],sub:id===9?'Gặp gỡ, vui chơi, mua sắm':counter[id],rows:here?[['Đang có mặt',here+' người']]:[]}
}
// The map moves by itself: traffic, smoke, water. It rests with the page out of sight.
let mapTimer,hoverAt=0
function scheduleMapFrame(){
 if(mapTimer||document.hidden||motionPreference?.matches)return
 mapTimer=setTimeout(()=>{mapTimer=null;if(s&&district&&!zooming&&!s.me.rehab&&!document.hidden)renderMap()},33)
}
if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(!document.hidden&&s&&district)renderMap()})
let mapSeen=false
function drawDistrict(){
 // A phone starts near, where a finger can hit a house.
 if(!mapSeen){mapSeen=true;if(smallMap())isoTown.look(3,745,375);showMapZoom()}
 const live=s.lots.some(l=>l.kind),lots=townMap.settled(s.lots)
 const standing=townLandmark.scene(s.landmarks),chief=live&&s.roster.find(v=>v.id===s.chief)
 townMap.raise(standing)
 if(live)townMap.celebrate(commonsUI.occasion())
 const {shown,hidden}=townMap.homes(lots),homes=shown.filter(h=>h.lot)
 const now=Date.now()+offset,still=!!motionPreference?.matches,sky=live?skyNow():{dark:0},dark=sky.dark||0
 const owned=','+homes.filter(h=>h.lot.owner||h.lot.occupied?.length).map(h=>h.lot.id).join()+',',{zoom,x,y}=isoTown.camera
 map.style.imageRendering='pixelated'
 c.save()
 c.scale(zoom,zoom);c.translate(-x,-y)
 const ready=isoTown.draw(c,now,{lots,owned,still,dark,rain:sky.weather==='rain',look:sky.look||'summer',chief,hour:sky.shown})
 if(ready){
  isoTown.surround(map)
  if(live)isoTown.wash(c,townSky.seasons[sky.look||'summer'].wash)
  drawSky(1280,720,{...isoTown.lights(lots,dark),rays:false,wash:false})
  isoTown.glow(c,dark,still)
  if(live)isoTown.blessing(c,standing.level,still)
  if(hovered>=0)isoTown.highlight(c,hovered,lots,still?undefined:now)
 }
 c.restore()
 // Names and cards keep their size however near the map is.
 mapPlates=[]
 if(s.town&&zoom===1)paintTownSign(c,s.town,172,588,{frozen:still})
 // On a phone the canvas is shrunk a lot, so its letters grow.
 const small=smallMap(),size=small?Math.round(clamp(9*1280/map.clientWidth,13,30)):zoom>1?13:11,homeSites=new Set(homes.map(h=>h.site)),names=[]
 for(let id=0;id<=29;id++){
  if(homeSites.has(id)||[2,3,4,7,8].includes(id))continue
  const flats=live&&id===1?s.lots.filter(l=>l.kind==='flat'&&l.owner).length:0
  names.push({site:id,label:id===1&&flats?sites[1]+' · '+flats:id===0&&hidden?sites[0]+' · +'+hidden+' nhà':mapNames[id]||sites[id],tone:id===9?plates.square:plates.public})
 }
 for(const {lot,site} of homes)names.push({site,lot,label:live?lot.name:sites[site],tone:lot.owner===s.me.id&&live?plates.mine:undefined,...live?townMap.status(lot,s.me.id,s.listings):{}})
 if(live)townMap.marks.forEach((mark,i)=>{
  const site=townMap.MARK+i,busy=mark==='landmark'&&townLandmark.site(s.landmarks)
  // The empty plot says its name only when it is pointed at.
  const label=mark==='statue'?chief?'KPT '+chief.name:'':standing.key?townLandmark.kinds[standing.key].name:''
  if(label||hovered===site)names.push({site,mark,label:label||(mark==='statue'?'Bệ tượng KPT':'Đất xây landmark'),tone:plates.public,...mark==='landmark'&&standing.key?{tag:standing.level?standing.level+' ★'+(busy?' · Nâng cấp':''):'Đang xây',color:busy?'#c77a16':'#a8741a'}:{}})
 })
 for(const v of names){
  const a=townMap.anchor(v.site,lots),top=isoTown.toScreen(a.x,a.top),foot=isoTown.toScreen(a.x,a.foot)
  v.at={x:top.x,top:top.y,foot:foot.y}
 }
 names.sort((a,b)=>(a.site===hovered)-(b.site===hovered)||a.at.top-b.at.top)
 for(const v of names){
  const {at}=v,focus=v.site===hovered
  if(at.x<-60||at.x>1340||at.top<-30||at.top>750)continue
  const top=mapLabel(v.site,at.x,at.top,focus?sites[v.site]||v.label:v.label,focus?plates.hover:v.tone,{...v,tag:small?undefined:v.tag,size:focus?size+1:size,skip:small})
  if(!focus)continue
  const since=performance.now()-hoverAt,facts=live&&(v.mark?landmarkUI.facts(v.mark):v.lot?homeFacts(v.lot):commonsUI.facts(v.site)||placeFacts(v.site))
  if(facts)mapCard({...at,top:top-32},facts,still?1:clamp(since/140,0,1))
  isoTown.arrow(c,at.x,top,still?undefined:now,since)
 }
 map.style.cursor=mapDragged&&mapDrag?'grabbing':hovered>=0?'pointer':zoom>1?'grab':'default'
 if(live||!ready)scheduleMapFrame()
}
// Shorter names for the plates that hang close together.
const mapNames={9:'Sân khu phố',21:'Bảo trợ',23:'Đấu giá nhà',24:'Đấu giá đồ',28:'Quảng trường'}
// Homes keep their floor free for the furniture of the owner. Everywhere else has a counter in the middle.
const homeRooms=[2,3,7,8],isHome=i=>homeRooms.includes(i)||i>=townMap.EXTRA&&i<townMap.MARK
const roomFiles={}
// room-<site>.png is 800 x 450, the size of a room. Counters, stages and screens are placed in the middle part, MID from the left. Loaded when somebody first walks in.
// Both hotels share the picture of one lobby.
const roomArt=i=>i===HOTEL2?roomArt(4):roomFiles[i]??=scenery('assets/retro/room-'+i+'.png')
const attendants={0:15,1:15,4:15,5:11,6:9,10:11,15:15,16:10,17:9,18:15,21:8,20:9,22:15,23:15,24:15,25:11,26:14,27:9,30:15}
// The owner's own thing stands on the cabinet at the left wall.
const MID=160
const cabinet={x:270,y:84,atX:270}
const keepsakes={
 2:{id:'tea',label:'Bình trà',...cabinet},
 3:{id:'tv',label:'TV màu',...cabinet},
 7:{id:'music',label:'Radio',...cabinet},
 8:{id:'tailor',label:'Máy may',...cabinet}
}
function hallTarget(i){
 if(i===28)return {id:'counter',x:400,y:190,w:84,h:78,atX:400,atY:296}
 if(i===29)return {id:'counter',x:400,y:88,w:46,h:44,atX:400,atY:160}
 return isHome(i)?{id:'counter',x:400,y:64,w:48,h:34,atX:400,atY:150}:{id:'counter',x:400,y:92,w:64,h:42,atX:400,atY:i===11||i===12?192:158}
}
function interior(i){
 const home=isHome(i),art=home?null:roomArt(i)
 map.style.imageRendering='pixelated'
 c.imageSmoothingEnabled=false
 const lot=home&&s.live&&s.lots.find(l=>l.id===lotIds[i])
 if(lot)homeDecor.home(c,lot)
 else if(home)homeDecor.shell(c,{wall:homeRooms.indexOf(i)%3,floor:0},homeRooms.indexOf(i))
 else if(art?.naturalWidth)c.drawImage(art,0,0)
 else r(0,0,800,450,'#d6b985')
 if(s.live&&i===19&&s.park)drawWildlife()
 if(s.live&&commonsUI.drawRoom(c,i))scheduleIdleFrame(false)
 const prop=keepsakes[i]
 // Furniture put in front of the cabinet hides it, and its mark with it.
 if(prop&&!lot?.furniture?.some(o=>townDecor.kinds[o.k]?.layer==='floor'&&o.placed[1]<2&&o.placed[0]<9&&o.placed[0]+townDecor.size(o.k,o.placed[2])[0]>7)){
  oval(prop.x,prop.y-34,5,5,'#624328')
  oval(prop.x,prop.y-34,3,3,'#ffcd59')
 }
 c.save();c.translate(MID,0)
 if(attendants[i]!==undefined){
  // Behind the counter, whose back edge is at 104.
  c.save();c.beginPath();c.rect(0,0,480,104);c.clip()
  player({x:240,y:113,sprite:attendants[i],name:'',color:'#607e7a'})
  c.restore()
 }
 if(i===13)paintItem(c,'kick',229,99,22)
 // The sign over the counter turns green when a press on E is enough.
 const t=destination?.target||nearby(),near=t?.id==='counter',top=home?0:i===28?278:i===29?142:i===11||i===12||i===14?112:30
 const low=(text)=>{
  c.font='bold 9px system-ui';c.textAlign='center'
  const w=Math.ceil(c.measureText(text).width)+16
  r(240-w/2,132,w,16,'#1b1530e0');c.fillStyle='#fff4d6';c.fillText(text,240,143)
 }
 if(s.live&&townPlaces.drawRoom(c,i,low))scheduleIdleFrame(false)
 const label=(near?'E · ':'')+sites[i]+' · '+counter[i]
 c.font='bold 9px system-ui';c.textAlign='center'
 const w=Math.ceil(c.measureText(label).width)+18
 board(240-w/2,top,w,17,near)
 c.fillStyle=near?'#fff4e6':'#3b2418';c.fillText(label,240,top+11)
 c.restore()
}
function drawWildlife(){
 const now=Date.now()+offset
 const still=motionPreference?.matches
 for(const a of s.park.animals){
  const [x,y]=townRules.parkSpots[a.spot]
  const bob=still?0:Math.round(2*Math.sin(now/195+a.spot))
  oval(x,y,13,3,'#22383475')
  if(petSheet?.naturalWidth){
   // The middle frame is the standing one. The other two are strides and look cut off on the spot.
   c.drawImage(petSheet,96*townRules.pets.indexOf(a.k)+32,x>400?32:64,32,32,x-16,y-31+bob,32,32)
  }
  const label='T'+townRules.tierOf(a.k)+' · '+townRules.goods[a.k][0]
  c.font='bold 9px system-ui'
  c.textAlign='center'
  const w=Math.ceil(c.measureText(label).width/2)+5
  r(x-w,y-52,w*2,14,'#24213a')
  r(x-w,y-39,w*2,2,townRules.colors[a.grade])
  c.fillStyle='#fff7ce'
  c.fillText(label,x,y-42)
 }
 if(!still)scheduleIdleFrame(false)
}
function openVenue(i){
 if(i===13)return openKick()
 if(i===16||i===17)return showPlace('post')
 if(i===20)return openMusic()
 if(i===21)return showPlace('daily')
 if(i===23||i===24)return market(i-22)
 if(i===25)return openLotto()
 mode='venue'
 $('title').textContent=sites[i]
 note.textContent=''
 content.replaceChildren()
 if(!box.open)box.showModal()
 const add=(tag,text,fn)=>{
  const el=document.createElement(tag);el.textContent=text
  if(fn)el.onclick=fn
  content.append(el);return el
 }
 if(i===14){
  const shrine=add('p','🪔  Chùa · Cầu an')
  add('button','Thắp hương',()=>{
   shrine.textContent='🕯️  Hương đã thắp. Chúc bạn và gia đình bình an.'
   shrine.animate?.([{opacity:.1},{opacity:1}],{duration:900})
  })
  add('button','Gieo quẻ',()=>{
   const lines=['Có bạn đồng hành, đường xa hóa gần.','Việc nhỏ chăm làm, niềm vui sẽ đến.','Hôm nay hợp để bắt chuyện với người bạn mới.','Nhường một bước, thêm một người bạn.']
   shrine.textContent='Quẻ vui · '+lines[Math.floor(Math.random()*lines.length)]
  })
 }else if(i===11||i===12){
  const film=i===11
  add('h3',film?'Chiều trên bến sông':'Đêm hội làng')
  const stage=add('div','')
  stage.style='aspect-ratio:16/9;overflow:hidden;position:relative;image-rendering:pixelated;background:url(assets/retro/room-'+i+'.png) center/100% 100%'
  const scene=add('div','')
  stage.append(scene)
  if(film){
   scene.style='position:absolute;left:34.2%;top:5.2%;width:31.7%;height:30.4%;overflow:hidden;background:url(assets/retro/map-back.png) center/220% auto'
   scene.animate?.([{backgroundPosition:'0% 40%'},{backgroundPosition:'100% 85%'}],{iterations:Infinity,direction:'alternate',duration:14000})
  }else{
   scene.style='position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%, #ffdd7899, transparent 30%)'
   scene.animate?.([{transform:'translateX(-14%)'},{transform:'translateX(14%)'}],{iterations:Infinity,direction:'alternate',duration:1900})
  }
  if(!film)add('button','Mở phòng nhạc',openMusic)
 }else if(i===15||i===26){
  add('p',i===15?'Cư dân đang online':'Gửi tặng 5 tem cho một người đang online.')
  for(const u of s.online){
   if(i===15)add('p',u.name+' · '+(sites[u.area]||'Bản đồ'))
   else if(u.id!==s.me.id)add('button',u.name,()=>api('gift',{id:u.id}))
  }
  if(i===15)add('button','Đăng ký chỗ ở',()=>visit(0))
 }else if(i===19){
  add('p','Cây xanh của xóm')
  const tree=add('h2','🌱')
  add('button','Tưới cây',()=>{tree.textContent='🌳';tree.animate?.([{transform:'scale(.5)'},{transform:'scale(1)'}],{duration:600})})
 }else if(i===22)add('p','Khu nhà ở xã hội đang được quy hoạch. Hiện bạn có thể đăng ký căn hộ tại chung cư.')
 else if(i===27)add('p','Biển lặng, gió mát. Mời bạn đi dạo dọc bờ cát.')
 else if(i===28)add('p','Quảng trường của cả phố, đổi áo theo từng mùa lễ hội.')
 else if(i===29)add('p','Vườn chung của cả phố. Mỗi người trồng một luống nhỏ.')
 else if(i===18)add('p','Phòng truyền thống sẽ trưng bày huy chương, kỷ lục và ảnh kỷ niệm của cư dân.')
}
