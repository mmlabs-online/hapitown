// The other 87 pictures of drops-more.png: clothes of the seasons, keys, boxes and furniture. See tools/drop-art.js.
const p=require('./png')
const keys='starLantern flashlight teddy santaHat springHat springTop springLegs springShoes springBack springHand summerHat summerTop summerLegs summerShoes summerBack summerHand autumnHat autumnTop autumnLegs autumnShoes autumnBack autumnHand winterHat winterTop winterLegs winterShoes winterBack winterHand retroWatch flipPhone cassette windSkates dragonPack keyBronze keySilver keyGold keyPlatinum keyDiamond boxNoel boxTet boxMoon boxWeen boxCream boxLand palmHat paperFan pcDesk studyDesk swivelChair fileCabinet printer coffeeBar waterCooler washBasin teaSet tvSet fan cabinet bed housePlant bookshelf sofa armchair fridge stove washer roundTable stool wardrobe floorLamp aquarium altar piano arcade rugRound rugFlower mat rugPersian painting calendar wallClock windowBox ovalMirror fairyLights poster lanternPair wallShelf'.split(' ')
let im,X,Y,m=1,cache={},K='402836',B='74432b',W='fff4cd',G='ffbf38',L='ffe987',R='ed3842',D='a32240',A='47c2cf',T='22647d',F='fffefa',H='d79a5b',U='a5663a',N='77bb48'
function r(x,y,w,h,c){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,c)}
function l(c,x,y,a,b){let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=n;i++)dot(x+(a-x)*i/n,Math.round(y+(b-y)*i/n),c)}
function e(x,y,a,b,c){for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)if((i/(a+.35))**2+(j/(b+.35))**2<=1)dot(x+i,y+j,c)}
function q(c,...v){for(let y=Math.min(...v.filter((_,i)=>i%2));y<=Math.max(...v.filter((_,i)=>i%2));y++){let xs=[];for(let i=0;i<v.length;i+=2){let j=(i+2)%v.length,a=v[i+1],b=v[j+1];if(y>=Math.min(a,b)&&y<=Math.max(a,b))xs.push(...(a==b?[v[i],v[j]]:[v[i]+(v[j]-v[i])*(y-a)/(b-a)]))}if(xs.length)l(c,Math.round(Math.min(...xs)),y,Math.round(Math.max(...xs)),y)}}
function ball(x,y,a,b,c,d,h=W){e(x,y,a,b,K);e(x,y,a-1,b-1,d);e(x-m,y-1,a-2,b-2,c);r(x-m,y-b+1,1,1,h)}
let blue='3084c2',sky='9defff',mint='80dac0',green='387439',lime='a4db41',orange='ed8124',pink='ff7161',gray='93acc6',navy='344469',cream='ffd992'
function rect(x,y,w,h,c,d=K){r(x,y,w,h,d);r(x+1,y+1,w-2,h-2,c)}
function cross(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c)}
function star(x,y){r(x-2,y-1,5,1,L);r(x,y-2,1,3,L);dot(x-1,y,L);dot(x+1,y,L);dot(x-1,y+1,L);dot(x+1,y+1,L)}
function pot(x,y,c,d){e(x,y,4,2,K);r(x-4,y-4,9,5,K);r(x-3,y-3,7,4,d);r(x-3,y-3,4,4,c);e(x,y-4,4,2,K);e(x,y-4,3,1,W)}
function jar(x,y,w,h,c,d,t){e(x,y,w,2,K);r(x-w,y-h,2*w+1,h,K);e(x,y,w-1,1,d);r(x-w+1,y-h,w*2-1,h+1,d);r(x-w+1,y-h,w+1,h,c);r(x-w+2,y-h,1,h-2,W);e(x,y-h,w,2,K);e(x,y-h,w-1,1,t)}
function cube(x,y,w,h,c,d,t){q(K,x-w,y,x,y-w/2,x+w,y,x+w,y+h,x,y+h+w/2,x-w,y+h);q(c,x-w+1,y+1,x,y+w/2,x,y+w/2+h-1,x-w+1,y+h-1);q(d,x+1,y+w/2,x+w-1,y+1,x+w-1,y+h-1,x+1,y+w/2+h-1);q(t,x-w+2,y,x,y-w/2+1,x+w-2,y,x,y+w/2-1)}
im=p.make(240,216)
function dot(x,y,c){
 x=Math.round(x);y=Math.round(y)
 if(x<1||x>22||y<1||y>22)throw Error([X,Y,x,y])
 im.data.set(cache[c]??=Buffer.from(c.length===6?c+'ff':c,'hex'),4*(X+x+(Y+y)*240))
}
const violet='8966c5',plum='56356f',rose='ffaabe',ice='d6eeff',sea='27aea8'
// Stroke the union of the painted pixels.
function stroke(){
 const at=(x,y)=>im.data[4*(X+x+240*(Y+y))+3]===255
 let edge=[]
 for(let y=1;y<=22;y++)for(let x=1;x<=22;x++)if(!at(x,y)&&[at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)].some(Boolean))edge.push([x,y])
 for(let [x,y] of edge)dot(x,y,K)
}
function rod(x,y,u,v,c,d=B){
 for(let i=-1;i<=1;i++)l([W,c,d][i+1],x,y+i,u,v+i)
}
function flake(x,y,c){cross(x,y,c);for(let i of [-1,1])for(let j of [-1,1])dot(x+i,y+j,c)}
function blossom(x,y){cross(x,y,G);flake(x,y,L);dot(x,y,orange)}
function fan(c,d,t){
 q(d,3,12,6,7,12,4,18,6,21,11,11,18)
 q(c,3,11,7,6,12,4,18,6,21,10,11,16)
 for(let x of [5,9,14,19]){let y=x===5||x===19?9:6;l(d,x,y,11,17);r(x-1,y,2,1,t)}
 l(t,4,9,11,5);l(t,12,5,19,8);r(10,16,3,3,B);dot(11,16,G)
}
function crescent(x,y,c){e(x,y,3,3,c);e(x+1,y-1,2,2,'00000000')}
function suit(s,j){
 let [c,d,t,h]=[[R,D,G,pink],[sea,T,rose,sky],[G,orange,violet,L],[blue,navy,F,ice]][s]
 function mark(x,y){
 if(!s)blossom(x,y)
 if(s===1){l(W,x-2,y-1,x,y+1);l(W,x,y+1,x+2,y-1);r(x,y-1,1,2,pink)}
 if(s===2){e(x,y,2,2,L);e(x+1,y-1,1,1,c)}
 if(s===3)flake(x,y,F)
 }
 switch(j){
 case 0:
 if(!s){e(12,13,9,5,D);e(12,11,8,5,R);e(12,10,6,3,pink);e(12,10,5,2,D);l(G,4,12,10,15);l(G,11,15,19,12);mark(10,14)}
 else if(s===2){rod(4,18,17,10,G);rod(6,20,19,12,violet);for(let x of [11,18]){e(x,8,2,5,rose);r(x-1,5,2,6,F);r(x,10,1,4,pink);r(x-1,13,3,1,violet);dot(x,3,L)}blossom(15,13)}
 else{e(12,15,9,3,d);e(12,13,8,3,c)
 for(let [x,y] of [[5,9],[19,7],[15,5],[8,6],[11,3]]){
 q(s===1?pink:gray,x,y,x-2,14,x+2,14);l(s===1?rose:F,x,y,x-1,13);dot(x,y,L)}
 l(h,4,14,11,17);l(h,11,17,20,13);mark(11,15)}
 break
 case 1:
 q(d,2,11,11,4,16,5,21,10,19,13,16,12,16,17,10,20,3,16,6,13)
 q(c,2,10,11,4,16,5,21,10,18,12,15,10,14,16,10,18,3,15,7,11)
 e(13,6,3,1,d);l(h,4,9,10,5);l(t,13,7,7,17);l(t,14,7,8,17);l(d,5,12,8,10);l(t,18,11,20,9);mark(12,12)
 q("00000000",2,12,5,12,3,15,2,15);l(K,3,14,7,11);l(K,15,10,17,13);l(t,2,10,4,12);l(t,18,12,20,10);e(13,6,2,1,d);l(h,8,7,10,6);if(!s)l(G,4,15,10,18)
 if(s===3){e(13,7,3,1,F);r(12,6,3,1,navy)}
 break
 case 2:
 if(s===1||s===2){
 let a=s===1?blue:violet,b=s===1?navy:plum
 q(b,3,13,12,4,18,7,19,18,12,20,4,16);q(a,3,13,12,4,17,7,17,17,12,18)
 l(W,11,5,17,8);l(t,4,14,12,18);l(t,12,18,18,16)
 for(let [x,y] of [[10,9],[14,11],[7,12],[11,14],[15,15]]){r(x,y,2,1,s===1?sky:rose);dot(x+1,y+1,b)}
 }else{
 for(let n of [0,1]){
 let x=3+n*7,y=14+n*3
 q(s?navy:gray,x,y,11+n*3,4+n*2,17,7,x+5,y+3)
 q(s?blue:F,x,y,11+n*3,4+n*2,16,7,x+4,y+1)
 l(s?ice:G,x,y,x+4,y+2)}
 l(t,11,4,17,7);l(s?navy:H,8,14,12,10)}
 break
 case 3:
 for(let [x,y] of [[3,12],[11,16]]){
 let a=[R,F,ice,F][s],b=[D,rose,violet,gray][s]
 e(x+4,y,4,3,b);q(b,x,y,x+5,y-6,x+9,y-5,x+8,y+1,x+4,y+3)
 e(x+3,y-1,3,2,a);r(x+4,y-5,4,5,a);e(x+6,y-5,2,1,d)
 if(s===3){r(x+3,y-7,6,4,ice);e(x+6,y-7,3,1,F);r(x+5,y-7,3,1,T)}
 else {mark(x+3,y-1);r(x+5,y-6,4,2,b);r(x+5,y-5,3,1,K);l(W,x+1,y+1,x+3,y+2)}
 }break
 case 4:
 if(!s){for(let m of [-1,1]){l(B,12,19,12+m*7,9);l(H,12,18,12+m*6,9);l(B,12+m*5,13,12+m*4,6)
 for(let [x,y] of [[5,5],[8,9],[4,12]]){r(12+m*x-1,y-2,2,2,green);blossom(12+m*x,y);dot(12+m*x,y+1,orange);dot(12+m*x+1,y-1,G)}}}
 if(s===1)for(let m of [-1,1])for(let [x,y] of [[5,4],[8,8],[9,13],[7,18]]){
 q(T,12+m*2,15,12+m*x,y,12+m*(x-2),y+2);l(A,12+m*2,14,12+m*x,y);l(sky,12+m*3,13,12+m*x,y-1)}
 if(s===2){e(12,11,8,8,orange);e(11,10,7,7,L);e(10,9,6,6,W);for(let [x,y] of [[9,5],[6,12],[14,14],[15,8]])e(x,y,1,1,G);for(let x of [5,17])l(violet,x,14,x-2,20)}
 if(s===3){q(gray,3,15,11,6,17,7,20,17,13,20);q(ice,3,14,11,6,17,7,18,16,13,18);l(blue,4,14,13,18);e(14,6,5,2,F);r(13,7,3,2,sky);flake(11,13,blue)}
 break
 case 5:
 if(!s)fan(R,D,G)
 if(s===1){rod(4,20,13,11,G);l(orange,9,7,17,15);l(G,9,6,17,14);for(let [x,y] of [[9,6],[13,10],[17,14]]){l(G,x,y,x+4,y-4);r(x+3,y-4,2,2,L);dot(x+4,y-4,F)}}
 if(s===2){rod(4,19,9,5,H);l(B,9,5,16,8);q(R,14,10,21,6,20,14);e(12,11,5,4,D);e(11,10,4,3,orange);r(9,9,2,2,K);l(G,13,8,14,11);r(12,14,1,4,R);dot(10,10,F);l(G,16,10,19,8);r(11,17,3,2,G)}
 if(s===3){rod(4,19,16,8,blue,navy);e(16,8,4,4,blue);cross(16,8,sky);for(let n of [-1,1])l(ice,13,8+3*n,19,8-3*n);r(15,7,2,2,F);dot(16,3,F);cross(16,8,ice);dot(16,8,blue)}
 }
}
function key(n){
 let [c,d]=[[H,U],[ice,gray],[G,orange],[sky,T],[rose,violet]][n]
 rod(5,18,15,10,c,d);l(c,5,19,15,11);l(c,5,17,13,9)
 for(let j=0;j<2;j++){let x=5+j*3,y=18-j*3;l(d,x,y,x+3,y+3);l(c,x+1,y,x+3,y+2)}
 if(n===4)q(d,10,8,16,2,21,7,16,13)
 else e(16,8,5,5,d)
 e(16,7,4,3,c);e(16,7,2,1,K);r(14,5,3,1,F);l(c,6,17,14,9);l(d,6,18,14,10);l(c,6,17,13,10)
 if(n===1){r(11,6,10,1,ice);r(14,6,4,3,K)}
 if(n===2){for(let x of [13,16,19])r(x,3,2,2,L);r(14,6,4,3,K)}
 if(n===3){r(11,7,2,3,A);r(19,7,2,3,A);dot(16,11,F)}
 if(n===4){flake(16,7,F);r(15,7,3,1,plum)}
 for(let j=0;j<=6;j++){let x=6+j,y=17-j;r(x,y,2,2,c);dot(x,y,n===0?cream:W)}
}
function gift(n){
 let [c,d,t,b]=[[R,D,pink,green],[R,D,pink,G],[blue,navy,violet,orange],[violet,plum,plum,orange],[A,T,sky,rose],[R,D,pink,L]][n]
 cube(12,10,8,7,c,d,t)
 l(K,4,12,12,16);l(K,12,16,20,12)
 for(let x of [8,16])r(x,12,2,7,b);l(K,4,12,12,16);l(K,12,16,20,12)
 l(b,6,7,18,13);l(b,6,13,18,7)
 for(let x of [9,15]){e(x,6,3,2,K);e(x,6,2,1,b);dot(x-1,5,W)}
 r(11,7,3,2,b)
 if(n===0)flake(8,15,F)
 if(n===1){r(6,13,5,5,G);r(7,14,3,3,R);dot(8,15,L)}
 if(n===2)crescent(8,15,L)
 if(n===3){e(8,16,3,2,orange);dot(7,16,K);dot(9,16,K);r(8,12,1,2,N)}
 if(n===4){q(G,6,15,10,15,8,18);e(8,14,2,2,F);dot(8,12,R)}
 if(n===5){panel(5,14,6,4,D);star(8,16);dot(8,16,G);dot(8,17,L)}
}
function small(i){
 if(i>=4&&i<28)return suit(Math.floor((i-4)/6),(i-4)%6)
 if(i>=33&&i<38)return key(i-33)
 if(i>=38&&i<44)return gift(i-38)
 switch(i){
 case 0:
 rod(6,20,14,9,H)
 for(let [x,y] of [[14,2],[21,8],[17,16],[6,15],[4,6]]){
 q(D,9,7,x,y,15,11,10,12);q(R,10,8,x,y,14,10,10,11);l(G,x,y,12,10)}
 star(12,10);break
 case 1:
 q(D,3,12,15,5,20,11,7,18,3,16);q(R,3,12,15,5,18,8,5,16);l(pink,4,12,14,6);r(8,9,3,2,G)
 e(15,9,5,5,gray);ball(18,10,3,5,L,orange);l(F,17,8,18,7);break
 case 2:
 e(13,14,6,6,U);e(12,14,5,5,H);e(11,15,3,3,cream)
 for(let [x,y] of [[6,5],[16,4],[6,14],[18,13],[6,18],[16,19]])ball(x,y,3,3,H,U)
 e(11,8,6,5,U);e(10,7,5,4,H);e(10,10,3,2,cream);for(let x of [7,12])r(x,7,1,2,K);r(9,9,2,1,K);r(9,12,5,2,R);break
 case 3:
 q(D,3,14,7,6,14,4,21,11,17,10,17,15,10,18);e(11,11,7,6,R);l(pink,6,10,10,6);e(10,16,8,3,gray);e(9,15,7,2,F);ball(19,12,3,3,F,gray);break
 case 28:
 q(orange,3,16,15,3,21,6,9,20);for(let n=0;n<4;n++)l(G,4+n*4,16-n*4,8+n*4,18-n*4)
 e(12,12,7,6,B);e(12,11,7,5,G);rect(7,8,11,7,sky);r(9,10,1,3,T);r(12,10,3,2,T);dot(16,8,F);break
 case 29:
 q(plum,4,15,12,11,20,15,20,17,12,21,4,17);q(rose,4,15,12,11,20,15,12,19)
 for(let x of [8,11,14])for(let j of [0,2])dot(x,14+j+(x-8)/3,K)
 q(violet,4,15,4,5,12,2,14,3,14,12);q(rose,4,14,4,5,12,2,12,11);q(sky,5,12,5,6,11,4,11,10);l(F,6,9,9,5);break
 case 30:
 block(2,9,14,6,5,orange,U,G);panel(4,9,10,4,navy);panel(5,10,8,3,sky)
 for(let x of [6,11])r(x,11+Math.floor((x-4)/2),1,2,K)
 r(8,6,4,1,K);l(B,7,7,18,12);r(13,8,3,1,R);break
 case 31:
 for(let [x,y] of [[9,10],[3,16]]){
 for(let j of [2,6,10]){e(x+j,y+3,2,2,K);r(x+j-1,y+2,2,2,G)}
 r(x,y-3,12,5,blue);r(x+6,y-8,6,6,navy);r(x+6,y-7,6,2,sky);r(x+1,y,10,2,R);r(x+5,y-3,4,1,G);l(A,x,y-3,x+3,y-4)}
 break
 case 32:
 rect(8,3,9,6,H);e(12,10,8,6,D);r(4,9,16,9,D);r(5,8,12,11,R);e(10,8,6,3,pink);rect(5,13,12,7,R);r(10,14,3,3,G);l(G,5,7,3,4);l(G,15,7,18,4)
 for(let x of [6,14])q(G,x,4,x+2,8,x-1,9)
 rect(6,8,10,5,green);dot(8,10,L);dot(13,10,L);break
 case 44:
 e(12,16,7,3,D);e(12,14,9,4,U);q(H,3,14,12,4,21,14,12,17);q(cream,3,14,12,4,14,16,9,16)
 for(let y of [10,13]){l(U,12-(y-5),y,12,y+2);l(U,12,y+2,12+y-5,y)}l(W,6,12,11,6);break
 case 45:fan(pink,D,L);for(let x of [4,7,10,13,16,19]){let y=5+Math.round(Math.abs(x-12)/2);l(G,x,y,11,17);dot(x,y,W)}e(11,17,4,2,U);r(9,16,5,1,G)
 }
}
// Front face runs one pixel down for two across.
function panel(x,y,w,h,c){for(let j=0;j<w;j++)r(x+j,y+Math.floor(j/2),1,h,c)}
function block(x,y,w,d,h,c,b,t){
 let a=x+w,f=y+w/2
 q(b,a,f,a+d,f-d/2,a+d,f-d/2+h,a,f+h)
 panel(x,y,w,h+1,c)
 q(t,x,y,x+d,y-d/2,a+d,f-d/2,a,f)
 l(W,x,y,a-1,f-1);l(H,a,f,a+d,f-d/2);l(K,a,f+1,a,f+h)
}
function flower(x,y){r(x,y,1,4,green);r(x-2,y+2,4,1,N);flake(x,y,R);dot(x,y,L)}
function home(i){
 const wood=(y=6,h=10)=>block(3,y,12,6,h,H,B,cream)
 const white=(y=6,h=10)=>block(4,y,10,6,h,ice,gray,F)
 const face=(y,h,c)=>panel(4,y,10,h,c)
 const legs=()=>{for(let [x,y] of [[4,12],[14,16],[19,13]])r(x,y+1,2,5,U)}
 function screen(x,y,c){block(x,y,8,4,7,c,navy,gray);panel(x+1,y+1,6,5,K);panel(x+2,y+2,4,3,T);dot(x+3,y+3,sky)}
 function drawers(y,n){for(let j=0;j<n;j++){face(y+3*j,1,B);for(let x of [6,11])r(x,y+3*j+2+(x-4)/2|0,2,1,G)}r(9,y+2,1,n*3,B)}
 function books(x,y,n){for(let j=0;j<n;j++){let a=y+Math.floor(j/2);r(x+j,a,1,4,[R,sky,N,W,blue,G][j%6]);dot(x+j,a+1,W)}}
 switch(i){
 case 46:case 47:
 legs();wood(10,3)
 if(i===46){screen(8,4,cream);panel(9,5,6,5,T);l(sky,10,8,12,6);panel(5,10,7,2,F);panel(6,11,5,1,gray);r(18,12,2,2,W)}
 else{panel(9,10,6,3,F);panel(10,11,4,1,blue);r(17,9,3,4,T);r(18,6,1,4,R);r(6,5,2,6,T);l(T,6,5,10,3);e(10,5,2,2,sea);r(9,6,3,1,L);l(B,12,10,12,13)}
 break
 case 48:
 l(K,5,20,18,16);l(K,6,16,17,20);r(11,13,2,6,gray);l(gray,6,19,17,16);l(gray,6,16,17,19)
 for(let x of [5,17])for(let y of [16,20])r(x,y,2,2,K)
 block(5,10,8,6,2,T,navy,A);block(10,3,8,2,8,T,navy,A);panel(11,4,6,5,blue);break
 case 49:
 block(5,5,8,6,12,gray,navy,ice)
 for(let y of [6,10,14]){panel(6,y,6,3,ice);r(8,y+1,3,1,T);dot(9,y+2,G)}break
 case 50:
 white(10,6);panel(5,12,8,3,K);panel(5,14,8,2,F);block(5,8,8,6,2,gray,navy,ice);panel(8,3,8,6,F);panel(9,5,6,1,gray);dot(12,15,N);break
 case 51:case 53:case 55:case 64:case 70:
 wood(10,6);face(11,5,U);r(9,14,1,5,B);dot(8,15,L);dot(10,16,L)
 if(i===51){jar(8,9,3,5,R,D,K);r(8,6,1,3,W);jar(16,12,3,6,gray,navy,F);r(14,9,4,3,B);r(15,9,1,2,W)}
 if(i===53){e(11,11,6,3,gray);e(11,11,4,2,T);e(10,11,3,1,A);r(14,5,2,5,gray);r(11,5,4,2,ice);dot(11,8,sky);l(K,16,11,18,10);r(13,4,2,6,T);r(11,4,4,1,gray);dot(11,6,blue)}
 if(i===55){screen(5,4,navy);panel(6,5,6,5,T);l(sky,7,8,9,6);r(14,6,2,6,K);dot(15,8,G);l(K,11,4,8,2);l(K,11,4,15,2)}
 if(i===64){block(3,9,12,6,3,gray,navy,K);for(let [x,y] of [[8,9],[15,12]]){e(x,y,3,2,gray);e(x,y,2,1,K);dot(x,y,blue)}for(let x of [5,10])r(x,11+Math.floor((x-4)/2),1,2,K)}
 if(i===70){block(4,5,12,4,8,A,T,sky);face(5,1,K);face(12,1,B);for(let x of [5,12])r(x,x===5?9:12,2,3,green);r(7,9,3,2,orange);dot(10,9,R);dot(7,9,K);r(10,8,1,3,orange);r(12,10,3,1,L);dot(14,10,K);dot(11,9,G);l(F,6,8,8,6)}
 break
 case 52: block(7,10,6,4,8,ice,gray,F);jar(12,10,5,6,sky,A,F);rect(8,13,5,5,navy);dot(9,14,R);dot(11,14,sky);break
 case 54:
 legs();wood(11,3);e(12,12,7,3,B);e(12,11,6,2,U);ball(12,9,3,3,F,gray);r(11,5,3,2,blue);l(W,10,9,7,7);for(let x of [7,15]){r(x,x===7?10:12,3,3,F);dot(x+1,x===7?10:12,U)}e(12,9,2,2,ice);dot(11,9,blue);break
 case 56:
 e(12,19,5,2,navy);e(12,18,4,1,A);r(11,10,3,9,T);r(11,14,1,4,sky);ball(12,8,6,6,T,navy);r(11,14,2,4,A)
 for(let [x,y] of [[11,5],[16,9],[10,12]]){e(x,y,2,2,A);l(sky,x,y,12,9)}
 e(12,9,1,1,G);r(11,14,2,4,A);dot(11,16,R);break
 case 57:wood(6,10);drawers(7,3);break
 case 58:
 block(2,13,10,10,3,U,B,cream);block(12,4,8,2,6,H,B,cream);block(3,12,8,10,2,R,D,pink);panel(11,7,7,3,F);l(G,7,10,14,14);star(8,13);r(2,13,2,5,B);r(11,17,2,4,B);break
 case 59:
 pot(12,19,H,U);e(12,15,3,1,B);r(11,5,2,11,green)
 for(let [x,y] of [[5,9],[18,8],[9,4],[15,3],[7,6],[17,11]]){q(green,12,15,x-2,y,x+2,y,x+1,y+3);l(N,x,y,12,14);l(lime,x-1,y,x,y+2)}
 break
 case 60:
 wood(5,11);face(6,10,B);books(4,7,10);books(4,12,10);face(11,1,cream);break
 case 61:case 62:{
 let a=i===61,x=a?2:4,w=a?12:8,c=a?sea:R,b=a?T:D,t=a?mint:pink
 block(x,12,w,8,3,c,b,t);block(x+6,5,w,2,7,c,b,t)
 for(let j=0;j<w;j+=4){block(x+j,11+j/2,4,6,2,c,b,t);l(b,x+j,11+j/2,x+j+5,9+j/2);dot(x+j+8,8+j/2,t)}
 for(let j of [0,w-2])block(x+j,8+j/2,2,6,6,c,b,t)
 break}
 case 63:
 block(5,5,8,6,12,mint,T,ice);panel(5,12,8,1,T);r(6,8,1,3,F);r(6,14,1,3,F);r(10,11,2,1,R);break
 case 65:
 white();panel(5,7,8,2,navy);r(6,8,2,1,sky);dot(11,11,R);ball(9,14,4,4,T,gray);l(ice,7,14,9,12);break
 case 66:
 legs();e(12,14,8,4,B);e(12,12,9,5,R);e(12,10,9,5,W)
 for(let x=-8;x<=8;x++)for(let y=-4;y<=4;y++)if(x*x+4*y*y<76){let n=+(Math.abs(x+2*y)%4<2)+(Math.abs(x-2*y)%4<2);if(n)dot(x+12,y+10,n===2?R:rose)}
 break
 case 67:
 for(let [x,y] of [[5,11],[13,15],[18,12],[10,9]]){r(x,y,2,6,D);r(x,y,1,5,R)}
 block(5,8,10,6,3,R,D,pink);r(6,13,1,4,pink);r(14,17,1,4,pink);e(13,10,1,1,D);break
 case 68:
 wood(5,11);face(6,1,B);r(9,9,1,10,B);panel(10,10,4,8,sky);l(F,10,15,13,11);dot(8,13,L);break
 case 69:
 e(12,19,5,2,B);e(11,18,3,1,H);r(11,8,2,11,B);r(11,9,1,8,G);r(16,10,1,4,U);dot(16,14,R);e(12,10,6,2,orange);q(G,6,10,9,4,15,4,18,10);q(cream,7,10,9,4,13,4,12,10);e(12,4,3,1,W);break
 case 71:
 wood(10,6);face(11,5,B);face(11,1,G);block(9,3,10,2,7,D,B,G);panel(12,6,4,5,G);r(13,7,2,3,R)
 for(let x of [5,17]){r(x,7,2,5,R);dot(x,6,L)};panel(4,12,10,4,B);r(8,15,1,3,G);r(10,16,1,3,G)
 e(11,11,3,2,blue);r(10,7,1,4,H);r(12,8,1,3,H);break
 case 72:
 legs();block(7,4,12,2,11,B,K,U);panel(8,5,10,5,K);r(12,8,2,1,G);block(3,11,12,4,3,B,K,U);face(11,3,F);for(let x=5;x<14;x+=2)r(x,11+(x-5)/2,1,2,K);dot(12,9,G);break
 case 73:
 block(5,6,10,6,10,D,plum,orange);panel(5,6,10,11,navy);panel(6,7,8,6,K);star(10,12);block(4,13,10,2,2,violet,plum,sky);r(6,11,2,3,R);dot(11,16,G);panel(5,5,10,2,R);panel(7,6,5,1,L);panel(6,8,8,4,K);r(9,11,3,1,N);dot(8,12,sky);dot(12,13,R);panel(6,16,7,1,K);break
 default:wall(i)
 }
}
function wall(i){
 if(i===74){for(let n=9;n>=1;n--)e(12,13,n,Math.ceil(n*.6),[G,R,A,cream,D,G,sea,pink,B,R][n]);return}
 if(i<=77){
 let c=[W,cream,navy][i-75]
 if(i===76){block(2,12,10,10,1,U,B,cream);for(let j of [-3,3]){l(N,5+j,12+j/2|0,14+j,Math.floor(7+j/2));l(D,9+j,Math.floor(15+j/2),18+j,Math.floor(10+j/2))}flower(11,11);e(12,12,2,2,pink);dot(12,12,D);return}
 block(2,12,12,8,1,B,B,D)
 q(c,4,12,10,9,19,14,13,17)
 for(let [x,y] of [[5,12],[10,10],[17,14],[13,16]])dot(x,y,i===77?L:green)
 if(i===77){e(12,13,3,2,R);star(12,13)}
 else {flower(11,12);r(13,13,2,1,pink);e(11,13,2,2,R);dot(11,13,rose);r(6,12,2,1,N);r(15,14,2,1,N)}
 return}
 switch(i){
 case 78:
 block(2,5,16,2,9,U,B,cream);panel(3,6,14,7,sky);panel(3,10,14,3,N);r(8,11,5,3,W);q(R,7,11,10,9,13,11);r(10,12,1,2,B);r(5,9,1,4,B);e(5,8,1,2,green);r(14,13,2,3,blue);dot(7,8,L);break
 case 79:
 block(5,7,10,4,9,R,D,pink);panel(6,10,8,7,F);r(9,13,3,4,R);dot(10,15,G);star(10,9);break
 case 80:
 block(7,7,6,4,11,U,B,H);r(9,9,3,8,K);r(10,11,1,5,G);e(10,16,1,1,L);ball(10,8,5,5,W,H);l(B,10,5,10,8);l(B,10,8,13,9);break
 case 81:
 block(3,5,14,4,10,U,B,cream);panel(4,6,12,8,sky);l(F,5,11,8,7);r(9,8,2,9,B);panel(4,9,12,1,H);block(2,13,14,2,2,H,B,cream);for(let x of [5,9,13])flower(x,9+(x-5)/2);break
 case 82:
 e(13,12,6,9,B);e(11,11,6,9,H);e(11,11,5,8,A);e(10,10,4,6,sky);l(F,7,12,14,5);l(W,10,16,15,11);break
 case 83:
 for(let [x,y,a,b] of [[2,9,8,15],[8,15,14,11],[14,11,18,13],[18,13,21,7]])l(B,x,y,a,b)
 for(let [x,y,c] of [[4,11,R],[8,15,G],[12,12,N],[16,12,blue],[20,9,rose]]){r(x,y,1,3,K);e(x,y+3,1,2,c);dot(x,y+2,F)}break
 case 84:
 block(3,4,14,2,10,plum,K,violet);panel(4,5,12,3,pink);star(10,9)
 for(let x of [7,10,13]){let y=11+Math.floor((x-7)/2);e(x,y,2,2,K);r(x-1,y,2,2,H);r(x-1,y,2,1,W);r(x-1,y+2,2,2,navy)}break
 case 85:
 l(B,6,3,18,7);for(let [x,y] of [[7,9],[17,13]]){r(x,y-6,1,14,U);e(x,y,4,5,D);e(x-1,y,2,4,R);r(x-2,y-3,1,6,G);r(x-2,y+4,5,1,G);r(x-1,y+6,2,3,R)}break
 case 86:
 block(2,11,16,4,2,H,B,cream);r(5,8,4,4,U);flower(7,6)
 for(let x=10;x<16;x++){let y=8+Math.floor((x-10)/2);r(x,y,1,6,[R,G,A][x%3]);dot(x,y+2,F)}
 r(16,11,3,5,gray);r(17,9,1,4,W)
 }

}
for(let [i,k] of keys.entries()){
 X=i%10*24;Y=Math.floor(i/10)*24
 e(12,19,9,2,'30213872')
 if(i<46)small(i);else home(i)
 stroke()
}
module.exports={keys,sheet:im}
