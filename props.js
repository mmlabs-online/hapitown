// Pixel art of the square's own objects: phoenix tree, bins, sandpit, well and lottery booth.
// Everything is painted once on a small canvas, then enlarged by whole pixels.
const propArt=(()=>{
 const pen=g=>(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function disc(p,x,y,rx,ry,color){
  for(let j=-ry;j<=ry;j++){
   const a=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry+.6))))
   p(x-a,y+j,2*a+1,1,color)
  }
 }
 function dice(seed){return n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}}
 const made=new Map()
 function cached(key,w,h,paint){
  if(!made.has(key)){
   const sheet=document.createElement('canvas')
   sheet.width=w;sheet.height=h
   const g=sheet.getContext('2d')
   paint(pen(g),g)
   made.set(key,sheet)
  }
  return made.get(key)
 }
 const line='#3b2430'

 // A leaf crown: dark rim, three greens lit from the top left, then clusters of red flowers.
 function crown(p,blobs,seed,flowers){
  const rnd=dice(seed)
  for(const [x,y,rx,ry] of blobs)disc(p,x,y+1,rx+1,ry+1,'#173f3a')
  for(const [x,y,rx,ry] of blobs)disc(p,x,y,rx,ry,'#1f6a4a')
  for(const [x,y,rx,ry] of blobs)disc(p,x-1,y-2,rx-2,ry-3,'#338a4a')
  for(const [x,y,rx,ry] of blobs)disc(p,x-3,y-4,Math.round(rx*.62),Math.round(ry*.5),'#5cad4e')
  for(let i=0;i<blobs.length*14;i++){
   const [x,y,rx,ry]=blobs[rnd(blobs.length)],a=rnd(628)/100,d=Math.sqrt(rnd(100)/100)
   p(x+Math.cos(a)*rx*d*.9,y+Math.sin(a)*ry*d*.85,2,1,i%3?'#8fcf5a':'#19553f')
  }
  for(let i=0;i<flowers;i++){
   const [x,y,rx,ry]=blobs[rnd(blobs.length)],a=rnd(628)/100,d=Math.sqrt(rnd(100)/100)
   const fx=Math.round(x+Math.cos(a)*rx*d*.86),fy=Math.round(y-2+Math.sin(a)*ry*d*.78)
   p(fx-1,fy,4,2,'#a92a2c');p(fx,fy-1,2,3,'#e8432f');p(fx-1,fy,3,1,'#ff6b3d')
   if(i%4===0)p(fx,fy,1,1,'#ffd45c')
  }
 }
 // trees.png: the pine 72 x 102 at 0,0 and the phoenix tree 70 x 97 at 84,0. Until it loads, the drawn trees stand in.
 const treeArt=scenery('assets/retro/trees.png')
 const treeSprite=()=>{
  const look=s?.live?skyNow().look:'summer',plain=plainTree()
  return cached('tree:'+look+(treeArt?.naturalWidth?':art':''),104,104,(p,g)=>townTheme.dress(plain,g,look))
 }
 const plainTree=()=>treeArt?.naturalWidth?cached('treeArt',104,104,(p,g)=>{
  g.imageSmoothingEnabled=false
  g.drawImage(treeArt,84,0,70,97,20,0,70,97)
 }):cached('tree',104,104,p=>{
  const rnd=dice(77)
  disc(p,52,92,42,8,'#c9935a')
  // Round brick bench.
  disc(p,52,91,25,8,line);disc(p,52,90,24,7,'#b9593f');disc(p,52,87,24,7,line);disc(p,52,86,23,6,'#e0a070')
  for(let i=0;i<9;i++)p(30+i*5,93-Math.abs(i-4)*.6,1,3,'#7f3a30')
  disc(p,52,86,17,4,'#6d4a2c');disc(p,52,85,15,3,'#57803a')
  // Trunk with spreading roots and two forks.
  const bark=(x,y,w,h)=>{p(x-1,y,w+2,h,line);p(x,y,w,h,'#7c4a30');p(x,y,2,h,'#a56a41');p(x+w-2,y,2,h,'#5c3426')}
  bark(46,44,12,42);bark(43,80,18,6);bark(40,84,24,3)
  for(let i=0;i<16;i++)p(35+i*.8,30+i*1.4,6,3,'#7c4a30')
  for(let i=0;i<16;i++)p(66-i*.8,28+i*1.4,6,3,'#6b3f2b')
  for(let i=0;i<9;i++)p(48+rnd(8),48+rnd(32),1,3,'#5c3426')
  p(49,62,2,2,'#ffe1a6');p(53,62,2,2,'#ffe1a6');p(49,64,6,1,'#ffe1a6');p(50,65,4,1,'#ffe1a6');p(51,66,2,1,'#ffe1a6')
  crown(p,[[22,34,19,13],[82,33,19,13],[36,21,20,14],[68,20,20,14],[52,14,20,12],[52,33,24,13]],31,82)
  for(let i=0;i<20;i++){
   const x=14+rnd(76),y=88+rnd(12)
   p(x,y,2,1,i%3?'#e8432f':'#ff8a4a')
  }
 })
 const binColors=[['#2f9a55','#1d6b3e','#7fd48a'],['#f0b429','#b87a16','#ffe08a'],['#7d8597','#525a6e','#b9c0cf']]
 function binBody(p,x,y,w,h,i){
  const [mid,dark,light]=binColors[i]
  p(x,y+4,w,h-4,line);p(x+1,y+5,w-2,h-6,mid)
  p(x+1,y+5,2,h-6,light);p(x+w-4,y+5,3,h-6,dark)
  p(x-1,y,w+2,5,line);p(x,y+1,w,3,dark);p(x,y+1,w,1,light)
  for(let k=1;k<3;k++)p(x+Math.round(w*k/3),y+8,1,h-12,dark)
 }
 function binMark(p,x,y,i){
  p(x-4,y-4,9,9,'#fff6dc')
  if(i===0){disc(p,x,y,2,3,'#2f9a55');p(x,y,1,4,'#1d6b3e')}
  else if(i===1){p(x-2,y-2,5,1,'#b87a16');p(x-2,y-2,1,4,'#b87a16');p(x+2,y-1,1,4,'#b87a16');p(x-1,y+2,4,1,'#b87a16')}
  else{for(let k=-2;k<=2;k++){p(x+k,y+k,1,1,'#525a6e');p(x-k,y+k,1,1,'#525a6e')}}
 }
 const binSprite=()=>cached('bins',60,44,p=>{
  disc(p,30,38,28,4,'#c9935a')
  // Tin canopy on two poles.
  p(3,4,2,34,line);p(55,4,2,34,line);p(1,2,58,5,line)
  for(let i=0;i<14;i++)p(2+i*4,3,4,3,i%2?'#e36b40':'#ffe3b0')
  for(let i=0;i<3;i++){binBody(p,7+i*16,15,14,23,i);binMark(p,14+i*16,27,i)}
  p(41,11,6,4,line);p(42,12,4,3,'#e9eef5');p(10,12,5,3,'#ffd84f');p(12,10,2,3,'#c99a2a')
 })
 // A tower turned out of a bucket: lit from the left, notched on top.
 function sandTower(p,x,base,w,h){
  p(x,base-h,w,h,'#7a4b2c')
  p(x+1,base-h+1,w-2,h-2,'#f0c274');p(x+1,base-h+1,Math.ceil(w/4),h-2,'#ffe3a0')
  p(x+w-1-Math.ceil(w/3),base-h+1,Math.ceil(w/3),h-2,'#d39a50');p(x+w-3,base-h+1,2,h-2,'#b87c3e')
  p(x-1,base-h-1,w+2,4,'#7a4b2c');p(x,base-h,w,2,'#f7d088');p(x,base-h,Math.ceil(w/3),2,'#fff0bd');p(x+w-3,base-h,3,2,'#c98d48')
  for(let k=0;k<w;k+=4){p(x-1+k,base-h-4,4,4,'#7a4b2c');p(x+k,base-h-3,2,3,k<w/2?'#ffe9ae':'#dca75c')}
 }
 // The castle and the toys, also shown in the digging window. Middle of the sand at 38, 39.
 function sandToys(p){
  // Heap under the castle.
  disc(p,31,39,20,7,'#c98f4b');disc(p,30,38,19,6,'#eebf70');disc(p,27,36,14,4,'#ffdf9a')
  p(30,3,1,14,line);p(31,3,7,2,'#e8432f');p(31,5,9,2,'#e8432f');p(31,7,6,2,'#b32d22');p(33,4,2,2,'#ffd84f')
  sandTower(p,25,31,12,14)
  sandTower(p,14,38,10,14);sandTower(p,38,38,10,14)
  // The wall between the towers, with its gate.
  p(23,29,16,11,'#7a4b2c');p(23,30,16,9,'#f0c274');p(23,30,16,2,'#ffe9ae');p(34,32,5,7,'#d39a50')
  disc(p,31,34,3,2,'#7a4b2c');p(28,34,7,6,'#7a4b2c');p(29,35,5,5,'#4a2b1c')
  p(30,21,2,4,'#7a4b2c');p(18,29,2,4,'#7a4b2c');p(42,29,2,4,'#7a4b2c')
  for(const [x,y] of [[16,36],[26,37],[36,36],[45,35],[33,27]])p(x,y,2,1,'#fff0bd')
  // Shovel stuck in the sand.
  p(57,17,7,2,line);p(58,17,5,1,'#ffd98a');p(60,19,2,13,line);p(60,19,1,12,'#c98a4e')
  p(57,30,8,6,line);p(58,30,6,5,'#4d8fc4');p(58,30,2,5,'#a9dcf5');disc(p,61,36,5,1,'#d9a357')
  // Bucket with a heap of sand in it.
  disc(p,52,52,7,2,'#c98f4b')
  p(46,43,12,9,line);p(47,43,10,8,'#e8432f');p(47,43,3,8,'#ff8a66');p(54,43,3,8,'#b32d22');p(47,47,10,1,'#ffd84f')
  p(45,41,14,3,line);p(46,41,12,2,'#ffb39c');disc(p,52,40,5,1,'#ffe3a0')
  p(47,36,10,1,line);p(46,37,1,4,line);p(57,37,1,4,line)
  // Beach ball, starfish and shell.
  disc(p,24,48,5,5,line);disc(p,24,48,4,4,'#fff6dc');p(21,46,2,5,'#e8432f');p(24,44,2,9,'#4d8fc4');p(27,46,1,5,'#ffd84f');p(22,45,2,1,'#ffffff')
  p(35,46,2,6,'#f28a5a');p(33,48,6,2,'#f28a5a');p(33,51,2,1,'#d9663c');p(37,51,2,1,'#d9663c');p(35,48,2,1,'#ffc49a')
  p(11,42,4,2,'#ffd3c4');p(12,41,2,1,'#fff0e8');p(11,44,4,1,'#d98f7c')
 }
 const sandToySheet=()=>cached('sandToys',76,64,sandToys)
 // A round pit seen a little from above, fenced by short logs standing in the ground.
 const sandSprite=()=>cached('sand',76,64,p=>{
  const rnd=dice(9),cx=38,cy=39,rx=34,ry=17
  const post=(x,y)=>{
   p(x-3,y-3,6,10,line);p(x-2,y-4,4,1,line)
   p(x-2,y,4,6,'#a4623a');p(x-2,y,1,6,'#d08a50');p(x+1,y,1,6,'#7c4a30')
   p(x-2,y-3,4,3,'#f2cf96');p(x-1,y-2,2,1,'#c98a4e')
  }
  const ring=[]
  for(let i=0;i<34;i++){const a=i*Math.PI/17;ring.push([Math.round(cx+rx*Math.cos(a)),Math.round(cy+ry*Math.sin(a))])}
  ring.sort((a,b)=>a[1]-b[1])
  disc(p,cx,cy+5,37,19,'#5b3a2433')
  for(const [x,y] of ring)if(y<cy)post(x,y)
  disc(p,cx,cy,33,16,'#c98f4b');disc(p,cx,cy+1,32,15,'#f3cb80');disc(p,cx-3,cy+3,26,11,'#ffdf9a')
  for(let i=0;i<150;i++){
   const a=rnd(628)/100,d=Math.sqrt(rnd(100)/100)
   p(cx+Math.cos(a)*30*d,cy+1+Math.sin(a)*13*d,1+rnd(3),1,['#e3b266','#fff0bd','#f0c677'][i%3])
  }
  sandToys(p)
  for(const [x,y] of ring)if(y>=cy)post(x,y)
 })
 const roof=(p,cx,top,half,rows,curl)=>{
  for(let i=0;i<rows;i++){
   const n=half-(rows-1-i)*2.4
   p(cx-n,top+i*2,n*2,3,line)
   p(cx-n+1,top+i*2,n*2-2,2,i%2?'#e0653c':'#c94a34')
   for(let x=-n+2+i%2*2;x<n-1;x+=4)p(cx+x,top+i*2,1,2,'#f59a5a')
  }
  if(curl)for(const side of [-1,1]){
   p(cx+side*half-(side<0?2:1),top+rows*2-3,4,3,line);p(cx+side*(half+2)-1,top+rows*2-6,3,4,line)
   p(cx+side*(half+2),top+rows*2-6,1,3,'#f2b45c')
  }
  p(cx-half+rows*2.4-3,top-2,(half-rows*2.4+3)*2,3,line);p(cx-half+rows*2.4-2,top-2,(half-rows*2.4+2)*2,1,'#ffd08a')
 }
 const wellSprite=()=>cached('well',64,72,p=>{
  disc(p,32,64,29,6,'#c9935a')
  disc(p,32,61,26,7,line);disc(p,32,60,25,6,'#c9c2b4')
  for(let i=0;i<8;i++)p(9+i*6.4,61-Math.abs(i-3.5)*.7,1,4,'#8d8478')
  // Stone drum.
  p(12,44,41,16,line);disc(p,32,58,20,5,line);p(13,44,39,15,'#a59b8c');disc(p,32,57,19,4,'#a59b8c')
  for(let r=0;r<3;r++)for(let i=0;i<6;i++){
   const x=13+i*7-r%2*3
   p(Math.max(13,x),46+r*5,x<13?3:6,4,['#beb4a4','#d3cabb','#ada293'][(i+r)%3])
  }
  p(13,46,2,13,'#7e7568');p(49,46,3,13,'#7e7568')
  for(const [x,y] of [[15,57],[24,59],[43,58],[48,54]])p(x,y,4,2,'#6da24a')
  // Rim and water.
  disc(p,32,43,22,6,line);disc(p,32,42,21,5,'#e6dfd0');disc(p,32,43,17,4,line);disc(p,32,43,16,3,'#1b5a72')
  p(22,42,9,1,'#58b7c4');p(35,44,7,1,'#3e93a6');p(38,42,3,1,'#c5f4f2')
  // Posts, beam, rope and bucket.
  for(const x of [10,50]){p(x,18,5,27,line);p(x+1,18,3,26,'#a2613c');p(x+1,18,1,26,'#dc9a5f')}
  p(8,24,49,4,line);p(9,25,47,2,'#c07a48');p(28,22,9,7,line);for(let i=0;i<4;i++)p(29+i*2,23,1,5,'#ffe0a0')
  p(34,28,1,8,'#ffe8b0');p(29,34,10,8,line);p(30,35,8,6,'#b66f3d');p(30,35,2,6,'#e5a469');p(29,37,10,1,'#6b4a35')
  roof(p,32,3,29,8,true)
  // Lanterns.
  for(const x of [5,58]){p(x,20,1,3,line);p(x-2,23,5,6,line);p(x-1,24,3,4,'#e8432f');p(x,24,1,4,'#ffd45c')}
 })
 // Pictures at the size of the square itself, not doubled.
 const boothArt=scenery('assets/retro/booth-lottery.png'),musicArt=scenery('assets/retro/booth-music.png')
 const picture=(art,w,h)=>()=>art?.naturalWidth?art:cached('blank'+w,w,h,()=>{})

 // Common 112 x 100 pixel stage, aligned to the feet of the old well.
 function parcel(p,x,y,w,color,ribbon='#ffe075'){
  const l=x-Math.floor(w/2),h=Math.round(w*.8)
  p(l,y-h,w,h,line);p(l+1,y-h+1,w-2,h-2,color)
  p(l-1,y-h-2,w+2,5,line);p(l,y-h-1,w,3,color)
  p(x-1,y-h-1,3,h,ribbon)
  for(const d of [-1,1]){
   p(x+(d<0?-5:0),y-h-5,6,3,ribbon)
   p(x+(d<0?-4:2),y-h-4,3,1,color)
  }
 }
 function duck(p,x,y){
  disc(p,x,y,10,4,line);disc(p,x,y-1,9,4,'#ffb538')
  disc(p,x+5,y-6,5,5,line);disc(p,x+5,y-6,4,4,'#ffe552')
  p(x+9,y-6,5,3,'#f46b24');p(x+6,y-8,2,2,line)
  p(x-9,y-4,8,3,'#ffe552');p(x-12,y+3,22,1,'#ebffff')
 }
 const gifts=p=>{parcel(p,36,90,15,'#d7323c');parcel(p,72,88,19,'#316ecc');parcel(p,53,94,12,'#fa6637')}
 function seasonalArt(key){
  if(key==='pine'&&treeArt?.naturalWidth)return cached('season:pineArt',112,110,(p,g)=>{
   disc(p,56,96,33,7,'#482b3055')
   g.imageSmoothingEnabled=false
   g.drawImage(treeArt,0,0,72,102,20,0,72,102)
   gifts(p)
  })
  return cached('season:'+key,112,100,p=>{
   const rnd=dice(57)
   disc(p,56,90,key==='pool'?54:33,7,'#482b3055')
   if(key==='pool'){
    for(const [y,w,h,color] of [[76,54,20,line],[75,53,19,'#206699'],[70,53,20,'#5ec8ec'],[66,54,20,line],[66,53,19,'#ffe48c'],[66,49,16,'#196a9a'],[68,47,14,'#42c4de']])disc(p,56,y,w,h,color)
    for(let i=0;i<33;i++)p(21+rnd(64),59+rnd(18),3+rnd(5),1,i%2?'#9bffff':'#2ea3d5')
    for(const x of [18,27]){p(x,40,3,24,line);p(x+1,40,1,23,'#f4f9f1')}
    for(const y of [41,47,53])p(20,y,8,2,'#f7f7ef')
    duck(p,58,67)
    disc(p,85,59,7,7,line);disc(p,85,59,6,6,'#ef4933')
    p(83,53,4,12,'#fff2d5');p(79,57,12,3,'#fadc4f')
    return
   }
   if(key==='fire'){
    disc(p,56,81,31,10,'#95503b')
    for(let i=0;i<14;i++){
     const a=i*Math.PI/7,x=56+Math.cos(a)*28,y=81+Math.sin(a)*9
     disc(p,x,y,6,4,line);disc(p,x,y-1,5,3,'#877782');p(x-3,y-3,5,1,'#cab6a4')
    }
    for(const d of [-1,1]){
     for(let j=0;j<35;j++){p(39+j,78+d*(j-17)*.3,3,7,line);p(39+j,79+d*(j-17)*.3,3,5,'#85402b')}
     disc(p,57+d*17,86,5,4,line);disc(p,57+d*17,86,4,3,'#e69a52')
    }
    for(const x of [25,86]){p(x,46,3,32,line);p(x,47,1,30,'#b66c38')}
    p(22,49,69,2,line)
    for(const x of [31,69]){p(x,45,13,10,line);p(x+1,46,11,8,'#e4933f');p(x+2,46,9,3,'#ffe395')}
    return
   }
   p(49,58,14,30,line);p(51,58,10,29,'#91502b');p(52,58,3,29,'#cd7d3c')
   if(key==='mai'){
    for(let j=0;j<27;j++)for(const d of [-1,1])p(54+j*d,68-j,5,5,'#734028')
    const blobs=[[32,47,16,12],[79,45,17,13],[43,29,18,15],[68,28,16,12],[56,18,13,12],[55,45,20,15]]
    crown(p,blobs,17,0)
    for(let i=0;i<195;i++){
     const [x,y,w,h]=blobs[rnd(blobs.length)],angle=rnd(628)/100,dist=Math.sqrt(rnd(100)/100)
     const a=x+Math.cos(angle)*w*dist,b=y+Math.sin(angle)*h*dist
     p(a-2,b-1,5,3,'#ffae17');p(a-1,b-2,3,5,'#ffdf25');p(a,b,1,1,'#ab491f')
    }
    for(const [x,y] of [[24,43],[42,30],[63,35],[78,52],[55,48]]){
     p(x,y,1,6,'#74351c');p(x-3,y+5,7,10,'#ab251f');p(x-2,y+5,5,8,'#fa4030');p(x-1,y+8,3,2,'#ffe56a')
    }
    for(let i=0;i<15;i++)p(37+i*.4,76+i,38-Math.round(i*.8),1,i>11?'#78382c':'#b13728')
    p(34,74,44,5,line);p(35,75,42,3,'#f39735');p(43,82,26,2,'#f7be44')
   }else{
    for(const [y,w] of [[44,38],[29,31],[16,24],[8,16]]){
     for(let j=0;j<=29;j++){
      const r=Math.round(w*j/29)
      p(56-r,y+j,2*r+1,5,'#144737')
      p(56-r,y+j,2*r+1,2,j%5?'#137055':'#228559')
     }
     for(let j=-w;j<=w;j+=3){
      const b=y+25-5*Math.cos(j/w*3.14)
      p(55+j,b,3,2,'#ffc95c')
      if(j%3===0||rnd(3)===0){disc(p,56+j,b+3,2,2,['#ed3544','#ffdf4a','#54ddee'][rnd(3)]);p(55+j,b+2,1,1,'#fff4c2')}
      p(55+j,y+29,3,1+rnd(3),'#e3ffff')
     }
    }
    for(const [j,w] of [1,1,2,6,5,4,3,4,4].entries())p(56-w,2+j,w*2+1,1,'#ffdc40')
    p(55,4,2,4,'#fffac4')
    gifts(p)
   }
  })
 }
 function flames(p,x,y,time){
  for(let i=0;i<7;i++){
   const a=x+(i-3)*5,h=10+7*(3-Math.abs(i-3))+Math.round(Math.sin(time/128+i*4)*4)
   for(let j=0;j<h;j++){
    const w=Math.ceil((1-j/h)*5)
    p(a-w+Math.sin(time/167+j/8)*2,y-j,w*2,1,j<h*.38?'#fff09e':j<h*.7?'#ffae16':'#fb4922')
   }
   const rise=(i*7+time/34)%44
   p(a+Math.sin(i+time/300)*5,y-14-rise,2,2,'#ffe675')
  }
 }
 const centersArt=scenery('assets/retro/centers.png')
 const centerRows=['tet','newyear','hung','moon','ween','flag','kids','pool','fire','pine','well']
 const pineBulbs=[[73,40],[87,53],[58,67],[77,69],[105,82],[64,83],[86,85],[49,99],[76,101],[101,104]]
 // A holiday scene, one and a half times its picture. False until the sheet has loaded.
 function sceneArt(g,art,x,y,time,k=1.5){
  const row=centerRows.indexOf(art)
  if(row<0||!(centersArt?.naturalWidth>=(row+1)*160))return false
  g.save();g.imageSmoothingEnabled=false
  g.translate(x-80*k,y-144*k);g.scale(k,k)
  const p=pen(g)
  disc(p,80,143,art==='pool'?60:66,6,'#2b1d2e44')
  g.drawImage(centersArt,row*160,0,160,152,0,0,160,152)
  if(art==='fire')flames(p,80,128,time)
  if(art==='well')for(let i=0;i<5;i++){
   // Light drifting over the water, clear of the bucket.
   const u=(time/2600+i*.2)%1
   if(u<.75)p(77+i*13%27+Math.sin(time/500+i)*2,95+i*5%11,3+Math.round(Math.sin(u/.75*Math.PI)*5),1,'#e9ffff')
  }
  if(art==='pine'){
   // The bulbs of the picture take turns, and the star gleams.
   for(const [i,[a,b]] of pineBulbs.entries())if(Math.sin(time/420+i*2.1)>.2){
    disc(p,a,b,3,3,['#ff6a4d55','#ffe27a55','#7fe0ff55','#d79bff55'][i%4]);p(a-1,b,3,1,'#fffbe0');p(a,b-1,1,3,'#fffbe0')
   }
   if(Math.sin(time/600)>.3){p(76,24,9,1,'#fffbe0');p(80,20,1,9,'#fffbe0')}
  }
  if(['tet','moon','hung'].includes(art))for(let i=0;i<7;i++)if(Math.sin(time/280+i*2.4)>.5){
   const a=30+i*17,b=34+i*37%60
   p(a-2,b,5,1,'#fff8bd');p(a,b-2,1,5,'#fff8bd')
  }
  g.restore()
  return true
 }
 // New Year rockets, painted after the night so they light up the dark.
 function fireworks(g,x,y,time){
  const p=pen(g)
  for(let i=0;i<3;i++){
   const t=(time/2300+i/3)%1,cx=x+[-150,0,150][i],cy=y-[250,330,270][i]
   if(t<.3)p(cx-1,y-60-(y-60-cy)*t/.3,3,12,'#ffe9a0')
   else for(let ring=1;ring<3;ring++)for(let j=0;j<16;j++){
    if(t>.8&&(j+ring)%2)continue
    const a=(j+ring/2)*Math.PI/8,d=Math.sqrt(t-.3)*(ring===1?42:80),k=t>.7?3:5
    p(cx+Math.cos(a)*d-2,cy+Math.sin(a)*d+(t-.3)*20,k,k,['#ffd84f','#ff6a4d','#7fe0ff','#fff6cf'][(i+j%2+ring)%4])
   }
  }
 }
 function centerArt(g,key,x,y,scale,time){
  const sheet=seasonalArt(key)
  g.save();g.imageSmoothingEnabled=false
  g.translate(x-56*scale,y-90*scale);g.scale(scale,scale)
  g.drawImage(sheet,0,0)
  const p=pen(g)
  if(key==='fire')flames(p,56,80,time)
  if(key==='pool')for(let i=0;i<6;i++)p(26+i*9+Math.sin(time/400+i)*4,74+i%2*3,5,1,'#e3ffff')
  if(key==='pine'||key==='mai')for(let i=0;i<8;i++){
   const a=34+i*6,b=(key==='mai'?22:34)+i%3*12
   if(Math.sin(time/260+i*3)>.35){p(a-2,b,5,1,'#fff8bd');p(a,b-2,1,5,'#fff8bd')}
  }
  g.restore()
 }

 // A two-sided carnival stall, facing south and west. fair.png holds back and front, plain and for Tết,
 // 216 x 212 each. The front goes over the host.
 const fairArt=scenery('assets/retro/fair.png')
 function fair(g,spring,front,time){
  if(!fairArt?.naturalWidth)return
  g.drawImage(fairArt,((spring?2:0)+(front?1:0))*216,0,216,212,1376,6,216,212)
  if(front)return
  const p=pen(g)
  for(let i=0;i<13;i++)if((i+Math.floor(time/430))%2)p(1424+i*10,10,4,3,'#fff8c5')
 }

 // The notice board: two pictures 184 x 108, feet at 104. The second one has its lamp on and a sheet lifting in the wind.
 const boardArt=scenery('assets/retro/board-news.png')
 function board(g,x,y,time){
  if(!boardArt?.naturalWidth)return
  const before=g.imageSmoothingEnabled
  g.imageSmoothingEnabled=false
  g.drawImage(boardArt,time%2600>1900?184:0,0,184,108,x-92,y-104,184,108)
  g.imageSmoothingEnabled=before
 }

 // Places on the square, in world units.
 const spots={
  tree:{x:1500,y:736,art:treeSprite,ax:52,ay:88},
  bin:{x:1500,y:846,art:binSprite,ax:30,ay:40},
  sand:{x:1356,y:850,art:sandSprite,ax:38,ay:62},
  well:{x:800,y:480,art:wellSprite,ax:32,ay:63},
  booth:{x:1308,y:160,art:picture(boothArt,128,104),ax:64,ay:100,k:1},
  music:{x:1190,y:160,art:picture(musicArt,112,80),ax:56,ay:77,k:1}
 }
 // Snow and rain reach the objects too, not only the paving. Same colours as the ground layer in sky.js.
 function weathered(key,sheet){
  const weather=s?.live?weatherNow():'clear'
  if(weather!=='snow'&&weather!=='rain'||spots[key].k&&!sheet.naturalWidth)return sheet
  const art=key==='tree'?skyNow().look+(treeArt?.naturalWidth?'art':''):''
  return cached('weather:'+weather+':'+key+art,sheet.width,sheet.height,(p,g)=>{
   const rnd=dice(23),w=sheet.width,h=sheet.height
   if(weather==='snow'){
    // What sticks out above a copy moved down is every edge that faces the sky.
    const thick=key==='tree'||spots[key].k?4:key==='sand'?2:3
    g.drawImage(sheet,0,0)
    g.globalCompositeOperation='destination-out';g.drawImage(sheet,0,thick)
    g.globalCompositeOperation='source-in';p(0,0,w,h,'#f8fdff')
    g.globalCompositeOperation='destination-over';g.drawImage(sheet,0,0)
   }else g.drawImage(sheet,0,0)
   // From here on paint only over the object itself.
   g.globalCompositeOperation='source-atop'
   const drift=(x,y,rx,ry)=>{
    disc(p,x,y+1,rx,ry,'#8598b3');disc(p,x,y,rx,ry,'#bbdaed');disc(p,x-1,y-1,rx-1,Math.max(1,ry-1),'#f8fdff')
   }
   if(weather==='snow'){
    if(key==='tree'){
     // Clumps resting on the boughs, fewer towards the shaded lower side, and a heap around the roots.
     for(let i=0;i<34;i++){
      const x=22+rnd(62),y=8+rnd(20)+rnd(26),r=2+rnd(4)
      p(x-r,y+1,r*2,1,'#bbdaed');p(x-r+1,y-1,r*2-2,2,'#f8fdff')
     }
     drift(42,h-19,9,2);drift(62,h-17,7,2)
    }
    if(key==='sand'){
     for(const [x,y,rx,ry] of [[14,36,6,2],[52,30,5,2],[36,51,10,2],[62,46,6,2],[15,50,6,2]])drift(x,y,rx,ry)
     for(let i=0;i<40;i++)p(12+rnd(52),28+rnd(24),1+rnd(3),1,'#f5fcff')
    }
   }else{
    p(0,0,w,h,key==='sand'?'#5a3a2a4d':'#24476433')
    if(key==='sand')for(const [x,y,rx,ry] of [[36,52,8,2],[15,46,4,1],[64,44,4,1]]){
     disc(p,x,y+1,rx+1,ry+1,'#8a6242');disc(p,x,y,rx,ry,'#659bae');disc(p,x,y+1,rx-1,Math.max(1,ry-1),'#82bace')
     p(x-rx+3,y-1,rx,1,'#e6faff')
    }
    if(key==='tree')for(let i=0;i<26;i++)p(20+rnd(64),12+rnd(44),1,2,'#d1f3ff')
   }
   g.globalCompositeOperation='source-over'
  })
 }
 function put(g,key){
  if(key==='well'&&s?.live){
   const kind=townSeasons.center(gameNow(),s.show),art=townSeasons.scene(gameNow(),s.show).art
   const time=motionPreference?.matches?0:Date.now()+offset
   if(art==='pine')eventArt.winter(g)
   if(sceneArt(g,art,800,484,time))return
   if(kind!=='well')return centerArt(g,kind,800,480,2,time)
  }
  const {x,y,art,ax,ay,k=2}=spots[key],sheet=key==='well'?art():weathered(key,art()),before=g.imageSmoothingEnabled
  g.imageSmoothingEnabled=false
  g.drawImage(sheet,x-ax*k,y-ay*k,sheet.width*k,sheet.height*k)
  g.imageSmoothingEnabled=before
 }
 // Also used behind the party photo and the decorating view.
 function yard(g){for(const key of ['booth','music','tree','well','bin','sand'])put(g,key)}
 return {board,sandToySheet,fireworks,fair,pen,disc,dice,cached,crown,parcel,duck,flames,sceneArt,centerArt,spots,put,yard,line}
})()
