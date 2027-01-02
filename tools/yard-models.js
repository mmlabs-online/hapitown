// Everything that stands on the square, as models for the renderer of px-factory. The front looks along +z, to the lower left.
const {kit,base,courts}=require('./landmarks').tools
const C={...base,...courts,red:'#d63a34',reddark:'#a82a30',curtain:'#c22f34',curtain2:'#a3242e',wood:'#a5663a',wooddark:'#74432b',plank:'#d79a5b',plank2:'#c4854a',roof:'#d9572f',roofdark:'#b04126',cream:'#fff0cc',teal:'#35a79c',tealdark:'#247c78',blue:'#4f8fd8',yellow:'#ffd34d',yellowdark:'#e0a52e',pink:'#ff9fb8',white:'#fffaf0',sand:'#f2d38a',sand2:'#dcb566',stone:'#cfc4b4',stonedark:'#a3988f',iron:'#4c5a68',screen:'#232a44',green:'#58a83c',greendark:'#3f8a35',snow:'#f4f8ff',orange:'#ff9438',night:'#2b3a72',rose:'#ffd3d8',violet:'#a77bd6',paper:'#fff7dc',lamp:'#ffd76a'}
C.lanternRed=['#b62639','#ed3842','#ff5841','#ff9660']
C.lanternGold=['#ef8c23','#ffdf39','#fff16b','#fffccc']
C.mist=['#9690c4','#d3d5f7','#fafaff','#ffffff']
C.rind=['#be491a','#f57813','#ff9727','#ffc354']
const M={}
const def=(n,f)=>{const k=kit();f(k);M[n]=k.parts}
// One paving tile of the square is this many units, so a slab covers whole tiles and shows how an object stands on them.
const TILE=32/(1.25*2*Math.SQRT1_2)
const slab=(k,w,d)=>k.block('stone',0,0,0,w*TILE-.8,1.4,d*TILE-.8)
// awning of stripes, hanging towards +z
const awning=(k,x,y,z,w,d,a,b)=>{const n=Math.round(w/5);for(let i=0;i<n;i++)for(let j=0;j<4;j++)k.box(i%2?a:b,x-w/2+(i+.5)*w/n,y-j*1.3,z+j*d/4,w/n,1.5,d/4+.3)}
for(const scene of['closed','meeting','party'])def('stage-'+scene,k=>{const {block,box,ball}=k
 block('wooddark',0,0,0,90,8,46);block('plank',0,8,0,88,1.2,46);for(let i=-40;i<=40;i+=8)block('plank2',i,9.2,0,.8,.2,46)
 for(let i=-40;i<44;i+=8){block(i/8%2?'red':'yellow',i,1.4,23.2,7,5,.6)}
 block('stone',0,0,27,18,2.6,8);block('stone',0,2.6,25.5,18,2.6,5)
 block({closed:'curtain2',meeting:'night',party:'rose'}[scene],0,9,-20,86,46,3)
 if(scene==='closed')for(let i=-42;i<=42;i+=4)k.column(i/4%2?'curtain':'red',i,9,-17.6,3.6,44)
 if(scene==='meeting')for(let i=0;i<22;i++)box(i%3?'stone':'yellow',-30+i*37%62,16+i*13%34,-18.2,1.2,1.2,.4)
 if(scene==='party'){for(let i=0;i<9;i++)block('cream',-32+i*8,9,-18.4,3.4,44,.4);for(let i=0;i<11;i++)box(['red','yellow','teal','violet'][i%4],-30+i*6,46-Math.sin(i*Math.PI/10)*6,-17.6,4,4,.6,{rotate:[0,0,45]});for(const x of[-33,33])for(const[a,b,m]of[[-3,34,'red'],[3,36,'yellow'],[0,41,'blue']]){ball(m,x+a,b,-12,6,7);block('white',x+a,20,-12,.5,b-22,.5)}}
 if(scene!=='closed')for(const x of[-34,34])for(let i=-2;i<3;i++)k.column(i%2?'curtain':'red',x+i*3,9,-16,3.2,44)
 for(const s of[-1,1]){block('yellowdark',s*43,9,-12,4,48,20);block('curtain',s*39,9,-6,4,40,8)}
 block('yellowdark',0,53,-12,90,7,22);block('red',0,54.5,-.8,84,4,1);for(let i=-38;i<=38;i+=7.6)ball('yellow',i,56.4,.2,2.6)
 box('cream',0,62,-4,40,9,2);box('red',0,62,-2.8,36,5,.6);ball('gold',0,69,-4,5)
})
def('podium',k=>{const {block,ball,column,box}=k;slab(k,3,1)
 block('red',0,0,-8,44,34,4);block('gold',0,34,-8,46,2.4,5);for(const s of[-1,1])k.column('gold',s*21,0,-5,2.4,36);box('paper',0,27,-5.6,26,7,.6)
 block('white',0,0,3,13,14,12);block('stone',-13,0,3,13,9,12);block('stone',13,0,3,13,6,12)
 for(const [x,y,m] of[[0,14,'gold'],[-13,9,'white'],[13,6,'orange']]){column(m,x,y,3,5,2);column(m,x,y+2,3,1.6,2.6);ball(m,x,y+7.4,3,6.6,6)}
 box('gold',0,7,9.3,4,6,.5)
})
def('board',k=>{const {block,box}=k;slab(k,3,1)
 for(const s of[-1,1])block('wooddark',s*27,0,0,3,34,3);block('wood',0,10,0,56,20,3);block('plank',0,11.5,1.4,51,17,.8)
 const P=['paper','pink','paper','yellow','white','paper','teal','paper'];P.forEach((m,i)=>box(m,-21+i%4*14,24-(i>>2)*8,2.3,9,6,.4))
 for(let i=0;i<5;i++)block(i%2?'roof':'roofdark',0,31+i*1.5,0,64-i*2,1.6,14-i*2.6);block('hedge',0,0,4,40,4,5);for(let i=-18;i<=18;i+=6)k.ball(i/6%2?'bloom':'yellow',i,5,5,3)
})
def('fair',k=>{const {block,box,ball,column}=k;slab(k,4,2)
 block('plank2',0,0,0,64,3,30);block('teal',0,3,11,62,11,5);block('cream',0,14,11.5,64,1.6,8);for(let i=-26;i<=26;i+=10.4)box('yellow',i,8.6,13.8,6,6,.6)
 block('violet',0,3,-13,62,36,3);for(const y of[16,26])block('plank',0,y,-10,58,1.2,5)
 ;['pink','yellow','blue','orange','green','white','red'].forEach((m,i)=>{ball(m,-24+i*8,20.4,-9.6,6);ball(m,-24+i*8,30.4,-9.6,5.4)})
 for(const s of[-1,1])column('red',s*30,3,12,2.4,38);block('yellowdark',0,39,-2,68,2,32);awning(k,0,41,-14,68,34,'red','white')
 box('teal',0,49,6,44,9,2);box('cream',0,49,7.2,38,5,.5);for(const [x,y,m] of[[32,54,'pink'],[37,48,'green'],[28,60,'orange']]){ball(m,x,y,8,8,9)}
})
def('lotto',k=>{const {block,box,ball,column}=k;slab(k,2,1)
 block('red',0,0,0,34,13,16);block('gold',0,13,0,36,1.8,18);for(const s of[-1,1])column('wooddark',s*15,14,-5,2,20);awning(k,0,36,-9,40,20,'red','yellow')
 ball('glass',-5,21,2,11);for(const [x,y,m] of[[-7,19,'red'],[-4,20,'yellow'],[-5,23,'blue']])ball(m,x,y,6,2.6);box('paper',9,18,3,9,7,1);for(let i=-12;i<=12;i+=6)box('yellow',i,7,8.3,4,5,.6)
 ball('gold',0,41,4,8);ball('yellow',0,41,5,5)
})
def('radio',k=>{const {block,box,disc,ball,column}=k;slab(k,3,1)
 block('wood',0,0,0,40,7,14);block('wooddark',0,7,0,40,1,15);for(const s of[-1,1]){block('screen',s*13,8,0,12,20,10);disc('stone',s*13,14,5.2,8);disc('iron',s*13,14,5.8,4);disc('stone',s*13,23,5.2,5)}
 block('yellowdark',0,8,0,13,12,9);box('cream',0,16,4.8,9,3,.5);ball('red',-3,11.6,4.8,2);ball('red',3,11.6,4.8,2);column('gold',0,20,0,1.6,6);k.add('cone','gold',0,29,3,13,10,13,{rotate:[120]})
})
def('sand',k=>{const {block,box,column,add}=k
 for(let i=0;i<20;i++){const a=i*Math.PI/10;block(i%2?'stone':'stonedark',25*Math.cos(a),0,25*Math.sin(a),7.4,4.4,7.4)}
 k.post('sand',0,2,0,46,3);block('sand2',0,3,0,20,7,20);block('sand',0,10,0,12,6,12)
 for(const x of[-9,9])for(const z of[-9,9]){column('sand2',x,3,z,6.4,13);add('cone','sand',x,19,z,7.6,6,7.6)};column('sand',0,16,0,7,7);add('cone','sand2',0,26,0,8.6,7,8.6);column('wooddark',0,28,0,.9,8);box('red',2.6,34,0,5,3.4,.6)
 box('wooddark',0,6,10.4,5,6,.6);k.ball('red',17,5,6,5);k.ball('blue',-6,5,17,4.4);box('orange',14,5,-12,5,4,5)
})
def('swing',k=>{const {box,block}=k
 for(const x of[-17,17])for(const s of[-1,1])box('red',x,16,s*5,2.4,33,2.4,{rotate:[s*-16,0,0]})
 box('yellow',0,32,0,40,2.6,2.6);for(const x of[-8,8]){for(const o of[-3.4,3.4])box('iron',x+o,20,0,.8,23,.8);block('wood',x,8,0,9,1.6,5)}
})
def('pond',k=>{for(let i=0;i<22;i++){const a=i*Math.PI/11;k.ball(i%3?'stone':'stonedark',25*Math.cos(a),1.6,16*Math.sin(a),7.4,5,6.4)}
 for(let i=0;i<4;i++)k.add('cylinder','water',0,1.4,0,50,1.6,31);for(const [x,z] of[[-10,3],[3,-6],[12,4],[-1,8],[-15,-3]]){k.box('leaf',x,2.6,z,5,.6,4.4);k.ball(x%2?'pink':'white',x,4,z,3)};for(const[x,z]of[[6,9],[-7,-9]])k.box('ripple',x,2.5,z,8,.3,.8)
})
def('bins',k=>{const {block,box,column}=k;slab(k,3,1)
 block('plank2',0,0,0,44,2,16);['green','yellowdark','blue'].forEach((m,i)=>{const x=-14+i*14;block(m,x,2,0,11,14,11);block('white',x,7,5.7,5,5,.5);block('iron',x,16,0,12,2,12)})
 for(const s of[-1,1])column('wooddark',s*22,0,-6,2,32);for(let i=0;i<9;i++)block(i%2?'cream':'green',-21+i*5.2,31,-2,5.2,2,18)
})
def('sign',k=>{const {block,box,ball}=k
 for(const s of[-1,1]){block('red',s*34,0,0,5,44,5);block('gold',s*34,44,0,7,2,7);ball('gold',s*34,48,0,5);block('stone',s*34,0,0,9,4,9)}
 block('wooddark',0,34,0,66,15,3);block('tealdark',0,35.6,1.2,62,12,1.6);block('red',0,26,0,56,7,2);for(let i=0;i<4;i++)block(i%2?'roof':'roofdark',0,49+i*1.6,0,76-i*3,1.7,12-i*2.4)
})
const kiosk=(a,b,goods)=>k=>{const {block,box,ball,column}=k
 block('plank2',0,0,0,46,2,24);block('wood',0,2,9,44,9,5);block('plank',0,11,9.4,46,1.4,8);for(const x of[-21,21])for(const z of[-10,11])column('wooddark',x,2,z,2,z>0?25:32)
 block('cream',0,2,-10,42,26,2);block('plank',0,17,-7.4,38,1.2,5);goods.forEach((m,i)=>{ball(m,-17+i*34/(goods.length-1),20.6,-7,5.6);(i%2?ball:box)(m,-17+i*34/(goods.length-1),14.6,9.4,5,4.4,5)})
 awning(k,0,36,-11,52,28,a,b);block('wood',0,36.6,-12,52,1.6,3)
}
def('kioskOffice',kiosk('blue','white',['paper','red','blue','paper','yellow','white']))
def('kioskTrade',kiosk('red','cream',['orange','green','red','yellow','violet','pink']))
def('kioskPet',kiosk('green','cream',['white','orange','pink','yellow','blue','white']))
def('planter',k=>{k.block('wood',0,0,0,30,6,9);k.block('hedge',0,6,0,28,3,7);for(let i=0;i<7;i++)k.ball(['bloom','yellow','pink','white'][i%4],-12+i*4,10.4,i%2?1.6:-1.4,4.4)})
def('hedge',k=>{k.block('hedge',0,0,0,40,11,9);k.block('leaf',0,11,0,40,2,9);for(let i=0;i<8;i++)k.ball(i%2?'leaf':'hedge',-17+i*5,9,4.4,4.4)})
def('fence',k=>{for(let i=-3;i<4;i++)k.block('white',i*6,0,0,3,11,1.6);for(const y of[3,7.6])k.block('white',0,y,-.4,42,1.6,1)})
// What residents buy for the square. A bench of two cells is 64 pixels wide, 32 drawn ones.
def('out-bench',k=>{for(const x of[-11,11]){k.block('tealdark',x,0,-3,2,16,2);k.block('tealdark',x,0,4,2,8,2);k.block('tealdark',x,7,.5,2,1.6,9)};for(const z of[-1,2,5])k.block('plank',0,8,z,29,1.6,2.4);for(const y of[11,15])k.block('plank2',0,y,-3,29,2.8,1.4)})
def('out-streetLight',k=>{k.block('tealdark',0,0,0,8,3,8);k.block('teal',0,3,0,5,3,5);k.column('tealdark',0,6,0,2.4,30);k.block('yellowdark',0,35,0,4.4,1.6,4.4);k.block('lamp',0,37,0,6.4,9,6.4);for(const x of[-3,3])for(const z of[-3,3])k.block('tealdark',x,37,z,1,9,1);k.block('tealdark',0,46,0,9,2,9);k.block('tealdark',0,48,0,5.4,2,5.4);k.ball('gold',0,51,0,2.6)})
def('out-fence',k=>{for(let i=-3;i<4;i++){k.block('cream',i*4.4,0,0,3,13,1.6);k.box('cream',i*4.4,13.4,0,2,2,1.4,{rotate:[0,0,45]})}for(const y of[3,8.4])k.block('plank',0,y,-1.2,31,1.8,1)})
def('out-planter',k=>{k.block('blue',0,0,0,9,8,9);k.block('screen',0,7.4,0,7.4,1,7.4);k.block('blue',0,7,4.8,10,1.8,1);k.block('blue',4.8,7,0,1,1.8,10);k.column('wooddark',0,8,0,2,10);for(const[x,y,z,s]of[[0,27,0,14],[-5,21,4,11],[5,21,-3,11],[4,22,5,9]]){k.ball('greendark',x,y,z,s,s*.84);k.ball('leaf',x+1,y+1.6,z+1,s*.72,s*.5)}for(const[x,y,z]of[[3,29,5],[-3,23,9],[8,23,2],[1,25,7]])k.ball('white',x,y,z,2.2)})
def('out-flowers',k=>{k.block('wood',0,0,0,29,6.6,10);k.block('wooddark',0,6,0,27,1,8);for(let i=0;i<8;i++){k.ball('hedge',-12+i*3.5,8,i%2?2:-2,5,4);k.ball(['bloom','yellow','pink','white'][i%4],-12+i*3.5,11.4,i%2?2.4:-2,3.6)}})
def('out-stoneTable',k=>{k.column('stonedark',0,0,0,7,9);k.block('stone',0,9,0,19,2.6,19);k.block('cream',0,11.6,0,13,.5,13);for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)k.block('wooddark',-4.6+i*3.1,12,-4.6+j*3.1,3.1,.3,3.1);for(const[x,z,m]of[[-3,3,'red'],[3,-1,'screen'],[1,4.6,'red'],[-4,-3,'screen']])k.ball(m,x,13,z,2.4,1.6);for(const[x,z]of[[0,14],[0,-14],[14,0],[-14,0]]){k.column('stonedark',x,0,z,6,6);k.column('stone',x,6,z,8,1.6)}})
def('out-flowerArch',k=>{for(const x of[-19,19])for(const z of[-3,3])k.block('cream',x,0,z,2,28,2);const n=13;for(let i=0;i<=n;i++){const a=Math.PI*i/n,x=-19*Math.cos(a),y=27+11*Math.sin(a);for(const z of[-3,3]){k.ball(i%2?'green':'greendark',x,y,z,6.4,6);k.ball(['bloom','pink','white'][i%3],x*1.04,y+1.8,z+1.6,2.8)}}for(const x of[-19,19])for(let y=5;y<30;y+=5)for(const z of[-3,3]){k.ball('green',x,y,z,5,5);k.ball(y%2?'pink':'bloom',x,y+1,z+2,2.4)}})
def('out-statue',k=>{k.block('stone',0,0,0,26,3,26);k.block('stonedark',0,3,0,20,9,20);k.block('gold',0,5.4,10.2,9,4,.6);k.block('stone',0,12,0,22,2,22);k.ball('yellow',0,20,-1,19,14,22);k.ball('yellow',0,31,3,14,13,13);k.ball('yellowdark',-9,21,-2,5,9,13);k.ball('yellowdark',9,21,-2,5,9,13);k.ball('yellow',0,24,-12,6,6,6);k.box('orange',0,29.6,10.4,7,2.6,5);for(const x of[-4,4])k.ball('screen',x,33.4,8.8,2.2);k.ball('gold',0,38.4,2,3)})
def('out-lanternPole',k=>{k.block('wooddark',0,0,0,8,3,8);k.column('red',0,3,0,2.6,34);k.block('wooddark',0,36,0,22,2,2.4);k.ball('gold',0,40,0,3);for(const x of[-9,9]){k.block('gold',x,33.6,0,3.4,1.6,3.4);k.ball('red',x,28.6,0,9.4,10,9.4);k.block('gold',x,23,0,3.4,1.4,3.4);k.block('orange',x,19.6,0,1.4,3.6,1.4)}})
def('out-swing',k=>{for(const x of[-15.5,15.5])for(const s of[-1,1])k.box('red',x,16,s*4,2.4,33,2.4,{rotate:[s*-16,0,0]});k.box('yellow',0,32,0,34,2.6,2.6);for(const x of[-9.5,9.5])k.box('iron',x,21,0,.9,22,.9);k.block('plank',0,8.6,1,22,1.6,7);for(const y of[11.4,15])k.block('plank2',0,y,-2.4,22,2.6,1.2)})
def('out-bikeRack',k=>{k.block('tealdark',0,0,-4,29,1.6,2);k.block('tealdark',0,0,4,29,1.6,2);for(let i=-3;i<4;i++){k.block('teal',i*4.2,0,-4,1.6,12,1.6);k.block('teal',i*4.2,0,4,1.6,8,1.6);k.box('yellowdark',i*4.2,10.6,0,1.6,1.6,10,{rotate:[-26,0,0]})}})
def('out-hedge',k=>{k.block('stonedark',0,0,0,30,4,11);k.block('greendark',0,4,0,29,12,10);k.block('leaf',0,15,0,28,1.6,9);for(let i=0;i<7;i++)for(const y of[7,12])k.ball((i+y)%2?'leaf':'green',-12.4+i*4.2,y,5,4.6)})
def('out-pond',k=>{for(let i=0;i<20;i++){const a=i*Math.PI/10;k.ball(i%3?'stone':'stonedark',18*Math.cos(a),1.6,13*Math.sin(a),6.4,4.6,5.6)}for(let i=0;i<4;i++)k.add('cylinder','water',0,1.4,0,37,1.6,25,{});for(const [x,z] of[[-8,2],[3,-5],[10,3],[-1,6]]){k.box('leaf',x,2.6,z,4.6,.6,4);k.ball(x%2?'pink':'white',x,4,z,2.8)};for(const[x,z]of[[5,7],[-6,-6]])k.box('ripple',x,2.5,z,7,.3,.8)})
// Seasonal pieces. Round strokes join the branches, ribbons and bent candy.
function stroke(k,m,a,b,d){
 const n=Math.ceil(Math.hypot(...a.map((v,i)=>v-b[i]))/(d*.45))
 for(let i=0;i<=n;i++)k.ball(m,...a.map((v,j)=>v+(b[j]-v)*i/n),d)
}
const sides=[-1,1]
function face(k,y,r,z=0){
 for(const s of sides){
  const dot=(m,a,h,d,t)=>k.ball(m,(r+.45)*Math.sin(a),y+h,z+(r+.45)*Math.cos(a),d,t,d)
  dot('screen',.55+s*.42,2.6,2.3,2.8)
  dot('pink',.55+s*.66,.7,2.8,1.6)
 }
}
for(const hat of [true,false])def(hat?'out-snowmanHat':'out-snowmanScarf',k=>{
 const {ball,column}=k,y=hat?20:19,r=hat?7:8
 ball('snow',0,7,0,17,15)
 ball('snow',0,y,0,r*2)
 face(k,y,r)
 for(const s of sides){
  stroke(k,'wooddark',[s*6,9,0],[s*13,hat?16:13,-s*8],1.7)
  stroke(k,'wooddark',[s*10,hat?13:11,-s*5],[s*10,hat?17:15,-s*5],1.5)
  ball('screen',r*.51+s*1.8,y-.7,r*.87-s*1.1,1.1)
 }
 ball('screen',r*.51,y-1.6,r*.87,1.5)
 for(let i=0;i<5;i++)ball('orange',(r+i)*.46,y+1,(r+i)*.89,3-i*.53)
 for(const h of [6,10])ball('screen',2,h,7.8,1.9)
 if(hat){
  column('night',0,25,0,16,1.6);column('night',0,26,0,11,6);column('red',0,26,0,11.6,2)
  ball('gold',5,27,3,2.6);ball('teal',0,14,0,14,4)
 }else{
  ball('red',0,13,0,17,5)
  for(let i=0;i<6;i++)ball(i===4?'cream':'red',5+i*.36,13-i*1.4,6,4,3,3)
  for(const s of sides)ball('teal',s*7.6,20,0,5,7,6)
  for(let i=0;i<=12;i++)ball('tealdark',8*Math.cos(i*Math.PI/12),20+8*Math.sin(i*Math.PI/12),0,2.2)
 }
})
function gift(k,x,z,w,h,m,r){
 const b=w*.24
 k.block(m,x,0,z,w,h,w);k.block(m,x,h-2,z,w+1,2,w+1)
 k.block(r,x,0,z,w+1.3,h+.3,b);k.block(r,x,0,z,b,h+.3,w+1.3)
 for(const s of sides)k.add('ellipsoid',r,x+s*b,h+b,z-s*b*.65,b*2.5,b*1.7,b*1.6,{rotate:[0,0,s*26]})
 k.ball(r,x,h+b*.8,z+.7,b*1.45)
}
def('out-giftBig',k=>gift(k,0,0,16,15,'red','yellow'))
def('out-giftPile',k=>{
 gift(k,-6,-3,11,14,'teal','yellow');gift(k,6,-2,10,10,'pink','red');gift(k,-1,6,8,7,'blue','white')
})
def('out-candyCane',k=>{
 k.column('gold',0,0,0,8,2)
 for(let i=0;i<9;i++)k.column(i%2?'white':'red',0,2+i*3,0,5,3)
 for(let i=0;i<=24;i++){
  const a=i*Math.PI/24
  k.ball(Math.floor(i/4)%2?'red':'white',6*(Math.cos(a)-1),29+6*Math.sin(a),0,5)
 }
 k.ball('red',-12,28,0,5)
})
def('out-reindeerLight',k=>{
 const {ball,column}=k
 ball('plank',0,10,-3,14,12,17);ball('white',0,13,-11,5)
 for(const s of sides){
  for(const z of [-8,2]){column('plank',4.6*s,1,z,5,7);column('wooddark',4.6*s,0,z,5.3,2)}
  ball('plank',s*7,24,5-s*6,6,4,5)
  stroke(k,'wooddark',[s*4,25,5-s*3],[s*6,36,5-s*5],2.5)
  stroke(k,'wooddark',[s*5,31,5-s*4],[s*9,33,5-s*8],2.3)
  ball('yellow',s*6,36,5-s*5,3)
 }
 ball('red',0,15,4,14,4)
 ball('plank',0,21,6,18,16,18)
 for(const s of sides)ball('screen',4.6+s*3.5,25,12-s*2.5,3,4)
 ball('cream',5,21,13,10,7,9);ball('red',7,23,16,6)
})
for(const key of ['maiPot','daoPot','kumquatPot'])def('out-'+key,k=>{
 const fruit=key==='kumquatPot',pink=key==='daoPot'
 k.column('reddark',0,0,0,11,2);k.ball('red',0,5,0,16,11);k.column('gold',0,8,0,17,2);k.column('greendark',0,10,0,14,1)
 stroke(k,'wood',[0,10,0],[pink?-3:1,23,0],3)
 if(fruit){
  k.ball('green',0,26,0,26,25)
  for(const [y,r,n] of [[20,11,9],[27,13,10],[34,10,7],[38,4,3]])for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n+y
   k.ball('rind',(r+.6)*Math.sin(a),y,(r+.6)*Math.cos(a),4)
  }
  return
 }
 for(let i=0;i<9;i++){
  const a=i*2.4,d=i<5?9:i<8?5:0,x=d*Math.cos(a),z=d*Math.sin(a),y=20+i*1.8+(pink?x*.48:0)
  stroke(k,'wooddark',[pink?-2:1,16+i*.65,0],[x,y,z],1.7)
  k.ball('green',x,y,z,9,6)
  for(let j=0;j<3;j++){
   const t=a+j*2.1,u=x+Math.cos(t)*3.3,v=z+Math.sin(t)*3.3
   k.ball(pink?j?'pink':'bloom':j?'yellow':'gold',u,y+j,v,5.4)
   k.ball(pink?'white':'orange',u,y+j+2.6,v,2.3)
  }
 }
})
def('out-neuPole',k=>{
 k.column('red',0,0,0,8,3);k.column('green',0,3,0,2.6,42)
 for(let i=5;i<44;i+=7)k.column('greendark',0,i,0,3.2,1)
 stroke(k,'green',[-8,40,6],[8,40,-6],2)
 for(const s of sides){
  for(const [x,y,z,m] of [[9,50,-6,'leaf'],[11,44,-7,'green'],[2,48,6,'greendark']])
   for(let i=0;i<=6;i++)k.ball(m,s*x*i/6,45+(y-45)*i/6+2*Math.sin(i*.52),s*z*i/6,1+3*Math.sin(i*.52))
  const x=s*8,z=-s*6
  k.column('gold',x,35,z,1,5);k.ball('lanternRed',x,32,z,8,10)
  for(const y of [27,36])k.column('yellow',x,y,z,4,1.5)
  k.column('gold',x,23,z,1.8,4)
 }
})
def('out-beachSet',k=>{
 k.column('wood',-7,0,-3,2,28)
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5
  for(let j=0;j<6;j++)k.ball(i%2?'red':'white',-7+j*2.3*Math.cos(a),28-j*j*.23,-3+j*2.3*Math.sin(a),3+j*1.1,4)
 }
 k.ball('gold',-7,31,-3,3)
 for(let i=0;i<5;i++){
  const x=3+i*2.3,m=i%2?'white':'teal'
  k.box(m,x,5,4,2.3,2,16);k.box(m,x,10,-6.6,2.3,13,2,{rotate:[-32,0,0]})
  if(i%4===0)for(const z of [-3,10])k.block('wood',x,0,z,2,5,2)
 }
})
def('out-surfboard',k=>{
 k.ball('sand',0,1,0,12,4,9)
 k.ball('teal',0,17,0,13,36,4);k.ball('yellow',0,17,0,4,35,4.4)
 for(const s of sides)k.ball('white',s*3,17,0,1.6,31,4.6)
 for(const y of [10,14])k.box('orange',0,y,0,11,2,4.6,{rotate:[0,0,22]})
})
def('out-iceCreamSign',k=>{
 k.column('red',0,0,0,9,2);k.add('cone','plank',0,10,0,13,21,13,{rotate:[180,0,0]})
 for(let i=0;i<3;i++)k.column('sand',0,9+i*4,0,7+i*3,1.6)
 k.ball('pink',0,23,0,16,14);k.ball('cream',0,29,0,12,10);k.ball('red',1,34,0,5)
})
def('out-starLamp',k=>{
 k.column('gold',0,0,0,8,2);k.column('lanternRed',0,2,0,2,25)
 k.add('torus','lanternRed',0,27,0,30,3,30,{rotate:[90,45],radius:.09})
 const points=Array.from({length:10},(_,i)=>{
  const a=i*Math.PI/5,r=i%2?.51:1
  return [r*Math.sin(a),r*Math.cos(a)]
 })
 for(const [m,r,d] of [['lanternRed',29,3],['lanternGold',24,5]])k.add('extrude',m,0,27,0,r,r*1.12,d,{points,rotate:[0,45]})
 k.ball('lanternGold',0,27,0,8,8,8)
 for(const s of sides){
  k.column('lanternRed',s*6,8,-s*6,3,9)
  k.ball('lanternGold',s*6,12,-s*6,4)
 }
})
def('out-moonRabbit',k=>{
 const {ball}=k
 ball('cream',0,8,0,15,16);ball('white',0,18,1,18,16);face(k,18,8.6,1)
 for(const s of sides){
  ball('white',s*4.5,29,0,5.6,15,5);ball('pink',s*4.5,30,2,3,10,2)
  ball('white',s*5,3,4,7,6,9);ball('white',s*5,10,6,5,7,5)
 }
 ball('pink',4.7,18,8.8,2);ball('gold',1,9,8,7);ball('white',0,6,-7,6)
})
def('out-pumpkinPile',k=>{
 for(const [x,y,z,r] of [[-3,15,-2,9],[7,5,-1,6],[-4,5,6,5]]){
  for(let i=0;i<9;i++){
   const a=i*Math.PI/4.5
   k.ball(r===6?'gold':'rind',x+r*.55*Math.sin(a),y,z+r*.55*Math.cos(a),r,r*1.65)
  }
  if(r===9){
   for(const a of [.33,1.24])k.ball('screen',x+8.9*Math.sin(a),y+6,z+8.9*Math.cos(a),3,3.4)
   for(let j=-3;j<=3;j++)k.ball('screen',x+7+j*.7,y+1.4+.18*j*j,z+7-j*.7,1.8)
  }
  k.column('wood',x,y,z,2,r+2);k.ball('green',x+2,y+r,z,5,2,3)
 }
})
def('out-ghostLamp',k=>{
 k.column('violet',0,0,0,8,2);k.column('gold',0,2,0,2,9)
 k.ball('mist',0,21,0,20,23)
 for(const s of sides){
  k.ball('screen',6+s*3,26,6-s*3,3.8,5)
  k.ball('pink',6+s*4.7,23,6-s*4.7,3,2)
  k.ball('mist',s*8,19,-s*8,7,8)
 }
 for(let j=-3;j<=3;j++)k.ball('screen',7.6+j*.6,21+.12*j*j,7.6-j*.6,2)
 for(let i=-2;i<=2;i++)k.ball('mist',i*2.7,12+Math.abs(i%2)*4,-i*2.7,7,10)
})
def('out-hayBale',k=>{
 for(const [y,z] of [[4,-4],[4,4],[11,0]]){
  k.ball('sand2',0,y,z,20,9,9)
  for(let i=0;i<8;i++)k.ball(i%2?'sand':'gold',0,y+3*Math.cos(i*.785),z+3*Math.sin(i*.785),20,3.6,3.6)
  for(const x of [-5,5])k.add('cylinder','wood',x,y,z,10,2,10,{rotate:[0,0,90]})
 }
})
// Low long pieces keep to one row of cells, half a tile deep, with their middle in the middle of it.
for(const n of['bench','flowers','bikeRack','hedge','planter']){
 const p=M['out-'+n],low=p.filter(q=>q.at[1]<18),lo=Math.min(...low.map(q=>q.at[2]-q.size[2]/2)),hi=Math.max(...low.map(q=>q.at[2]+q.size[2]/2)),f=Math.min(1,(TILE/2-.2)/(hi-lo))
 M['out-'+n]=p.map(q=>({...q,at:[q.at[0],q.at[1],(q.at[2]-(lo+hi)/2)*f],size:[q.size[0],q.size[1],q.size[2]*f]}))
}
def('chest',k=>{k.block('wood',0,0,0,12,7,9);k.block('gold',0,7,0,12.6,1.2,9.6);k.block('wooddark',0,8,0,12,4,9);k.box('gold',0,7,4.8,3,3.6,.6)})
// The steps belong to the ground the stage covers, so its middle lies four units to the front.
for(const n of Object.keys(M))if(n.startsWith('stage-'))M[n]=M[n].map(p=>({...p,at:[p.at[0],p.at[1],p.at[2]-4]}))
// The keeper of the fair stands between the shelves and the counter. For Tet the stripes turn red and gold.
const near=p=>p.at[2]>=8&&p.at[1]<38||p.at[1]>=38
M.fairFront=M.fair.filter(near);M.fairBack=M.fair.filter(p=>!near(p))
for(const k of['fairFront','fairBack'])M[k+'Tet']=M[k].map(p=>({...p,material:{white:'yellow',teal:'red',violet:'curtain2',cream:'yellow'}[p.material]||p.material}))
// Mirrored in the plane x = z: the front turns from the lower left to the lower right.
const turn=p=>p===M['out-starLamp']?p:p.map(q=>({...q,at:[q.at[2],q.at[1],q.at[0]],size:[q.size[2],q.size[1],q.size[0]],...(q.rotate?{rotate:[-(q.rotate[2]||0),-(q.rotate[1]||0),-(q.rotate[0]||0)]}:{})}))
// Seen from behind: half a turn around the upright.
const half=p=>p.map(q=>({...q,at:[-q.at[0],q.at[1],-q.at[2]],...(q.rotate?{rotate:[-(q.rotate[0]||0),q.rotate[1]||0,-(q.rotate[2]||0)]}:{})}))
// view 0 looks to the lower left, 1 to the lower right, 2 to the upper right, 3 to the upper left.
const views=[p=>p,turn,half,p=>half(turn(p))]
module.exports={model:(n,view=0)=>({kind:'model',parts:views[+view](M[n]),materials:C}),names:Object.keys(M),
 stall:([a,b])=>{const k=kit(),{block,box,ball,column}=k
 block('plank2',0,0,0,42,2,22);block('wood',0,2,8,40,9,5);block('plank',0,11,8.4,42,1.4,8);for(const x of[-19,19])for(const z of[-9,10])column('wooddark',x,2,z,2,z>0?25:32)
 block('cream',0,2,-9,38,26,2);;['red','yellow','green','white','orange'].forEach((m,i)=>(i%2?ball:box)(m,-15+i*7.5,14.6,8.4,5,4.4,5));awning(k,0,36,-10,48,26,'awnA','awnB');block('wood',0,36.6,-11,48,1.6,3)
 return {kind:'model',parts:k.parts,materials:{...C,awnA:a,awnB:b}}}}
