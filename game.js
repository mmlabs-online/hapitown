function createGame(crypto,state={},save=()=>{}){
const bounds=typeof module==='undefined'?{plaza,room,yardObjects,tasks,yardGames,wishingWell}:require('./square')
const yard=(typeof module==='undefined'?exploration:require('./explore'))(bounds,state,crypto)
const users=new Map(state.users),chat=[]
const housing=(typeof module==='undefined'?registry:require('./housing'))(users,state,say)
const posts=state.posts||[]
const quizzes=state.quizzes||[{id:1,author:'Sóc',owner:0,question:'Cái gì càng lấy đi càng lớn? (Hai từ)',answer:'cái hố',solved:[]}]
const normalize=t=>clean(t,100).normalize('NFC').toLowerCase().replace(/\s+/g,' ')
let track=0,start=Date.now(),last=0
const clean=(s,n)=>String(s||'').trim().slice(0,n)
function say(name,msg,details){chat.push({name,msg,...details});if(chat.length>50)chat.shift()}
function active(u){return Date.now()-u.seen<8000}
function persist(){save({...housing.snapshot(),writing:yard.writing,users:[...users],posts,quizzes})}
function settle(){
 const now=Date.now()
 let dirty=housing.expire(now)
 for(const user of users.values())if(bounds.wishingWell.settle(user,now,crypto,u=>{
  u.cakes=(u.cakes||0)+1
  return {k:'cake',text:'Giếng tặng bạn bánh quy!'}
 }))dirty=true
 if(dirty)persist()
}
function api(b){
 const now=Date.now()
 settle()
 let u=users.get(b.token)
 if(b.a==='join'){
 const name=clean(b.name,18)
 if(!name||[...users.values()].some(v=>v!==u&&active(v)&&v.name===name))throw Error('Chọn tên khác nhé!')
 if(!u){
 u={id:users.size+1,coins:30,x:240,y:175,next:0,ticket:0,token:crypto.randomUUID()}
 users.set(u.token,u)
 }
 Object.assign(u,{name,hair:b.hair===1?1:0,color:['#ff744f','#38b8bd','#9b84ed','#ffbf35'].includes(b.color)?b.color:'#ff744f'})
 say('Khu phố',name+' vừa vào phố.')
 }
 if(!u)throw Error('join')
 // Only credit intervals between consecutive heartbeats, once per character.
 const elapsed=now-u.seen
 let earned=0
 if(elapsed>0&&elapsed<=8000){
  const boosted=Math.max(0,Math.min(elapsed,(u.snack||0)-u.seen))
  u.progress=(u.progress||0)+elapsed+boosted
  earned=Math.floor(u.progress/300000)
  u.progress%=300000
  u.coins+=earned
 }
 if(u.idleSince==null||elapsed>=8000)u.idleSince=now
 u.seen=now
 const online=[...users.values()].filter(active)
 const day=new Date(now+7*3600000).toISOString().slice(0,10)
 const outcome=yard.handle(b,u,now)
 let feedback=outcome?.message||outcome||housing.handle(b,u,now)
 const changed=!!feedback
 switch(b.a){
 case 'well':bounds.wishingWell.start(u,now,b.at);feedback='Đã thả 1 tem.';break
 case 'layout':
  if(!Array.isArray(b.slots)||b.slots.length!==16||b.slots.some(k=>k!==null&&!['trash','pearl','flat','hat','cake','buff','lot1','lot2','lot3','lot4','lot5'].includes(k))||
   new Set(b.slots.filter(Boolean)).size!==b.slots.filter(Boolean).length)throw Error('Vị trí không hợp lệ.')
  u.slots=b.slots
  break
 case 'daily':
 if(u.day===day)throw Error('Hôm nay bạn đã nhận quà rồi.')
 u.day=day
 u.coins+=5
 feedback='Đã nhận 5 tem. Mai ghé lại nhé!'
 break
 case 'post':{
 const body=clean(b.body,400)
 if(!body)throw Error('Bạn chưa viết lời nhắn.')
 posts.unshift({author:u.name,body,time:now})
 say('👮 Chú An',u.name+' vừa đăng tin: '+body.slice(0,90)+(body.length>90?'…':''))
 feedback='Đã ghim lên bảng tin.'
 break}
 case 'quiz':{
 const question=clean(b.question,220),answer=normalize(b.answer)
 if(!question||!answer)throw Error('Cần cả câu hỏi và đáp án.')
 quizzes.unshift({id:quizzes.length+1,author:u.name,owner:u.id,question,answer,solved:[]})
 say('🦊 Sóc','Có câu đố mới của '+u.name+'! Ghé tìm mình để giải nhé.')
 feedback='Sóc đã mời cả sân giải đố!'
 break}
 case 'solve':{
 const q=quizzes.find(q=>q.id===b.id)
 if(!q||q.owner===u.id||q.solved.includes(u.id))throw Error('Bạn không thể nhận thưởng câu này.')
 if(normalize(b.answer)!==q.answer)throw Error('Chưa đúng, thử lại nhé!')
 q.solved.push(u.id)
 u.coins+=3
 feedback='Đúng rồi! Bạn nhận 3 tem.'
 break}
 case 'move':{
 const {x,y,area}=u
 if(Number.isInteger(b.area)&&b.area>=-1&&b.area<=30)u.area=b.area
 const limits=u.area===9?bounds.plaza:bounds.room
 if(Number.isFinite(b.x)&&Number.isFinite(b.y)){
  u.x=Math.round(Math.min(limits.right,Math.max(limits.left,b.x)))
  u.y=Math.round(Math.min(limits.bottom,Math.max(limits.top,b.y)))
 }
 if(x!==u.x||y!==u.y||area!==u.area)u.idleSince=now
 break}
 case 'chat':{
 const message=clean(b.msg,180)
 if(message)say(u.name,message,{sender:u.id,area:u.area,at:now})
 break}
 case 'gift':{
 const v=online.find(v=>v.id===b.id)
 if(!v||v===u||u.coins<5)throw Error('Không thể tặng quà')
 u.coins-=5;v.coins+=5;say('🎁',u.name+' tặng '+v.name+' 5 tem');break}
 case 'lotto':
 if(now<u.ticket||u.coins<3)throw Error('Chưa thể mua vé')
 u.ticket=now+60000;u.coins-=3
 const win=crypto.randomInt(100)<(u.hat?30:25)
 if(win)u.coins+=12
 say('🎟',u.name+(win?' trúng 12 tem!':' chưa trúng lần này.'));break
 case 'kick':
 if(now<u.next)throw Error('Đợi lượt tiếp theo nhé')
 u.next=now+15000
 const goal=Math.abs((now%2000)-1000)<300
 u.coins+=goal?5:1;say('⚽',u.name+(goal?' ghi bàn! +5 tem':' sút chệch. +1 tem'));break
 case 'song':track=track?0:1;start=now;break
 }
 if(earned||changed||['well','layout','join','daily','quiz','solve','post','gift','kick','lotto'].includes(b.a))persist()
 return {reward:outcome?.item,writing:yard.writing,job:yard.view(u),prices:housing.prices,listings:housing.listings,lots:housing.view(u),feedback,claimed:u.day===day,posts,quizzes:quizzes.map(q=>({
 id:q.id,question:q.question,author:q.author,mine:q.owner===u.id,done:q.solved.includes(u.id),count:q.solved.length
 })),online:online.filter(v=>!v.hidden||v===u).map(({name,id,x,y,area,color,hair,hat,snack,idleSince})=>({name,id,x,y,area,color,hair,hat,idleSince,snack:snack>now})),me:u,chat,track,start,now}
}
api.settle=settle
return api
}
if(typeof module!=="undefined")module.exports=createGame
