const fs=require('fs'), path=require('path'), s=require('./sim'), {R}=s
const {yardObjects,tasks,yardGames:g}=require('../square')
const file=path.join(process.env.RUN_DIR||path.join(__dirname,'run'),'bots.json')
const memory=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{seed:260701}
function rand(n){ memory.seed=(Math.imul(memory.seed,1664525)+1013904223)>>>0; return Math.floor(memory.seed*n/4294967296) }
const pick=a=>a[rand(a.length)]
const names='An Bình Chi Dũng Hà Hải Lan Mai Nam Vy Tú Khoa Ngọc Sơn Quân My'.split(' ')
const hours=[7,13,16,18,20,21,8,11,6,14,10,17,15,19,9,12]
let date,d,m
function visit(n,second){
 let v=s.join(n,{hair:+['Chi','Hà','Lan','Mai','Vy','Ngọc','My','Tú'].includes(n),...(n==='My'?{birth:'2000-02-29'}:{}),...(n==='Hà'?{birth:'1995-07-15'}:{})})
 if(!v.me)return
 const call=(a,b)=>{const r=s.call(n,a,b); if(r.me)v=r;
 if(r.center&&a==='seasonPlay')fs.appendFileSync(path.join(path.dirname(file),'san.jsonl'),JSON.stringify({date,n,key:require('../seasons').center(s.now()),...r.center})+'\n')
  return !r.error}
 const move=({x,y})=>call('move',{area:9,x,y})
 const id=name=>v.roster.find(x=>x.name===name)?.id
 const item=k=>v.me.items.find(x=>x.k===k)
 const buy=key=>call('buy',{key,price:key==='thread'?v.cfg.thread:R.goods[key][2]})
 const equip=k=>item(k)&&call('equip',{id:item(k).id})
 const c=v.cfg, memo=memory[n]||={}
 if(n==='Nam'){call('daily');return}
 if(!second&&['Ngọc','My','Sơn','An'].includes(n))fs.appendFileSync(path.join(path.dirname(file),'do.jsonl'),JSON.stringify({date,n,age:v.me.age,usage:v.me.usage,limits:v.me.bagLimits,pets:v.me.items.filter(o=>R.festive[o.k]).map(o=>o.k)})+'\n')
 if(v.forced&&v.election.candidates.length){
  const choices=v.election.candidates
  call('vote',{id:(rand(5)&&choices.find(x=>x.id===id('Lan'))||pick(choices)).id})
 }
 if(!second)call('daily')
 if(n==='Nam')return

 const shifts=n==='Lan'?2:n==='An'?1:rand(3)
 for(let i=0;i<shifts;i++){
  const heavy=n==='An'&&v.me.stats[1]>=40&&d%4===2
  if(!call('work',{heavy,plant:['Quân','Hà'].includes(n)&&d%2===1}))break
  s.advance(c.seconds*(heavy?1500:1000)+500);call('work')
 }
 s.advance(120000+rand(360000))
 if(n==='Chi'&&v.level==='shelter'&&v.me.coins<c.social&&v.me.coins>=5){call('social');return}
 if(v.level==='social'&&v.me.coins>=30)call('leave')
 if(v.level==='shelter'){
  if(v.me.coins>=c.flat&&['An','Tú','Lan','Sơn','My','Quân'].includes(n))call('flat',{tower:1,price:c.flat})
  if(v.level==='shelter'){
   if(rand(18)===0&&memo.rented)return
   const h=v.lots.find(x=>x.kind==='hotel'&&x.owner&&x.owner!==v.me.id&&x.end>s.now()+3*s.DAY&&x.rates.some((r,i)=>r>0&&r<5&&!x.occupied.includes(i)))
   const l=h||v.lots.find(x=>x.kind==='public')
   if(l&&call('rent',{id:l.id,version:l.version,room:h?h.rates.findIndex((r,i)=>r>0&&!h.occupied.includes(i)):0,days:n==='Mai'?1:3}))memo.rented=true
   else {if(v.me.coins<c.social)call('social');return}
  }
 }
 if(v.level!=='resident')return
 if(n==='Lan'||n==='An'&&!second)call('exercise')
 move({x:720+rand(130),y:600})
 require('./them')({n,m,d,vw:()=>v,call,move,id,item,buy,memo,rand,s,R,c})
 if(n==='Lan'){
  call('remind',{id:id('An')})
  if(d===4)call('policy',{policy:R.basePolicy})
  if(v.chief===v.me.id){
   if(d%9===1)call('project',{text:'Trồng hoa ven đường'})
   if(d===8&&call('meetingCall',{topic:'Mở sân chơi?',wait:1})){
    move({x:230,y:212});call('meetingJoin')
    s.call('An','move',{area:9,x:230,y:212});s.call('An','meetingJoin')
    s.advance(61000);call('meetingVote',{yes:true});s.call('An','meetingVote',{yes:false});s.advance(32000);call('meetingStop')
   }
  }
 }
 if(n==='Vy'){
  call('lotto',{price:c.ticket,number:Array.from({length:3},()=>1+rand(9)).join(''),count:1+rand(2)})
  for(let j=0;j<2;j++){if(!call('loto',{number:1+rand(9)}))break;s.advance(16000)}
 }
 if(n==='Hà'){
  call('chat',{msg:pick(['Chào cả phố!','Ai đi chơi không?','Có ai bán bánh không?'])})
  if(d%5===1)call('quiz',{question:d+' cộng 7 bằng mấy?',answer:String(d+7)})
  if(rand(2))call('letter',{id:id('Hải'),text:'Tối đi dạo nhé!'})
  if(d%8===2&&buy('cake'))call('send',{id:item('cake').id,to:id('Hải')})
  if(!memo.birth)memo.birth=call('birth',{share:true})
  if(date.endsWith('07-15')){
   call('birthday')
   if(call('partyOpen')){const {atX:x,atY:y}=require('../party').site;move({x,y});s.call('An','move',{area:9,x,y});s.call('An','partyJoin');call('partyBlow');s.advance(6000)}
  }
  if(m>=8&&!memo.wed&&v.me.coins>=c.thread+c.marriage+20){
   const h=id('Hải')
   if(!memo.engaged&&call('propose',{id:h}))memo.engaged=!s.call('Hải','accept',{id:v.me.id,yes:true}).error
   if(memo.engaged){
    for(const k of R.vows)if(!item(k))buy(k)
    for(const x of v.roster)if(![h,v.me.id].includes(x.id)&&!memo.invited?.includes(x.id)&&call('invite',{id:x.id}))(memo.invited||=[]).push(x.id)
    memo.wed=call('marry',{id:h,price:c.marriage})
   }
  }
 }
 if(n==='Hải'){
  move(R.garage)
  if(!item('bike')&&v.me.coins>=50&&buy('bike'))equip('bike')
  if(item('bike')){
   move({x:200,y:640});s.advance(12000);move(R.garage)
   const o=item('bike')
   if(R.durability(o)<80)call('repair',{id:o.id,price:R.repairFee(o,c)})
  }
  if(d%6===2)call('letter',{id:id('Hà'),text:'Hẹn ở sân nhé!'})
 }
 if(['Chi','Dũng','Hải'].includes(n)&&rand(2)){
  const lot=v.listings.find(x=>x.o&&x.price<=16&&!x.bidder)
  if(lot)call('trade',{id:lot.id,action:lot.end?'bid':'buy',price:lot.price})
 }
 if(n==='Chi'&&v.level==='resident'){
  const key=pick(['angelWings','heroCape','guitar','dress','beret','teddy','fairyWings','nightCape','rosehat','shoes','balloon'])
  if(!item(key)&&v.me.coins>R.goods[key][2]+6&&buy(key))equip(key)
  if(!memo.sky&&v.me.coins>20)memo.sky=call('flairBuy',{key:'sky',target:'chat',price:R.flairPrice('sky',null,c)})
 }
 if(n==='Bình'){
  const hotel=v.listings.find(x=>x.hotel&&!x.bidder)
  if(hotel&&v.me.coins>70)call('trade',{id:hotel.id,action:'bid',price:hotel.price})
  move(R.depot)
  const stock=v.depot.find(x=>x.price<15)
  if(v.me.coins<24)return
  if(stock)call('depotBuy',{id:stock.id,price:stock.price})
  else if(!item('tea'))buy('tea')
  const o=v.me.items.find(x=>!x.worn&&x.k!=='medal')
  if(o)call('sell',{id:o.id,price:(stock?.price||4)+2,minutes:rand(6)?0:60,step:c.bidStep})
 }
 if(n==='Dũng'||n==='Mai'||n==='Tú'&&rand(2)){
  const task=pick(d%5?['catch','search','dig']:['hide','write','discard'])
  const p=yardObjects.find(x=>x.id===tasks[task][0])
  move({x:p.atX,y:p.atY})
  if(call('beginTask',{task,text:'Hẹn nhau ở sân!'})&&v.job){
   const {id:job,drops,pieces}=v.job,play={job}
   if(task==='search')play.answers=pieces.map(k=>!rand(6)?rand(3):['leaf','banana','bone','melon','apple','egg'].includes(k)?0:['tin','jar','box','paper','bottle','can'].includes(k)?1:2)
   if(task==='catch')play.moves=drops.map(x=>[g.land(x)-60,rand(4)?x.lane:rand(5)])
   if(task==='dig'){
    let cells=Array.from({length:v.job.size**2},(_,i)=>i)
    for(let i=0;i<g.shovels&&cells.length;i++){
     const cell=pick(cells)
     if(!call('digCell',{job,cell}))break
     const away=v.job.holes.at(-1)[1]
     if(!away)break
     cells=cells.filter(x=>g.distance(cell,x,v.job.size)===away)
    }
   }
   s.advance(tasks[task][2]+500);call('finishTask',play)
  }
  for(let j=0;j<3;j++){s.advance(15000+rand(2000));call('kick')}
  if(n==='Dũng'){
   if(!item('dog')&&v.me.coins>45&&buy('dog'))equip('dog')
   if(item('dog')&&d%3===1)call('petRace',{id:item('dog').id,stat:rand(3)})
  }
  const o=v.me.items.find(x=>!x.worn&&x.placed==null&&R.depotQuote(x,c))
  if(o){move(R.depot);call('depotSell',{id:o.id,price:R.depotQuote(o,c).offer,confirm:true})}
 }
 if(n==='Khoa'&&d%4===2){
  for(let j=0;j<5;j++)call('chat',{msg:'Mua ngay!'})
  if(buy('tea'))call('sell',{id:item('tea').id,price:999999,minutes:0})

 }

 if(['Sơn','Hải','Tú','An'].includes(n)&&rand(2)){
  const q=v.quizzes.find(x=>!x.done&&/cộng 7/.test(x.question))
  if(q)call('solve',{id:q.id,answer:String(parseInt(q.question)+(rand(5)?7:6))})
 }
 if(['Sơn','Tú','Mai'].includes(n)&&rand(3)===0&&buy('cake'))call('eat',{id:item('cake').id})
}
while(s.today()<process.argv[2]){
 date=s.today();d=+date.slice(-2);m=+date.slice(5,7)
 const weekday=new Date(date).getUTCDay()
 const schedule=names.map((n,i)=>[hours[i]+rand(48)/60,n,false])
 schedule.push([19.9+rand(15)/60,'An',true])
 for(const [hour,n,second] of schedule.sort((a,b)=>a[0]-b[0])){
  if(n==='Mai'&&weekday%6||n==='Sơn'&&date>='2027-03-01'&&date<'2028-02-01'||date<({Tú:'2027-07-01',Khoa:'2027-03-01',My:'2028-01-01'}[n]||''))continue
  s.until(hour);try{visit(n,second)}catch(e){console.error(date,n,e.stack)}
 }
 s.until(24)
 fs.writeFileSync(file,JSON.stringify(memory))
 console.log(date)
}
