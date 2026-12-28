// START=2027-12-30, PACE=0, RUN_DIR riêng
const s=require('../../sim'),assert=require('node:assert/strict')
s.until(12)
let v=s.join('An')
const l=v.lots.find(l=>l.kind==='public')
assert(s.call('An','rent',{id:l.id,version:l.version,room:0,days:1}).me)
s.advance(s.DAY-15000)
v=s.call('An','move',{area:9,x:800,y:504})
let seed=42,failed=false
const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n)
const key=require('../../../seasons').center(s.now())
require('../../san')(key,s,()=>v,(a,b)=>{
 const r=s.call('An',a,b)
 if(a==='seasonPlay'){
  const round=v.me.seasonRound
  const points=require('../../../center').play(key,round.seed,b.log).points
  console.log(key,points,s.stamp(),(round.end-s.now())/1000,r.error)
  assert(round.end>s.now()&&b.log.length)
  assert.match(r.error,/chỗ ở/)
  failed=true
 }
 if(r.me)v=r
 return !r.error
},rand)
assert(failed)
