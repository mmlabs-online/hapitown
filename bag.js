let selectedKey, moving, packKey
$('bag').onclick=()=>{
 mode='bag'
 moving=false
 packKey=''
 $('title').textContent='🎒 Túi của '+s.me.name
 note.textContent=''
 if(!box.open)box.showModal()
 renderBag()
}
function inventory(){
 const u=s.me,items=[]
 if(u.trash)items.push({key:'trash',icon:'🥫',name:'Vỏ lon',count:u.trash,info:'Rác · Đến thùng rác trong sân để vứt.'})
 if(u.pearl)items.push({key:'pearl',icon:'🔮',name:'Bi ngọc',count:u.pearl,info:'Vật phẩm sưu tầm cực hiếm · Tỉ lệ tìm thấy 1%.'})
 if(u.flat)items.push({key:'flat',icon:'🏢',name:'Căn hộ A'+u.flat,base:10,estate:true,
  info:'Chỗ ở cá nhân · Không cho thuê. Hoàn 10 tem khi trả căn hộ.',place:1})
 for(const l of s.lots)if(l.owner===u.id){
  const hotel=l.rooms===8
  items.push({key:'lot'+l.id,icon:hotel?'🏨':'🏡',name:l.name,base:hotel?60:25,estate:true,
   info:(hotel?'Khách sạn':'Nhà riêng')+' · '+l.occupied+'/'+l.rooms+' phòng đã thuê. '+(l.rent?l.rent+' tem mỗi phòng / 7 ngày.':'Chưa mở cho thuê.')+
    (l.auction?' Đang đấu giá.':l.sale?' Đang rao '+l.sale+' tem.':''),
   place:lotIds.indexOf(l.id),auction:l.auction,trade:!l.auction})
 }
 if(u.hasHat)items.push({key:'hat',icon:'🧢',name:'Mũ đỏ',base:5,count:u.hats||1,equipped:u.hat,
  info:'Trang bị · May mắn +5 điểm phần trăm khi đội. Tỉ lệ trúng xổ số tăng từ 25% lên 30%. Mũ trùng không cộng dồn.',trade:true})
 if(u.cakes)items.push({key:'cake',icon:'🍪',name:'Bánh quy',base:2,count:u.cakes,
  info:'Tiêu hao · Nhân đôi tốc độ kiếm tem online trong 10 phút. Dùng thêm sẽ nối dài thời gian.',trade:true})
 if(u.snack>s.now)items.push({key:'buff',icon:'⚡',name:'Năng lượng bánh quy',until:u.snack,
  info:'Hiệu ứng đang chạy · +100% tốc độ kiếm tem online. Thời gian vẫn trôi khi rời phố.'})
 return items
}
function renderBag(){
 const u=s.me,items=inventory()
 const signature=JSON.stringify([items,u.slots,s.prices,selectedKey,moving])
 const boost=u.snack>s.now
 function update(){
  $('earning').value=u.progress||0
  $('rate').textContent='+1 tem sau mỗi '+(boost?'2 phút 30 giây':'5 phút')+' online · 🎟 '+(u.hat?30:25)+'%'
  const timer=$('effectTime')
  if(timer&&boost){
   const seconds=Math.ceil((u.snack-s.now)/1000)
   timer.textContent='Còn '+Math.floor(seconds/60)+' phút '+seconds%60+' giây'
  }
 }
 if(packKey===signature){update();return}
 const slots=(u.slots||Array(16).fill(null)).map(k=>items.find(v=>v.key===k)||null)
 for(const item of items)if(!slots.includes(item))slots[slots.indexOf(null)]=item
 let chosen=items.find(v=>v.key===selectedKey)
 if(!chosen){chosen=items[0];moving=false}
 selectedKey=chosen?.key
 packKey=JSON.stringify([items,u.slots,s.prices,selectedKey,moving])
 content.innerHTML='<div class="pack"><div><div class="slots" id="slots"></div><small id="rate"></small><progress id="earning" max="300000"></progress><div id="arrange"></div></div><div class="sheet" id="sheet"></div></div>'
 const panel=$('sheet')
 function add(tag,label,parent=panel){
  const el=document.createElement(tag)
  el.textContent=label
  parent.append(el)
  return el
 }
 function action(label,fn,parent){add('button',label,parent).onclick=fn}
 slots.forEach((item,i)=>{
  const btn=add('button','',$('slots'))
  if(item)btn.append(itemIcon(itemKey(item),52))
  btn.className=item?'filled'+(item.estate?' estate':'')+(item===chosen?' chosen':''):''
  btn.title=item?.name||'Ô trống '+(i+1)
  btn.setAttribute('aria-label',btn.title)
  if(item?.count>1||item?.equipped)add('span',(item.equipped?'✓':'')+(item.count>1?'×'+item.count:''),btn)
  btn.onclick=()=>{
   if(moving){
    const j=slots.indexOf(chosen)
    ;[slots[i],slots[j]]=[slots[j],slots[i]]
    moving=false
    api('layout',{slots:slots.map(v=>v?.key||null)})
   }else if(item){selectedKey=item.key;renderBag()}
  }
 })
 if(!chosen){
  add('h3','Túi còn trống')
  add('p','Ghé tiệm để mua món đầu tiên hoặc đăng ký chỗ ở tại văn phòng.')
  action('Mua bánh',()=>visit(5))
  action('Xem mũ',()=>visit(6))
  action('Nhà đất',()=>visit(0))
 }else{
  action(moving?'Hủy di chuyển':'Đổi vị trí',()=>{moving=!moving;renderBag()},$('arrange'))
  $('arrange').children[0].className='move'
  if(moving)add('small','Chọn một ô trống hoặc một món để đổi chỗ.',$('arrange'))
  panel.append(itemIcon(itemKey(chosen),74));add('h3',chosen.name)
  add('p',chosen.info)
  if(chosen.until)add('p','').id='effectTime'
  else{
   add('p',chosen.key==='cake'?'Hạn bảo quản · Vĩnh viễn':'Thời hạn · Vĩnh viễn')
   if(chosen.base===undefined){add('small','Chưa niêm yết giá');return}
   const last=s.prices[chosen.key]
   add('p','Giá gốc · '+chosen.base+' tem')
   add('p','Giá hiện tại · '+(last??chosen.base)+' tem')
   add('small',last?'Theo giao dịch gần nhất':'Dùng giá gốc vì chưa có giao dịch')
  }
  if(chosen.key==='hat')action(u.hat?'Tháo mũ':'Đội mũ',()=>api('hat'))
  if(chosen.key==='cake')action('Ăn 1 bánh',()=>api('eat'))
  if(chosen.estate)action('Quản lý',()=>visit(chosen.place))
  if(chosen.auction)action('Xem phiên',()=>market(1))
  if(chosen.trade)action('Bán / Đấu giá',()=>market(3,chosen.key.replace(/^lot/,'')))
 }
 update()
}
