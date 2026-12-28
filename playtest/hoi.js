const E=require('../events'),S=require('../seasons')
module.exports=({n,d,m,s,vw,move,call,rand,memo,c})=>{
 move({x:800,y:504})
 for(const event of S.today(s.now()))if(!memo[event.start])memo[event.start]=call('festival',{start:event.start})
 const key=S.center(s.now())
 require('./san')(key,s,vw,call,rand)
 const host=E.host(s.now())
 if(!host)return
 move({x:E.spot.atX,y:E.spot.atY})
 function exchange(){
  const e=vw().me.event
  if(!e||e.id!==host.id)return
  const piece=host.pieces.findIndex((x,i)=>!e.have[i])
  if(piece>=0&&E.spare(e.have)>=c.eventSwap)call('eventSwap',{piece})
 }
 exchange()
 call('eventGift')
 exchange()
 if(call('eventStart'))for(const [stage,kind] of host.stages.entries()){
  const round=vw().me.event?.round
  if(!round)break
  let log=[]
  if(kind==='catch')log=E.deal(E.seedOf(round)).filter(x=>!x.coal&&rand(6)).map(x=>[x.at+E.fall-250,x.x])
  else if(kind==='pairs')log=Array.from({length:12},(_,i)=>[1000*i,i])
  else for(let t=100;t<E.dropTime;t+=100)if(E.chimneys.some(x=>Math.abs(E.sleigh(t).x-x)<9)&&t>(log.at(-1)?.[0]||0)+1300)log.push([t,0])
  s.advance(30000)
  if(!call('eventStage',{stage,id:round.id,log}))break
 }
 const e=vw().me.event
 if(!e)return
 const piece=host.pieces.findIndex((x,i)=>!e.have[i])
 if(piece>=0&&E.spare(e.have)>=c.eventSwap)call('eventSwap',{piece})
 if(piece<0&&!e.done)call('eventReward')
}
