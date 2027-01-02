// Shared world units. The overview and indoor scenes keep their original scale.
const plaza={width:1600,height:900,left:30,right:1570,top:150,bottom:861}
// The round plinth in the middle: its centre and half its size. Residents walk around it.
const plinth={x:800,y:450,rx:98,ry:50}
// The stage and the fair stand across the two upper corners, at the angle of the paving. Nobody walks into them.
function keepInSquare(x,y){
 x=Math.max(plaza.left,Math.min(plaza.right,x))
 y=Math.max(plaza.top,310-x/2,x/2-494,Math.min(plaza.bottom,y))
 const u=(x-plinth.x)/plinth.rx,v=(y-plinth.y)/plinth.ry,far=Math.hypot(u,v)
 if(far>=1)return {x,y}
 // Straight down from the very middle.
 const k=far>.01?1/far:0
 return k?{x:plinth.x+u*k*plinth.rx,y:plinth.y+v*k*plinth.ry}:{x:plinth.x,y:plinth.y+plinth.ry}
}
// Whoever walks to a place behind the plinth goes along its edge, the shorter way round.
function aroundPlinth(p,to,step){
 const {x,y,rx,ry}=plinth,u=(p.x-x)/rx,v=(p.y-y)/ry,a=(to.x-p.x)/rx,b=(to.y-p.y)/ry
 if(Math.hypot(u,v)>1.03||u*a+v*b>=0)return p
 const side=u*b-v*a>=0?1:-1,turn=Math.atan2(v,u)+side*step/Math.hypot(rx*v,ry*u)
 return {x:x+Math.cos(turn)*rx*1.01,y:y+Math.sin(turn)*ry*1.01}
}
// Which way somebody turns who moves by dx, dy: 0 down, 1 left, 2 right, 3 up. The square also has the four slanted
// ways of its paving: 4 down-left, 5 down-right, 6 up-left, 7 up-right.
function facingOf(dx,dy,slanted){
 const w=Math.abs(dx),h=Math.abs(dy)
 if(slanted&&h>w*.25&&w>h*.4)return (dy<0?6:4)+(dx<0?0:1)
 return w>h?(dx<0?1:2):dy<0?3:0
}
// Others are heard of a few times a second. Between two reports they walk on evenly instead of jumping.
function glide(g,v,now,gap){
 const at=()=>{const k=g.span?Math.min(1,(now-g.at)/g.span):1;return {x:g.from.x+(g.to.x-g.from.x)*k,y:g.from.y+(g.to.y-g.from.y)*k}}
 // Seen for the first time, in another place, or carried off: there at once.
 if(!g||g.area!==v.area||Math.hypot(v.x-g.to.x,v.y-g.to.y)>1000)g={area:v.area,from:{x:v.x,y:v.y},to:{x:v.x,y:v.y},at:now,span:0}
 else if(v.x!==g.to.x||v.y!==g.to.y)g={area:v.area,from:at(),to:{x:v.x,y:v.y},at:now,span:gap}
 const dx=g.to.x-g.from.x,dy=g.to.y-g.from.y,spot=v.area===9?keepInSquare(at().x,at().y):at()
 g.moving=now-g.at<g.span
 g.x=g.moving?Math.round(spot.x):v.x;g.y=g.moving?Math.round(spot.y):v.y
 if(dx)g.left=dx<0
 g.facing=g.moving?facingOf(dx,dy,v.area===9):0
 return g
}
const townView={width:1280,height:720}
// Rooms are 800 x 450, drawn at twice their size like the picture of the square, so pixels stay whole.
const room={width:800,height:450,left:34,right:766,top:133,bottom:419}
function spawnInSquare(id,others){
 const occupied=others.filter(v=>v.area===9&&v.id!==id)
 let best,score=-1
 for(let k=0;k<338;k++){
  const n=((id-1)*83+k)%338
  const x=134+(n%26)*52,y=206+Math.floor(n/26)*52
  if(Math.hypot((x-plinth.x)/(plinth.rx+14),(y-plinth.y)/(plinth.ry+20))<1)continue
  // Leave the stage and the neighbours along both edges clear.
  if(x<440&&y<300-(x-200)/4||x>1250&&y<260||x<130||x>1440||x>960&&y>720)continue
  let gap=Infinity
  for(const v of occupied)gap=Math.min(gap,Math.max(Math.abs(v.x-x)/46,Math.abs(v.y-y)/52))
  if(gap>=1)return {x,y}
  if(gap>score){best={x,y};score=gap}
 }
 return best
}
if(typeof module!=='undefined')module.exports={plaza,plinth,room,spawnInSquare,keepInSquare,aroundPlinth,glide,facingOf}

// Interaction anchors are shared by the renderer and the game server.
const wellSite={id:'well',label:'Đài phun nước',x:800,y:440,w:40,h:52,atX:800,atY:504}
const yardObjects=[
 wellSite,
 {id:'tree',x:1504,y:746,w:70,h:90,atX:1440,atY:850,label:'Cây phượng'},
 {id:'bin',x:1152,y:798,w:52,h:44,atX:1088,atY:802,label:'Thùng rác'},
 {id:'sand',x:1312,y:802,w:70,h:44,atX:1248,atY:786,label:'Hố cát'}
]
const tasks={
 write:['tree','Viết lên cây',3000],catch:['tree','Hứng hoa phượng',12600],hide:['tree','Trốn sau cây',2000],
 discard:['bin','Vứt một món rác',1200],search:['bin','Bới rác',3500],dig:['sand','Đào cát',4000]
}
// Rules of the four yard games. The server deals and scores, the browser only plays them back.
const yardGames={
 // Phoenix tree: catch what falls into five lanes. Gold drops fast, the worm comes down on its thread.
 petals:{lanes:5,fall:{flower:1700,gold:1200,worm:2300},points:{flower:1,gold:3,worm:-2},one:10,two:16},
 land(d){return d.at+this.petals.fall[d.kind]},
 // Rubbish bin: sort what rides past on the belt, two mistakes are forgiven. A piece that reaches the end counts as one.
 bins:['Hữu cơ','Tái chế','Rác khác'],
 rubbish:{banana:['Vỏ chuối',0],apple:['Lõi táo',0],bone:['Xương cá',0],egg:['Vỏ trứng',0],leaf:['Lá khô',0],melon:['Vỏ dưa hấu',0],
  can:['Vỏ lon',1],bottle:['Chai nhựa',1],paper:['Tờ báo cũ',1],box:['Hộp giấy',1],jar:['Lọ thủy tinh',1],tin:['Lon thiếc',1],
  bag:['Túi ni lông',2],bulb:['Bóng đèn hỏng',2],bowl:['Bát vỡ',2],foam:['Hộp xốp',2],mask:['Khẩu trang cũ',2],stick:['Que kem',2]},
 pieces:8,need:6,
 // How long a piece rides, quicker towards the end.
 ride:n=>4600-n*260,
 // Sandpit: a square board, the GM picks how large. Each empty hole tells how many cells away the find is.
 digBoards:[['Dễ',5],['Vừa',7],['Khó',9],['Rất khó',11]],shovels:5,
 board(level){return (this.digBoards[level]||this.digBoards[2])[1]},
 distance:(a,b,n)=>Math.max(Math.abs(a%n-b%n),Math.abs(Math.floor(a/n)-Math.floor(b/n))),
 // Where the find can still be after these holes: [cell, cells away].
 mayHide(holes,n){
  return Array.from({length:n*n},(_,i)=>i).filter(i=>holes.every(([cell,away])=>cell!==i&&this.distance(cell,i,n)===away))
 },
 // The sand sinks only close to a hole. Further away the numbers have to be read, so a larger board is harder.
 sunken(holes,n){
  const left=new Set(this.mayHide(holes,n))
  return Array.from({length:n*n},(_,i)=>i).filter(i=>!left.has(i)&&holes.some(([cell])=>this.distance(cell,i,n)<=2))
 },
 // One to three stars for finding it in few holes.
 digStars:holes=>holes<3?3:holes<4?2:1,
 // Fountain: chances in percent for stamps, then stamps or an item, by how well the stamp landed.
 aims:['Rơi xuống nước','Lọt vào lá sen','Trúng giữa hoa sen'],
 odds:[[20,30],[35,55],[45,70]],
 dealPetals(rand){
  const kinds=[...Array(14).fill('flower'),'gold','gold',...Array(4).fill('worm')]
  for(let i=kinds.length-1;i>0;i--){const j=rand(i+1);[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
  // Neighbouring drops stay within two lanes, so every flower can be reached.
  let lane=2
  return kinds.map((kind,i)=>{
   const low=Math.max(0,lane-2),high=Math.min(4,lane+2)
   lane=low+rand(high-low+1)
   // They land one after the other, closer together towards the end.
   return {at:Math.round(2900+i*560-i*i*6-this.petals.fall[kind]),lane,kind}
  })
 },
 catchPetals(drops,moves,until=Infinity){
  let score=0,caught=[]
  drops.forEach((d,i)=>{
   const land=this.land(d)
   if(land>until)return
   let lane=2
   for(const m of moves)if(m[0]<=land)lane=m[1]
   if(lane===d.lane){score+=this.petals.points[d.kind];caught.push(i)}
  })
  return {score:Math.max(0,score),caught}
 },
 // The lotus drifts from -1 to 1 with two rhythms.
 ladle(t){return .68*Math.sin(t/640)+.32*Math.sin(t/271)},
 aim(t){const off=Math.abs(this.ladle(t));return off<.16?2:off<.5?1:0}
}
const wishingWell={
 start(u,now,at){
  if(u.area!==9||Math.hypot(u.x-wellSite.atX,u.y-wellSite.atY)>48)throw Error('Hãy đến gần đài phun nước.')
  if(u.well)throw Error('Đài phun nước đang nhận tem của bạn.')
  if(u.coins<1)throw Error('Cần 1 tem để thả xuống đài phun nước.')
  u.coins--
  // The throw is judged at the moment the player pressed, allowing for a slow connection.
  const timed=Number.isFinite(at)&&Math.abs(now-at)<=2500
  u.well={end:now+3000,aim:timed?yardGames.aim(at):1,...timed&&{at}}
  delete u.wellResult
 },
 settle(u,now,crypto,award,bonus=1){
  if(!u.well||u.well.end>now)return false
  const aim=u.well.aim??1,[tem,item]=yardGames.odds[aim]
  const roll=crypto.randomInt(100)
  if(roll<tem){
   const amount=(1+crypto.randomInt(3))*bonus
   u.coins+=amount
   u.wellResult={kind:'tem',text:'Đài phun nước tặng bạn '+amount+' tem!',amount}
  }else if(roll<item){
   u.wellResult={kind:'item',...award(u)}
  }else{
   const wishes=['Chúc bạn hôm nay làm đâu trúng đó!','Chúc bạn và cả xóm một ngày đầy tiếng cười!','Chúc mọi điều bạn đang mong sớm thành hiện thực!','Chúc bạn đi đâu cũng gặp bạn hiền!','Chúc bạn về nhà có cơm ngon, ra phố có người chờ!','Chúc bạn gặp may ngay từ lần đào cát tới!']
   u.wellResult={kind:'wish',text:wishes[crypto.randomInt(wishes.length)]}
  }
  u.wellResult.aim=aim
  delete u.well
  return true
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{yardObjects,tasks,yardGames,wishingWell})
