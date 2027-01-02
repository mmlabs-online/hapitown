const c=map.getContext('2d')
let seed=53
function rand(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,col){for(let i=-h;i<=h;i++){let a=Math.round(w*Math.sqrt(1-i*i/h/h));r(x-a,y+i,2*a+1,1,col)}}
const white='#fff9df',ink='#343849'
function town(){
 seed=53
 r(0,0,480,270,'#89d9f6')
 for(let i=0;i<9;i++){
 let x=rand(480),y=rand(48)
 for(let j=0;j<5;j++)oval(x+j*9,y,12,rand(10)+3,white)}
 for(let x=0;x<530;x+=23)oval(x,86,48,25+rand(24),'#70b6a0')
 for(let x=-24;x<480;x+=77){
 let y=49+rand(20),roof=['#40728c','#d56947','#487f86'][rand(3)]
 r(x,y,68,65,'#fff1c8');r(x,y,68,7,'#d8b98e')
 for(let j=0;j<15;j++){r(x-5+j,y-j,78-j*2,1,roof);if(j%4===0)r(x-5+j,y-j,78-j*2,1,'#23345844')}
 for(let j=0;j<3;j++){let a=x+6+j*21;r(a,y+12,15,17,'#a77555');r(a+1,y+13,13,13,'#76acc0');r(a+7,y+13,1,13,white)}
 }
 r(0,98,480,180,'#92ce5a')
 r(0,96,480,17,'#afad99')
 for(let x=0;x<480;x+=17)r(x,97,16,13,'#e2d8bc')
 function tree(x,y){
 r(x-4,y-42,9,42,'#825338')
 for(let j=0;j<3;j++){let a=x+j*13-13,b=y-35-(j===1?16:0)
 oval(a,b,19,22,'#28775b');oval(a,b-6,18,17,'#4aad59');oval(a-4,b-12,13,10,'#89ce4d')}
 }
 for(let x of [7,52,133,351,417,470])tree(x,117)
 for(let x of [84,392]){
 r(x,18,4,96,'#795849');r(x-9,24,22,3,ink)}
 for(let x=0;x<480;x++){
 let y=Math.round(25+13*Math.sin((x-84)*Math.PI/308))
 r(x,y,1,1,ink)
 if(x%13===0)for(let j=0;j<7;j++)r(x-4+Math.floor(j/2),y+j,8-j,1,['#ff7054',white,'#ffcc37'][x%3])}
 for(let i=0;i<2400;i++)r(rand(480),114+rand(156),3,2,['#76b955','#b5df68'][i%2])
 r(25,125,430,112,'#efbd73');r(34,118,412,128,'#f6cf8d');r(25,130,430,103,'#f6cf8d')
 for(let i=0;i<600;i++)r(36+rand(407),123+rand(119),3,1,'#edbd7c')
 for(const x of [42,125]){
  r(x,217,58,5,'#79523e');r(x,224,58,5,'#ab714a')
  r(x+4,229,4,7,ink);r(x+50,229,4,7,ink)
 }
 for(let x of [0,477,26,451])tree(x,279)
}
const rideSteps=new Map()
// Somebody the thunder god has just visited: soot from head to toe, only the eyes still blinking.
let soot
function charred(g,look,x,y,height,strength){
 if(typeof figure!=='function')return false
 const size=height*3
 soot||=document.createElement('canvas')
 soot.width=soot.height=size
 const s=soot.getContext('2d')
 if(!figure(s,{...look,facing:5,stride:0,act:{arms:['upOut','upOut']}},size/2,size*.8,height))return false
 s.globalCompositeOperation='source-atop'
 s.globalAlpha=.88*strength
 s.fillStyle='#1d1519';s.fillRect(0,0,size,size)
 g.drawImage(soot,Math.round(x-size/2),Math.round(y-size*.8))
 if(strength>.6&&performance.now()%2600>160){
  const k=height/32,dot=(i,j,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x+i*k),Math.round(y+j*k),Math.round(w*k),Math.round(h*k))}
  dot(-5,-23,4,4,'#fffaf0');dot(-4,-22,2,2,'#1d1519');dot(2,-23,4,4,'#fffaf0');dot(3,-22,2,2,'#1d1519')
  dot(-1,-18,3,1,'#fffaf0')
 }
 return true
}
const rideResting=id=>!(performance.now()-(rideSteps.get(id)?.at??-1000)<220)
function player({x,y,pose,skin,hair,color,name,hat,snack,sprite,compact=false,stride=0,facing=0,gear,size=1,vehicleGrade=0,look,id=0,burnt=0,shine=null,tilt=0,roll=false,above=0}){
 oval(x,y,Math.round(11*size),Math.round(3*size),'#81432255')
 const height=sprite===undefined||area===9?Math.round(40*size):48
 if(pose)beginPose(c,pose,x,y,height)
 // Dancers lean on their feet or turn around their middle. The name stays level.
 if(tilt){const cy=y-(roll?height*.42:0);c.save();c.translate(x,cy);c.rotate(tilt);c.translate(-x,-cy)}
 const training=pose?.state==='exercise'
 if(training){facing=0;stride=pose.stride}
 const ride=!training&&!burnt&&typeof rideOf==='function'&&rideOf(gear)
 const lift=typeof rideLift==='function'?rideLift({gear,size}):0
 if(ride){
  const k=height/32
  const flying=townRules.flyers.includes(ride),now=performance.now()
  // A step lasts as long as the resident keeps moving, whoever they are.
  const last=rideSteps.get(id),moved=!last||last.x!==x||last.y!==y
  const at=moved&&last?now:last?.at??-1000
  rideSteps.set(id,{x,y,at})
  const frame=now-at<220?1+Math.floor(now/130)%2:0
  const still=typeof motionPreference!=='undefined'&&motionPreference?.matches
  const ground=y-(flying?Math.round((5+(still?0:Math.sin(now/420+id)*1.5))*k):0)
  if(vehicleGrade>0){c.save();c.globalAlpha=.8;c.strokeStyle=townRules.colors[vehicleGrade];c.lineWidth=2;c.beginPath();c.ellipse(x,y+1,19*k,4.5*k,0,0,Math.PI*2);c.stroke();c.restore()}
  oval(x,y,Math.round(15*k),Math.round(3*k),'#81432255')
  const lit=shine&&((g,X,Y)=>drawRider(g,{gear},ride,X,Y,height,facing,frame,true))
  if(shine)suitArt.shine(c,{gear},x,ground,height,shine,lit)
  drawRider(c,{skin,hair,color,hat,snack,gear},ride,x,ground,height,facing,frame)
 }
 if(shine){stride=0;if(!ride)suitArt.shine(c,{gear},x,y,height,shine)}
 const illustrated=ride||burnt&&charred(c,{sprite,skin,hair,color,hat,snack,gear},x,y,height,burnt)||typeof figure==='function'&&figure(c,{sprite,skin,hair,color,hat,snack,stride,facing,gear,act:pose?.act,sitting:pose?.sitting},x,y-Math.abs(stride),height)
 if(!illustrated){
 r(x-7-stride,y-8,6,8+stride,ink);r(x+2+stride,y-8,6,8-stride,ink)
 y-=Math.abs(stride)
 r(x-11,y-13+stride,3,6,'#ffcb98');r(x+9,y-13-stride,3,6,'#ffcb98')
 r(x-9,y-15,19,8,color);r(x-5,y-15,10,2,white)
 r(x-10,y-31,21,hair?20:13,ink);r(x-7,y-34,15,4,ink)
 r(x-7,y-26,15,11,'#ffcb98');r(x-4,y-24,2,4,ink);r(x+3,y-24,2,4,ink)
 r(x-1,y-18,3,1,'#bf6552');r(x-7,y-28,8,4,ink)
 if(hair)r(x+6,y-31,5,4,color)
 if(hat){r(x-10,y-35,20,6,'#ed4b41');r(x-10,y-30,24,2,'#ad3639')}
 if(snack){oval(x+10,y-12,4,4,'#ad6033');r(x+8,y-14,2,2,white)}
 }
 if(tilt)c.restore()
 if(pose)endPose(c,pose,x,y,height)
 if(!name)return
 if(sprite!==undefined)y-=14+lift+above
 else y-=height-40+lift+above
 floatText(c,name,x,y-47,{size:area===9?12:9,look:look?.name,max:compact?54:114,seed:id,edgeTo:world().width})
}
// Names and titles float over the head without a plate. The dark outline keeps them readable.
function floatText(ctx,text,x,y,{size=11,color='#fff',look=[],max=96,seed=0,edgeTo,frozen=false}={}){
 const flair=townRules.flair,has=k=>look.includes(k)
 const pick=group=>flair[look.find(k=>flair[k]?.[1]===group)]?.[3]
 const paint=pick('color'),edge=pick('edge'),ink='#2b1d2e'
 const still=frozen||typeof motionPreference!=='undefined'&&motionPreference?.matches
 const time=still?0:performance.now()+seed*370
 ctx.save()
 ctx.font=(has('italic')?'italic ':'')+(has('bold')?900:600)+' '+size+'px system-ui, sans-serif'
 ctx.textAlign='left';ctx.lineJoin='round'
 const width=ctx.measureText(text).width,scale=Math.min(1,max/width),half=width*scale/2
 if(edgeTo)x=Math.max(half+3,Math.min(edgeTo-half-3,x))
 ctx.translate(Math.round(x-half),Math.round(y));ctx.scale(scale,1)
 let fill=Array.isArray(paint)?paint[0]:color
 if(paint==='rainbow'||paint?.length>1){
  fill=ctx.createLinearGradient(0,0,width,0)
  if(paint==='rainbow')for(let i=0;i<=6;i++)fill.addColorStop(i/6,'hsl('+Math.round((i*50+time/14)%360)+' 95% 72%)')
  else paint.forEach((v,i)=>fill.addColorStop(i/(paint.length-1),v))
 }
 // Letters move one by one only for the wave.
 const parts=has('wave')?[...text].map((ch,i,all)=>[ch,ctx.measureText(all.slice(0,i).join('')).width,Math.sin(time/230+i*.75)*size*.14]):[[text,0,0]]
 const lines=[...has('underline')?[size*.2]:[],...has('strike')?[-size*.32]:[]],thick=Math.max(1,size/9)
 const pass=(style,grow,dx=0,dy=0)=>{
  ctx.fillStyle=ctx.strokeStyle=style;ctx.lineWidth=grow*2
  for(const [ch,left,lift] of parts)grow?ctx.strokeText(ch,left+dx,lift+dy):ctx.fillText(ch,left+dx,lift+dy)
  for(const at of lines)ctx.fillRect(dx-grow*.6,at+dy-grow*.6,width+grow*1.2,thick+grow*1.2)
 }
 if(has('shadow'))pass('#1b0f1fb0',size*.13,size*.2,size*.24)
 if(has('glow')){ctx.shadowColor=typeof fill==='string'?fill:'#ffe9a8';ctx.shadowBlur=size*(1+.35*Math.sin(time/420))}
 pass(ink,size*(edge?.25:.15))
 ctx.shadowBlur=0
 if(edge)pass(edge,size*.15)
 // White letters would melt into a white outline.
 if(edge==='#ffffff')pass(ink,size*.06)
 pass(fill,0)
 ctx.restore()
 return half
}
const liveLook=look=>!!look&&[...look.name||[],...look.title||[]].some(k=>['rainbow','glow','wave'].includes(k))
town()

// Bake the large courtyard once. Only the actors, prompts and notices change.
let squareBackdrop
function drawSquare(){
 if(squareBackdrop){c.drawImage(squareBackdrop,0,0);return}
 // Drawn for the former 1280 × 720 square, only used when the picture is missing.
 c.save();c.scale(plaza.width/1280,plaza.height/720)
 seed=145
 for(let x=0;x<1280;x+=480){
  c.save();c.translate(x,0);town();c.restore()
 }
 r(0,115,1280,605,'#8dbf59')
 r(27,126,1226,563,'#ce9559')
 r(32,131,1216,553,'#efc887')
 for(let y=135;y<684;y+=40){
  r(32,y,1216,1,'#e7bc7b')
  for(let x=32+(y%80===15?0:24);x<1248;x+=48)r(x,y,1,Math.min(40,684-y),'#e7bc7b')
 }
 for(let i=0;i<5000;i++)r(33+rand(1210),132+rand(548),rand(4)+1,1,i%2?'#e6b977':'#f9d59b')
 for(const x of [10,1270]){
  for(let y=160;y<720;y+=68){
   oval(x,y,21,18,'#377857');oval(x,y-7,19,17,'#5eab53')
   oval(x-3,y-13,13,10,'#a4cc54')
  }
 }
 for(let x=46;x<1250;x+=92){
  if(Math.abs(x-640)<100)continue
  r(x,692,58,5,'#794633');r(x,699,58,5,'#af7146')
  for(let k of [5,48])r(x+k,704,4,9,ink)
 }
 // Markings leave most of the paving free for people.
 c.strokeStyle='#fce8b4';c.lineWidth=3
 c.beginPath();c.ellipse(640,406,105,89,0,0,Math.PI*2);c.stroke()
 c.beginPath();c.ellipse(640,406,95,80,0,0,Math.PI*2);c.stroke()
 for(let j=0;j<8;j++){
  c.strokeRect(125+(j%3===0?14:0),297+j*27,28,27)
  if(j%3!==0)c.strokeRect(153,297+j*27,28,27)
 }
 c.restore()
 squareBackdrop=document.createElement('canvas')
 squareBackdrop.width=plaza.width;squareBackdrop.height=plaza.height
 squareBackdrop.getContext('2d').drawImage(map,0,0)
}
