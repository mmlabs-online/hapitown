// START=2027-01-03. Mỗi lần chạy dừng đúng nửa đêm.
const s=require('../../sim'),fs=require('fs')
s.join('An')
s.call('An','daily')
s.until(24)
const rows=fs.readFileSync(process.env.RUN_DIR+'/days.jsonl','utf8').trim().split('\n').map(JSON.parse)
console.log(s.today(),rows.at(-1).purse,rows.reduce((n,x)=>n+Object.values(x.flow).reduce((a,b)=>a+b,0),0))
