function registry(users,state,say){
 const lots=state.lots||['Nhà Đào','Nhà Mơ','Nhà Trúc','Nhà Thông','Khách sạn Sao'].map((name,i)=>({
  name,id:i+1,rooms:i===4?8:2,sale:i===4?60:25,owner:0,rent:0,leases:[],version:0
 }))
 let serial=state.serial||0
 const person=id=>[...users.values()].find(v=>v.id===id)
 const hotel=l=>l.rooms===8
 const displayName=l=>!hotel(l)&&l.owner?'Nhà '+person(l.owner).name:l.name
 let sequence=state.sequence||0
 const prices=state.prices||{}
 const listings=state.listings||[]
 function hats(u,n){
  u.hats=(u.hats??Number(!!u.hasHat))+n
  u.hasHat=u.hats>0
  if(!u.hasHat)u.hat=false
 }
 function finish(entry,buyer){
  const seller=person(entry.seller)
  if(entry.lot){
   const l=lots.find(v=>v.id===entry.lot)
   delete l.auction
   if(buyer){l.owner=buyer.id;l.rent=0}
   l.version++
  }else if(entry.item==='hat')hats(buyer||seller,1)
  else (buyer||seller).cakes=((buyer||seller).cakes||0)+1
  if(buyer){
   seller.coins+=entry.price
   prices[entry.lot?'lot'+entry.lot:entry.item]=entry.price
  }
  listings.splice(listings.indexOf(entry),1)
  say('🔨 Chợ phố',buyer?buyer.name+' mua '+entry.name+' của '+seller.name+' với giá '+entry.price+' tem.':entry.name+' đã được trả lại cho '+seller.name+'.')
 }
 function expire(now){
  const due=listings.filter(e=>e.end&&e.end<=now)
  for(const e of due)finish(e,person(e.bidder))
  return due.length
 }
 function handle(b,u,now){
  for(const l of lots)l.leases=l.leases.filter(t=>t.until>now)
  const home=lots.find(l=>!hotel(l)&&l.owner===u.id)
  const stay=lots.find(l=>l.leases.some(t=>t.id===u.id))
  const leading=kind=>listings.some(e=>e.bidder===u.id&&e.lot&&hotel(lots[e.lot-1])===kind)
  const housed=home||stay||u.flat||leading(false)
  const business=lots.some(v=>hotel(v)&&v.owner===u.id)||leading(true)
  function check(ok,msg){if(!ok)throw Error(msg)}
  function pay(price,to){
   check(u.coins>=price,'Bạn chưa đủ tem.')
   u.coins-=price
   if(to)to.coins+=price
  }
  switch(b.a){
   case 'pack':
    pay(2)
    u.cakes=(u.cakes||0)+1
    return 'Đã cất bánh vào túi.'
   case 'eat':
    check(u.cakes>0,'Đã hết bánh.')
    u.cakes--
    u.snack=Math.max(now,u.snack||0)+600000
    return 'Bạn mang bánh ra sân trong 10 phút.'
   case 'list':{
    check([0,1,15,60,1440].includes(b.minutes),'Thời hạn không hợp lệ.')
    check(Number.isSafeInteger(b.price)&&b.price>0&&b.price<=9999,'Giá từ 1 đến 9999 tem.')
    const l=lots.find(v=>v.id===b.lot)
    const entry={id:sequence+1,seller:u.id,price:b.price,end:b.minutes?now+b.minutes*60000:0}
    if(l){
     check(l.owner===u.id&&!l.auction&&l.version===b.version,'Tài sản đang đấu giá hoặc đã thay đổi.')
     if(!entry.end){l.sale=b.price;l.version++;return 'Đã đăng bán ở chợ.'}
     entry.lot=l.id
     entry.name=displayName(l)
     l.sale=0
     l.auction=entry.id
     l.version++
    }else{
     check(!b.lot,'Không tìm thấy nhà.')
     entry.item=b.item
     if(b.item==='hat'){
      check(u.hasHat,'Bạn chưa có mũ.')
      hats(u,-1)
      entry.name='Mũ đỏ'
     }else{
      check(b.item==='cake'&&u.cakes>0,'Bạn chưa có bánh.')
      u.cakes--
      entry.name='Bánh quy'
     }
    }
    sequence++
    listings.push(entry)
    say('🔨 Chợ phố',u.name+(entry.end?' mở đấu giá ':' đăng bán ')+entry.name+' · '+entry.price+' tem')
    return 'Đã đăng '+entry.name+'.'
   }
   case 'trade':{
    const e=listings.find(v=>v.id===b.id)
    check(e,'Tin này đã đóng.')
    if(b.action==='cancel'){
     check(e.seller===u.id&&!e.bidder,'Không thể rút tin khi đã có người trả giá.')
     finish(e)
     return 'Đã rút tin.'
    }
    check(e.seller!==u.id,'Bạn không thể mua tài sản của mình.')
    if(!e.end){
     check(b.action==='buy','Giao dịch không hợp lệ.')
     pay(e.price)
     finish(e,u)
     return 'Đã mua '+e.name+'.'
    }
    check(b.action==='bid'&&e.bidder!==u.id,'Bạn đang dẫn đầu phiên này.')
    check(Number.isSafeInteger(b.price)&&b.price<=9999&&b.price>=e.price+(e.bidder?1:0),'Giá không hợp lệ hoặc đã bị vượt.')
    if(e.lot)check(!(hotel(lots[e.lot-1])?business:housed),'Bạn đã có hoặc đang dẫn giá tài sản cùng loại.')
    pay(b.price)
    if(e.bidder)person(e.bidder).coins+=e.price
    e.price=b.price
    e.bidder=u.id
    return 'Đang giữ '+e.price+' tem cho phiên này.'
   }
   case 'flat':
    check(!housed,'Bạn đã có chỗ ở.')
    pay(10)
    u.flat=++serial
    return 'Đã đăng ký căn hộ A'+u.flat+'.'
   case 'returnFlat':
    check(u.flat&&u.flat===b.flat,'Căn hộ đã thay đổi.')
    delete u.flat
    u.coins+=10
    return 'Đã trả căn hộ và nhận lại 10 tem.'
   case 'snack':
    pay(2)
    u.snack=Math.max(now,u.snack||0)+600000
    return 'Bạn mang theo bánh trong 10 phút!'
   case 'hat':
    if(!u.hasHat){pay(5);hats(u,1)}
    u.hasHat=true
    u.hat=!u.hat
    return u.hat?'Đã đội mũ.':'Đã cất mũ.'
   case 'property':break
   default:return ''
  }
  const l=lots.find(l=>l.id===b.id)
  check(l&&l.version===b.version,'Thông tin vừa thay đổi. Mở lại văn phòng nhé.')
  check(!l.auction,'Nhà đang đấu giá. Vui lòng vào phòng nhà đất.')
  const owner=person(l.owner)
  let message
  if(b.action==='rename'){
   check(hotel(l)&&owner===u,'Chỉ chủ khách sạn được đặt tên.')
   const name=typeof b.name==='string'?b.name.trim().replace(/\s+/g,' '):''
   check(name.length>0&&name.length<=24,'Tên khách sạn cần từ 1 đến 24 ký tự.')
   l.name=name
   message='Đã cập nhật biển tên khách sạn.'
  }else if(b.action==='buy'){
   check(l.sale>0&&owner!==u,'Căn này chưa được rao bán.')
   if(hotel(l))check(!business,'Bạn đã có khách sạn.')
   else check(!housed,'Hãy trả căn hộ, bán nhà hoặc đợi hết hợp đồng thuê trước.')
   pay(l.sale,owner)
   prices["lot"+l.id]=l.sale
   l.owner=u.id
   l.sale=l.rent=0
   message='Đã sang tên '+displayName(l)+'.'
  }else if(b.action==='rent'){
   check(!housed&&owner&&owner!==u,'Bạn đã có chỗ ở hoặc đây là tài sản của bạn.')
   check(l.rent>0&&l.leases.length<l.rooms,'Không còn phòng cho thuê.')
   pay(l.rent,owner)
   l.leases.push({id:u.id,until:now+7*86400000})
   message='Đã thuê phòng trong 7 ngày.'
  }else{
   check(owner===u&&['sale','rate'].includes(b.action),'Bạn không phải chủ sở hữu.')
   check(Number.isSafeInteger(b.price)&&b.price>=0&&b.price<=9999,'Nhập số nguyên từ 0 đến 9999.')
   l[b.action==='sale'?'sale':'rent']=b.price
   message='Đã cập nhật giá.'
  }
  l.version++
  return message
 }
 function view(u){
  return lots.map(({leases,...l})=>({...l,name:displayName(l),ownerName:person(l.owner)?.name||'',occupied:leases.length,
   until:leases.find(t=>t.id===u.id)?.until}))
 }
 return {handle,view,expire,listings,prices,snapshot:()=>({lots,serial,listings,sequence,prices})}
}
if(typeof module!=='undefined')module.exports=registry
