// Pixel art of the square's own objects: phoenix tree, bins, sandpit and lottery booth.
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
 // A scene of the middle of the square in the picture of a game: the front of its plinth at y, k pixels for one drawn pixel.
 function sceneArt(g,art,x,y,time,k=1){
  g.save()
  g.translate(x,y-26*k);g.scale(k/2,k/2)
  const drawn=centerIso.draw(g,art,0,0,time)
  g.restore()
  return drawn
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

 // Everything built for the square, drawn at the angle of the map by tools/yard-iso-art.js. One drawn pixel covers two.
 const isoArt=scenery('assets/retro/yard-props.png')
 function iso(g,key,x,y){
  const cell=yardIsoData[key]
  if(!isoArt?.naturalWidth||!cell)return false
  const [l,t,w,h,ox,oy]=cell,before=g.imageSmoothingEnabled
  g.imageSmoothingEnabled=false
  const weather=s?.live&&s.cfg?weatherNow():'clear'
  if(weather==='snow')g.drawImage(weathered('iso-'+key,isoCell(key)),Math.round(x)+ox*2,Math.round(y)+oy*2,w*2,h*2)
  else g.drawImage(isoArt,l,t,w,h,Math.round(x)+ox*2,Math.round(y)+oy*2,w*2,h*2)
  g.imageSmoothingEnabled=before
  return true
 }
 // One of them alone, for the snow and rain that settle on it.
 function isoCell(key){
  const [l,t,w,h]=yardIsoData[key]
  if(!isoArt?.naturalWidth)return isoArt
  return cached('iso:'+key,w,h,(p,g)=>{g.imageSmoothingEnabled=false;g.drawImage(isoArt,l,t,w,h,0,0,w,h)})
 }
 const place=(key,x,y)=>({x,y,art:()=>isoCell(key),ax:-yardIsoData[key][4],ay:-yardIsoData[key][5],iso:true})
 // The carnival stall in two halves. The front goes over the host.
 function fair(g,spring,front){
  iso(g,(front?'fairFront':'fairBack')+(spring?'Tet':''),1440,194)
 }

 const board=(g,x,y)=>iso(g,'board',x,y-32)

 // Places on the square, in world units.
 const treeKey=()=>'tree-'+(s?.live&&yardIsoData['tree-'+skyNow().look]?skyNow().look:'summer')
 const spots={
  tree:{...place('tree-summer',1504,856),art:()=>isoCell(treeKey())},
  bin:place('bin',1152,834),
  sand:place('sand',1312,818),
  // The scene of the day on the round plinth, see center-iso.js.
  well:plinth,
  booth:place('lotto',1264,154),
  music:place('radio',1120,114)
 }
 // Snow and rain reach the objects too, not only the paving. Same colours as the ground layer in sky.js.
 function weathered(key,sheet){
  const weather=s?.live?weatherNow():'clear'
  if(weather!=='snow'&&weather!=='rain')return sheet
  const art=key==='tree'?skyNow().look:''
  return cached('weather:'+weather+':'+key+art,sheet.width,sheet.height,(p,g)=>{
   const rnd=dice(23),w=sheet.width,h=sheet.height
   if(weather==='snow'){
    // What sticks out above a copy moved down is every edge that faces the sky.
    const thick=key==='tree'?4:key==='sand'?2:3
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
  if(key==='well'){
   const art=s?.live?townSeasons.scene(gameNow(),s.show).art:'fountain'
   centerIso.shade(g,plinth.x,plinth.y)
   return centerIso.draw(g,art,plinth.x,plinth.y,motionPreference?.matches?0:Date.now()+offset)
  }
  if(spots[key].iso&&!isoArt?.naturalWidth)return
  const {x,y,art,ax,ay,k=2}=spots[key],sheet=weathered(key,art()),before=g.imageSmoothingEnabled
  g.imageSmoothingEnabled=false
  g.drawImage(sheet,x-ax*k,y-ay*k,sheet.width*k,sheet.height*k)
  g.imageSmoothingEnabled=before
 }
 // Also used behind the party photo and the decorating view.
 function yard(g){for(const key of ['booth','music','tree','well','bin','sand'])put(g,key)}
 return {iso,ready:()=>!!isoArt?.naturalWidth,board,sandToySheet,fireworks,fair,pen,disc,dice,cached,flames,sceneArt,spots,put,yard,line}
})()
