function exploration(shared,state,crypto,reward){
 const writing=state.writing||[]
 const games=shared.yardGames
 const jobs=new Map(),buried=new Map(),finds=new Map()
 const rand=n=>crypto.randomInt(n)
 function handle(b,u,now){
  if(b.a==='move'||b.a==='join'||b.a==='cancelTask'){
   jobs.delete(u.id);finds.delete(u.id)
   if(b.a!=='cancelTask')delete u.hidden
   return ''
  }
  if(!['beginTask','digCell','finishTask'].includes(b.a))return ''
  const job=jobs.get(u.id)
  const key=b.a==='beginTask'?b.task:job?.key
  const task=shared.tasks[key]
  if(!Array.isArray(task))throw Error('Thao tác đã dừng.')
  const place=shared.yardObjects.find(v=>v.id===task[0])
  if(u.area!==9||Math.hypot(u.x-place.atX,u.y-place.atY)>48)throw Error('Bạn cần đến gần hơn.')
  if(key==='discard'&&!u.trash)throw Error('Túi chưa có rác.')
  if(b.a==='beginTask'){
   if(job&&now<job.end+15000)throw Error('Đang thực hiện thao tác khác.')
   const text=String(b.text||'').trim().replace(/\s+/g,' ').slice(0,24)
   if(key==='write'&&!text)throw Error('Nhập lời nhắn trước khi viết.')
   const next={key,text,end:now+task[2],id:crypto.randomUUID()}
   if(key==='catch')next.drops=games.dealPetals(rand)
   if(key==='search'){
    const all=Object.keys(games.rubbish)
    next.pieces=Array.from({length:games.pieces},()=>all.splice(rand(all.length),1)[0])
   }
   if(key==='dig'){
    // Kept apart from the job, which is sent to the player.
    next.size=games.board(state.cfg?.digLevel??2)
    buried.set(u.id,rand(next.size**2))
    next.holes=[]
   }
   finds.delete(u.id)
   jobs.set(u.id,next)
   return ''
  }
  if(job.id!==b.job)throw Error('Thao tác chưa hoàn tất.')
  if(b.a==='digCell'){
   if(key!=='dig'||job.done)throw Error('Lượt đào đã xong.')
   if(!Number.isInteger(b.cell)||b.cell<0||b.cell>=job.size**2||job.holes.some(h=>h[0]===b.cell))throw Error('Chọn một ô chưa đào.')
   const away=games.distance(b.cell,buried.get(u.id),job.size)
   job.holes.push([b.cell,away])
   job.done=!away||job.holes.length===games.shovels
   // The turn is over, so the player may see what they missed.
   if(job.done&&away)job.spot=buried.get(u.id)
   return ''
  }
  if(now<job.end||key==='dig'&&!job.done)throw Error('Thao tác chưa hoàn tất.')
  let score=0
  if(key==='catch'){
   const moves=b.moves??[]
   let last=0
   if(!Array.isArray(moves)||moves.length>400||moves.some(m=>{
    const bad=!Array.isArray(m)||!Number.isFinite(m[0])||m[0]<last||!Number.isInteger(m[1])||m[1]<0||m[1]>=games.petals.lanes
    last=m?.[0]
    return bad
   }))throw Error('Lượt hứng hoa không hợp lệ.')
   score=games.catchPetals(job.drops,moves).score
  }
  if(key==='search'){
   const answers=Array.isArray(b.answers)?b.answers:[]
   score=job.pieces.filter((k,i)=>answers[i]===games.rubbish[k][1]).length
  }
  jobs.delete(u.id)
  // The outcome stays readable for the result panel until the next turn.
  const result={key,score}
  finds.set(u.id,result)
  if(key==='write'){
   writing.unshift({name:u.name,text:job.text})
   writing.length=Math.min(5,writing.length)
   return 'Đã viết lên thân cây.'
  }
  if(key==='hide'){u.hidden=true;return 'Bạn đang trốn. Di chuyển để hiện lại.'}
  if(key==='discard'){u.trash--;return 'Đã bỏ rác vào thùng.'}
  if(key==='search'&&score<games.need)return 'Phân loại đúng '+score+'/'+games.pieces+'. Cần đúng '+games.need+' món để tìm được đồ.'
  if(key==='dig'&&job.holes.at(-1)[1])return 'Hết lượt xẻng. Món đồ nằm ở chỗ có rương kia, tiếc quá!'
  if(reward){
   const found=reward(key,u,score)
   Object.assign(result,{item:found.item,grade:found.grade,amount:found.amount})
   return found.message
  }
  if(key==='catch')return 'Hứng được '+score+' điểm hoa phượng.'
  const roll=crypto.randomInt(100)
  const found=(item,message)=>{result.item=item;return {item,message}}
  if(roll<1){u.pearl=(u.pearl||0)+1;return found('pearl','Tìm thấy viên bi ngọc cực hiếm!')}
  if(roll<5){u.hats=(u.hats??Number(!!u.hasHat))+1;u.hasHat=true;return found('hat','Tìm thấy mũ đỏ!')}
  if(roll<20){u.cakes=(u.cakes||0)+1;return found('cake','Tìm thấy bánh quy!')}
  if(roll<(key==='dig'?65:50)){u.coins++;return found('tem','Tìm được 1 tem!')}
  u.trash=(u.trash||0)+1
  return found('trash','Nhặt được một vỏ lon. Có thể bỏ vào thùng rác.')
 }
 // What the player may see: the running job, or how the last one ended.
 const view=u=>jobs.get(u.id)||finds.get(u.id)
 return {writing,handle,jobs,view}
}
if(typeof module!=='undefined')module.exports=exploration
