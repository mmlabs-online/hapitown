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
const courtyard=scenery('sanpho.png')
function paintPhoto(img,size=plaza){
 if(!img?.naturalWidth)return false
 c.imageSmoothingEnabled=!img.retro
 map.style.imageRendering=img.retro?'pixelated':''
 c.drawImage(img,0,0,size.width,size.height)
 return true
}
map.onmousemove=e=>{
 if(!district||!s||zooming)return
 const next=destinationAt(e.offsetX/map.clientWidth*1280,e.offsetY/map.clientHeight*720)
 if(next!==hovered){hovered=next;renderMap()}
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
const plates={hover:true,square:['#6d1f1a','#c8463a','#e2705c'],mine:['#6b430d','#e0a437','#f6cc6d']}
function mapLabel(plot,label,tone,focus){
 const x=(plot.x+plot.w/2)*2,y=(plot.y+townMap.BASE)*2+3-(focus?3:0)
 c.font='bold 12px system-ui';c.textAlign='center'
 const text=fitText(label,plot.w*2-14),w=Math.min(plot.w*2-2,Math.ceil(c.measureText(text).width)+14)
 board(x-w/2,y,w,21,tone)
 c.fillStyle=tone===true||tone===plates.square?'#fff4e6':'#3b2418';c.fillText(text,x,y+14)
}
function mapTag(plot,text,color){
 c.font='bold 11px system-ui';c.textAlign='center'
 const w=Math.ceil(c.measureText(text).width)+12,x=(plot.x+plot.w)*2-w/2-3
 // The clock and the radio cover the top edge of the map on the left.
 const y=plot.y*2+(plot.y||plot.x>200?4:44)
 board(x-w/2,y,w,18,['#3b2418',color,'#ffffff55'])
 c.fillStyle=white;c.fillText(text,x,y+12)
}
function mapCard(plot,lines){
 c.font='bold 14px system-ui'
 let w=c.measureText(lines[0]).width
 c.font='13px system-ui'
 for(const text of lines.slice(1))w=Math.max(w,c.measureText(text).width)
 w=Math.ceil(w)+24
 const h=16+lines.length*19,cx=(plot.x+plot.w/2)*2
 const x=clamp(cx-w/2,4,1276-w),y=plot.y*2>h+8?plot.y*2-h-4:(plot.y+plot.h)*2+4
 r(x-2,y-2,w+4,h+4,'#ffcf53');r(x,y,w,h,'#302337')
 c.textAlign='left'
 lines.forEach((text,n)=>{
  c.font=(n?'':'bold ')+(n?13:14)+'px system-ui';c.fillStyle=n?'#fff4dc':'#ffdf98'
  c.fillText(text,x+12,y+22+n*19)
 })
}
const homeKind=l=>l.kind==='hotel'?'Khách sạn':townRules.homeKinds[l.kind]
function homeFacts(l){
 const {deal}=townMap.status(l,s.me.id,s.listings)
 const owner=l.owner&&s.roster.find(v=>v.id===l.owner)?.name
 const free=l.rates.filter((v,i)=>v&&!l.occupied.includes(i))
 return [l.name,homeKind(l)+(owner?' · Chủ '+owner:'')+(l.address!==l.name?' · '+l.address:''),
  deal?(deal.end?'Đang đấu giá · ':'Đang rao · ')+deal.price.toLocaleString('vi-VN')+' tem':
  !l.owner&&l.sale?'Giá '+l.sale.toLocaleString('vi-VN')+' tem':'',
  free.length?free.length+' phòng trống · từ '+Math.min(...free)+' tem/ngày':''].filter(Boolean)
}
function drawDistrict(){
 const live=s.lots.some(l=>l.kind),lots=live?s.lots:[1,2,3,4,5].map(id=>({id,kind:id===5?'hotel':'house'}))
 const {shown,hidden}=townMap.homes(lots)
 c.imageSmoothingEnabled=false
 map.style.imageRendering='pixelated'
 c.drawImage(townMap.background(lots),0,0)
 // A billboard by the lake carries the town's name on the map.
 if(s.town)paintTownSign(c,s.town,1056,586,{letters:false,posts:s.town.slogan?74:52})
 const lit=[...Object.values(townMap.places),...shown.filter(h=>h.lot).map(h=>h.plot)]
 // The square is the brightest spot of the map as well.
 drawSky(1280,720,{pools:[[793,286,118,44,1],...lit.map(p=>[(p.x+p.w/2)*2,(p.y+p.h)*2-4,Math.max(44,p.w*1.15),Math.max(12,p.w*.3),.65])],lifts:[[793,262,130,110,.75],...lit.map(p=>[(p.x+p.w/2)*2,(p.y+p.h*.55)*2,p.w*1.1,p.h*1.1,.55])]},false)
 if(s.town)paintTownSign(c,s.town,1056,586,{boards:false,frozen:true})
 c.textAlign='center';c.font='bold 12px system-ui';c.fillStyle='#fff4dcd9'
 for(const [x,y,label] of townMap.streets){
  const w=c.measureText(label).width+16
  r(x*2-w/2,y*2-4,w,14,'#a18c7d')
  c.fillStyle='#fff4dc';c.fillText(label,x*2,y*2+7)
 }
 let focus
 const homeSites=new Set(shown.map(h=>h.site))
 for(const [key,plot] of Object.entries(townMap.places)){
  const id=+key
  if(homeSites.has(id)||[2,3,4,7,8].includes(id))continue
  if(hovered===id)focus={plot}
  const flats=live&&id===1?s.lots.filter(l=>l.kind==='flat'&&l.owner).length:0
  const label=id===1&&flats?sites[1]+' · '+flats:id===0&&hidden?sites[0]+' · +'+hidden+' nhà':sites[id]
  mapLabel(id===9?{...plot,y:plot.y+plot.h-60}:plot,label,hovered===id||(id===9?plates.square:undefined),hovered===id)
 }
 for(const {plot,lot,site} of shown){
  if(!lot)continue
  const {tag,color}=live?townMap.status(lot,s.me.id,s.listings):{}
  if(hovered===site)focus={plot,lot}
  mapLabel(plot,live?lot.name:sites[site],hovered===site||(lot.owner===s.me.id&&live?plates.mine:undefined),hovered===site)
  if(tag)mapTag(plot,tag,color)
 }
 if(focus){
  const p=focus.plot
  c.strokeStyle='#ffcf53';c.lineWidth=3;c.strokeRect(p.x*2+2,p.y*2+2,p.w*2-4,p.h*2-4)
  if(focus.lot&&live)mapCard(p,homeFacts(focus.lot))
 }
 map.style.cursor=hovered>=0?'pointer':'default'
}
// Homes keep their floor free for the furniture of the owner. Everywhere else has a counter in the middle.
const homeRooms=[2,3,7,8]
const roomFiles={}
// room-<site>.png is 800 x 450, the size of a room. Counters, stages and screens are placed in the middle part, MID from the left. Loaded when somebody first walks in.
const roomArt=i=>roomFiles[i]??=scenery('assets/retro/room-'+i+'.png')
const attendants={0:15,1:15,4:15,5:11,6:9,10:11,15:15,16:10,17:9,18:15,21:8,20:9,22:15,23:15,24:15,25:11,26:14}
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
 return homeRooms.includes(i)?{id:'counter',x:400,y:64,w:48,h:34,atX:400,atY:150}:{id:'counter',x:400,y:92,w:64,h:42,atX:400,atY:i===11||i===12?192:158}
}
function interior(i){
 const home=homeRooms.includes(i),art=home?null:roomArt(i)
 map.style.imageRendering='pixelated'
 c.imageSmoothingEnabled=false
 const lot=home&&s.live&&s.lots.find(l=>l.id===lotIds[i])
 if(lot)homeDecor.home(c,lot)
 else if(home)homeDecor.shell(c,{wall:homeRooms.indexOf(i)%3,floor:0},homeRooms.indexOf(i))
 else if(art?.naturalWidth)c.drawImage(art,0,0)
 else r(0,0,800,450,'#d6b985')
 if(s.live&&i===19&&s.park)drawWildlife()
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
 const t=destination?.target||nearby(),near=t?.id==='counter',top=home?0:i===11||i===12?112:30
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
  const shrine=add('p','🪔  Đình làng · Cầu an')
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
 else if(i===18)add('p','Phòng truyền thống sẽ trưng bày huy chương, kỷ lục và ảnh kỷ niệm của cư dân.')
}
