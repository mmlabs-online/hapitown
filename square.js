// Shared world units. The overview and indoor scenes keep their original scale.
const plaza={width:1600,height:900,left:42,right:1558,top:147,bottom:861}
const townView={width:1280,height:720}
// Rooms are 800 x 450, drawn at twice their size like the picture of the square, so pixels stay whole.
const room={width:800,height:450,left:34,right:766,top:133,bottom:419}
function spawnInSquare(id,others){
 const occupied=others.filter(v=>v.area===9&&v.id!==id)
 let best,score=-1
 for(let k=0;k<240;k++){
  const n=((id-1)*83+k)%240
  const x=64+(n%24)*64,y=186+Math.floor(n/24)*70
  if(Math.abs(x-800)<48&&Math.abs(y-450)<52)continue
  // Leave the stage and the neighbours along both edges clear.
  if(x<420&&y<230||x<130&&y<800||x>1440&&y>230&&y<500)continue
  let gap=Infinity
  for(const v of occupied)gap=Math.min(gap,Math.max(Math.abs(v.x-x)/46,Math.abs(v.y-y)/52))
  if(gap>=1)return {x,y}
  if(gap>score){best={x,y};score=gap}
 }
 return best
}
if(typeof module!=='undefined')module.exports={plaza,room,spawnInSquare}

// Interaction anchors are shared by the renderer and the game server.
const wellSite={id:'well',label:'Giếng nước',x:800,y:440,w:40,h:52,atX:800,atY:504}
const yardObjects=[
 wellSite,
 {id:'tree',x:1500,y:643,w:64,h:90,atX:1424,atY:742,label:'Cây phượng'},
 {id:'bin',x:1500,y:806,w:58,h:40,atX:1434,atY:836,label:'Thùng rác'},
 {id:'sand',x:1356,y:780,w:70,h:70,atX:1272,atY:800,label:'Hố cát'}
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
 // Wishing well: chances in percent for stamps, then stamps or an item, by how well the stamp landed.
 aims:['Chạm mép giếng','Rơi vào gáo','Trúng giữa gáo'],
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
 // The ladle drifts from -1 to 1 with two rhythms.
 ladle(t){return .68*Math.sin(t/640)+.32*Math.sin(t/271)},
 aim(t){const off=Math.abs(this.ladle(t));return off<.16?2:off<.5?1:0}
}
const wishingWell={
 start(u,now,at){
  if(u.area!==9||Math.hypot(u.x-wellSite.atX,u.y-wellSite.atY)>48)throw Error('Hãy đến gần giếng nước.')
  if(u.well)throw Error('Giếng đang nhận tem của bạn.')
  if(u.coins<1)throw Error('Cần 1 tem để thả xuống giếng.')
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
   u.wellResult={kind:'tem',text:'Giếng tặng bạn '+amount+' tem!',amount}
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
