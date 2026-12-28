let marketTab=0,marketKey=''
const tabs=['Chợ','Đấu giá nhà đất','Đấu giá vật phẩm','Đăng bán']

function market(tab,selected){
 marketTab=tab
 mode='market'
 $('title').textContent='Chợ khu phố'
 content.replaceChildren()
 note.textContent=''
 if(!box.open)box.showModal()
 function add(tag,text='',parent=content){
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
 }
 function btn(text,fn,parent){
  const b=add('button',text,parent)
  b.onclick=fn
  return b
 }
 const nav=add('nav')
 tabs.forEach((t,i)=>btn(t,()=>market(i),nav).classList.toggle('active',tab===i))
 const me=s.me
 const bag='Túi đồ · '+(me.hats??Number(!!me.hasHat))+' mũ đỏ · '+(me.cakes||0)+' bánh quy'
 add('p',bag)
 if(tab===3){
  const asset=add('select'),duration=add('select')
  function option(el,text,value){add('option',text,el).value=value}
  for(const l of s.lots)if(l.owner===me.id&&!l.auction)option(asset,l.name,l.id)
  if(me.hasHat)option(asset,'Mũ đỏ','hat')
  if(me.cakes)option(asset,'Bánh quy','cake')
  if(!asset.length){add('p','Chưa có tài sản để đăng. Ghé tiệm thời trang mua mũ hoặc tiệm tạp hóa mua bánh mang về.');asset.remove();duration.remove();return}
  if(selected)asset.value=selected
  for(const m of [0,1,15,60,1440])option(duration,m?'Đấu giá · '+(m===1440?'24 giờ':m+' phút'):'Chợ · Giá cố định',m)
  add('p','Giá bán hoặc giá khởi điểm (tem)')
  const price=add('input')
  price.type='number';price.min=1;price.max=9999;price.placeholder='1–9999'
  add('p','Đấu giá sẽ thay tin bán trực tiếp. Chỉ được rút trước lượt trả giá đầu tiên. Vật phẩm được giữ tại chợ đến khi đóng tin.')
  btn('Đăng tin',()=>{
   const lot=s.lots.find(l=>l.id===Number(asset.value))
   api('list',{lot:lot?.id,version:lot?.version,item:asset.value,minutes:Number(duration.value),price:price.valueAsNumber})
  })
  return
 }
 if(tab)add('p','Giá tăng tối thiểu 1 tem. Chợ giữ tiền của người dẫn đầu và hoàn ngay khi có giá cao hơn. Hết giờ, người trả cao nhất nhận tài sản.')
 const feed=add('div')
 feed.id='feed'
 marketKey=''
 refreshMarket()
 content.scrollTop=0
}
function refreshMarket(){
 const feed=$('feed')
 if(mode!=='market'||!box.open||!feed)return
 const key=JSON.stringify([s.lots,s.listings])
 if(key===marketKey)return
 marketKey=key
 const pos=content.scrollTop
 const drafts=new Map([...feed.querySelectorAll('input')].map(el=>[el.id,el.value]))
 feed.replaceChildren()
 const fixed=s.lots.filter(l=>l.sale).map(l=>({lot:l.id,name:l.name,price:l.sale,seller:l.owner,fixed:true}))
 for(const e of [...s.listings,...fixed]){
  if((!e.end?0:e.lot?1:2)!==marketTab)continue
  const l=s.lots.find(v=>v.id===e.lot)
  const card=document.createElement('article')
  feed.append(card)
  function el(tag,text){
   const node=document.createElement(tag)
   node.textContent=text
   card.append(node)
   return node
  }
  function action(text,fn){el('button',text).onclick=fn}
  card.append(itemIcon(l?(l.rooms===8?'hotel':'home'):e.item,54))
  const mine=e.seller===s.me.id
  el('p',(l?.name||e.name)+' · '+e.price+' tem'+(mine?' · Của bạn':''))
  if(l)el('small',l.occupied+'/'+l.rooms+' phòng đã thuê · Giữ nguyên hợp đồng')
  const trade=(action,price)=>api('trade',{action,id:e.id,price})
  if(e.end){
   el('small',e.bidder?'Giá cao nhất':'Giá khởi điểm')
   el('p','').dataset.end=e.end
  }
  if(e.fixed){
   action(mine?'Gỡ tin':'Mua ngay',()=>api('property',{id:l.id,version:l.version,action:mine?'sale':'buy',price:0}))
  }else if(mine){
   if(!e.bidder)action('Rút tin',()=>trade('cancel'))
  }else if(!e.end)action('Mua ngay',()=>trade('buy'))
  else if(e.bidder===s.me.id)el('p','Bạn đang dẫn đầu')
  else{
   const input=el('input','')
   input.id='bid'+e.id;input.type='number';input.min=e.price+(e.bidder?1:0);input.max=9999
   input.value=drafts.get(input.id)??input.min
   action('Trả giá',()=>trade('bid',input.valueAsNumber))
  }
 }
 if(!feed.children.length)feed.textContent='Chưa có tin. Chọn Đăng bán để mở phiên đầu tiên.'
 content.scrollTop=pos
 tickMarket()
}
function tickMarket(){
 for(const el of document.querySelectorAll('#feed [data-end]')){
  const seconds=Math.max(0,Math.ceil((Number(el.dataset.end)-Date.now()-offset)/1000))
  el.textContent='Còn '+Math.floor(seconds/60)+' phút '+seconds%60+' giây'
 }
}
setInterval(tickMarket,1000)
