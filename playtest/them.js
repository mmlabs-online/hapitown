module.exports=function({n,m,d,vw,call,move,id,item,buy,memo,rand,s,R,c}){
 const v=vw(), me=v.me
 require('./extra')(arguments[0])
 const own=v.lots.find(l=>l.owner===me.id&&l.kind!=='hotel')
 const lot=(l,a,args)=>call(a,{id:l.id,version:vw().lots.find(x=>x.id===l.id).version,...args})
 if(own&&!memo.decor){
  lot(own,'homeName',{name:'Góc '+n})
  move(R.supplier)
  if(item('fan')||call('supplyBuy',{key:'fan',price:R.supplies.fan[1]}))memo.decor=call('arrange',{lot:own.id,items:[[item('fan').id,0,0,0]]})
 }
 if(n==='Quân'&&own&&memo.decor){
  for(const key of ['wall3','floor2']){
   const f=require('../decor').finishes[key]
   if(f&&!memo[key])memo[key]=call('finishBuy',{key,price:f[1]})
  }
  if(!memo.room&&memo.wall3)memo.room=call('arrange',{lot:own.id,items:[[item('fan').id,0,0,0]],wall:3,floor:memo.floor2?2:0})
 }
 if(n==='Chi'){
  const key=Object.keys(R.suitOf).find(k=>R.suitOf[k][0]===v.suitSeason&&!item(k))
  if(key&&me.coins>R.suitPrice(key,c)+15){move(R.tailor);call('suit',{key,price:R.suitPrice(key,c)})}
 }
 if(n==='An'&&own&&own.kind!=='villa'){
  const next=v.lots.find(l=>l.kind===(own.kind==='flat'?'house':'villa')&&!l.owner&&l.sale)
  if(next){
   const price=next.sale-R.homeQuote(own.kind,c).offer
   if(me.coins>=price)lot(next,'swapHome',{price,confirm:true})
  }
 }
 if(n==='Bình'){
  const h=v.lots.find(l=>l.kind==='hotel'&&l.owner===me.id&&!l.rates[0])
  if(h){
   lot(h,'hotelName',{name:'Nhà nghỉ Bình'})
   for(let room=0;room<4;room++)lot(h,'rate',{room,price:3})
  }
 }
 if(n==='Hải'&&d===6){
  const l=v.lots.find(x=>x.stay)
  if(l)lot(l,'extend',{days:2})
  call('gift',{id:id('Hà'),amount:7})
 }
 if(n==='Hà'){
  if(id('Chi')){
   if(!memo.friend&&call('friendAsk',{id:id('Chi')}))memo.friend=!s.call('Chi','friendAnswer',{id:me.id,yes:true}).error
   call('heart',{id:id('Chi')})
   if(d%3===1)call('flower',{id:id('Chi'),kind:'daisy'})
  }
  if(d===5)call('speaker',{text:'Chào tháng mới!'})
  if(d===9)call('song')
  if(d===12)call('requestSong',{track:1})
  if(d===16)call('listen',{on:true})
  if(d===23)call('title',{title:''})
 }
 if(n==='Chi'&&d===4){
  call('avatar',{face:1});call('profile',{name:n,color:me.color==='#38b8bd'?'#9b84ed':'#38b8bd'})
  call('flairSet',{key:'sky',target:'chat',on:false})
 }
 if(n==='Tú'){
  if(d===1)for(const role of Object.keys(R.npcs).slice(0,4))call('meet',{role})
  if(d%6===0){
   const house=v.lots.find(l=>l.owner&&l.kind!=='hotel'&&l.owner!==me.id)
   if(house)call('visitHouse',{id:house.id})
  }
 }
 if(n==='Dũng'){
  const o=item('dog')
  if(o){
   if(!memo.pet)memo.pet=call('petName',{id:o.id,name:'Đốm'})
   if(o.pet?.hp<50||d===2){move(R.vet);call('petHeal',{id:o.id,fee:c.vetFee})}
   if(d%7===2&&buy('kibble'))call('petFeed',{id:o.id,food:item('kibble').id})
  }
  if(rand(2)){move(R.fair);call('rings',{at:s.now()-500-rand(1400),to:s.now()})}
  else if(require('../seasons').center(s.now())==='well'){move({x:800,y:504});call('well',{at:s.now()})}
  if(d===3)call('donate',{budget:true,amount:25})
  if(d===7&&buy('berry')){
   const key=item('berry').id
   if(call('drop',{id:key,place:'ground',confirm:true}))call('pickup',{id:key})
  }
  if(d===11&&buy('apple'))call('destroy',{id:item('apple').id,confirm:true})
  if(d%8===3){
   move({x:1424,y:742})
   if(call('beginTask',{task:'hide'}))call('cancelTask',{job:vw().job.id})
  }
 }
 if(v.chief===me.id){
  if(d===2)call('post',{body:'Mời mọi người góp ý cho sân chơi.'})
  if(d===4)call('townGift',{amount:1,count:v.roster.length})
  if(d===6)call('sponsor',{game:'kick',count:5,amount:2})
 }
 if(v.chief&&me.id!==v.chief&&d===17)call('rateChief',{id:v.chief,stars:Object.keys(R.survey).map(()=>3+rand(3))})

 if(n==='Hải'&&item('berry'))call('eat',{id:item('berry').id,count:me.items.filter(x=>x.k==='berry').length})
 const fine=v.fines?.find(x=>x.user===me.id&&!x.closed&&!x.appeal&&s.now()-x.at<2*s.DAY)
 if(fine)call('appeal',{id:fine.id,text:'Xin xem lại biên bản.'})
 if(me.pending?.[0]?.pet&&me.bagLevels[3]<R.bagSteps)call('bagGrow',{bag:3,price:R.bagPrice(me.bagLevels[3],c)})
 if(me.pending?.length&&me.items.some(o=>o.k==='tea'))call('destroy',{id:item('tea').id,confirm:true})
 if(me.pending?.length)call('collect',{id:me.pending[0].id})
 if(n==='Tú'||n==='Ngọc'||require('../events').host(s.now())&&['Chi','Hà','Sơn','Bình','An'].includes(n)&&!(n==='An'&&s.stamp().slice(11,13)<'12'))require('./hoi')({n,d,m,s,vw,move,call,rand,memo,c})
 if(n==='Chi'&&d===7){
  const a=me.items.find(o=>R.goods[o.k])
  const b=me.items.find(o=>a&&a.id!==o.id&&R.goods[o.k]?.[3]===R.goods[a.k][3])
  if(b)call('swap',{id:a.id,target:b.id})
  call('title',{title:''})
 }
 if(n==='Hải'&&d%5===3&&call('challenge',{key:'tea'})){
  const seq=vw().challenge.seq.slice();if(!rand(3))seq[2]=3
  s.advance(seq.length*R.fair.memoStep+800);call('attempt',{seq})
 }
 if(n==='Dũng'&&d===5)call('donate',{amount:90,budget:true})
 if(me.id===v.chief){
  if(d===3)call('townSlogan',{text:'Cùng vui tháng '+m})
  if(d===9){
   move(R.contractor)
   const key='sky',target='name',price=R.flairPrice(key,null,c)
   if(call('townFlairBuy',{key,target,price})){
    call('townFlairSet',{key,target,on:false})
    call('townFlairSell',{key,target,price:R.townResale(price,c)})
   }
   if(call('supplyBuy',{key:'bench',price:R.supplies.bench[1]})){
    const o=vw().outdoors?.find(x=>x.k==='bench')
    if(o&&m%2===1)call('arrange',{outside:true,items:[[o.id,8,12,0]]})
    else if(o)call('townSell',{id:o.id,price:R.townResale(R.supplies.bench[1],c)})
   }
  }
 }
 if(n==='Tú'&&own&&m===9){
  if(d===11&&lot(own,'listHome',{minutes:0,price:390})){
   const listing=vw().listings.find(x=>x.lot===own.id)
   if(listing)call('trade',{id:listing.id,action:'cancel'})
  }
  if(d===20)lot(own,'sellHome',{confirm:true,price:R.homeQuote('flat',c).offer})
 }
 if(n==='Mai'&&d<8)call('leave')

 if(n==='Khoa'&&d%4===1){
  move({x:750,y:600});s.call('Dũng','move',{area:9,x:760,y:600})
  for(let j=0;j<3;j++)if(!call('attack',{id:id('Dũng')}))break
  const r=vw().me.rehab
  if(r&&d%8===1)call('payRehab',{start:r.start,paid:r.paid,amount:1})
 }

 const box=me.items.find(o=>R.boxes.includes(o.k))
 if(box&&me.coins>30)call('open',{id:box.id,fee:c.fee[R.boxes.indexOf(box.k)]})
 if(n==='Ngọc'){
  const pets=me.items.filter(o=>o.pet)
  if(pets.length>=c.petLimit+(me.bagLevels?.[3]||0)*R.bagStep[3]-3){
   const spare=pets.find((o,i)=>pets.slice(i+1).some(x=>o.k===x.k))||pets.find(o=>!R.festive[o.k])
   if(spare&&!call('send',{id:spare.id,to:id(['My','Tú','Bình','Sơn','Vy','Chi'][d%6])})){
    const quote=R.depotQuote(spare,c)
    if(quote){move(R.depot);call('depotSell',{id:spare.id,price:quote.offer,confirm:true})}
   }
  }
  call('move',{area:19,x:240,y:260})
  const a=vw().park?.animals?.find(o=>R.festive[o.k]&&!pets.some(p=>p.k===o.k))||vw().park?.animals?.[0]
  if(a&&me.coins>8&&call('buy',{key:'lasso',price:c.lassoPrice})){
   const [x,y]=R.parkSpots[a.spot]
   call('move',{area:19,x,y})
   call('capture',{id:a.id,odds:R.catchOdds(a.k,null,c,me.stats[4])})
  }
  for(let tryNo=0;tryNo<8&&require('../events').petDays(s.now()).length;tryNo++){
   s.advance(92000)
   call('move',{area:19,x:240,y:260})
   const animal=vw().park?.animals?.find(o=>R.festive[o.k]&&!item(o.k))
   if(!animal||vw().me.coins<30||!call('buy',{key:'lasso',price:c.lassoPrice}))continue
   const [x,y]=R.parkSpots[animal.spot]
   call('move',{area:19,x,y})
   call('capture',{id:animal.id,odds:R.catchOdds(animal.k,null,c,vw().me.stats[4])})
  }
  move(R.zoo)
  const pet=vw().me.items.find(o=>o.pet&&!o.worn)
  if(pet&&d%3===1)call('zooBoard',{id:pet.id,minutes:15,price:R.zooPrice(15,c)})
  if(d%7===3)call('zooDonate',{id:'zoo',amount:2})
 }
 if(n==='Dũng'||n==='Hải'&&d%4===2){
  const key=require('../seasons').center(s.now())
  move({x:800,y:504})
  require('./san')(key,s,vw,call,rand)
 }
 if(n==='Khoa'&&!memo.erased&&d>=6){
  const medal=me.items.find(o=>R.isSouvenir(o)&&o.original===me.id)
  if(medal)memo.erased=call('eraseSouvenir',{id:medal.id,confirm:true})
 }
 if(n==='Dũng'&&!own&&!memo.house){
  const house=v.lots.find(l=>l.kind==='house'&&l.sale>0&&!l.owner)
  if(house&&me.coins>=house.sale)memo.house=lot(house,'buyHome',{price:house.sale})
 }
 if(n==='Tú'&&m===10&&d===10){
  const an=id('An')
  if(call('propose',{id:an})&&!s.call('An','accept',{id:me.id,yes:true}).error)call('withdraw')
 }
 if(n==='Lan'&&m===10&&d===2)call('birth',{value:'1994-10-19',share:true})
 if(n==='An'&&m===10&&d===19)call('wish',{id:id('Lan'),text:'Chúc mừng sinh nhật!'})
 if(n==='Hải'&&m===10&&d===13){
  const free=c.stuffLimit-vw().me.items.filter(o=>!R.goods[o.k][3]).length
  if(free>0&&call('buy',{key:'berry',count:free,price:1})&&call('challenge',{key:'pastry'})){
   const seq=vw().challenge.seq.slice()
   s.advance(seq.length*R.fair.memoStep+800);call('attempt',{seq})
   call('eat',{id:item('berry').id})
   const o=vw().me.pending?.[0]
   if(o)call('collect',{id:o.id})
  }
 }

 if(n==='Chi'&&m===11&&d===2&&me.coins>22){
  call('donate',{amount:me.coins-12,social:true})
  if(call('leave'))call('social')
 }
 if(n==='Tú'&&d>=10&&!memo.couple&&me.coins>300){
  const other=id('Mai')
  if([0,6].includes(new Date(s.today()).getUTCDay())&&other){
   if(!memo.engaged&&call('propose',{id:other}))memo.engaged=!s.call('Mai','accept',{id:me.id,yes:true}).error
   if(memo.engaged){
    for(const k of R.vows)if(!item(k))buy(k)
    const guests=v.roster.filter(x=>x.id!==me.id&&x.id!==other&&x.name!=='GM Trực')
    for(const x of guests)if(!memo.guests?.includes(x.id)&&call('invite',{id:x.id}))(memo.guests||=[]).push(x.id)
    if(call('marry',{id:other,price:c.marriage})){
     memo.couple=true
     const w=vw().weddings.find(x=>x.ids.includes(me.id)&&!x.paid)
     if(w)for(const who of ['An','Lan','Dũng'])s.call(who,'card',{id:w.id,amount:8,text:'Trăm năm hạnh phúc!'})
    }
   }
  }
 }
 if(n==='Tú'&&memo.couple&&!memo.split){
  for(let j=0;j<6;j++){s.advance(15000+rand(2000));call('kick')}
  if(item('scissors'))memo.split=call('divorce',{price:c.divorce})
 }
 if(n==='Dũng'&&item('scissors'))call('send',{id:item('scissors').id,to:id('Tú')})
}
