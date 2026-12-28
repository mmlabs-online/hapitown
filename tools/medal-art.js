// Standalone offline pixel artist. Five metal finishes share the same engraved face.
const path = require('path')
const png = require('./png')
const ink=0x342039,white=0xfff7eb,light=0xfff1a3,red=0xd73643,pink=0xff8794,blue=0x8ecfe3,gold=0xffba35
const rules=require('../rules')
const titles=require('../achievements').medalTitles(rules,require('../events'))
const designs=require('./medal-patterns')
const {medalRect}=require('../achievements')
const file=path.join(__dirname,'../assets/retro/medals.png')
const sheet=png.make(240,120*Math.ceil(titles.length/10))
const finishes=[
 [0x783b36,0xc1673d,0xef9054,0xffce84],
 [0x4a466b,0x8787aa,0xc0cae2,0xf5ffff],
 [0x934522,0xda801b,gold,light],
 [0x2e4f86,0x429bba,0x93edee,white],
 [0x6a2f8f,0xb45fe0,0xf0c4ff,white]
]
const ribbons=[[0x8b233b,red,pink],[0x263773,0x3d6cd1,blue],[0x58215d,0x9e4594,0xf891c1],[0x18504c,0x1b9078,0x74e7a3]]
function medal(col,rank,pattern){
 const [shadow,edge,metal,shine]=finishes[rank]
 const [fold,silk,trim]=ribbons[Math.floor(col/4)%4]
 const face=pattern.split('/')
 if(face.length!==7||face.some(r=>!/^[.#]{7}$/.test(r)))throw Error(titles[col])
 const diamond=rank===4
 const [left,top]=medalRect(col,rank+1)
 const put=(x,y,c)=>sheet.data.writeUInt32BE(c*256+255,4*((top+y)*sheet.w+left+x))
 for(let y=1;y<=9;y++){
   for(let x=0;x<8;x++){
     const color=x===0||x===7||y===1?ink:x===1?trim:x===2?light:y>5?fold:silk
     const left=2+x+Math.floor((y-1)/2)
     put(left,y,color)
     put(22-left,y,color)
   }
 }
 for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++){
   const d=x*x+y*y
   if(d>72)continue
   let c=d>=57?ink:d>=39?(x+y<-4?shine:x+y>5?shadow:metal):d>=29?edge:y<-2?0x524062:ink
   if(Math.abs(x)<=3&&Math.abs(y)<=3&&face[y+3][x+3]==='#')c=y<0?shine:metal
   put(11+x,14+y,c)
 }
 // A countable set of studs makes the tiers legible even with reduced colour perception.
 for(let n=0;n<=rank;n++)put(11-rank+2*n,20,shine)
 if(rank>=2){
   for(const [x,y] of [[5,7],[5,9],[4,8],[6,8],[5,8]])put(x,y,white)
 }
 if(rank>=3){
   for(const [x,y] of [[18,15],[18,17],[17,16],[19,16],[18,16]])put(x,y,white)
   // A cut gem sits on the top edge of the diamond rank.
   if(diamond)['.iiiii.','iwbbbci','iwwbcci','.iwcci.','..ici..','...i...'].forEach((r,j)=>[...r].forEach((v,i)=>v!=='.'&&put(8+i,3+j,{i:ink,w:white,b:0xa8f4ff,c:0x4fb6f0}[v])))
 }
}
for(const [i,title] of titles.entries()){
 const design=designs.find(d=>d[0]===title)
 if(!design)throw Error(title)
 for(let rank=0;rank<5;rank++)medal(i,rank,design[2])
}
const keys = require('./asset-data').metadata().filter(o=>o.id.startsWith('shelf/')).map(o=>o.key)
png.write(file,sheet)
