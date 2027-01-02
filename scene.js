const sceneTitles={
 post:'Bảng tin khu phố',daily:'Bà Mơ · Quà mỗi ngày',quiz:'Khu vui chơi · Hỏi đáp',
 police:'Chú An',kick:'Sút bóng',music:'Đài cassette',lotto:'Vé số',resident:'Hàng xóm',party:'Tiệc sinh nhật',stage:'Sân khấu'
}
function sign(x,y,label,width){
 r(x-width/2,y,width,13,ink)
 c.font='bold 8px sans-serif';c.fillStyle=white;c.textAlign='center';c.fillText(label,x,y+9,width-3)
}
// Words with a dark edge and no board, readable on grass, sand, brick and snow.
function plainTag(x,y,label){
 c.save()
 c.font='800 12px system-ui, sans-serif';c.textAlign='center';c.lineJoin='round'
 c.lineWidth=3.5;c.strokeStyle='#2b1d2ee6';c.strokeText(label,x,y+15)
 c.fillStyle='#fff3cf';c.fillText(label,x,y+15)
 c.restore()
}
// The same wooden plate as the neighbours and the buttons wear.
function tag(x,y,label){
 c.save()
 c.font='bold 12px system-ui, sans-serif';c.textAlign='center'
 const w=Math.ceil(c.measureText(label).width)+16,l=Math.round(x-w/2)
 for(const [d,color] of [[0,'#7a5233'],[1,'#f3e5c2'],[3,'#e8cfa6']]){
  const cut=d?1:2
  r(l+d+cut,y+d,w-2*(d+cut),23-2*d,color);r(l+d,y+d+cut,w-2*d,23-2*(d+cut),color)
 }
 r(l+2,y+20,w-4,2,'#c49a6c');r(l+2,y+22,w-4,1,'#5f3f28')
 c.fillStyle='#3b2418';c.fillText(label,x,y+15)
 c.restore()
}
// The town's name board with the chief's banner strung below it. (x, y) is the middle of the top edge.
// Boards are painted before the night falls, letters after it so they stay readable.
function paintTownSign(ctx,town,x,y,{boards=true,letters=true,posts=0,frozen=false}={}){
 const title=townRules.townTitle(town),slogan=town.slogan
 const box=(l,t,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(l),Math.round(t),Math.round(w),Math.round(h))}
 ctx.save()
 ctx.font='900 19px system-ui, sans-serif'
 const w=Math.min(250,Math.max(150,Math.ceil(ctx.measureText(title).width)+44))
 ctx.font='800 13px system-ui, sans-serif'
 const b=slogan?Math.min(330,Math.max(120,Math.ceil(ctx.measureText(slogan).width)+42)):0
 if(boards){
  if(posts)for(const side of [-1,1])box(x+side*(w/2-14)-3,y+8,6,posts,'#6e3c32')
  box(x-w/2-3,y-1,w+6,31,'#3a2118');box(x-w/2,y+2,w,25,'#c9802f')
  box(x-w/2+3,y+5,w-6,19,'#17483f');box(x-w/2+3,y+5,w-6,2,'#2c7a66')
  for(const side of [-1,1])for(const dy of [4,22])box(x+side*(w/2-3)-1.5,y+dy,3,3,'#ffe08a')
  if(slogan){
   // Red cloth with a gold hem and swallow tails, tied to the board.
   for(const side of [-1,1]){
    box(x+side*(Math.min(w,b)/2-16)-1,y+30,2,4,'#ead9b0')
    for(let i=0;i<9;i++)box(x+side*(b/2+i)-(side<0?1:0),y+37,1,i<4?17:7,'#8f1f22')
    for(let i=4;i<9;i++)box(x+side*(b/2+i)-(side<0?1:0),y+47,1,7,'#8f1f22')
   }
   box(x-b/2,y+33,b,19,'#c42b2b');box(x-b/2,y+33,b,2,'#ffd75e');box(x-b/2,y+50,b,2,'#ffd75e')
  }
 }
 if(letters){
  floatText(ctx,title,x,y+21,{size:18,color:'#fff0b8',look:['bold',...town.name_look],max:w-24,frozen})
  if(slogan)floatText(ctx,slogan,x,y+47,{size:13,color:'#fff6d8',look:['bold',...town.slogan_look],max:b-18,seed:7,frozen})
 }
 ctx.restore()
}
function squareProps(){
 if(s.town)paintTownSign(c,s.town,plaza.width/2,3,{letters:false})
 propArt.board(c,townRules.board.x,townRules.board.y,motionPreference?.matches?0:Date.now()+offset)
 if(s.posts.length)sign(townRules.board.x+62,40,String(s.posts.length),18)
}
const snowing=()=>weatherNow()==='snow'
function targets(){
 if(area===9)centerTarget()
 const list=area===9?[
  ...yardObjects,
  {id:'lotto',x:1264,y:128,w:52,h:50,atX:1216,atY:210},
  {id:'music',x:1120,y:98,w:50,h:39,atX:1088,atY:194},
  ...(s.live?[]:[{id:'post',x:470,y:108,w:60,h:50}]),
  ...(s.live?[]:places.map(p=>({id:p.id,x:p.x,y:88,w:26,h:31})))
 ]:[hallTarget(area)]
 if(s.live&&area===19)for(const animal of s.park?.animals||[]){
  const [x,y]=townRules.parkSpots[animal.spot]
  list.unshift({id:'wild',key:animal.id,x,y:y-18,w:21,h:23,atX:x+(x<400?28:-28),atY:y,label:'Thu phục '+townRules.goods[animal.k][0]})
 }
 if(s.live&&area===29)list.unshift(...commonsUI.targets())
 if(keepsakes[area])list.unshift({...keepsakes[area],w:32,h:34,atY:150})
 for(const u of s.live?townUI.actors():s.online){
  if(u.id===s.me.id||u.area!==area)continue
  list.unshift({id:'resident',who:u.id,x:u.x,y:u.y-21*(u.size||1),w:16*(u.size||1),h:25*(u.size||1),
   atX:u.x+(u.x>world().right-32?-27:27),atY:Math.min(world().bottom-10,u.y),label:u.name})
 }
 if(s.live&&area===9)for(const d of s.drops)list.unshift({id:'pickup',key:d.o.id,x:d.x,y:d.y+9-townUI.dropSize(d.o.k)/2,w:townUI.dropSize(d.o.k)*.58,h:townUI.dropSize(d.o.k)*.58,atX:d.x,atY:d.y,label:'Nhặt '+townRules.goods[d.o.k][0]})
 if(s.live&&area===9)list.push(townMeeting.site)
 if(s.live&&area===9&&!s.snowman?.done&&snowing())list.unshift({...squarePlay.spot,label:'Đắp người tuyết · '+squarePlay.count(s.snowman)+'/'+squarePlay.SCOOPS})
 if(s.live&&area===9&&s.party)list.unshift(birthdayParty.site)
 if(s.live&&area===9)list.unshift(...squareLife.roles)
 return list
}
function hitTarget(x,y){
 if(s.live&&area===9){
  const booth=squareLife.fairHit(x,y)
  if(booth)return booth
 }
 return targets().find(t=>Math.abs(x-t.x)<=t.w&&Math.abs(y-t.y)<=t.h)||(keepsakes[area]&&y<=30&&Math.abs(x-hallTarget(area).x)<46?hallTarget(area):null)
}
function distanceTo(t){
 // Anyone holding a seat can reach the table without walking back to it.
 if(t.id==='party'&&birthdayParty.joined(s.party,s.me.id)&&birthdayParty.near({...pos,area}))return 0
 if(t.id==='stage'&&townMeeting.joined(s.meeting,s.me.id)&&townMeeting.near({...pos,area}))return 0
 const d=Math.hypot(pos.x-(t.atX??t.x),pos.y-(t.atY??world().top+5))
 return t.id==='npc'?Math.min(d,Math.hypot(pos.x-t.x,pos.y-t.feet)):d
}
function nearby(){
 return targets().filter(t=>t.id==='npc'?distanceTo(t)<37:t.who?Math.hypot(pos.x-t.x,pos.y-t.y-21)<42:distanceTo(t)<32)
  .sort((a,b)=>distanceTo(a)-distanceTo(b))[0]
}
function drawPrompt(){
 const t=destination?.target||nearby()
 if(!t)return
 // In a room the sign over the counter says it already.
 if(area!==9&&t.id==='counter')return
 const label=t.label||sceneTitles[t.id]
 const text=(destination?'Đến ':'E · ')+label
 // The town's name board hangs at the top, so the prompt sits above the exit.
 if(area===9)tag(plaza.width/2,836,text)
 else sign(world().width/2,6,text,152)
}
function approach(t){
 if(yardObjects.includes(t)&&distanceTo(t)<45){interact(t);return}
 if(distanceTo(t)<9){interact(t);return}
 held.clear()
 destination={x:t.atX??t.x,y:t.atY??world().top+5,target:t}
 walk()
}
function showResident(u){
 openBox('resident','<canvas id="portrait" width="44" height="44"></canvas><p id="who"></p><button id="give">Tặng 5 tem</button>')
 $('title').textContent=u.name
 $('who').textContent=sites[area]+(u.hat?' · Đang đội mũ đỏ':'')+(u.snack?' · Mang bánh quy':'')
 const avatar=$('portrait').getContext('2d')
 avatar.imageSmoothingEnabled=true
 if(!figure(avatar,u,22,41,32))avatar.drawImage(map,u.x-22,u.y-40,44,44,0,0,44,44)
 $('give').onclick=()=>api('gift',{id:u.id})
}
let originFrame=null,returning=false
function backToScene(){
 if(s?.forced)return
 if(returning)return
 if(!originFrame||!box.animate){box.close();return}
 returning=true
 const exit=box.animate([{transform:'none',opacity:1},originFrame],{duration:200,easing:'ease-in'})
 const done=()=>{box.close();returning=false;originFrame=null}
 if(exit?.finished)exit.finished.then(done,done)
 else done()
}
box.onclose=()=>{
 // The event comes late: another window may already be open in the same box.
 if(box.open)return
 originFrame=null;stopYard();if(district&&s?.level==='shelter')renderMap()}
function interact(t){
 if(box.open||join.open||district||zooming)return
 held.clear()
 destination=null
 if(s.live&&area!==9)squareLife.clear()
 if(s.live&&area===9){
  squareLife.clear()
  if(t.id==='npc')return squareLife.open(t)
  if(squareLife.interactObject(t))return
 }
 if(t.id==='wild')return townUI.show('capture',t.key)
 if(t.id==='bed')return commonsUI.tend(t.key)
 if(t.id==='snowman'){townUI.play('snowman');return}
 if(t.id==='pickup'){townUI.pickup(t);return}
 if(t.who){
  const u=(s.live?townUI.actors():s.online).find(v=>v.id===t.who&&v.area===area)
  if(!u||Math.hypot(pos.x-u.x,pos.y-u.y)>48){
   $('status').textContent='Bạn ấy vừa di chuyển. Hãy chọn lại nhân vật.'
   return
  }
  if(s.live)return townUI.show('person',u.id)
  showResident(u)
 }else if(yardObjects.includes(t))openYard(t)
 else if(t.id==='tv')visit(11)
 else if(t.id==='tailor')visit(6)
 else if(t.id==='tea'){
  openBox('tea','<p>Ấm trà vừa pha, ngoài hiên còn thơm mùi hoa nhài. Ngồi lại nhắn vài dòng cho hàng xóm nhé.</p><button id="invite">Mời cả phố uống trà</button>')
  $('title').textContent='Bình trà trên bàn gỗ'
  $('invite').onclick=()=>{api('chat',{msg:'Mời cả xóm ghé '+sites[area]+' uống trà nhé!'});box.close()}
 }
 else if(t.id==='counter')visit(area)
 else if(t.id==='police'){
  openBox('police','<p id="bulletin"></p>')
  const latest=s.posts[0]
  $('bulletin').textContent=latest?'Tin mới từ '+latest.author+' · '+latest.body:'Chưa có thông báo mới. Cháu ghé bảng tin giữa sân để nhắn cả xóm nhé!'
 }else if(t.id==='lotto')openLotto()
 else if(t.id==='kick')openKick()
 else if(t.id==='music')openMusic()
 else showPlace(t.id)
 // A window beside the room is already in place.
 if(!box.open)return
 if(!box.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const rect=map.getBoundingClientRect(),panel=box.getBoundingClientRect()
 const dx=rect.left+rect.width*t.x/world().width-panel.left-panel.width/2
 const dy=rect.top+rect.height*t.y/world().height-panel.top-panel.height/2
 originFrame={transform:'translate('+dx+'px,'+dy+'px) scale(.12)',opacity:.3}
 box.animate([originFrame,
  {transform:'translate(0,0) scale(1)',opacity:1}],{duration:360,easing:'cubic-bezier(.18,.78,.25,1)'})
}
window.addEventListener('keydown',e=>{
 if(e.repeat||join.open||!s||s.me.rehab)return
 if(e.key==='Escape'&&squareLife.isOpen()){e.preventDefault();squareLife.clear();return}
 if(e.key==='Escape'&&box.open){e.preventDefault();backToScene();return}
 if(box.open||zooming)return
 if(e.key==='Escape'){toggleLog(false);msg.blur();return}
 if(e.target.matches('input,textarea,select,button')&&!(e.code==='KeyE'&&e.target.matches('button')&&!box.open))return
 if(e.code==='Enter'){e.preventDefault();if(area===9)floatingChat.expand();msg.focus();return}
 if(district)return
 if(e.code==='KeyE'){
  const t=nearby()
  if(t){e.preventDefault();interact(t)}
 }
})

function streetDetails(){
 // Utility poles, a flower cart, a single lane and a pair of parked scooters.
 for(const x of [9,470]){
  r(x-2,14,4,96,'#736055');r(x-8,18,16,3,ink)
  r(x-6,14,2,4,ink);r(x+5,14,2,4,ink)
 }
 for(let x=9;x<=470;x++){
  const d=Math.sin(Math.PI*(x-9)/461)
  r(x,16+Math.round(d*12),1,1,'#484253')
  r(x,18+Math.round(d*17),1,1,'#484253')
 }
 for(const x of [49,427]){
  for(const i of [-10,10]){
   oval(x+i,150,5,5,ink);oval(x+i,150,2,2,white)
  }
  r(x-13,141,24,6,x===49?'#cb4039':'#238b8e')
  r(x-11,138,14,3,ink);r(x+8,135,3,11,ink);r(x+6,134,6,2,ink)
  r(x+10,138,4,4,white)
 }
 for(const x of [117,332]){
  r(x,137,22,6,'#9a573a')
  for(const j of [4,18])oval(x+j,146,3,3,ink)
  for(let j=0;j<5;j++)oval(x+j*4+2,134-j%2*3,3,3,['#f27053','#ffc540','#fff0dd'][j%3])
 }
}

// Keep text at screen resolution while the pixel-art canvas scales.
const speechNodes=new Map()
function clearSpeech(){
 for(const {node} of speechNodes.values())node.remove()
 speechNodes.clear()
}
function drawSpeech(actors){
 const latest=new Map(),now=Date.now()+offset
 for(const m of s.chat){
  if(m.area===9&&m.sender&&now-m.at<7000)latest.set(m.sender,m)
 }
 const photos=new Map(),fx=s.fx||[]
 if(fx.length)for(const v of actors){const p=squarePlay.photo(fx,v.id,now,motionPreference?.matches);if(p)photos.set(v.id,p)}
 const visible=actors.filter(v=>latest.has(v.id)||photos.has(v.id))
 for(const [id,bubble] of speechNodes){
  if(!visible.some(v=>v.id===id)){bubble.node.remove();speechNodes.delete(id)}
 }
 if(!visible.length)return
 const layer=$('speech'),w=layer.clientWidth,h=layer.clientHeight
 const placed=[]
 for(const v of visible){
  const m=latest.get(v.id)||{msg:''},photo=photos.get(v.id)
  let entry=speechNodes.get(v.id)
  if(!entry){
   const node=document.createElement('div'),text=document.createElement('span')
   node.className='bubble'+(v.id===s.me.id?' mine':'')
   node.append(text);layer.append(node)
   entry={node,text}
   speechNodes.set(v.id,entry)
  }
  if(entry.message!==m.msg){
   if(m.look?.length||townUI.hasFace(m.msg))townUI.chatText(entry.text,m.msg,m.look||[])
   else{entry.text.removeAttribute?.('style');entry.text.className='';entry.text.textContent=m.msg}
   entry.message=m.msg
  }
  // A selfie hangs in the same bubble, above whatever is being said.
  if(!photo&&entry.photo){entry.photo.remove();entry.photo=entry.shot=null;entry.node.classList.remove('photo')}
  else if(photo&&entry.shot!==photo.id+'/'+photo.shot){
   if(!entry.photo){entry.photo=document.createElement('canvas');entry.photo.setAttribute('role','img');entry.photo.setAttribute('aria-label','Ảnh selfie của '+v.name);entry.node.prepend(entry.photo);entry.node.classList.add('photo')}
   const sky=skyNow()
   if(squarePlay.drawPhoto(entry.photo,v,photo.shot,sky.look,sky.dark>.5))entry.shot=photo.id+'/'+photo.shot
  }
  const {node}=entry
  const width=node.offsetWidth,height=node.offsetHeight
  const x=w*v.x/world().width,top=h*(v.y-58-(v.strikes?18:0)-(v.title?14:0)-Math.round(40*((v.size||1)-1))-rideLift(v))/world().height-height-10
  const left=clamp(x-width/2,3,w-width-3)
  let y=top
  for(let i=0;i<placed.length;i++){
   const overlaps=placed.filter(b=>b.right+4>left&&b.left<left+width+4&&b.bottom+4>y&&b.y<y+height+10)
   if(!overlaps.length)break
   y=Math.min(...overlaps.map(b=>b.y))-height-12
  }
  y=Math.max(3,y)
  placed.push({left,right:left+width,y,bottom:y+height})
  node.style.left=Math.round(left)+'px'
  node.style.top=Math.round(y)+'px'
  node.style.setProperty('--tip',clamp(x-left,11,width-11)+'px')
 }
}
