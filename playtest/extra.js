module.exports=({n,d,m,vw,move,call,id,item,buy,memo,s,R,c,rand})=>{
 const {me,lots}=vw()
 if(n==='Ngọc'&&d===2){
  const level=me.bagLevels?.[3]||0
  if(level<R.bagSteps)call('bagGrow',{bag:3,price:R.bagPrice(level,c)})
 }
 if(n==='Hà'&&d%6===0)call('wrap')
 if(n==='Chi'){
  if(me.usage[1]>=me.bagLimits[1]-1&&me.bagLevels[1]<R.bagSteps)call('bagGrow',{bag:1,price:R.bagPrice(me.bagLevels[1],c)})
  const o=me.items.find(o=>R.suitOf[o.k])
  if(o&&d%5===1){
   if(!o.worn)call('equip',{id:o.id})
   if(call('look',{id:o.id,on:false}))call('look',{id:o.id,on:true})
  }
  if(!memo.salon&&me.coins>15){
   move(R.salon)
   const body=me.body.slice();body[0]=body[0]?0:1
   memo.salon=call('makeup',{body,price:R.makeupPrice(me,body,null,c)})
  }
 }
 if(n==='Quân'&&!memo.full){
  const l=lots.find(l=>l.owner===me.id)
  move(R.supplier)
  const keys=['sofa','teaSet','rugFlower']
  for(const key of keys)if(!item(key))call('supplyBuy',{key,price:R.supplies[key][1]})
  if(l&&keys.every(item))memo.full=call('arrange',{lot:l.id,items:keys.map((k,i)=>[item(k).id,0,[0,2,1][i],0]),wall:3,floor:1})
 }
 if(n==='Quân'&&d===9)call('arrange',{outside:true,items:[]})
 if(n==='Dũng'&&d%5===0&&call('challenge',{key:['candles','betel','pastry'][rand(3)]})){
  const seq=vw().challenge.seq.slice(0,4+rand(6))
  if(!rand(4))seq[2]=2
  s.advance(R.fair.memoStep*seq.length+1200);call('attempt',{seq})
 }
 if(n==='Hải'&&d===5){
  const key=['moto','scooter','car','sportBike'].find(k=>!item(k)&&R.goods[k][2]<me.coins-150)
  move(R.garage)
  if(key&&buy(key))call('equip',{id:item(key).id})
 }
 if([12,1,2].includes(m)&&['Dũng','Chi','Lan','Ngọc'].includes(n)){
  const {atX:x,atY:y}=require('../play').spot
  move({x,y});call('snowman')
 }
 if(n==='Dũng'){
  if(d===1||d===15)call('wrap')
  move(R.fair)
  if(call('trivia')){s.advance(3200);call('triviaPick',{pick:rand(4)})}
  if(d===6){call('playAllow',{on:false});call('playAllow',{on:true})}
 }
 if(n==='Hà'){
  if(d===1){call('heartAll');call('paper');call('paperHide',{on:!!(m%2)});call('inboxSeen')}
  if(d===2){call('keepsakes',{id:id('Chi')});call('keepsakeWrite',{id:id('Chi'),text:'Hẹn nhau mùa hoa tháng '+m,ink:1})}
  if(d===3){s.call('Chi','keepsakeDrop',{id:id('Chi'),from:me.id});call('workCall',{id:id('Chi')})}
  if(d===4)call('friendAsk',{id:id('An')})
  if(d===5)call('friendCancel',{id:id('An')})
  if(d===6&&call('friendAsk',{id:id('Lan')}))s.call('Lan','friendAnswer',{id:me.id,yes:true})
  if(d===8)call('friendDrop',{id:id('Lan')})
  if(d===9)call('autoRent',{on:true})
  const l=lots.find(l=>l.owner===id('Quân'))
  if(l&&d===11){call('visitHouse',{id:l.id});call('praise',{id:l.id});call('podiums')}
 }
 if(n==='Quân'&&d<3){
  const l=lots.find(l=>l.owner===me.id)
  if(l)call('homeDoor',{id:l.id,shut:d===1})
 }
 if(n==='Khoa'&&d%5===3){
  call('emote',{what:'angry'})
  move({x:750,y:600});s.call('Dũng','move',{area:9,x:760,y:600})
  if((item('glue')||buy('glue'))&&call('play',{kind:'glue',id:id('Dũng')})){
   s.advance(1500);s.call('Dũng','buy',{key:'towel',price:R.goods.towel[2]});s.call('Dũng','playClean')
  }
 }
}
