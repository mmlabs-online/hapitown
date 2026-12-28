const assert=require('node:assert/strict')
const create=require('./game')
const {yardObjects,tasks,yardGames}=require('./square')
// Digs like a careful player: always the hole that splits the remaining places best.
function digOut(probe,n=9){
 const {yardGames:g}=require('./square')
 let left=Array.from({length:n*n},(_,i)=>i)
 for(let turn=1;turn<=g.shovels;turn++){
  let best,size=Infinity
  for(const cell of left){
   const groups={}
   for(const x of left)groups[g.distance(cell,x,n)]=(groups[g.distance(cell,x,n)]||0)+1
   const worst=Math.max(...Object.values(groups))
   if(worst<size){best=cell;size=worst}
  }
  const away=probe(best).at(-1)[1]
  if(!away)return turn
  left=left.filter(x=>x!==best&&g.distance(best,x,n)===away)
 }
}
let state,now=Date.now(),roll=0
Date.now=()=>now
const start=()=>create({...require('crypto'),randomInt:n=>Math.min(roll,n-1)},state,v=>state=JSON.parse(JSON.stringify(v)))
let api=start()
const join=name=>api({a:'join', birth: '1999-03-03',name}).me.token
const token=join('Hoa'),other=join('An')
const act=(a,data={})=>api({a,token,...data})
function near(id){
 const t=yardObjects.find(t=>t.id===id)
 act('move',{area:9,x:t.atX,y:t.atY})
}
function doTask(task,text){
 const start=act('beginTask',{task,text}).job,job=start.id
 const play=task==='search'?{answers:start.pieces.map(k=>yardGames.rubbish[k][1])}:{}
 assert.throws(()=>act('finishTask',{job}))
 if(task==='dig')assert(digOut(cell=>act('digCell',{job,cell}).job.holes))
 assert.throws(()=>act('beginTask',{task,text}))
 now+=tasks[task][2]
 const result=act('finishTask',{job,...play})
 assert.throws(()=>act('finishTask',{job}))
 return result
}
assert.throws(()=>act('beginTask',{task:'dig'}))
near('tree')
doTask('write','Hẹn dưới gốc phượng')
api=start()
assert.equal(api({token:other}).writing[0].text,'Hẹn dưới gốc phượng')
const fall=act('beginTask',{task:'catch'}).job
assert.equal(fall.drops.length,20)
fall.drops.forEach((d,i)=>assert(!i||Math.abs(d.lane-fall.drops[i-1].lane)<=2))
now+=tasks.catch[2]
assert(yardGames.land(fall.drops.at(-1))<tasks.catch[2])
for(const moves of [[[100,5]],[[200,1],[100,2]],'x',[[NaN,1]]])assert.throws(()=>act('finishTask',{job:fall.id,moves}))
const perfect=fall.drops.map(d=>[yardGames.land(d)-50,d.kind==='worm'?(d.lane+1)%5:d.lane])
assert(act('finishTask',{job:fall.id,moves:perfect}).job.score===20)
doTask('hide')
assert(!api({token:other}).online.some(u=>u.name==='Hoa'))
near('bin')
assert(api({token:other}).online.some(u=>u.name==='Hoa'))
roll=99
assert.equal(doTask('search').me.trash,1)
assert.equal(doTask('discard').me.trash,0)
const job=act('beginTask',{task:'search'}).job.id
act('cancelTask')
now+=5000
assert.throws(()=>act('finishTask',{job}))
const messy=act('beginTask',{task:'search'}).job
now+=tasks.search[2]
const before=act('poll').me.trash
assert.match(act('finishTask',{job:messy.id,answers:[]}).feedback,/0\/8/)
assert.equal(act('poll').me.trash,before)
near('sand')
// The buried place is never sent, the same hole cannot be dug twice, and five misses end the turn.
const dig=act('beginTask',{task:'dig'}).job
assert(!JSON.stringify(act('poll')).includes('buried'))
const far=[...Array(81).keys()].filter(c=>c!==80).slice(0,5)
act('digCell',{job:dig.id,cell:far[0]})
assert.throws(()=>act('digCell',{job:dig.id,cell:far[0]}))
assert.throws(()=>act('digCell',{job:dig.id,cell:81}))
for(const cell of far.slice(1,-1))assert.equal(act('digCell',{job:dig.id,cell}).job.spot,undefined)
// Once the shovels are used up the hiding place is shown.
assert.equal(act('digCell',{job:dig.id,cell:far.at(-1)}).job.spot,80)
assert.throws(()=>act('digCell',{job:dig.id,cell:20}))
now+=tasks.dig[2]
assert.match(act('finishTask',{job:dig.id}).feedback,/Hết lượt/)
// Sunken sand never covers the find. Reading every flag nearly always wins, guessing gets harder on a larger board.
{
 let seed=7
 const next=n=>(seed=(seed*16807)%2147483647)%n
 const rate=(n,careful)=>{
  let won=0
  for(let t=0;t<600;t++){
   const spot=next(n*n),holes=[]
   for(let k=0;k<yardGames.shovels;k++){
    const flat=yardGames.sunken(holes,n)
    assert(!flat.includes(spot))
    const left=careful?yardGames.mayHide(holes,n):[...Array(n*n).keys()].filter(i=>!flat.includes(i))
    const cell=left[next(left.length)]
    holes.push([cell,yardGames.distance(cell,spot,n)])
    if(cell===spot){won++;break}
   }
  }
  return won/600
 }
 const boards=yardGames.digBoards.map(([,n])=>n)
 assert.deepEqual(boards,[5,7,9,11])
 for(const n of boards)assert(rate(n,true)>.95)
 const guess=boards.map(n=>rate(n,false))
 assert(guess[0]>.9&&guess[0]>guess[1]&&guess[1]>guess[2]&&guess[2]>guess[3],guess.join())
 assert.deepEqual([1,2,3,4,5].map(yardGames.digStars),[3,3,2,1,1])
}
// Every place can be found within five shovels.
for(const [,n] of yardGames.digBoards)for(let spot=0;spot<n*n;spot+=3)assert(digOut((holes=>cell=>(holes.push([cell,yardGames.distance(cell,spot,n)]),holes))([]),n))
roll=0
assert.equal(doTask('dig').me.pearl,1)
roll=3
assert(doTask('dig').me.hasHat)
roll=12
assert.equal(doTask('dig').me.cakes,1)
roll=55
assert.equal(doTask('dig').me.coins,31)
near('well')
roll=0
assert.equal(act('well').me.coins,30)
assert.throws(()=>act('well'))
now+=3000
assert.equal(act('poll').me.wellResult.amount,1)
assert.equal(act('poll').me.coins,31)
// Only the moment of the throw decides the aim, and stale times count as an ordinary throw.
const moment=grade=>{let t=now;while(yardGames.aim(t)!==grade)t++;return t}
for(const grade of [0,1,2]){
 now=moment(grade)
 act('well',{at:now})
 now+=3000
 assert.equal(act('poll').me.wellResult.aim,grade)
}
act('well',{at:moment(2)-90000});now+=3000
assert.equal(act('poll').me.wellResult.aim,1)
console.log('exploration OK')
