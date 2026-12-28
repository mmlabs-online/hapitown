const C=require('../center')
module.exports=(key,s,vw,call,rand)=>{
 if(!C.games[key]||!call('seasonStart',{key}))return
 const {seed,id}=vw().me.seasonRound,log=[],time=C.games[key].time
 const delay=()=>340+rand(150)
 if(key==='mai'){
  for(const o of C.pops(seed)){
   const t=o.at+delay()
   if(t<time&&t>(log.at(-1)?.[0]||0)+220&&(o.kind==='bad'?!rand(15):rand(7)))log.push([t,o.hook])
  }
 }else for(let t=420;t<time;t+=delay()){
  const v=C.play(key,seed,log,t)
  if(!rand(12))continue
  if(key==='pool'){
   const fish=C.swimmers(seed).find((o,i)=>o.kind!=='bad'&&!v.taken.has(i)&&C.swim(o,t-380)?.x>0&&C.swim(o,t))
   if(fish){const p=C.swim(fish,t);log.push([t,Math.round(p.x)+rand(19)-9,Math.round(p.y)+rand(19)-9])}
  }else if(key==='fire'){
   const i=v.plates.findIndex(p=>p.heat>.93+rand(20)/100)
   if(i>=0)log.push([t,i])
  }else if(t>v.from+380&&log.length<24&&Math.abs(C.swing(seed,v.tower.length,t-v.from)-v.tower.at(-1).x)<6+rand(10))log.push([t])
 }
 s.advance(time+delay());call('seasonPlay',{id,log})
}
