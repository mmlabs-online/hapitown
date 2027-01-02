// Counters of the neighbours and things lying on the square, at the angle of its paving: node tools/slant-art.js
// npc-counters.png 240 x 144: cells of 30 x 36, two rows (facing down-left, down-right) for every eight neighbours.
// drops-iso.png 240 x 96: cells of 24 x 24 in the order of shelfKeys in art.js.
const p=require('./png'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..')
let im,X,Y,m=1,cache={},K='402836',B='74432b',W='fff4cd',G='ffbf38',L='ffe987',R='ed3842',D='a32240',A='47c2cf',T='22647d',F='fffefa',H='d79a5b',U='a5663a',N='77bb48'
function dot(x,y,c){x=X+m*Math.round(x);y+=Y;if(im===co&&(Math.abs(x-X)>14||y<Y||y>=Y+36))throw Error([x,y,X,Y]);if(im===dr&&(x<Math.floor(X/24)*24||x>=Math.floor(X/24)*24+24||y<Y||y>=Y+24))throw Error([x,y,X,Y]);if(x>=0&&x<im.w&&y>=0&&y<im.h)im.data.set(cache[c]??=Buffer.from(c.length==6?c+'ff':c,'hex'),4*(x+y*im.w))}
function r(x,y,w,h,c){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,c)}
function l(c,x,y,a,b){let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=n;i++)dot(x+(a-x)*i/n,Math.round(y+(b-y)*i/n),c)}
function e(x,y,a,b,c){for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)if((i/(a+.35))**2+(j/(b+.35))**2<=1)dot(x+i,y+j,c)}
function q(c,...v){for(let y=Math.min(...v.filter((_,i)=>i%2));y<=Math.max(...v.filter((_,i)=>i%2));y++){let xs=[];for(let i=0;i<v.length;i+=2){let j=(i+2)%v.length,a=v[i+1],b=v[j+1];if(y>=Math.min(a,b)&&y<=Math.max(a,b))xs.push(...(a==b?[v[i],v[j]]:[v[i]+(v[j]-v[i])*(y-a)/(b-a)]))}if(xs.length)l(c,Math.round(Math.min(...xs)),y,Math.round(Math.max(...xs)),y)}}
function ball(x,y,a,b,c,d,h=W){e(x,y,a,b,K);e(x,y,a-1,b-1,d);e(x-m,y-1,a-2,b-2,c);r(x-m,y-b+1,1,1,h)}
function save(n){p.write(path.join(root,'assets/retro',{counters:'npc-counters',drops:'drops-iso'}[n]+'.png'),im)}
function box(u,v,z,w,d,h,top,left,right,edge=K,slope=0){
let x=u-v-4,y=20+(u+v)/2-z,a=x+w,b=y+w/2,s=x-d,t=y+d/2+slope,f=a-d,g=b+d/2+slope
q(m==1?right:left,a,b,f,g,f,g+h,a,b+h);q(m==1?left:right,s,t,f,g,f,g+h,s,t+h)
q(top,x,y,a,b,f,g,s,t)
for(let [j,k] of [[s,t],[f,g],[a,b]])l(edge,j,k,j,k+h)
for(let n of [0,h]){l(edge,s,t+n,f,g+n);l(edge,f,g+n,a,b+n)}
l(edge,s,t,x,y);l(edge,x,y,a,b);l(m==1?W:H,s+1,t,f,g-1);l(m==1?H:W,f,g-1,a-1,b)
}
let co=p.make(240,144),cj=[],dr=p.make(240,96),dj=[]
let blue='3084c2',sky='9defff',mint='80dac0',green='387439',lime='a4db41',orange='ed8124',pink='ff7161',gray='93acc6',navy='344469',cream='ffd992'
function rect(x,y,w,h,c,d=K){r(x,y,w,h,d);r(x+1,y+1,w-2,h-2,c)}
function cross(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c)}
function star(x,y){r(x-2,y-1,5,1,L);r(x,y-2,1,3,L);dot(x-1,y,L);dot(x+1,y,L);dot(x-1,y+1,L);dot(x+1,y+1,L)}
function pot(x,y,c,d){e(x,y,4,2,K);r(x-4,y-4,9,5,K);r(x-3,y-3,7,4,d);r(x-3,y-3,4,4,c);e(x,y-4,4,2,K);e(x,y-4,3,1,W)}
function book(){q(K,-12,12,-6,9,3,13,-3,17);q(W,-10,12,-6,10,1,13,-3,15);l(U,-6,10,-2,12);l(U,-8,12,-4,14)}
function pen(){l(K,4,17,10,14);l(blue,4,16,9,14);dot(3,17,G)}
im=co
for(let [i,key] of 'contractor shop registrar police mail homes antique depot supplier tailor salon chief petShop vet garage daily'.split(' ').entries())for(let dir of ['sw','se']){
m=dir=='sw'?1:-1;X=i%8*30+15;Y=((i>>3)*2+(m<0))*36;cj.push({key,dir,x:X-15,y:Y,w:30,h:36,footX:15,footY:27})
let [a,b]=[[H,U],[H,U],['42a89e','24576a'],[blue,navy],[R,D],[H,U],[U,B],[gray,navy],[H,U],[A,T],[pink,D],[U,B],[H,U],[mint,T],[blue,navy],[N,green]][i]
if([0,9].includes(i)){for(let u of [2,14])for(let v of [2,6])box(u,v,10,2,2,10,H,U,B)}
else{
box(1,1,10,16,8,10,W,a,b)
for(let u of [5,9,13]){let x=u-13,y=13+(u+9)/2;l(i==1||i==8?B:b,x,y-1,x,y+5);l(i==1||i==8?cream:a,x+1,y,x+1,y+5)}
if([2,3,4,11,13,15].includes(i)){rect(-9,19,10,5,i==13?F:b);if(i==13)cross(-4,21,green);else if(i==11)star(-4,22);else r(-7,21,6,1,G)}
}
box(0,0,12,18,10,3,i==13?F:cream,H,B)
switch(i){
case 0:q(T,-12,12,-4,8,9,15,1,19);q(blue,-10,12,-4,9,7,15,1,18);for(let [x,y] of [[-8,12],[-4,10]])l(sky,x,y,x+8,y+4);for(let x of [-4,0,4])l(sky,x,12+x/2,x-4,14+x/2)
l(B,-12,13,0,19);l(G,-11,13,1,19);for(let j=0;j<2;j++)for(let t=0;t<=6;t++)e(11-t,13+Math.round(t/2),2-j,2-j,j?W:K);dot(5,16,B);break
case 1:box(2,2,15,10,6,3,B,H,U);for(let [x,y,c,d] of [[-5,7,N,green],[0,9,L,orange],[-8,10,R,D],[-3,12,R,D]]){ball(x,y,2,2,c,d);dot(x+1,y-2,N)}
case 7:if(i==7){pot(-6,11,gray,T);l(K,-7,7,-10,3);l(gray,-6,7,-9,3);rect(-5,2,3,6,U);ball(-7,6,3,3,gray,navy);dot(-7,6,K);r(-3,5,2,3,B)}
e(6,16,4,2,K);ball(6,13,3,3,W,T);l(D,6,13,7,12);e(6,10,5,1,K);r(3,9,7,1,sky);break
case 2:book();e(6,16,4,1,K);r(4,15,5,1,R);r(5,12,3,3,K);ball(6,11,2,2,R,D);break
case 3:book();rect(1,5,10,9,navy);star(6,9);r(3,12,6,1,G);pen();break
case 4:rect(-10,4,10,10,D);ball(-6,5,4,3,R,D);r(-9,5,7,7,R);r(-9,4,4,1,pink);r(-8,6,5,2,K);r(-7,10,3,1,L);rect(1,11,10,6,F);l(U,2,12,6,14);l(U,6,14,9,12);break
case 5:rect(-10,7,11,7,W);r(-3,8,3,5,H);q(K,-12,8,-7,2,-2,2,2,8);q(R,-10,7,-7,3,-2,3,0,7);r(-8,10,3,4,T);dot(-2,10,A)
for(let x of [2,6]){l(K,7,12,x,16);l(K,x,16,x+2,17);l(G,7,11,x,15);dot(x+1,16,G)}ball(8,11,3,3,G,U);e(8,11,1,1,B);break
case 6:ball(-6,9,5,5,A,T);r(-8,3,5,4,T);e(-6,3,4,1,K);r(-8,3,5,1,G);r(-10,9,9,1,W);r(-7,8,3,3,blue);l(K,4,14,9,18);l(B,5,14,10,18);ball(3,13,3,3,sky,T);break
case 8:pot(-6,12,orange,B);for(let x of [-9,-3,-6])ball(x,x==-6?4:6,2,3,lime,green)
box(10,2,18,6,6,6,H,U,B);l(W,1,12,5,17);l(cream,1,15,5,14);break
case 9:rect(-11,11,13,3,navy);rect(-5,5,5,8,T);rect(-10,5,10,4,navy);r(-9,8,1,4,K);ball(0,7,2,2,gray,K);dot(0,7,G);r(-5,3,2,2,R)
for(let x of [5,9]){rect(x-2,8,5,9,x==5?R:A);e(x,8,2,1,K);dot(x,8,W)}break
case 10:e(-5,13,5,1,K);r(-6,8,3,5,B);ball(-5,7,5,6,sky,U);l(F,-8,8,-4,4);pot(6,16,pink,D);break
case 11:rect(-7,3,2,11,B);rect(-6,2,13,9,R);star(0,6);dot(-6,1,G);box(8,4,16,8,4,4,H,U,B);break
case 12:e(-6,8,4,5,K);e(-6,8,3,4,cream);pot(-6,12,H,U);r(-9,11,7,1,B);for(let x of [-8,-6,-4])dot(x,12,L);pot(6,16,R,D);for(let x of [4,6,8])dot(x,12,B);break
case 13:case 14:rect(-8,4,6,5,K);rect(-11,6,13,8,i==13?F:R);r(-1,7,2,6,i==13?gray:D);if(i==13){cross(-5,10,'19af69');rect(5,11,5,6,A);r(6,10,3,2,R)}else{r(-10,9,10,1,K);r(-6,9,2,2,G);ball(7,12,5,6,navy,K);ball(7,12,3,3,gray,T);e(7,12,1,1,K)}break
case 15:rect(-10,2,11,12,B);r(-8,4,7,9,F);r(-7,2,5,2,gray);for(let y of [6,9,12]){l(green,-8,y-1,-7,y);l(green,-7,y,-5,y-2);r(-4,y-1,3,1,H)}pen()
}}
save('counters',cj)
function hoop(x,y,a,b,c,d){for(let j=0;j<360;j+=3){let t=j*Math.PI/180;e(Math.round(x+a*Math.cos(t)),Math.round(y+b*Math.sin(t)),d,d,c)}}
function loop(x,y,a,b,c){hoop(x,y,a,b,K,2);hoop(x,y,a,b,c,1);l(W,x-a,y-1,x-a+2,y-3)}
function leaf(x,y){q(K,x,y,x-8,y,x-10,y-5,x-3,y-5,x,y-2);q(N,x-1,y-1,x-7,y-1,x-9,y-4,x-4,y-4);l(lime,x-7,y-4,x-3,y-2)}
function jar(x,y,w,h,c,d,t){e(x,y,w,2,K);r(x-w,y-h,2*w+1,h,K);e(x,y,w-1,1,d);r(x-w+1,y-h,w*2-1,h+1,d);r(x-w+1,y-h,w+1,h,c);r(x-w+2,y-h,1,h-2,W);e(x,y-h,w,2,K);e(x,y-h,w-1,1,t)}
function cube(x,y,w,h,c,d,t){q(K,x-w,y,x,y-w/2,x+w,y,x+w,y+h,x,y+h+w/2,x-w,y+h);q(c,x-w+1,y+1,x,y+w/2,x,y+w/2+h-1,x-w+1,y+h-1);q(d,x+1,y+w/2,x+w-1,y+1,x+w-1,y+h-1,x+1,y+w/2+h-1);q(t,x-w+2,y,x,y-w/2+1,x+w-2,y,x,y+w/2-1)}
function jewel(x,y,c,d){q(K,x-6,y,x-3,y-4,x+3,y-4,x+6,y,x,y+6);q(d,x-5,y,x+5,y,x,y+4);q(c,x-4,y,x-2,y-3,x+2,y-3,x+4,y);l(F,x-3,y,x,y-3);l(L,x,y,x+3,y);dot(x,y+1,F)}
let keys=fs.readFileSync(root+'/art.js','utf8').match(/const shelfKeys =\s*'([^']+)/)[1].split(' ')
im=dr;m=1
for(let [i,key] of keys.entries()){
X=i%10*24;Y=Math.floor(i/10)*24;dj.push({key,x:X,y:Y,w:24,h:24});e(12,19,9,2,'30213872')
switch(key){
case 'pack':
e(13,5,4,4,K);e(13,5,2,2,"00000000");e(12,11,8,8,K);r(4,11,17,7,K);e(12,16,8,4,K);e(12,11,7,7,D);r(5,11,15,6,D);e(10,11,6,6,R);r(5,11,11,6,R);l('ff9781',6,8,10,6);r(7,9,6,2,K);r(8,9,4,1,W);r(4,12,12,8,K);r(5,13,10,6,'ff7652');r(5,14,10,1,D);r(12,14,2,2,G);r(17,12,5,6,K);r(18,13,3,4,T);r(18,13,3,1,A);break
case 'shoes':
for(let [x,y] of [[8,10],[15,15]]){q(K,x-7,y,x+2,y-5,x+6,y-4,x+6,y+2,x-3,y+6,x-8,y+4,x-8,y+1);q(W,x-7,y+1,x+5,y-3,x+5,y+1,x-3,y+5,x-7,y+3);q(blue,x-5,y,x+2,y-4,x+5,y-3,x+5,y,x-2,y+3);e(x+2,y-3,2,1,K);e(x-5,y+2,2,1,F);for(let a of [-2,0])l(W,x+a,y-1,x+a+2,y+1)}break
case 'phone':
q(K,2,15,12,2,15,2,22,6,22,9,12,22,9,22,2,18);q(T,3,16,21,7,21,9,11,21);q(A,4,14,13,3,20,7,11,18);q('3060ad',5,14,13,5,19,8,11,17);q('7dedff',6,13,13,5,17,7);l(F,10,10,14,6);r(7,17,2,2,W);l(K,15,5,17,6);break
case 'pizza':
q(K,2,19,6,5,13,3,21,7,22,12,5,21);q('ed8124',3,18,7,6,20,9,20,12,5,20);q(L,4,18,7,6,20,10);for(let x=6;x<=20;x++){let y=5+Math.round((x-9)**2/24);e(x,y,2,2,K)}for(let x=6;x<=20;x++){let y=5+Math.round((x-9)**2/24);e(x,y,1,1,G);dot(x,y-1,L)}
for(let [x,y] of [[9,9],[14,10],[7,14]]){e(x,y,2,1,D);r(x-1,y-1,3,1,R)}r(10,13,2,1,N);break
case 'apple':
for(let a of [9,15])e(a,13,6,7,K);for(let a of [9,15])e(a,13,5,6,D);e(11,12,7,5,R);e(8,11,3,3,'ff6654');r(6,10,2,2,F);dot(8,9,W);e(12,8,2,1,D);l(K,12,8,14,2);l(B,13,8,15,2);q(K,12,7,7,7,3,2,10,2,13,5);q(N,11,6,7,5,5,3,10,3);l(L,6,3,9,4);break
case 'ring':
q(K,3,14,5,4,14,1,21,5,21,16,12,21,3,17);q(D,5,13,6,5,14,2,20,6,19,14);q('782742',7,12,8,6,14,4,19,7,17,14);q(R,4,14,12,11,20,14,20,16,12,20,4,16);q(W,4,14,12,10,20,14,12,18);e(12,12,5,4,K);e(12,12,4,3,G);e(12,12,2,2,'842940');q(K,7,7,9,4,15,4,17,7,12,12);q(L,8,7,10,5,14,5,16,7,12,10);l(G,9,7,15,7);r(11,5,2,2,F);r(11,18,2,2,G);e(12,6,2,1,sky);dot(11,5,F)
break
case 'shirt':
q(K,1,9,12,3,18,5,23,12,18,15,17,14,17,18,11,21,2,16,2,13,0,12)
q(gray,2,10,12,4,17,6,21,12,18,13,16,11,16,17,11,19,3,15);q(F,2,10,12,4,17,6,20,11,18,12,15,10,11,17,3,13);e(13,6,3,1,navy);l(gray,4,11,8,9);cross(11,12,pink);dot(11,12,G);dot(13,14,N);break
case 'berry':
for(let j=0;j<3;j++){let c=[K,D,R][j];e(11,11,9-j,7-j,c);q(c,3+j,12,19-j,12,12,21-j,9,21-j)}
for(let [x,y] of [[5,11],[9,9],[13,11],[7,14],[11,14],[15,14],[10,17]])r(x,y,1,2,L)
leaf(14,7);ball(15,5,3,3,N,green);ball(19,8,3,2,N,green);r(5,8,2,2,F);break
case 'cherry':
for(let x of [7,17]){l(K,x,15,14,3);l(green,x-1,15,13,3);ball(x,x==7?15:13,5,5,R,D)}
leaf(15,6);break
case 'pear':ball(12,14,8,7,G,orange);e(12,9,5,6,K);e(12,10,4,6,G);e(10,13,5,5,'ffda38');r(7,11,2,3,W);l(K,12,6,14,1);leaf(12,6);r(16,15,2,2,pink);break
case 'noodles':jar(12,18,5,3,D,B,G);ball(12,13,9,6,R,D);e(12,10,10,4,K);e(12,10,9,3,W);e(12,10,8,2,orange);for(let x of [6,10,14]){l(L,x,11,x+2,9);l(L,x+2,9,x+4,11);l(W,x,6,x+2,4);l(W,x+2,4,x+1,2)}l(B,14,9,21,2);l(B,16,10,23,4);break
case 'sponge':q(K,2,8,14,3,21,7,21,15,12,21,2,17);q(orange,12,11,20,8,20,15,12,19);for(let j=0;j<9;j++)l([F,L,G,G,R,F,L,G,G][j],3,8+j,12,11+j);q(F,3,7,14,4,20,7,12,11);ball(14,5,4,3,R,D);break
case 'melon':for(let j=0;j<4;j++){let c=[K,green,lime,W][j];e(12,10,10-j,10-j,c)}
e(12,10,6,6,R);r(1,0,22,8,'00000000');l(K,2,8,22,6);l(K,12,7,22,7);l(K,2,8,2,10);l(K,22,6,22,10);l(pink,4,9,20,7);for(let x of [8,12,16])r(x,x==12?13:10,1,2,K);break
case 'grapes':for(let [x,y] of [[12,17],[9,13],[15,13],[6,9],[12,9],[18,9]])ball(x,y,4,4,blue,T,sky);leaf(14,6);l(B,13,6,16,1);break
case 'candy':
for(let j=0;j<2;j++){m=j?-1:1;X+=j*23;let y=j?1:13;q(K,1,y,8,y+2,9,y+9,2,y+7);q(R,2,y+2,7,y+3,8,y+7,3,y+6);l(G,3,y+4,7,y+4);X-=j*23}m=1
ball(12,12,7,7,blue,T);e(12,11,5,5,R);l(G,6,12,12,6);l(G,7,13,13,7);l(G,11,16,17,10);r(9,8,2,2,F);break
case 'banana':for(let j=0;j<2;j++)for(let a=0;a<3;a++)for(let t=0;t<=12;t++){let x=17-j*3-Math.round(t*t/14),y=5+3*j+Math.round(Math.sin(t/8)*10);e(x,y,3-a,3-a,[K,G,L][a])}
r(16,1,3,4,B);dot(4,18,K);break
case 'ice':l(K,4,20,11,13);l(B,5,21,12,14);l(H,4,21,11,14);for(let j=0;j<3;j++)for(let a=0;a<7;a++)e(16-a,8+a,6-j,6-j,[K,blue,R][j]);l(L,8,14,16,6);l(pink,11,16,18,9);break
case 'cream':e(12,20,6,2,K);r(10,13,5,8,K);r(11,15,2,5,sky);r(8,20,9,1,A);ball(12,11,9,5,A,T);for(let x of [7,16,12])ball(x,x==12?6:8,4,4,x==12?F:sky,blue);ball(15,3,2,2,R,D);l(W,6,12,10,13);r(10,17,5,2,K);r(11,16,2,4,sky);break
case 'burger':jar(12,18,9,4,G,orange,L);jar(12,15,10,4,B,D,R);q(L,3,11,12,10,18,12,15,16);e(12,10,10,2,green);ball(12,8,10,6,G,orange);for(let x of [6,10,15])r(x,5+x%3,2,1,W);break
case 'bento':cube(12,11,10,5,R,D,W);q(T,4,11,12,7,13,8,6,12);e(12,12,4,2,F);dot(12,12,R);for(let x of [15,18])ball(x,10,2,2,x==15?N:R,B);break
case 'purse':loop(12,9,5,6,G);cube(12,8,10,8,R,D,pink);l(G,3,12,12,16);l(G,12,16,20,12);rect(10,14,4,4,G);break
case 'player':loop(12,10,9,6,blue);rect(6,4,12,17,navy);rect(8,6,8,6,sky);ball(12,16,3,3,F,gray);dot(12,16,T);for(let x of [3,20])ball(x,14,3,5,A,T);break
case 'chain':loop(12,10,8,6,gray);jewel(11,16,sky,blue);break
case 'watch':q(K,2,14,14,2,22,7,22,10,10,22,2,18);q(T,3,14,14,3,21,8,9,20);ball(12,12,8,8,A,T);e(12,12,6,6,F);for(let [x,y] of [[7,12],[17,12],[12,17],[12,7]])dot(x,y,T);l(K,12,7,12,12);l(K,12,12,16,13);dot(12,12,R);break
case 'ear':for(let x of [6,17]){let y=x==6?10:15;ball(x,y-6,2,2,G,B);jewel(x,y,x==6?pink:L,x==6?D:orange)}break
case 'bracelet':loop(12,13,9,6,gray);for(let x of [6,12,18])ball(x,x==12?18:16,3,3,F,gray);ball(12,7,3,3,sky,blue);break
case 'thread':jar(11,18,8,2,H,B,L);jar(11,16,6,11,R,D,pink);for(let y of [8,11,14])l(pink,6,y,14,y+1);jar(11,6,8,2,H,B,L);l(D,16,13,21,15);r(20,15,2,5,R);break
case 'scissors':for(let x of [4,20]){q(K,x,2,x+(x==4?5:-5),4,24-x,18,12,14);l(gray,x,3,24-x,17);l(F,x,4,12,11)}for(let x of [7,17]){loop(x,17,3,3,R);e(x,17,2,2,K);e(x,17,1,1,'00000000')};ball(12,11,2,2,G,B);break
case 'gem':loop(12,14,7,6,A);jewel(13,7,sky,blue);break
case 'betel':q(K,1,11,6,3,15,3,21,10,18,21,7,18);q(green,2,11,7,4,14,4,20,10,17,20,7,17);l(lime,5,6,16,18);for(let x of [13,18])ball(x,x==13?13:16,4,5,N,green);e(18,16,3,3,W);e(18,16,1,2,U);break
case 'pastry':for(let [x,y,c,d] of [[15,7,R,D],[8,12,N,green]]){cube(x,y,6,6,c,d,L);r(x-1,y+2,2,6,G);l(R,x-4,y,x+4,y)}break
case 'tea':cube(12,7,10,9,N,green,lime);l(G,3,10,12,14);l(G,12,14,21,10);for(let x of [6,10,8])e(x,x==8?13:14,1,2,x==8?F:pink);break
case 'candles':for(let x of [7,16]){let y=x==7?19:17;jar(x,y,4,1,G,U,L);jar(x,y-2,3,10,R,D,L);ball(x,y-14,2,2,G,orange);cross(x,y-6,G)}break
case 'pants':
q(K,1,14,10,2,22,8,22,11,14,22,7,19,14,10,7,18)
q(blue,2,14,11,3,21,9,21,11,14,20,9,18,15,10,7,16)
q('00000000',5,19,8,16,12,12,7,20);l(K,7,17,14,10);l(K,8,19,15,10);l(navy,9,6,20,11);l(sky,3,13,7,15);l(sky,10,17,14,19);l(W,14,6,15,6);l(T,16,11,11,16);break
case 'hat':ball(13,11,9,8,R,D);q(K,2,14,11,12,21,15,11,21,1,18);q(R,3,15,11,13,19,15,10,19,2,17);l(pink,4,15,11,14);ball(13,4,2,1,R,D);star(10,10);break
case 'kibble':ball(12,15,10,6,R,D);e(12,12,9,4,K);e(12,12,8,3,W);for(let [x,y] of [[7,11],[12,12],[17,11],[10,8],[14,8],[12,6]])ball(x,y,2,2,H,B);r(9,17,7,1,W);for(let x of [9,15])r(x,16,1,3,W);break
case 'pate':jar(12,18,9,10,orange,D,F);e(12,8,8,2,gray);e(12,8,4,1,T);r(9,8,5,1,F);e(11,15,4,2,L);q(L,14,15,17,13,17,17);dot(9,15,B);break
case 'petMilk':jar(12,18,7,9,W,H,F);jar(12,8,4,4,F,gray,F);jar(12,5,5,2,R,D,pink);r(6,12,13,6,blue);e(12,16,2,1,F);for(let x of [10,12,14])dot(x,13,F);break
}}
save('drops',dj)
