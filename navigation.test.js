const fs=require('fs'),vm=require('vm')
const html=fs.readFileSync('index.html','utf8')
const el=()=>({classList:{toggle(){},remove(){},add(){}},children:[],getContext(){return {save(){},restore(){},transform(){},drawImage(){},fillRect(){},fillText(){},clearRect(){},createRadialGradient(){return {addColorStop(){}}}}},getBoundingClientRect(){return {left:0,top:0,width:800,height:450}},animate(){},remove(){},querySelectorAll(){return []},set id(v){ctx[v]=this},style:{setProperty(){}},offsetWidth:120,offsetHeight:34,dataset:{},append(v){this.children.push(v)},set innerHTML(html){for(const [,id] of html.matchAll(/id="(\w+)"/g))ctx[id]=el()},replaceChildren(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false}})
class LocalImage{
 set src(path){const png=fs.readFileSync(path);this.naturalWidth=png.readUInt32BE(16);this.naturalHeight=png.readUInt32BE(20)}
 addEventListener(){}
}
const ctx={Image:LocalImage,location:{protocol:'file:'},document:{createElement:el,querySelectorAll:()=>[],querySelector:el,getElementById:id=>ctx[id],createElement:el},setInterval(){},console}
for(const [,id] of html.matchAll(/ id=(\w+)/g))ctx[id]=el()
ctx.map.getContext=()=>({setTransform(){},moveTo(){},quadraticCurveTo(){},stroke(){},save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},measureText:()=>({width:10}),fillRect(){if(++this.n>5000000)throw Error("loop")},n:0,fillText(){},strokeText(){},beginPath(){},rect(){},clip(){},ellipse(){},stroke(){},strokeRect(){}})
const frames=[],listeners={};let ms=0;ctx.window=ctx;ctx.matchMedia=()=>({matches:false});ctx.addEventListener=(k,fn)=>{const prev=listeners[k];listeners[k]=e=>{if(prev)prev(e);fn(e)}};ctx.performance={now:()=>ms};ctx.requestAnimationFrame=f=>frames.push(f);ctx.map.clientWidth=800;ctx.map.clientHeight=450;ctx.map.animate=()=>({finished:Promise.resolve()})
vm.createContext(ctx)
for(const [,src,code] of html.matchAll(/<script(?: src=([^>]+))?>(.*?)<\/script>/gs)){if(src==='controls.js'||src==='music.js')continue /* need a real DOM: popups and the radio */;console.log(src);vm.runInContext(src?fs.readFileSync(src,'utf8'):code,ctx,{timeout:1000})}
const assert=require('assert')
vm.runInContext('var townMusic={playing:()=>false,toggle(){},song:()=>townRules.songs[0]}',ctx)
const run=src=>vm.runInContext(src,ctx,{timeout:2000})
const click=(x,y)=>ctx.map.onclick({offsetX:x,offsetY:y})
const advance=()=>{let n=0;while(frames.length){assert(++n<150);frames.shift()(ms+=32)}}
;(async()=>{
 // Every piece that can be put down has a drawing, from every side.
 assert.equal(run(`Object.keys(townDecor.kinds).filter(k=>{
  const seen=[]
  const g={save(){},restore(){},translate(){},scale(){},drawImage:(img,x,y,w,h)=>seen.push(!!img?.naturalWidth&&x>=0&&y>=0&&x+w<=img.naturalWidth&&y+h<=img.naturalHeight)}
  homeDecor.pieces(g,[0,1,2,3].map(r=>({k,placed:[0,0,r]})),false)
  return seen.length!==4||seen.includes(false)
 }).join()`),'')
 const festivalDraws=run(`(() => {
  const calls=[]
  const g={drawImage:(img,...args)=>calls.push([img===festivalSheet,...args.slice(0,4)])}
  for(const key of ['tet','moon','ween']) {
   const host=townEvents.hosts.find(v=>v.key===key)
   host.pieces.forEach((_,i)=>eventArt.piece(g,host,i,0,0,32))
  }
  paintItem(g,'lasso',0,0,32)
  return JSON.stringify(calls)
 })()`)
 assert.deepEqual(JSON.parse(festivalDraws), Array.from({length:25},(_,i)=>[true,i%8*32,Math.floor(i/8)*32,32,32]))
 run("nick.value='Vic';go.onclick()")
 assert(run('s&&district&&area===-1'))
 for(const [ms,pose] of [[0,null],[1000,'rest'],[300000,'bored'],[600000,'sleep'],[615000,'stone']]){
   assert.equal(run('idlePose({id:1,idleSince:0},'+ms+')?.state??null'),pose)
 }
 const effects=run(`(() => {
   const draws=[]
   const g={imageSmoothingEnabled:true, drawImage:(img,x,y)=>draws.push([x,y])}
   const states=Object.keys(statusRows)
   for(let id=1;id<=200;id++)paintStatus(g,states[id%7],40,40,20,id,0)
   const phases=new Set(draws.map(d=>d[0])).size
   const count=draws.length
   motionPreference.matches=true
   for(const key of states)paintStatus(g,key,40,40,20,3,900)
   motionPreference.matches=false
   return JSON.stringify([count,phases,g.imageSmoothingEnabled,draws.slice(count)])
 })()`)
 assert.deepEqual(JSON.parse(effects),[200,8,true,Array.from({length:7},(_,i)=>[60,48+i*20])])
 const bounce=run('Array.from({length:201},(_,i)=>idlePose({id:1,idleSince:0},1000+i*10))')
 assert.equal(Math.min(...bounce.map(v=>v.dip)),-2)
 assert.equal(Math.max(...bounce.map(v=>v.dip)),2)
 assert(Math.abs(bounce[200].phase-bounce[0].phase-2*Math.PI)<0.05)
 const jumps=run('Array.from({length:8},(_,i)=>idlePose({id:2,idleSince:0,workout:{start:700000,end:820000}},700000+i*110))')
 assert(jumps.every(p=>p.state==='exercise'))
 assert.equal(Math.max(...jumps.map(p=>p.lift)),1)
 assert.equal(Math.min(...jumps.map(p=>p.lift)),0)
 assert.equal(run('workoutPose({start:700000,end:820000},760000).progress'),0.5)
 assert.equal(run('idlePose({id:2,workout:{start:700000,end:820000}},820000)'),null)

 ctx.switchMap.onclick()
 assert(run('s&&district'))
 for(let i=0;i<=29;i++){
  const address=run('addresses['+i+']')
  click(address.x*800/1280,address.y*450/720)
  assert(run('zooming'))
  await new Promise(setImmediate)
  assert.equal(run('area'),i)
  assert.equal(run('s.me.area'),i)
  assert.equal(ctx.locationName.textContent,run('sites[area]'))
  assert.equal(ctx.historyPanel.hidden,false)
  if(i===9){
   run("toggleLog(false)");assert(!ctx.historyPanel.hidden)
   assert.equal(run('s.online.filter(v=>v.area===9).length'),2)
   assert.equal(ctx.map.width,1600);ctx.map.clientWidth=1600;ctx.map.clientHeight=900
   const key=code=>listeners.keydown({key:code,code,target:{matches:()=>false},preventDefault(){}})
   for(const [x,y,id] of [[470,108,'post'],[300,92,'daily'],[780,90,'quiz'],[656,85,'police'],[1256,118,'lotto'],[1120,104,'music'],[530,390,'resident']]){
    click(x,y)
    for(let n=0;n<120&&!ctx.box.open&&frames.length;n++)frames.shift()(ms+=32)
    assert(ctx.box.open,id)
    assert.equal(run('mode'),id)
    key('Escape')
    assert(!ctx.box.open)
    advance()
   }
   click(470,152);advance();key('KeyE');assert.equal(run('mode'),'post');key('Escape')
   ctx.speech.clientWidth=960;ctx.speech.clientHeight=540
   run("api('chat',{msg:'Chào cả phố!'})")
   assert.equal(run('speechNodes.get(s.me.id).text.textContent'),'Chào cả phố!')
   run("api('chat',{msg:'Đá bóng không?'})")
   assert.equal(run('speechNodes.size'),1)
   assert.equal(run('speechNodes.get(s.me.id).text.textContent'),'Đá bóng không?')
   run("s.chat.push({sender:s.online.find(u=>u.id!==s.me.id).id,area:9,at:s.now,msg:'Có!'})")
   run("pos={x:535,y:410};renderMap()")
   assert.equal(run('speechNodes.size'),2)
   assert(run('new Set([...speechNodes.values()].map(v=>v.node.style.top)).size===2'))
   run('offset+=8000;renderMap();offset-=8000')
   assert.equal(run('speechNodes.size'),0)
   run('renderMap()')
   click(1040,655);advance()
   assert.equal(run('s.me.x'),1040);assert.equal(run('s.me.y'),655)
   for(const [x,y] of [[1504,730],[1152,800],[1312,810],[800,440]]){
    click(x,y);advance();await new Promise(setImmediate)
    assert(ctx.box.open);assert.equal(run('mode'),'yard')
    key('Escape');advance()
   }
   assert.equal(run("targets().some(t=>t.id==='kick')"),false)
   click(800,879);assert(run('district'));advance()
   ctx.map.clientWidth=800;ctx.map.clientHeight=450
   assert.equal(run('speechNodes.size'),0)
  }else{
   const prop=run('keepsakes[area]')
   if(prop){
    click(prop.x,prop.y);advance()
    assert(ctx.box.open);ctx.box.close()
   }
   const t=run("hallTarget(area)")
   click(t.x,t.y)
   for(let n=0;n<120&&!ctx.box.open&&frames.length;n++)frames.shift()(ms+=32)
   assert(ctx.box.open)
   if(prop)assert.equal(run('mode'),'visit')
   ctx.box.close();advance()
   if(i===0||i===1){
    listeners.keydown({code:i?'KeyS':'ArrowDown',target:{matches:()=>false},preventDefault(){}})
    advance()
   }else ctx.switchMap.onclick()
  }
  assert(run('district&&s.me.area===-1'))
 }
 run("s=null;demo=null;crowd.checked=true;go.onclick()")
 await run('enterArea(9)')
 assert.equal(run('s.online.filter(v=>v.area===9).length'),200)
 assert.equal(run('new Set(s.online.map(v=>v.x+","+v.y)).size'),200)
 assert(run('s.online.every(v=>v.x>=130&&v.x<=1440&&v.y>=200&&v.y<=861)'))
 console.log('28 areas, exits and 200 actors OK')
 run("s.live=true;s.clock={real:Date.now(),game:Date.parse('2026-07-01T08:00:00+07:00'),speed:1};s.roster=[{id:1,name:'Lâm'}];s.chief=1;squareLife.draw()")
 for(const [x,y,page] of [[1420,120,'rings'],[1400,170,'challenge'],[1480,200,'quiz'],[1360,240,undefined]])
  assert.equal(run('squareLife.fairHit('+x+','+y+')?.requested'),page)
 for(const [month,title] of [['02','Hội chợ Xuân'],['05','Khu vui chơi']]){
  run("s.clock={real:Date.now(),game:Date.parse('2026-"+month+"-01T08:00:00+07:00'),speed:1};squareLife.draw()")
  assert.equal(run("squareLife.fairHit(1420,120).label"),title)
 }
 run("s.clock={real:Date.now(),game:Date.parse('2026-07-01T08:00:00+07:00'),speed:1};squareLife.draw()")
 // The holiday guest comes and goes with the calendar.
 assert(!run("squareLife.roles.some(t=>t.role==='event')"))
 assert.equal(ctx.npcLayer.children.length,21)
 assert(run("squareLife.roles.some(t=>t.role==='garage'&&t.pages.includes('repair'))"))
 // Each service page has one keeper, so no window has a reason to send residents elsewhere.
 const pages=JSON.parse(run("JSON.stringify(squareLife.roles.flatMap(t=>t.pages))"))
 assert.equal(new Set(pages).size,pages.length)
 assert(pages.every(k=>run("squareLife.tabs['"+k+"']&&squareLife.keeper('"+k+"')")))
 // Walking up to a keeper must end where the server accepts the visit.
 for(const t of JSON.parse(run("JSON.stringify(squareLife.roles.map(({role,x,feet,atX,atY})=>({role,x,feet,atX,atY})))")))
  assert(Math.min(Math.hypot(t.atX-t.x,t.atY-t.feet),Math.hypot(Math.abs(t.atX-t.x)-45,t.atY-t.feet-8))<=45,t.role)
 const follow=run('followPet')
 for(const interval of [10,20,40]){
  let pet
  for(let time=0;time<=2200;time+=interval){
   const owner={x:500-Math.min(time,800)*.32,y:300+Math.min(600,Math.max(time-800,0))*.32}
   const before=pet&&{x:pet.x,y:pet.y}
   pet=follow(pet,owner,time,9,'cat',{width:1280,height:720})
   if(time<=150)assert.equal(pet.x,542)
   if(before)assert(Math.hypot(pet.x-before.x,pet.y-before.y)<=.681*interval)
   if(time===880)assert(Math.abs(pet.y-300)<2)
  }
  assert(!pet.active)
  assert(Math.abs(Math.hypot(pet.x-244,pet.y-492)-42)<1)
  assert.equal(follow(pet,{x:120,y:180,vehicleGrade:0},2300,1,'cat',{width:480,height:270}).x,172)
 }
 assert.equal(run("squareLife.roles.find(t=>t.role==='chief').label"),'TKP Lâm')
 run("s.chief=null;squareLife.draw()")
 assert.equal(run("squareLife.roles.find(t=>t.role==='chief').label"),'Ủy ban tạm quản')
 assert(run("squareLife.roles.every(t=>{pos.x=t.x;pos.y=t.feet;return distanceTo(t)<37})"))
 assert(run("squareLife.roles.every(t=>{pos.x=t.atX;pos.y=t.atY;return distanceTo(t)===0})"))
 const pixel=run("({imageSmoothingEnabled:true,drawImage(...args){this.draw=args.slice(1);this.blurred=this.imageSmoothingEnabled}})")
 ctx.pixel=pixel
 run("pixelCell(pixel,{naturalWidth:96,naturalHeight:128},11,100,120,64,true)")
 assert.deepEqual(Array.from(pixel.draw),[72,64,24,32,76,56,48,64])
 assert(!pixel.blurred&&pixel.imageSmoothingEnabled)
 assert(run("addresses.length===HOTEL2&&sites.length===HOTEL2+1&&counter.length===sites.length&&addresses.every(({x,y},id)=>destinationAt(x,y)===id)"))
 for(let dir=0;dir<4;dir++)for(let frame=0;frame<3;frame++){
  run('figure(pixel,{sprite:11,facing:'+dir+',stride:'+(frame-1)+'},100,120,40)')
  assert.deepEqual(Array.from(pixel.draw),[288+frame*32,256+dir*32,32,32,80,80,40,40])
  assert(!pixel.blurred&&pixel.imageSmoothingEnabled)
 }
 run("paintItem(pixel,'gold',0,0,24)")
 assert.deepEqual(Array.from(pixel.draw),[48,0,16,16,0,0,24,24])
 run("figure(pixel,{gear:['shirt','hat'],stride:1,facing:2},100,120,40)")
 assert.deepEqual(Array.from(pixel.draw),[448,192,32,32,80,80,40,40])
 assert(run("outfits.every(k=>townRules.goods[k][4])&&shelfKeys.every(k=>townRules.goods[k])"))
// The moon circles the town: in from the left, small behind it at midnight, out on the right. By day it is out of sight.
{
 const at=h=>JSON.parse(run('JSON.stringify(isoTown.moonAt('+h+'))')),m=at(0)
 assert.equal(m.x,640);assert(at(18).x<250&&at(6).x>1030&&at(18).y===at(6).y&&m.y<at(6).y)
 assert.equal(at(6).r,130)
 for(let h=0;h<8.25;h+=.25){
  const a=at(h),b=at(h+.25)||a
  assert(b.x>=a.x&&b.r>=a.r&&b.y>=a.y,'hour '+h)
  const c=at(24-h);assert.deepEqual([c.x,c.y,c.r],[1280-a.x,a.y,a.r])
 }
 // It leaves and enters beyond the edges, never in the middle of the sky.
 assert(at(8).x-at(8).r*1.36>1280&&at(16).x+at(16).r*1.36<0)
 for(const h of [9,12,15])assert.equal(at(h),null)
 // Brightest at midnight, darker towards both edges.
 const dim=[0,2,4,6,7].map(h=>run('isoTown.shade('+at(h).r+')'));assert.equal(dim[0],0);assert(dim.every((v,i)=>!i||v>dim[i-1])&&dim[4]<.7)
 // Shooting stars: now and then, short, and always inside the picture.
 const falls=JSON.parse(run('JSON.stringify(Array.from({length:12000},(_,i)=>isoTown.meteor(i/20)))'))
 const starts=falls.filter((m,i)=>m&&!falls[i-1]).length
 assert(starts>=12&&starts<=35,'meteors in ten minutes: '+starts)
 assert(falls.every(m=>!m||m.x>0&&m.x<1280&&m.y>0&&m.y<360&&m.light>=0&&m.light<=1))
 // The hour the GM gives the sky moves it too.
 assert.deepEqual(JSON.parse(run('JSON.stringify([720,1080,0,1440].map(m=>townSky.view(0,0,1,0,m).shown))')),[12,18,0,0])
 for(let h=18;h<30;h+=.25)assert(at((h+.25)%24).x>=at(h%24).x)
 assert.deepEqual(at(24),at(0))
}
 console.log('18 NPCs, chief succession, proximity and pixel rendering OK')
})()
