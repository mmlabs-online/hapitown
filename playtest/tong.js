const fs=require('fs'),R=require('../rules')
const read=k=>fs.existsSync('run/'+k+'.jsonl')?fs.readFileSync('run/'+k+'.jsonl','utf8').trim().split('\n').filter(Boolean).map(JSON.parse):[]
const days=read('days'),actions=read('actions'),problems=read('problems'),sizes=read('sizes'),san=read('san')
const add=(o,k,x=1)=>o[k]=(o[k]||0)+x
const sorted=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])
const sum=a=>a.reduce((x,y)=>x+y,0)
const quarter=t=>(+t.slice(0,4)-2027)*4+Math.ceil(+t.slice(5,7)/3)
const q=+process.argv[2]
const match=x=>quarter(x.date||x.at)===q
const d=days.filter(match),last=d.at(-1),first=d[0],ss=sizes.filter(x=>x.date>first.date&&x.date<=new Date(Date.parse(last.date)+86400000).toISOString().slice(0,10))
const flow={},ok={},bad={},all={},errs={},pets=new Set()
for(const row of d)for(const [k,v] of Object.entries(row.flow))add(flow,k,v)
for(const x of actions){
 if(x.who==='GM Trực'||/^gm|^(config|rain)$/.test(x.a))continue
 if(!x.error)add(all,x.a)
 if(!match(x))continue
 if(x.error){add(bad,x.a);errs[x.a]=x.error}
 else add(ok,x.a)
}
const missed=Object.keys(bad).filter(k=>!all[k])
const rich=sorted(last.coins),stats=k=>first[k]+' → '+last[k]
const top=(a,n=4)=>a.slice(0,n).map(([k,v])=>k+' '+v).join(', ')
const inc=sorted(flow).filter(x=>x[1]>0),out=sorted(flow).reverse().filter(x=>x[1]<0)
const total=a=>sum(a.map(x=>x[1]))
const games=san.filter(match)
const p=problems.filter(match)
const text=`# Quý ${q} · ${first.date} – ${last.date} (${d.length} ngày)
- Dẫn đầu ${top(rich,2)}. Ít tem nhất ${top(rich.reverse(),2)}. Nam còn ${last.coins.Nam}.
- Vào ${total(inc)} tem, nhiều nhất từ ${top(inc)}.
- Ra ${-total(out)} tem, chủ yếu ${top(out)}. Chênh lệch ${total(inc)+total(out)}. Sổ tính cả giao dịch giữa cư dân.
- Bản lưu ${stats('saveKB')} KB, poll ${stats('pollKB')} KB, xử lý ${stats('busyMs')} ms/ngày, đỉnh ${Math.max(...d.map(x=>x.busyMs))} ms. Cuối quý ${top(sorted(ss.at(-1)?.town||{}),3)} KB.
- Giữa sân ${games.length} lượt, ${sum(games.map(x=>x.stars))} sao, ${sum(games.map(x=>x.amount))} tem, ${games.filter(x=>x.record).length} lần lập kỷ lục.
- ${p.length} cảnh báo mô phỏng. ${Object.keys(all).length} loại thao tác thành công lũy kế trong actions. Bị từ chối nhiều nhất ${top(sorted(bad),3)}.
`
fs.writeFileSync('quy-'+q+'.md',text)
fs.writeFileSync('so'+q+'.json',JSON.stringify({flow,ok,bad,all,errs,ss,p}))
console.log(text,last.homes,last.chief,missed.map(k=>k+' '+errs[k]),p.slice(0,1))
