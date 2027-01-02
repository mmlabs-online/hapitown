// The square's own objects and the four close-up games played at them.
// The sandpit lies flat. The others stand up, so residents can walk behind them.
const standing=['well','tree','bin','booth','music']
function drawStanding(key){
 const {x,y}=propArt.spots[key]
 // Leaves turn see-through while the player is behind them.
 const behind=!s.me.hidden&&pos.y<y&&pos.y>y-190&&Math.abs(pos.x-x)<(key==='tree'?76:64)
 c.save()
 if(behind)c.globalAlpha=.55
 propArt.put(c,key)
 c.restore()
}
function drawYardObjects(){propArt.put(c,'sand')}
// The stage is only for short events. Holidays and their guests last for days, so they leave it closed.
function stageState(){
 return s.live?{snow:weatherNow()==='snow',party:s.party,meeting:s.meeting}:{}
}
// Scenery is named without a board behind the words. The GM may hide these names.
const sceneNames=()=>s.cfg?.sceneNames!==0
function drawYardSigns(){
 centerSigns()
 plainTag(1256,32,'Vé số')
 plainTag(1120,38,'Nhạc')
 if(!sceneNames())return
 plainTag(1500,552,'Cây phượng')
 plainTag(1150,710,'Thùng rác')
 plainTag(1330,734,'Hố cát')
}
let yardSession=0,busyTask=false,yardTimer,yardScene=null,yardJob=null
function stopYard(){
 yardSession++
 window.clearTimeout?.(yardTimer)
 if(busyTask)api('cancelTask')
 busyTask=false
 yardScene=yardJob=null
}
const yardVisible=session=>session===yardSession&&box.open&&mode==='yard'
const serverNow=()=>Date.now()+offset
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t)

// Shared pieces of scenery, 240 by 135 pixels shown at double size.
function yardBackdrop(key,floor){
 return propArt.cached('back:'+key,240,135,p=>{
  const {disc,dice}=propArt,rnd=dice(41)
  p(0,0,240,135,'#9fdcdc');p(0,26,240,20,'#bce8dc')
  for(const [x,y,w] of [[18,12,34],[96,8,26],[178,15,40]]){p(x,y,w,4,'#fff7df');p(x+6,y-3,w-14,4,'#fff7df')}
  // Roofs of the street behind the hedge.
  for(const [x,w,col] of [[6,58,'#c94a34'],[84,66,'#d9643c'],[172,60,'#b9402f']]){
   for(let i=0;i<8;i++)p(x+8-i,30+i,w-16+i*2,1,i%2?col:'#e98a55')
   p(x+3,38,w-6,12,'#f6e2b0');for(let i=0;i<4;i++)p(x+9+i*(w-20)/4,41,6,6,'#5d93a8')
  }
  for(let i=0;i<22;i++)disc(p,i*11+3,52,8,8,'#1f6a4a')
  for(let i=0;i<22;i++)disc(p,i*11+2,50,7,6,i%2?'#338a4a':'#3f9a50')
  for(let i=0;i<60;i++)p(rnd(238),45+rnd(12),2,1,i%5?'#8fcf5a':'#e8432f')
  p(0,58,240,77,'#e0ad74')
  if(floor==='grass'){
   p(0,58,240,77,'#7ab552')
   for(let i=0;i<170;i++)p(rnd(238),60+rnd(74),2,1,i%2?'#5f9a45':'#a3d267')
  }else for(let i=0;i<7;i++)for(let x=-(i%2)*14;x<240;x+=28)p(x,59+i*11,27,10,i%3?'#edbf84':'#e8b577')
 })
}
function drawYard(){
 const g=$('closeView')?.getContext('2d')
 if(!g||!yardScene)return
 g.setTransform?.(2,0,0,2,0,0)
 g.imageSmoothingEnabled=false
 yardScene.paint(propArt.pen(g),g,performance.now())
}
function runYard(session){
 if(!yardVisible(session))return
 if(yardScene?.center&&!s.me.well&&!s.me.seasonRound&&!yardScene.awaiting&&
   (yardScene.center!==centerKey()||yardScene.day!==eventDay()))return openYard(centerTarget())
 drawYard()
 window.clearTimeout?.(yardTimer)
 // Games need every frame. A quiet scene only sways a few times a second.
 if(yardScene.playing||performance.now()<yardScene.busy)requestAnimationFrame(()=>runYard(session))
 else if(!motionPreference?.matches)yardTimer=window.setTimeout?.(()=>runYard(session),120)
}
function yardText(g,text,x,y,size,color='#fff6dc',edge='#3b2430',max){
 g.font='bold '+size+'px system-ui, sans-serif';g.textAlign='center'
 if(edge){g.fillStyle=edge;for(const [a,b] of [[-.6,0],[.6,0],[0,-.6],[0,.7]])g.fillText(text,x+a,y+b,max)}
 g.fillStyle=color;g.fillText(text,x,y,max)
}
// The find jumps out of its hiding place and stays there, shining.
function yardFind(p,g,now){
 const find=yardScene.find
 if(!find)return
 const t=ease((now-find.at)/500),y=find.y-26*t
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4+now/900
  p(find.x+Math.cos(a)*19*t,y+Math.sin(a)*15*t,2,2,i%2?'#ffe27a':'#fff8d8')
 }
 paintItem(g,find.item,find.x-14,y-14,28,find.grade||0)
}

function openYard(t){
 const session=++yardSession
 mode='yard'
 busyTask=false
 yardJob=null
 $('title').textContent=t.label
 content.innerHTML='<canvas id="closeView" width="480" height="270" tabindex="0"></canvas><div id="yardHud"></div><div id="yardPrize" role="status"></div><div id="yardDesk"><div id="yardActions"></div></div>'
 const view=$('closeView'),actions=$('yardActions')
 note.textContent=''
 const at=e=>[e.offsetX/view.clientWidth*(yardScene?.wide||240),e.offsetY/view.clientHeight*(yardScene?.wide?yardScene.wide*9/16:yardScene?.height||135)]
 view.onpointermove=e=>yardScene?.move?.(...at(e))
 view.onpointerdown=e=>{e.preventDefault();view.focus();yardScene?.press?.(...at(e))}
 view.onpointerleave=()=>yardScene?.leave?.()
 const desk={
  session,actions,
  hud(...parts){
   $('yardHud').replaceChildren(...parts.filter(Boolean).map(text=>{
    const chip=document.createElement('span')
    chip.textContent=text
    return chip
   }))
  },
  button(label,click,cls=''){
   const btn=document.createElement('button')
   btn.type='button';btn.textContent=label;btn.className=cls;btn.onclick=click
   actions.append(btn)
   return btn
  },
  prize(text,item,grade,good=true){
   const line=$('yardPrize'),msg=document.createElement('strong')
   line.replaceChildren()
   line.className=text?good?'good':'dull':''
   if(!text)return line
   if(item)line.append(itemIcon(item,36,grade||0))
   msg.textContent=text
   line.append(msg)
   return line
  },
  // Starts a turn. The answer carries everything the browser needs to play it.
  async begin(task,data={}){
   if(busyTask)return
   busyTask=true
   desk.prize('')
   note.textContent=''
   actions.hidden=true
   const result=await api('beginTask',{task,...data})
   if(!yardVisible(session))return
   if(!result?.job?.id){busyTask=false;actions.hidden=false;return}
   yardJob=result.job
   view.focus?.()
   return yardJob
  },
  async finish(data={}){
   const job=yardJob,wait=job.end-serverNow()+60
   if(wait>0)await new Promise(done=>window.setTimeout(done,wait))
   if(!yardVisible(session)||yardJob!==job)return
   let done
   // A dropped connection should not cost the turn, so the same result is sent again.
   for(let n=0;n<3&&!done;n++){
    if(n)await new Promise(next=>window.setTimeout(next,900))
    if(!yardVisible(session))return
    done=await api('finishTask',{job:job.id,...data})
   }
   if(!yardVisible(session))return
   busyTask=false
   yardJob=null
   actions.hidden=false
   if(!done)return
   note.textContent=''
   const end=done.job||{}
   return {text:done.feedback,item:end.item||done.reward,grade:end.grade,amount:end.amount,score:end.score}
  }
 }
 view.onkeydown=e=>{
  if(yardScene?.key?.(e.code)){e.preventDefault();e.stopPropagation?.()}
 }
 ;({tree:openTree,bin:openBin,sand:openSand,well:openCenter})[t.id](desk)
 // The sandpit needs a taller stage.
 if(yardScene.wide){view.width=yardScene.wide*2;view.height=yardScene.wide*9/8}
 if(yardScene.height){view.height=yardScene.height*2;view.className='tallStage'}
 if(!box.open)box.showModal()
 runYard(session)
}
// Residents can leave things here for the next person who looks.
function tossButton(desk,t,label){
 if(s.live)desk.button(label,()=>{if(!busyTask)townUI.show('toss',t)})
}

// Art of the three close-up games, drawn at half size on the stage of 240 units.
const yardArt=Object.fromEntries(['tree-back','tree-front','tree-trunk','tree-bits','bin-back','bin-cans','bin-junk','dig-back-tall','dig-tiles','dig-tiles-small'].map(k=>[k,scenery('assets/retro/'+k+'.png')]))
function yardPicture(g,p,key,h,y=0,plain='#8fc15f'){
 if(yardArt[key]?.naturalWidth)g.drawImage(yardArt[key],0,y,240,h)
 else p(0,y,240,h,plain)
}
// One tile of a sheet, its size given in sheet pixels.
function yardTile(g,key,w,h,i,x,y,k=.5){
 const sheet=yardArt[key]
 if(!sheet?.naturalWidth)return
 const cols=Math.floor(sheet.naturalWidth/w)
 g.drawImage(sheet,i%cols*w,Math.floor(i/cols)*h,w,h,x,y,w*k,h*k)
}
function openTree(desk){
 const {one,two,lanes,fall,points}=yardGames.petals
 const still=()=>motionPreference?.matches
 const bit=(g,i,x,y)=>yardTile(g,'tree-bits',40,40,i,x-10,y-10)
 const first={flower:0,gold:2,worm:4},laneX=i=>(i+.5)*240/lanes
 const mouth=78
 const scene=yardScene={
  // Idle: the trunk with everybody's carvings.
  paint(p,g,now){
   if(this.catching)return this.game(p,g,now)
   yardPicture(g,p,'tree-trunk',135)
   const t=this.job?Math.min(1,(now-this.job.at)/this.job.ms):0
   if(this.job?.key==='hide'){
    // Walks in from the left and disappears behind the trunk.
    g.save();g.beginPath();g.rect(0,0,58,135);g.clip()
    figure(g,{...s.me,facing:2,stride:Math.round(Math.sin(now/70)*2)},10+80*ease(t),130,46)
    g.restore()
   }
   if(!still())for(let i=0;i<7;i++){
    const y=(now/28+i*41)%150-6,x=(i*37+18)%236+Math.sin(now/500+i)*6
    if(x<66||x>174)yardTile(g,'tree-bits',40,40,Math.floor(now/300+i)%2,x-6,y-6,.3)
   }
   const lines=s.writing.slice(0,5)
   const fresh=this.job?.key==='write'?[{text:this.job.text.slice(0,Math.ceil(this.job.text.length*t)),name:s.me.name}]:[]
   ;[...fresh,...lines].slice(0,5).forEach((line,i)=>{
    yardText(g,line.text||' ',120,45+i*17,7.5,'#5a2f1c',null,72)
    yardText(g,line.name,120,51.5+i*17,4.8,'#8a5230',null,60)
   })
   if(!lines.length&&!fresh.length)yardText(g,'Chưa ai khắc gì',120,80,7,'#8a5230',null,72)
   if(fresh.length){const x=88+t*62;p(x,40,2,9,'#d8dee8');p(x-1,31,4,9,'#3b2430');p(x,32,2,7,'#c94a34')}
  },
  game(p,g,now){
   const t=now-this.start,got=yardGames.catchPetals(this.drops,this.moves,t)
   yardPicture(g,p,'tree-back',135)
   if(!still())for(let i=0;i<9;i++){const y=(now/45+i*31)%120,x=(i*53+now/60)%240;p(x,20+y,2,1,'#f2705a')}
   // The runner holds the hat up high.
   const goal=laneX(this.lane),step=goal-this.x
   this.x+=step*.3
   const x=Math.round(this.x),running=Math.abs(step)>1.5
   p(x-13,120,26,3,'#3b243055')
   figure(g,{...s.me,facing:!running?0:step<0?1:2,stride:running?Math.round(Math.sin(now/55)*2):0},x,122,38)
   const last=got.caught.at(-1),fresh=last===undefined?1e9:t-yardGames.land(this.drops[last])
   const dip=fresh<160?Math.sin(fresh/160*Math.PI)*3:0
   bit(g,6,x,mouth+3+dip)
   this.drops.forEach((d,i)=>{
    const part=(t-d.at)/fall[d.kind]
    if(part<0||part>1.35||part>=1&&got.caught.includes(i))return
    const worm=d.kind==='worm',sway=worm?0:Math.sin(part*8+i)*6*Math.max(0,1-part)
    const px=laneX(d.lane)+sway,py=18+part*(mouth-18)
    if(worm)p(px,10,1,Math.max(0,py-18),'#f4f0dc')
    bit(g,first[d.kind]+Math.floor(now/160+i)%2,px,py)
   })
   yardPicture(g,p,'tree-front',30,0,'#2f7a45')
   for(const i of got.caught){
    const d=this.drops[i],age=t-yardGames.land(d),n=points[d.kind]
    if(age>650)continue
    if(n>0&&age<260)bit(g,7,laneX(d.lane),mouth-4)
    yardText(g,(n>0?'+':'−')+Math.abs(n),laneX(d.lane)+14,mouth-4-age/35,n>1?12:9,n>0?'#fff2a8':'#ffb0a0')
   }
   // The marks on the bar show where a stamp begins.
   const bar=150*Math.min(1,got.score/20)
   p(44,123,152,10,'#3b2430');p(45,124,150,8,'#7c4a30');p(45,124,bar,8,'#ffc933');p(45,124,bar,1,'#fff2a8')
   for(const [n,text] of [[one,'1 tem'],[two,'2 tem']]){
    p(45+150*n/20-1,123,1,10,'#3b2430')
    yardText(g,text,45+150*n/20+14,130.4,6)
   }
   yardText(g,String(got.score),30,132,12,'#fff2a8')
   yardText(g,Math.max(0,Math.ceil((tasks.catch[2]-t)/1000))+'s',212,132,9)
   if(t<1500)yardText(g,'Hứng hoa, né sâu!',120,62,12)
   if(this.shown!==got.score){this.shown=got.score;score()}
  },
  steer(lane){
   if(!this.playing)return
   lane=clamp(lane,0,lanes-1)
   if(lane===this.lane)return
   this.lane=lane
   if(this.moves.length<390)this.moves.push([Math.round(performance.now()-this.start),lane])
  },
  move(x){this.steer(Math.floor(x/240*lanes))},
  press(x){this.move(x)},
  key(code){
   const step={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[code]
   if(!step||!this.playing)return false
   this.steer(this.lane+step)
   return true
  }
 }
 const score=()=>desk.hud('Hoa đỏ +1','Hoa vàng +3, rơi nhanh','Sâu −2')
 function idle(){
  desk.hud(s.live&&'Lượt có quà hôm nay · còn '+s.petalTurns,s.petals&&'Kỷ lục hôm nay · '+s.petals.name+' '+s.petals.score+' điểm',one+' điểm 1 tem · '+two+' điểm 2 tem')
 }
 const input=document.createElement('input')
 input.placeholder='Khắc gì lên thân cây?'
 input.maxLength=24
 input.setAttribute('aria-label','Lời nhắn khắc lên cây')
 input.onkeydown=e=>{if(e.key==='Enter')carve()}
 async function timed(key,data){
  const job=await desk.begin(key,data)
  if(!job)return
  scene.job={key,at:performance.now(),ms:tasks[key][2],text:data?.text}
  scene.playing=true
  runYard(desk.session)
  const end=await desk.finish()
  scene.job=null;scene.playing=false
  return end
 }
 async function carve(){
  const text=input.value.trim()
  if(!text){note.textContent='Nhập lời nhắn trước khi khắc.';input.focus?.();return}
  const end=await timed('write',{text})
  if(end){input.value='';desk.prize(end.text)}
 }
 desk.button('Hứng hoa phượng',async()=>{
  const job=await desk.begin('catch')
  if(!job)return
  Object.assign(scene,{catching:true,playing:true,drops:job.drops,moves:[],lane:2,x:120,shown:0,start:performance.now()})
  score()
  runYard(desk.session)
  await new Promise(done=>window.setTimeout(done,tasks.catch[2]))
  if(!yardVisible(desk.session))return
  scene.playing=false
  const end=await desk.finish({moves:scene.moves})
  scene.catching=false
  if(end){desk.prize(end.text,end.item,0,end.score>=one);idle()}
 },'yardMain')
 desk.button('Trốn sau cây',async()=>{if(await timed('hide'))box.close()})
 const carving=document.createElement('div')
 carving.className='yardCarve'
 const send=document.createElement('button')
 send.type='button';send.textContent='Khắc';send.onclick=carve
 carving.append(input);carving.append(send)
 desk.actions.append(carving)
 idle()
}

function openBin(desk){
 const {bins,rubbish,need,pieces}=yardGames,junk=Object.keys(rubbish)
 const still=()=>motionPreference?.matches
 const place=i=>({x:28+i*66,y:69}),belt=53
 const item=(g,k,x,y,size=30)=>yardTile(g,'bin-junk',40,40,junk.indexOf(k),x-size/2,y-size,size/40)
 const scene=yardScene={
  paint(p,g,now){
   yardPicture(g,p,'bin-back',135,0,'#d9b98a')
   const fly=this.fly
   for(let i=0;i<3;i++){
    const {x,y}=place(i),open=this.playing&&(this.over===i||fly?.to===i)
    const hit=fly?.to===i&&now-fly.at>300?Math.sin(Math.min(1,(now-fly.at-300)/160)*Math.PI)*2:0
    p(x+3,130,46,3,'#3b243044')
    yardTile(g,'bin-cans',104,128,i*2+(open?1:0),x,y+hit)
    yardText(g,i+1+' · '+bins[i],x+26,y+6,7.5)
   }
   // The belt runs while a turn is on.
   if(this.playing&&!still())for(let i=0;i<13;i++)p((i*20+now/40)%256-10,55,5,1,'#fff6dc55')
   if(!this.playing&&!this.find)yardTile(g,'bin-junk',40,40,18+(now%3400<500?1:0),104,belt-30,.75)
   if(this.playing){
    this.answers.forEach((a,i)=>{
     const good=a===rubbish[this.queue[i]][1]
     p(6+i*9,5,7,7,'#3b2430');p(7+i*9,6,5,5,good?'#7fd48a':'#e8604a')
    })
    for(let i=this.answers.length+(fly?1:0);i<this.queue.length;i++){p(6+i*9,5,7,7,'#3b2430');p(7+i*9,6,5,5,'#f3dcae')}
    const n=this.answers.length,k=this.queue[n]
    if(fly){
     const t=ease((now-fly.at)/320),end=place(fly.to),good=fly.to===fly.right
     if(t<1)item(g,fly.k,fly.x+(end.x+26-fly.x)*t,belt+(end.y+22-belt)*t-Math.sin(t*Math.PI)*20,30-14*t)
     if(good)yardText(g,this.streak>1?'Chuỗi '+this.streak+'!':'Đúng rồi!',end.x+26,63,8,'#c9f7a8')
     else yardText(g,rubbish[fly.k][0]+' là '+bins[fly.right].toLowerCase(),120,64,9,'#ffd0c0')
    }else if(this.lost){
     const t=(now-this.lost.at)/500
     item(g,this.lost.k,250+t*20,belt)
     yardText(g,'Trôi mất rồi!',196,64,8,'#ffd0c0')
    }else if(k){
     const x=this.rideX(now)
     item(g,k,x,belt+(still()?0:Math.sin(now/90)*.5))
     yardText(g,rubbish[k][0],clamp(x,34,206),64,8)
     if(now-this.from>yardGames.ride(n))this.miss()
    }
   }
   yardFind(p,g,now)
  },
  rideX(now){return -12+(now-this.from)/yardGames.ride(this.answers.length)*264},
  at(x,y){for(let i=0;i<3;i++){const b=place(i);if(x>=b.x-6&&x<b.x+59&&y>b.y-6)return i}return -1},
  move(x,y){this.over=this.at(x,y)},
  leave(){this.over=-1},
  press(x,y){const i=this.at(x,y);if(i>=0)this.sort(i)},
  key(code){
   const i=['1','2','3'].findIndex(n=>code==='Digit'+n||code==='Numpad'+n)
   if(i<0||!this.playing)return false
   this.sort(i)
   return true
  },
  next(answer,ms){
   window.setTimeout(()=>{
    if(!yardVisible(desk.session)||yardScene!==this)return
    this.fly=this.lost=null
    this.answers.push(answer)
    this.from=performance.now()
    count()
    if(this.answers.length===this.queue.length)close()
   },ms)
  },
  sort(i){
   if(!this.playing||this.fly||this.lost||this.answers.length>=this.queue.length)return
   const now=performance.now(),k=this.queue[this.answers.length],right=rubbish[k][1]
   this.streak=i===right?(this.streak||0)+1:0
   this.fly={k,to:i,right,x:Math.max(8,this.rideX(now)),at:now}
   this.next(i,i===right?480:1100)
  },
  miss(){
   this.streak=0
   this.lost={k:this.queue[this.answers.length],at:performance.now()}
   this.next(-1,600)
  }
 }
 const count=()=>desk.hud('Món '+Math.min(pieces,scene.answers.length+1)+'/'+pieces,'Đúng '+scene.answers.filter((a,i)=>a===rubbish[scene.queue[i]][1]).length,'Cần đúng '+need)
 const idle=()=>desk.hud(s.turns&&'Lượt có quà hôm nay · còn '+s.turns.search,'Bỏ đúng thùng '+need+'/'+pieces+' món','Bấm thùng hoặc phím 1, 2, 3')
 async function close(){
  scene.playing=false
  desk.hud('Đang lục đáy thùng…')
  const end=await desk.finish({answers:scene.answers})
  if(!end)return idle()
  if(end.item)scene.find={item:end.item,grade:end.grade,x:120,y:58,at:performance.now()}
  desk.prize(end.text,end.item,end.grade,!!end.item)
  idle()
 }
 desk.button('Phân loại rác',async()=>{
  const job=await desk.begin('search')
  if(!job)return
  Object.assign(scene,{playing:true,queue:job.pieces,answers:[],fly:null,lost:null,find:null,over:-1,streak:0,from:performance.now()})
  count()
  runYard(desk.session)
 },'yardMain')
 if(!s.live)desk.button('Vứt một món rác',async()=>{
  const job=await desk.begin('discard'),end=job&&await desk.finish()
  if(end)desk.prize(end.text)
 })
 tossButton(desk,'bin','Ném đồ vào thùng')
 idle()
}

function openSand(desk){
 const {shovels}=yardGames
 const still=()=>motionPreference?.matches
 // The sand is 200 by 179 units from (20, 34). Large boards have their own small tiles.
 let n,cw,ch,left,top,small
 const lay=size=>{
  n=size;small=n>8
  ;[cw,ch]=n>10?[18,16]:n>8?[22,19]:n>6?[28,25]:[36,32]
  left=120-n*cw/2;top=123.5-n*ch/2
 }
 lay(yardGames.board(s.cfg?.digLevel??2))
 const corner=i=>[left+i%n*cw,top+Math.floor(i/n)*ch]
 // Large tiles 56 x 48, small ones 36 x 32, both centred in their cell.
 const large=(g,i,x,y)=>yardTile(g,'dig-tiles',56,48,i,x+cw/2-14,y+ch/2-12)
 const tile=(g,big,little,x,y)=>small?yardTile(g,'dig-tiles-small',36,32,little,x+cw/2-9,y+ch/2-8):large(g,big,x,y)
 const tint=['','#ff8a70','#ffb84d','#ffe27a','#a9e07f','#8fd6ff']
 const scene=yardScene={
  height:220,
  // flat: when the sand of a place sinks, because nothing can be under it.
  cursor:-1,holes:[],flat:{},wave:null,ring:null,
  paint(p,g,now){
   yardPicture(g,p,'dig-back-tall',220,0,'#f7d68f')
   const end=this.holes.at(-1),over=this.dug&&!this.playing,won=over&&end&&!end[1]
   for(let i=0;i<shovels&&!won;i++)yardTile(g,'dig-tiles',56,48,i<shovels-this.holes.length?18:19,120+(i-2)*20-14,2.5)
   if(won)for(let i=0;i<3;i++){
    const t=still()?1:ease((now-this.over-i*180)/260)
    yardTile(g,'dig-tiles',56,48,i<yardGames.digStars(this.holes.length)?20:21,120+(i-1)*26-14,2.5-(1-t)*8)
   }
   const holes=new Map(this.holes),numbers=[]
   for(let i=0;i<n*n;i++){
    const [x,y]=corner(i)
    if(holes.has(i)){
     const away=holes.get(i)
     tile(g,away?6:7,away?6:7,x,y)
     if(away)numbers.push([away,x+cw/2,y+ch/2])
     continue
    }
    if(over&&this.spot===i){tile(g,8,8,x,y);continue}
    // A ring runs out from the last hole and the sand close to it sinks.
    const late=this.wave?now-this.wave.at-yardGames.distance(this.wave.cell,i,n)*90:1e9
    const lift=!still()&&late>0&&late<200?Math.sin(late/200*Math.PI)*2.5:0
    if(this.flat[i]!==undefined&&(still()||now>=this.flat[i])){tile(g,4+i%2,4+i%2,x,y-lift);continue}
    const hover=this.playing&&this.cursor===i&&!this.swing,look=(i*5+Math.floor(i/n)*3)%4
    tile(g,look,look,x,y-lift-(hover?1.5:0))
    if(hover)this.frame(p,x,y,cw,ch,'#fffbe0')
   }
   // Pointing at a number shows how far it reaches.
   if(this.playing&&holes.get(this.ring)){
    const away=holes.get(this.ring),col=this.ring%n,row=Math.floor(this.ring/n)
    for(let i=0;i<n*n;i++)if(yardGames.distance(this.ring,i,n)===away&&!holes.has(i)&&this.flat[i]===undefined){
     const [x,y]=corner(i)
     p(x+1,y+1,cw-2,ch-2,'#fff7c04d')
    }
    const [x,y]=corner(row*n+col)
    this.frame(p,x,y,cw,ch,'#ffe27a')
   }
   for(const [away,x,y] of numbers)yardText(g,String(away),x,y+(small?3.4:4.5),small?10:13,tint[Math.min(away,5)])
   if(this.playing&&!this.swing&&this.cursor>=0&&!holes.has(this.cursor)){
    const [x,y]=corner(this.cursor)
    large(g,16,x+7,y-14+(still()?0:Math.sin(now/200)))
   }
   if(this.swing){
    const [x,y]=corner(this.swing.cell),t=clamp((now-this.swing.at)/420,0,.999)
    large(g,17,x+4,y-12+Math.abs(Math.cos(t*Math.PI*2))*7)
    tile(g,12+Math.floor(t*4),9+Math.floor(t*4),x,y-3)
   }
   if(!this.dug){p(70,113,100,22,'#3b2430');p(71,114,98,20,'#a4623a');p(72,115,96,1,'#d08a50');yardText(g,'Chạm để đào',120,128,12)}
   yardFind(p,g,now)
  },
  frame(p,x,y,w,h,color){
   for(const [a,b,c,d] of [[1,1,5,1],[1,1,1,5],[w-6,1,5,1],[w-2,1,1,5],[1,h-2,5,1],[1,h-6,1,5],[w-6,h-2,5,1],[w-2,h-6,1,5]])p(x+a,y+b,c,d,color)
  },
  at(x,y){const a=Math.floor((x-left)/cw),b=Math.floor((y-top)/ch);return a>=0&&a<n&&b>=0&&b<n?b*n+a:-1},
  move(x,y){
   this.cursor=this.at(x,y)
   if(this.holes.some(h=>h[0]===this.cursor))this.ring=this.cursor
   else this.ring=null
  },
  leave(){this.cursor=-1},
  press(x,y){
   // Not at once after a turn, or a late tap would wipe the prize.
   if(!this.playing)return performance.now()>(this.over||0)+2500&&start()
   this.move(x,y);this.dig()
  },
  key(code){
   if(!this.playing)return false
   if(['Enter','Space','KeyE'].includes(code)){this.dig();return true}
   const step={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[code]
   if(!step)return false
   const from=this.cursor<0?Math.floor(n*n/2):this.cursor
   this.cursor=clamp(from%n+step[0],0,n-1)+clamp(Math.floor(from/n)+step[1],0,n-1)*n
   this.ring=this.holes.some(h=>h[0]===this.cursor)?this.cursor:null
   return true
  },
  async dig(){
   const cell=this.cursor
   if(!this.playing||this.swing||cell<0||this.holes.some(h=>h[0]===cell))return
   // Saves a shovel after a slip of the finger.
   if(this.flat[cell]!==undefined)return count('Cát ở đây đã xẹp, bên dưới không có gì.')
   this.swing={cell,at:performance.now()}
   const [reply]=await Promise.all([api('digCell',{job:yardJob.id,cell}),new Promise(done=>window.setTimeout(done,420))])
   if(!yardVisible(desk.session)||yardScene!==this)return
   this.swing=null
   if(!reply?.job?.holes)return
   this.holes=reply.job.holes
   this.spot=reply.job.spot
   const at=performance.now()
   this.wave={cell,at}
   for(const i of yardGames.sunken(this.holes,n))this.flat[i]??=at+yardGames.distance(cell,i,n)*90+100
   count()
   if(reply.job.done)close()
  }
 }
 const count=hint=>{
  const last=scene.holes.at(-1)
  desk.hud(
   'Xẻng còn '+(shovels-scene.holes.length),
   hint||(!last?'Chọn một ụ cát bất kỳ':last[1]?last[1]===1?'Sát bên rồi!':'Món đồ cách hố vừa đào '+last[1]+' ô, tính cả đường chéo':'Trúng rồi!'),
   last?.[1]&&'Chỉ vào con số để xem các ô cách nó')
 }
 const idle=()=>desk.hud(s.turns&&'Lượt có quà hôm nay · còn '+s.turns.dig,'Bàn '+n+' × '+n+' · '+shovels+' nhát xẻng','Con số cho biết món đồ cách bao nhiêu ô')
 async function close(){
  const [x,y]=corner(scene.holes.at(-1)[0])
  scene.playing=false
  scene.over=performance.now()
  scene.busy=scene.over+2500
  // Keeps the picture moving while the stars land.
  runYard(desk.session)
  const end=await desk.finish()
  if(!end)return idle()
  if(end.item)scene.find={item:end.item,grade:end.grade,x:x+cw/2,y:y+ch/2,at:performance.now()}
  scene.busy=performance.now()+900
  runYard(desk.session)
  desk.prize(end.text,end.item,end.grade,!!end.item)
  idle()
 }
 async function start(){
  const job=await desk.begin('dig')
  if(!job)return
  lay(job.size)
  Object.assign(scene,{playing:true,dug:true,holes:[],flat:{},wave:null,ring:null,spot:undefined,swing:null,find:null,cursor:-1})
  count()
  runYard(desk.session)
 }
 desk.button('Đào cát',start,'yardMain')
 tossButton(desk,'sand','Vùi đồ xuống cát')
 idle()
}

const eventDay=()=>townSeasons.dayOf(gameNow())+'/'+(s.show?.start||'')
function centerKey(){
 return s.live?townSeasons.center(gameNow(),s.show):'well'
}
const centerScene=()=>s.live?townSeasons.scene(gameNow(),s.show):null
function centerLabel(key){
 const scene=centerScene()
 if(scene&&(!key||key===centerKey()))return scene.label
 return townSeasons.sites[key||centerKey()].join(' · ')
}
function centerTarget(){
 const site=yardObjects.find(o=>o.id==='well'),[w,h]=centerSize()
 // Keep the original anchor identity for click-to-walk and keyboard interaction.
 return Object.assign(site,{label:centerLabel(),w,h:h/2+plinth.ry/2,y:plinth.y+plinth.ry-h/2})
}
// Half the width and the height above the middle of the plinth, in world units.
const centerSize=()=>centerIso.size(centerScene()?.art||'fountain')
function centerSigns(){
 if(centerScene()?.art==='newyear'&&!motionPreference?.matches)propArt.fireworks(c,plinth.x,plinth.y+34,Date.now()+offset)
 // Below the plinth the names cover neither the scene nor the neighbours behind it.
 const top=plinth.y+plinth.ry+26
 if(sceneNames())plainTag(plinth.x,top,centerLabel())
 if(!s.live)return
 // A present hops over the scene while one is waiting. Words would run into names and decorations around the plinth.
 if(!townSeasons.today(gameNow(),s.show).some(e=>s.me.festivals?.[e.name]!==e.start))return
 const hop=motionPreference?.matches?0:Math.round(Math.abs(Math.sin(performance.now()/420))*5)
 centerIso.present(c,plinth.x,plinth.y-centerSize()[1]-8-hop)
}
function openCenter(desk){
 const key=s.me.well?'well':s.me.seasonRound?.end>serverNow()?s.me.seasonRound.key:centerKey()
 $('title').textContent=centerLabel(key)
 if(key==='well')openWell(desk)
 else openSeason(desk,key)
 yardScene.center=key
 yardScene.day=eventDay()
 if(!s.live)return
 for(const event of townSeasons.today(gameNow(),s.show)){
  const claimed=s.me.festivals?.[event.name]===event.start
  const label=event.icon+' '+event.name+' · '
  const btn=desk.button(label+(claimed?'Đã nhận quà':event.action),async()=>{
   btn.disabled=true
   const response=await api('festival',{start:event.start})
   if(!yardVisible(desk.session))return
   if(!response){btn.disabled=false;return}
   btn.textContent=label+'Đã nhận quà'
   desk.prize(response.feedback,event.item)
  },'yardMain')
  btn.disabled=claimed
 }
}
// The moves of the running round outlive the window, so it can be closed and opened again.
let centerRun=null
function openSeason(desk,key){
 const C=townCenter,T=C.games[key].time
 let sending=false,result=null,aim=[160,90]
 const art=centerScene()?.art
 const current=()=>s.me.seasonRound?.key===key&&s.me.seasonRound.end>serverNow()?s.me.seasonRound:null
 const run=()=>{
  const round=current()
  if(round&&centerRun?.id!==round.id)centerRun={id:round.id,log:[]}
  return round
 }
 const clock=round=>Math.round(serverNow()-round.start)
 const btn=desk.button('',()=>begin(),'yardMain')
 function refresh(){
  const round=current()
  btn.hidden=!!round
  btn.textContent=(result?'Chơi lượt nữa · ':'Bắt đầu · ')+centerArt.theme(key,art).title
  btn.disabled=sending||!s.turns.well
  desk.hud('Còn '+s.turns.well+' lượt hôm nay','Mỗi sao +'+(s.cfg.centerStar+townLandmark.bonus(s.landmarks,'star'))+' tem')
 }
 async function begin(){
  if(sending||current())return
  if(!s.turns.well)return desk.prize('Đã hết lượt chơi giữa sân hôm nay.',null,0,false)
  if(centerKey()!==key)return openYard(centerTarget())
  sending=true;btn.disabled=true;desk.prize('')
  const reply=await api('seasonStart',{key})
  sending=false
  if(!yardVisible(desk.session))return
  result=null
  refresh()
  $('closeView').focus?.()
  return reply
 }
 function add(...move){
  const round=run()
  if(!round||sending)return
  const ms=clock(round)
  if(ms<0||ms>=T||C.over(key,round.seed,centerRun.log,ms))return
  if(centerRun.log.length<300)centerRun.log.push([ms,...move])
 }
 async function finish(round){
  sending=true
  let reply
  // A dropped connection should not cost the turn, so the same result is sent again.
  for(let n=0;n<3&&!reply;n++){
   if(n)await new Promise(next=>window.setTimeout(next,900))
   reply=await api('seasonPlay',{id:round.id,log:centerRun.log})
  }
  sending=false
  if(!yardVisible(desk.session))return
  if(reply?.center)result={...reply.center,at:performance.now()}
  refresh()
 }
 yardScene={
  playing:true,wide:C.view.w,
  move(x,y){aim=[x,y]},
  press(x,y){
   aim=[x,y]
   if(!run()){if(!result||performance.now()-result.at>1200)begin();return}
   if(key==='mai'){
    const i=C.hooks.findIndex(([a,b])=>Math.hypot(a-x,b-y)<=C.near)
    if(i>=0)add(i)
   }else if(key==='pool')shoot()
   else if(key==='fire'){
    const i=C.places.findIndex(a=>Math.abs(a-x)<=27)
    if(i>=0&&y>76)add(i)
   }else add()
  },
  key(code){
   const go=['Space','Enter','KeyE'].includes(code),i=Number(code.slice(-1))-1
   if(!run()){if(go)begin();return go}
   if(key==='mai'&&C.hooks[i])add(i)
   else if(key==='fire'&&C.places[i])add(i)
   else if(key==='pine'&&go)add()
   else if(key==='pool'&&go)shoot()
   else if(key==='pool'&&code.startsWith('Arrow'))aim=[clamp(aim[0]+(code==='ArrowLeft'?-12:code==='ArrowRight'?12:0),0,319),clamp(aim[1]+(code==='ArrowUp'?-12:code==='ArrowDown'?12:0),0,179)]
   else return go
   return true
  },
  paint(p,g,now){
   const round=run(),ms=round?clock(round):0
   const best=Object.fromEntries(Object.entries(s.centerTops||{}).map(([span,top])=>[span,top[key]]))
   centerArt.draw(g,now,{key,art,round,log:centerRun?.log,ms:Math.min(ms,T),aim,result,best,mine:s.me.centerYear?.best[key]})
   // A fallen tower stays on screen for a moment.
   if(round&&!sending&&(ms>=T||(key==='pine'&&ms>(centerRun.log[centerRun.log.length-1]?.[0]||0)+900&&C.over(key,round.seed,centerRun.log,ms))))finish(round)
  }
 }
 function shoot(){
  const ms=run()?clock(current()):0,last=centerRun?.log[centerRun.log.length-1]
  if(!last||ms>=last[0]+C.reload)add(clamp(Math.round(aim[0]),0,319),clamp(Math.round(aim[1]),0,179))
 }
 note.textContent={mai:'Phím 1–9 theo thứ tự từ trái sang, trên xuống.',pool:'Có thể dùng phím mũi tên và Space.',fire:'Có thể dùng phím 1–5.',pine:'Có thể dùng phím Space.'}[key]
 refresh()
}

function openWell(desk){
 // The lowest basin seen from above: paving, a rim of pale stone, clear water with coins on the ground.
 const basin=()=>propArt.cached('basin',240,135,p=>{
  const {disc,dice}=propArt,rnd=dice(88)
  p(0,0,240,135,'#efd3a0')
  for(let j=-2;j<11;j++)for(let i=-1;i<9;i++)for(let k=0;k<15;k++){const x=i*30+(j%2)*15,w=k<8?k*2:28-k*2;p(x-w,j*15+k,w*2,1,(i+j)%3?'#ebcb95':'#f3daab')}
  disc(p,120,80,116,55,'#c9a77c');disc(p,120,77,114,54,'#3b2430');disc(p,120,76,113,53,'#d9b98f');disc(p,120,74,113,51,'#fff6e2')
  for(let i=0;i<24;i++){const a=i*Math.PI/12;for(let k=0;k<11;k++)p(120+Math.cos(a)*(100+k),74+Math.sin(a)*(45+k*.5),1,1,'#d8bd97')}
  disc(p,120,75,99,44,'#e0a63a');disc(p,120,76,97,43,'#3b2430');disc(p,120,78,96,41,'#2a9cc4');disc(p,120,82,93,37,'#45c4e6');disc(p,120,87,82,29,'#69dcf2')
  for(let i=0;i<15;i++){const a=rnd(628)/100,d=30+rnd(50),x=120+Math.cos(a)*d,y=84+Math.sin(a)*d*.38;disc(p,x,y,3,2,'#c98a1e');disc(p,x,y-1,3,1,'#ffd45c')}
  // Flowers on both sides of the rim.
  for(const s of [-1,1])for(let i=0;i<5;i++){const x=120+s*(94+i*4),y=110-i*7;disc(p,x,y,6,4,'#4f9a45');disc(p,x,y-2,3,3,['#f08ab8','#ffd45c'][i%2]);p(x,y-2,1,1,'#fff6dc')}
 })
 const coin=(p,x,y,r)=>{propArt.disc(p,x,y,r,r,'#8a4a1a');propArt.disc(p,x,y,r-1,r-1,'#ffb92e');p(x-r/2,y-r/2,r,1,'#fff3b1');p(x-1,y-1,2,3,'#c97a1a')}
 const scene=yardScene={
  playing:true,
  paint(p,g,now){
   const t=serverNow(),well=s.me.well,wait=well?clamp(1-(well.end-t)/3000,0,1):0
   if(this.awaiting&&!well&&s.me.wellResult)result()
   const thrown=well?well.at??this.at:null
   g.drawImage(basin(),0,0)
   const calm=motionPreference?.matches?0:now
   for(let i=0;i<7;i++)p(44+i*24+Math.sin(calm/700+i)*8,64+i*17%44,12,1,'#d8fbff')
   // Jets fall in from both sides.
   for(const s of [-1,1])for(let i=0;i<16;i++){
    const k=(i/16+calm/900)%1,x=120+s*(92-40*k),y=66-Math.sin(k*Math.PI)*34+k*22
    p(x,y,2,3,i%3?'#c9f7ff':'#ffffff')
   }
   for(const s of [-1,1])for(let k=0;k<2;k++){const w=(calm/90+k*9)%18;for(let i=0;i<16;i++)p(120+s*52+Math.cos(i*Math.PI/8)*w,88+Math.sin(i*Math.PI/8)*w*.42,2,1,'#e6fdff')}
   // Where the coin lands.
   for(let i=0;i<16;i++)if((i+Math.floor(calm/160))%4)p(120+Math.cos(i*Math.PI/8)*15,88+Math.sin(i*Math.PI/8)*8,2,1,'#fff2a8')
   const x=Math.round(120+yardGames.ladle(thrown??t)*62),y=Math.round(88+Math.sin(calm/420)*1.4)
   // A lotus on its leaf.
   propArt.disc(p,x+1,y+5,20,7,'#2a86b0');propArt.disc(p,x,y+1,20,8,'#2c6b3c');propArt.disc(p,x,y,19,7,'#5cb352');propArt.disc(p,x-2,y-1,14,5,'#7fd065')
   for(const [a,b] of [[-12,0],[12,0],[-7,4],[7,4],[0,5]])p(x+Math.min(a,0),y+Math.min(b,0),Math.abs(a)||1,1,'#4a9a48')
   for(const [a,b,c2] of [[-9,-3,'#f59ac0'],[9,-3,'#f59ac0'],[-6,-7,'#ffc2da'],[6,-7,'#ffc2da'],[-4,0,'#ffd9e8'],[4,0,'#ffd9e8'],[0,-9,'#ffd9e8']]){propArt.disc(p,x+a,y+b,4,4,'#b8487a');propArt.disc(p,x+a,y+b,3,3,c2)}
   propArt.disc(p,x,y-3,4,3,'#ffd45c');p(x-1,y-4,2,1,'#fff6c0')
   if(well){
    const drop=Math.min(1,wait/.16)
    if(drop<1)coin(p,120,18+70*drop*drop,6)
    else{
     const age=(wait-.16)/.84
     for(let k=0;k<3;k++){
      const w=(age*70+k*18)%58
      for(let i=0;i<24;i++)p(120+Math.cos(i*Math.PI/12)*w,88+Math.sin(i*Math.PI/12)*w*.42,2,1,k?'#d8fbff':'#ffffff')
     }
     for(let i=0;i<7;i++){const a=(now/700+i*.9)%1;p(100+i*7,84-a*50,2,2,i%2?'#ffe27a':'#c5f4f2')}
     yardText(g,yardGames.aims[well.aim??1],120,44,10,['#ffb0a0','#fff6dc','#ffe27a'][well.aim??1])
    }
   }else if(!this.find){
    coin(p,120,18+Math.sin(now/260)*2,6)
    for(let i=0;i<6;i++)p(120,30+i*8,1,3,'#fff6dc')
   }
   yardFind(p,g,now)
   if(well)this.awaiting=true
   if(well&&t>=well.end&&!this.asked){this.asked=true;api('poll').then(()=>{this.asked=false;if(yardVisible(desk.session)&&!s.me.well)result()})}
  },
  press(){toss()},
  key(code){if(!['Space','Enter','KeyE'].includes(code))return false;toss();return true}
 }
 const btn=desk.button('Thả xu · 1 tem',()=>toss(),'yardMain')
 btn.id='tossStamp'
 const odds=()=>desk.hud(s.turns&&'Hôm nay còn '+s.turns.well+' lượt',...yardGames.aims.map((name,i)=>name+' · '+yardGames.odds[i][1]+'% có quà').reverse())
 let sending=false
 async function toss(){
  if(sending||s.me.well||(s.live&&!s.turns.well))return
  sending=true
  btn.disabled=true
  scene.find=null
  scene.at=serverNow()
  desk.prize('')
  const reply=await api('well',{at:Math.round(scene.at)})
  sending=false
  if(!yardVisible(desk.session))return
  scene.awaiting=!!reply
  if(!reply)btn.disabled=false
  else odds()
 }
 function result(first){
  scene.awaiting=!!s.me.well
  note.textContent='Thả khi hoa sen trôi ngang vòng sáng. Mỗi lượt 1 tem, chờ 3 giây.'
  btn.disabled=!!s.me.well||(s.live&&!s.turns.well)
  const gift=s.me.wellResult
  if(first||!gift)return
  const item=gift.k||(gift.amount?'tem':'')
  if(item)scene.find={item,grade:gift.grade,x:120,y:84,at:performance.now()}
  const line=desk.prize(gift.text,item,gift.grade)
  if(gift.id&&s.me.items?.some(o=>o.id===gift.id)){
   const view=document.createElement('button')
   view.type='button'
   view.textContent='Xem vật phẩm'
   view.onclick=()=>townUI.show('detail',gift.id)
   line.append(view)
  }
 }
 odds()
 result(true)
}
