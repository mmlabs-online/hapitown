const fs=require('fs'),assert=require('node:assert/strict'),R=require('../rules'),S=require('../seasons')
const read=k=>fs.readFileSync('run/'+k+'.jsonl','utf8').trim().split('\n').map(JSON.parse)
const d=read('days'),a=read('actions').filter(x=>x.who!=='GM Trực'),g=read('san'),obs=read('do')
const sum=(a,f=x=>x)=>a.reduce((x,y)=>x+f(y),0)
const inc=(o,k,v=1)=>o[k]=(o[k]||0)+v
const keys=Object.keys(R.festive)
assert.equal(d.length,731)
d.forEach((x,i)=>assert.equal(x.date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)))
const qs=Array.from({length:8},(_,i)=>require('./so'+(i+1)))
let table='# Biến động ví theo nguồn (tem)\n\nDấu âm là tiền ra. Cột tự động gồm quyết toán, xổ số và các thay đổi khi đồng hồ chạy. Chuyển giữa hai ví có thể hiện ở cả hai chiều.\n\n|Nguồn|Q1|Q2|Q3|Q4|Q5|Q6|Q7|Q8|2027|2028|\n|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n'
const row=(k,x)=>'|'+[k,...x,sum(x.slice(0,4)),sum(x.slice(4))].join('|')+'|\n'
for(const k of [...new Set(qs.flatMap(q=>Object.keys(q.flow)))].sort())table+=row(k,qs.map(q=>q.flow[k]||0))
for(const [label,fn] of [['Vào',x=>x>0],['Ra',x=>x<0],['Ròng',()=>true]])table+=row(label,qs.map(q=>sum(Object.values(q.flow).filter(fn))))
table+=row('Chênh ví thực',qs.map((q,i)=>{const z=d.filter(r=>Math.floor((+r.date.slice(5,7)-1)/3)+4*(+r.date.slice(0,4)-2027)===i);return z.at(-1).purse-(d[d.indexOf(z[0])-1]?.purse||0)}))
fs.writeFileSync('DONG_TEM.md',table)
console.log(table.split('\n').slice(-5))
const ok=a.filter(x=>!x.error),counts={}
for(const x of ok)inc(counts,x.a)
for(const k of ['move','poll'])counts[k]=sum(d,x=>x.done[k]||0)
fs.writeFileSync('THAO_TAC.md','# Số lần thành công\n\nNguồn actions của cư dân, riêng move và poll từ tổng ngày của phố.\n\n|Thao tác|Số lần|\n|---|---:|\n'+Object.entries(counts).sort().map(x=>'|'+x.join('|')+'|').join('\n')+'\n')
console.log(Object.keys(counts).length,counts.daily,counts.payRehab,counts.eventReward,counts.marry)
for(const who of ['An','Tú','My','Nam','Sơn']){
 const i=d.findIndex(x=>who in x.coins)
 console.log(who,d[i].date,...['flat','house','villa'].map(k=>{const j=d.findIndex(x=>x.homes.some(([l,n])=>n===who&&l===k));return j<0?'-':[d[j].date,j-i+1]}),d[i+89].coins[who],ok.filter(x=>x.who===who&&x.a==='daily').length)
}
const rounds=new Map()
for(const x of ok)if(x.a==='seasonStart')rounds.set(x.at.slice(0,10)+x.who,x.args.key)
for(const x of g)x.key||=rounds.get(x.date+x.n)
for(const key of new Set(g.map(x=>x.key))){
 const z=g.filter(x=>x.key===key),r=z.filter(x=>x.record)
 console.log(key,z.length,sum(z,x=>x.stars),sum(z,x=>x.amount),z.filter(x=>x.stars===3).length,r.length,r.at(-1)?.date,r.at(-1)?.points,r.at(-1)?.n)
}
let pets=new Set()
for(const year of [2027,2028]){
 const w=require('./run/saves/'+(year+1)+'-01-01.json'),u=w.users.find(x=>x.name==='Ngọc')
 const z=ok.filter(x=>x.at.startsWith(year)),dd=d.filter(x=>x.date.startsWith(year))
 const bag=u.items.filter(o=>R.festive[o.k]).map(o=>o.k)
 for(const date of fs.readdirSync('run/saves').filter(t=>t.startsWith(year)))for(const o of require('./run/saves/'+date).users.find(x=>x.name==='Ngọc')?.items||[])if(R.festive[o.k])pets.add(o.k)
 for(const k of bag)pets.add(k)
 for(const x of obs.filter(x=>x.n==='Ngọc'&&x.date.startsWith(year)))for(const k of x.pets)pets.add(k)
 console.log(year,dd.at(-1).coins,dd.at(-1).purse,'pets',new Set(bag).size,pets.size,keys.filter(k=>!pets.has(k)),u.items.filter(o=>o.pet).length,u.bagLevels,'rewards',z.filter(x=>x.a==='eventReward'&&x.who==='Ngọc').length,'sun',dd.filter(x=>new Date(x.date).getUTCDay()===0&&x.results?.count).length,'sunday buys',z.filter(x=>x.a==='lotto'&&new Date(x.at.slice(0,10)).getUTCDay()===0).length,'posts',w.posts.length,'busy',sum(dd,x=>x.busyMs)/dd.length)
}
console.log('full',obs.filter(x=>x.n==='Ngọc'&&x.usage[3]>=x.limits[3]).length,'fail',a.filter(x=>x.a==='seasonPlay'&&x.error).map(x=>[x.at,x.who,x.args.log.some(v=>v.some(n=>n<0))]))
console.log('sales',counts.sell,counts.trade,'chief',d.filter(x=>x.chief==='Lan').length,'daily Nam',ok.filter(x=>x.who==='Nam'&&x.a==='daily').length)
