const assert=require('node:assert/strict')
let now=Date.now(),state
Date.now=()=>now
const start=()=>require('./game')({...require('crypto'),randomInt:()=>27},state,v=>state=JSON.parse(JSON.stringify(v)))
let api=start()
const token=api({a:'join', birth: '1999-03-03',name:'Cam'}).me.token
const act=(a='poll',body={})=>api({token,a,...body})
const wait=n=>{for(let i=0;i<n;i++){now+=5000;act()}}
wait(60)
assert.equal(act().me.coins,31)
now+=900000
assert.equal(act().me.coins,31)
act('pack');act('eat')
wait(30)
assert.equal(act().me.coins,30)
wait(90)
assert.equal(act().me.coins,33)
wait(30)
assert.equal(act().me.coins,33)
assert.equal(act('lotto').me.coins,30)
act('hat')
now+=61000
assert.equal(act('lotto').me.coins,34)
const slots=Array(16).fill(null)
slots[5]='hat'
act('layout',{slots})
api=start()
assert.equal(act().me.slots[5],'hat')
assert.throws(()=>act('layout',{slots:Array(16).fill('hat')}))
act('list',{item:'hat',price:7,minutes:0})
assert(!act().me.hat)
const buyer=api({a:'join', birth: '1999-03-03',name:'Bo'}).me.token
api({a:'trade',token:buyer,action:'buy',id:1})
api=start()
assert.equal(act().prices.hat,7)
assert(!act().me.hasHat)
assert(api({token:buyer}).me.hasHat)
console.log('bag OK')
