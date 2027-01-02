// Horizontal coordinates run right and toward the camera. Heights are projected pixels.
const { sin, cos, PI, SQRT1_2 } = Math, S = 1.25, pitch = Math.sqrt(.75)
const materials = { ...require('./yard-models').model('board').materials,
  pumpkin:['#cd4215','#ed6016','#ff8720','#ffb33f'], squash:['#df5115','#ff7918','#ff9d2a','#ffca56'],
  gold:'#ffb62c', sun:'#ffea48', fold:'#ff3544', ruby:'#f03243', pine:'#10835c', mint:'#23ac70', fir:'#086654',
  pool:'#46ccea', foam:'#aaffff', plum:'#473065', grape:'#7651b0', coral:'#ff6193', lime:'#91d945',
  ivory:'#fff4da', marble:'#efcfac', joint:'#c79981', bronze:'#b86827', ink:'#38213c', honey:'#ff8219' }
const models = {}, effects = {}
let parts, anchors
function build(key, make) {
  parts = []
  anchors = effects[key] = {}
  if (!key.includes(':')) base()
  make()
  models[key] = {kind:'model', materials, parts}
}
function mark(name,x,h,z,...args) {
  ;(anchors[name] ||= []).push([Math.round(x),Math.round(z/2-h),...args])
}
function add(type,material,x,h,z,w,y,d,extra) {
  parts.push({type,material,at:[(x+z)*SQRT1_2/S,h/pitch/S,(z-x)*SQRT1_2/S],
    size:[w/S,y/pitch/S,d/S],...extra})
}
const ball = (c,x,h,z,w,y=w*pitch,d=w) => add('ellipsoid',c,x,h,z,w,y,d,w===d?{}:{rotate:[0,45]})
const col = (c,x,h,z,r,y) => add('cylinder',c,x,h+y/2,z,r*2,y,r*2)
const box = (c,x,h,z,w,y,d,a=0) => add('box',c,x,h,z,w,y,d,{rotate:[0,a,0]})
const turn = (c,x,h,z,r,y,profile) => add('lathe',c,x,h+y/2,z,2*r,y,2*r,{profile})
const rim = (c,x,h,z,r,b) => add('torus',c,x,h,z,r*2,b*pitch,r*2,{radius:b/r/2})
function tube(c,r,...path) {
  const [x,h,z] = path[0], span = Math.max(...path.flatMap(p=>p.map((v,i)=>Math.abs(v-path[0][i]))))+r
  add('tube',c,x,h,z,2*span,2*span*pitch,2*span,{rotate:[0,45,0],radius:r/span,
    path:path.map(([u,v,w])=>[(u-x)/span,(v-h)/pitch/span,(w-z)/span])})
}
const circle = (n,f) => { for(let i=0;i<n;i++) f(sin(i*2*PI/n),cos(i*2*PI/n),i) }
const sides = [-1,1]
function base() {
  col('joint',0,0,0,45,2)
  col('marble',0,2,0,45,2)
  col('gold',0,4,0,41,1.4)
  col('ivory',0,5.4,0,41,1.6)
  circle(16,(x,z)=>tube('joint',.48,[x*31,7,z*31],[x*41,7,z*41],[x*41,4,z*41],[x*45,4,z*45]))
  col('marble',0,6.9,0,30,.3)
}
function star(x,h,z,r,c='sun',depth=3) {
  const points = []
  circle(10,(u,v,i)=>points.push([u*(i%2?.382:1),v*(i%2?.382:1)]))
  add('extrude',c,x,h,z,r*2,r*2,depth,{points,rotate:[0,45,0]})
}
function bloom(x,h,z,c,r=3) {
  circle(5,(u,v)=>ball(c,x+r*.58*u,h+r*.52*v,z,r))
  ball('gold',x,h,z+r*.5,r*.84)
}
function lamp(x,h,z) {
  ball('ruby',x,h,z,14,16)
  col('gold',x,h-12,z,1,6)
  for(const a of sides) col('gold',x,h+a*7-1,z,4,2)
  ball('orange',x,h+1,z+6,7,12,5)
  mark('lamp',x,h,z+6)
}
function parcel(c,x,h,z,w) {
  box(c,x,7+h/2,z,w,h,w)
  box('gold',x,7+h/2,z,w+1,h+1,2)
  box('gold',x,7+h/2,z,2,h+1,w+1)
  for(const a of sides) ball('sun',x+a*2.6,9+h,z,6,4,4)
}
build('pine',()=>{
  col('joint',1,7.2,0,17,.2)
  col('wood',0,7,0,6,51)
  for(const [j,r] of [39,33,26,19].entries()) {
    const h=43+j*18
    for(let row=0;row<3;row++) {
      const d=r*(.82-row*.25), n=16-row*4, w=r*(.41-row*.04)
      for(let i=0;i<n;i++) {
        const a=(i+row*.5+j*.25)*2*PI/n,x=sin(a)*d,z=cos(a)*d,y=h+row*6+(i%3-1)*1.6
        ball(['fir','pine','mint'][Math.min(2,row+(i+j)%2)],x,y,z,w,12)
        if(!row && (i+j)%4===0) ball('snow',x*1.07,y+3,z*1.09,w*.9,6)
      }
    }
    if(j===3) ball('mint',0,113,0,10,14)
    const path=[]
    for(let i=0;i<=32;i++) {
      const a=(i-16)*PI/32, u=sin(a), v=cos(a), dh=7+u*4+2*cos(4*a+j*2), d=r*(1-(dh-2)/29)+3-3*Math.abs(u)**8
      const x=u*d,z=v*d
      path.push([x,h+dh,z])
      if(i%4===0 && (j<3 || i>0 && i<32)) {
        const n=(i/4+j)%4
        ball(['ruby','pool','sun','coral'][n],x,h+dh-1,z+4,5)
        mark('bulb',x,h+dh-1,z+4,n)
      }
      if(i%8===4) mark('glint',x,h+dh,z)
    }
    tube('gold',1.2,...path)
  }
  star(0,124,0,13,'honey',5)
  star(0,125,3,11)
  mark('star',0,124,3)
  parcel('ruby',-21,13,12,14)
  parcel('blue',19,16,12,13)
  parcel('coral',7,9,26,10)
  parcel('mint',-7,12,25,11)
  parcel('grape',-31,8,2,9)
  parcel('ruby',31,10,4,10)
  parcel('blue',-17,6,24,7)
  for(const a of sides) {
    for(let i=0;i<7;i++) col(i%2?'white':'ruby',a*29,7+i*3,13,1.8,3)
    tube('white',1.8,[a*29,28,13],[a*32,31,13],[a*35,29,13],[a*35,26,13])
    ball('ruby',a*35,26,13,4)
  }
})
function bowl(h,r) {
  turn('marble',0,h-11,0,r,11,[[.47,-1],[.88,-.47],[.98,.5],[1,1]])
  rim('gold',0,h-3,0,r,2)
  rim('ivory',0,h,0,r+1,4)
  col('pool',0,h,0,r-2,1)
  rim('foam',0,h+1,0,r-4,1)
}
build('fountain',()=>{
  for(const [h,r] of [[18,37],[40,22],[58,12]]) {
    bowl(h,r)
    col('ivory',0,h,0,r/5,r===12?7:19)
    rim('gold',0,h+4,0,r/4,3)
    if(r<37) for(const a of sides) for(const u of [.36,.87]) {
      const v=Math.sqrt(1-u*u), end=r===12?17:30, low=r===12?41:19
      mark('flow',a*u*(r-2),h+1,v*(r-2),Math.round(a*u*end),Math.round(v*end/2-low))
    }
  }
  ball('gold',0,65,0,7)
  mark('jet',0,68,0)
  for(const [x,z] of [[-24,6],[-19,19],[0,27],[17,16],[26,3]]) {
    col('gold',x,19,z,3,1.2)
    col('sun',x,20,z,2,.6)
    mark('coin',x,21,z)
  }
  for(const a of sides) for(let i=0;i<3;i++) {
    ball('green',a*(30-i*4),11,19+i*4,11,6)
    bloom(a*(30-i*4),16,21+i*4,i===1?'white':'coral',4)
  }
})
build('tet',()=>{
  turn('ruby',0,7,0,16,18,[[.68,-1],[.96,.35],[1,1]])
  for(const h of [9,23]) rim('gold',0,h,0,h===9?13:17,3)
  star(0,17,15,5)
  col('wooddark',0,25,0,13,1)
  tube('wooddark',4,[0,24,0],[-5,43,0],[4,64,0],[0,86,0])
  for(const [i,[x,h,z]] of [[-26,63,1],[23,66,2],[-14,80,-4],[16,86,-5],[0,92,0],[0,71,10]].entries()) {
    tube('wood',2.4,[0,h-29,0],[x*.73,h-16,z],[x,h,z])
    ball('gold',x,h,z,27,21)
    circle(5,(u,v,k)=>{
      if(k===1) ball('lime',x+13*u,h+11*v,z,8,5)
      bloom(x+10*u,h+9*v,z+9,k%2?'sun':'lamp',5)
      ball('honey',x+10*u,h+10+9*v,z+13,2.5)
    })
    bloom(x,h+2,z+15,'sun',6)
    mark('petal',x,h,z+10)
    if(i<2) {
      col('bronze',x,h-17,z,1,10)
      mark('hang',x,h-16,z)
    }
    if(i>1 && i!==4) {
      box('ruby',x+3,h-8,27,7,11,1,45)
      ball('sun',x+3,h-8,28,3)
    }
  }
  ball('greendark',-22,14,11,18,15)
  for(let i=-1;i<=1;i++) ball('lime',-22+i*5,16,17,2,14,7)
  parcel('green',19,11,14,14)
})
build('tet:lamp',()=>lamp(0,-7,0))
build('newyear',()=>{
  col('night',0,7,-6,14,37)
  for(const h of [10,29,35]) rim('gold',0,h,-6,15,4)
  for(const a of sides) {
    ball('ruby',a*11,35,8,22,14,10)
    tube('ruby',3,[0,34,10],[a*10,24,13],[a*8,13,15])
    ball('gold',a*16,79,-6,21,15)
    for(let i=0;i<3;i++) {
      const x=a*(31-i*8),z=i*10,h=51-i*11
      col(i===1?'blue':'ruby',x,7,z,5,h-7)
      for(const y of [10,h-9,h-3]) col('gold',x,y,z,5.4,2)
      col('ink',x,h,z,4,.4)
      mark('burst',x,h,z)
    }
  }
  ball('gold',0,34,14,10)
  star(0,18,11,7)
  for(const [c,z,r] of [['night',-6,27],['gold',0,26],['ivory',3,22]])
    add('cylinder',c,0,59,z,r*2,4,r*2,{rotate:[90,45,0]})
  circle(12,(x,y)=>ball('night',x*18,59+y*15.6,7,2.6))
  tube('night',1.5,[-8,66,8],[0,59,8],[0,72,8])
  ball('ruby',0,59,10,5)
})
build('hung',()=>{
  const {kit}=require('./landmarks').tools, k=kit()
  k.block('marble',0,7,0,42,6,36)
  k.block('reddark',0,13,0,31,43,26)
  for(const a of sides) for(const b of sides) {
    k.column('red',a*18,13,b*15,4,34)
    k.column('gold',a*18,13,b*15,5,4)
  }
  for(const a of [0,1]) {
    k.arch('gold',a*16,13,(1-a)*14,14,23,a)
    k.arch('wooddark',a*17,13,(1-a)*15,11,21,a)
  }
  for(const [h,w] of [[43,54],[63,43]]) {
    k.block('gold',0,h,0,w,2,w-6)
    k.hip('roof',0,h+2,0,w,15,w-6,true)
    for(const a of sides) for(const b of sides)
      k.box('gold',a*w/2,h+6,b*(w-6)/2,3,11,3,{rotate:[b*24,0,-a*23]})
  }
  k.block('red',0,55,0,24,9,20)
  k.block('gold',0,80,0,21,3,3)
  k.ball('sun',0,89,0,9,16)
  for(const a of sides) k.add('ellipsoid','gold',a*4,86,-a*4,6,13,6,{rotate:[-a*32,0,-a*32]})
  for(const p of k.parts) {
    p.at=p.at.map((v,i)=>(v-(i===1?0:4))/S/(i===1?pitch:1))
    p.size=p.size.map((v,i)=>v/S/(i===1?pitch:1))
    parts.push(p)
  }
  ball('bronze',0,14,24,19,13)
  rim('gold',0,20,24,10,3)
  for(let i=-1;i<=1;i++) col('red',i*3,19,24,.7,13)
  mark('smoke',0,32,24)
  for(const a of sides) {
    col('red',a*14,7,21,2,14)
    mark('candle',a*14,21,21)
    ball('green',a*24,9,15,16,4)
    bloom(a*24,15,19,'pink',6)
  }
})
build('moon',()=>{
  col('bronze',0,7,-7,3,65)
  add('torus','ruby',0,63,-7,68,6,68,{rotate:[90,45],radius:.072})
  star(0,63,-5,36,'ruby',6)
  star(0,63,-1,31)
  star(0,63,1,21,'gold')
  mark('star',0,63,2)
  for(const a of sides) {
    col('gold',a*29,39,1,1,13)
    lamp(a*29,34,1)
  }
  col('ruby',-12,7,13,16,6)
  rim('gold',-12,14,13,17,3)
  for(const [x,z] of [[-18,12],[-7,20],[-5,7]]) {
    col('bronze',x,14,z,5,5)
    bloom(x,20,z,'orange',4)
  }
  ball('lime',-16,22,8,13)
  ball('green',-13,28,8,7,3)
  ball('ruby',-28,18,22,10,12)
  col('sun',-28,17,22,5.4,2)
  mark('lamp',-28,18,22)
  ball('white',14,19,16,26,24)
  for(const a of sides) {
    ball('white',14+6*a,51,13,8,22)
    ball('pink',14+6*a,52,16,4,16)
    ball('white',14+8*a,11,24,10,7)
    ball('white',14+7*a,23,31,8,10)
  }
  ball('white',14,37,16,26,22)
  for(const a of sides) {
    ball('ink',14+5*a,41,27,3.6,4)
    ball('pink',14+8*a,38,26,4,2)
  }
  ball('coral',14,39,29,3,2)
  col('bronze',14,19,31,6,6)
  bloom(14,26,31,'gold',4)
})
build('ween',()=>{
  function pumpkin(x,h,z,r) {
    circle(10,(u,v,i)=>ball(i%2?'honey':'orange',x+u*r*.51,h,z+v*r*.51,r,1.46*r))
    col('green',x,h+r*.6,z,2,r*.5)
  }
  circle(10,(u,v,i)=>{
    const a=i*36
    add('ellipsoid',i%2?'pumpkin':'squash',19*u,31,-5+19*v,15,40,36,{rotate:[0,45+a,0]})
  })
  ball('pumpkin',0,29,-5,60,41)
  col('plum',7,50,-7,22,4)
  turn('grape',7,53,-7,15,20,[[1,-1],[.67,-.4],[.28,1]])
  col('ink',7,54,-7,15,5)
  box('gold',7,58,8,8,6,2,45)
  box('ink',7,58,10,4,3,1,45)
  tube('grape',4,[7,71,-7],[12,75,-7],[20,73,-7])
  function carve(x,h,points,w,y) {
    for(const edge of [1,0]) add('extrude',edge?'ink':'sun',x,h-edge,37-edge*2,w+edge*5,y+edge*4,2,{points,rotate:[0,45]})
    mark('face',x,h,37)
  }
  for(const a of sides) carve(a*13,55,[[-1,-1],[1,-1],[0,1]],11,11)
  carve(0,38,[[-1,1],[-.5,.4],[-.5,0],[-.28,0],[-.28,.3],[.28,.3],[.28,0],[.5,0],[.5,.4],[1,1],[.65,-.5],[0,-1],[-.65,-.5]],34,10)
  pumpkin(-26,14,21,9)
  ball('plum',23,15,21,23,17)
  rim('ink',23,22,21,11,3)
  col('lime',23,23,21,9,1.5)
  mark('brew',23,24,21)
})
build('flag',()=>{
  col('marble',0,7,0,31,8)
  rim('gold',0,15,0,32,3)
  col('green',0,15,0,30,1)
  for(const r of [19,27]) circle(r-4,(u,v,i)=>{
    ball('leaf',r*u,18,r*v,10,8)
    bloom(r*u,22,r*v,r===19?'sun':i%3?'ruby':'white',3.5)
  })
  col('marble',0,16,0,16,6)
  col('ivory',0,22,0,12,4)
  mark('banner',23,92,6)
  col('gold',0,26,0,6,9)
  col('ivory',0,34,0,2,81)
  ball('gold',0,116,0,7)
})
for(let f=0;f<16;f++) build('flag:cloth'+f,()=>{
  for(let i=0;i<42;i++) {
    const z=4*sin(i/9-f*PI/8)*Math.min(1,i/12)
    box(cos(i/9-f*PI/8)<-.55?'fold':'ruby',i+2,92-i*.06+z*.95,z,1.6,36,1.5,45)
  }
  star(23,94+1.8*sin(21/9-f*PI/8),7,11)
})
build('kids',()=>{
  col('blue',0,7,0,31,10)
  rim('pool',0,17,0,32,7)
  for(let i=0;i<8;i++) box(i%2?'pink':'coral',0,20+i*4,-2,38,5,21,36)
  for(const a of sides) for(const b of sides) {
    const x=a*21+b*2,z=b*14-a*3,h=b===1?46:60
    col(b===1?'gold':'pool',x,15,z,9,h-15)
    rim('ivory',x,h-3,z,10,4)
    rim('coral',x,24,z,10,3)
    turn(b===1?'coral':'grape',x,h,z,11,19,[[1,-1],[.9,-.6],[.1,1]])
    ball('sun',x,h+19,z,5)
  }
  for(const [c,r,z] of [['grape',11,17],['plum',8,20]]) {
    box(c,1,26,z,r*2,18,4,45)
    add('cylinder',c,1,35,z,r*2,4,2*r,{rotate:[90,45]})
  }
  for(let i=0;i<4;i++) box(['ruby','gold','lime','pool'][i],1,22-i*2,23+i*3,16,4,4,45)
  star(1,54,16,9)
  mark('tie',0,53,8)
})
for(const [i,c] of ['ruby','pool','gold'].entries()) build('kids:'+i,()=>{
  ball(c,0,0,0,16,19)
  ball('white',-4,6,4,3,4)
  ball(c,0,-10,0,4,3)
})
build('pool',()=>{
  bowl(18,38)
  tube('wood',3.5,[16,8,-21],[23,37,-21],[19,65,-21])
  circle(8,(u,v)=>tube('green',3.5,[19,65,-21],[19+13*u,72,-21+13*v],[19+23*u,62,-21+23*v]))
  for(const a of sides) ball('bronze',19+a*4,63,-14,9)
  col('ivory',-19,9,-12,1.5,43)
  circle(12,(u,v,i)=>tube(i%2?'ruby':'ivory',5,[-19,52,-12],[-19+9*u,49,-12+9*v],[-19+19*u,42,-12+19*v]))
  ball('gold',-19,56,-12,6)
  for(const [x,z] of [[-20,10],[22,9],[5,25],[-8,-17]]) ball('foam',x,19,z,8,.7,2)
  mark('duck',4,19,10)
  for(const [x,z] of [[-21,7],[22,10],[2,26],[-6,-17]]) mark('wave',x,19,z)
})
build('pool:duck',()=>{
  rim('sun',0,3,0,13,8)
  ball('sun',-7,12,5,14)
  ball('orange',-12,12,11,9,4)
  ball('ink',-6,16,12,3.5)
  ball('gold',10,7,0,6)
})
build('fire',()=>{
  circle(12,(u,v,i)=>ball(i%2?'stone':'stonedark',u*18,10,v*18,10,8))
  circle(7,(u,v)=>tube('wooddark',3.4,[14*u,10,14*v],[-4*u,24,-4*v]))
  for(const a of sides) for(const b of sides) {
    const x=a*24,z=b*16
    tube('wood',5,[x-6*a,13,z+8*b],[x+6*a,13,z-8*b])
    for(const s of sides) ball('plank',x+s*6*a,13,z-s*8*b,9,8)
  }
  mark('flame',0,18,5)
})
module.exports={models,effects,S}
