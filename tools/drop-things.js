// The first 67 pictures of drops-more.png, 24 x 24 each. tools/drop-art.js puts them on the sheet.
const p=require('./png')
const keys='trash cake pearl medal wood bronze silver gold platinum diamond daisy phoenix sunflower rose lotus orchid bouquet lasso eggGrass eggCloud eggDragon clover3 clover4 clover5 clover6 cloverUS fishBone glue iceBall danceCandy hexCharm towel mirror fortune power focus sprint craft silk sailor jacket dress vest specs sunny stars aqua sunhat rosehat beret crown ribbon chef blackhat minerHat angelWings devilWings fairyWings butterflyWings heroCape nightCape guitar balloon snowGlobe pickleball badminton waterGun'.split(' ')
// Pixel primitives from slant-art.js.
let im,X,Y,m=1,cache={},K='402836',B='74432b',W='fff4cd',G='ffbf38',L='ffe987',R='ed3842',D='a32240',A='47c2cf',T='22647d',F='fffefa',H='d79a5b',U='a5663a',N='77bb48'
function dot(x,y,c){x=X+m*Math.round(x);y+=Y;if(im===dr&&((x-X)*m<1||(x-X)*m>22||y<Y+1||y>Y+22))throw Error([X,Y,x,y]);if(x>=0&&x<im.w&&y>=0&&y<im.h)im.data.set(cache[c]??=Buffer.from(c.length==6?c+'ff':c,'hex'),4*(x+y*im.w))}
function r(x,y,w,h,c){for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)dot(i,j,c)}
function l(c,x,y,a,b){let n=Math.max(Math.abs(a-x),Math.abs(b-y),1);for(let i=0;i<=n;i++)dot(x+(a-x)*i/n,Math.round(y+(b-y)*i/n),c)}
function e(x,y,a,b,c){for(let i=-a;i<=a;i++)for(let j=-b;j<=b;j++)if((i/(a+.35))**2+(j/(b+.35))**2<=1)dot(x+i,y+j,c)}
function q(c,...v){for(let y=Math.min(...v.filter((_,i)=>i%2));y<=Math.max(...v.filter((_,i)=>i%2));y++){let xs=[];for(let i=0;i<v.length;i+=2){let j=(i+2)%v.length,a=v[i+1],b=v[j+1];if(y>=Math.min(a,b)&&y<=Math.max(a,b))xs.push(...(a==b?[v[i],v[j]]:[v[i]+(v[j]-v[i])*(y-a)/(b-a)]))}if(xs.length)l(c,Math.round(Math.min(...xs)),y,Math.round(Math.max(...xs)),y)}}
function ball(x,y,a,b,c,d,h=W){e(x,y,a,b,K);e(x,y,a-1,b-1,d);e(x-m,y-1,a-2,b-2,c);r(x-m,y-b+1,1,1,h)}
let blue='3084c2',sky='9defff',mint='80dac0',green='387439',lime='a4db41',orange='ed8124',pink='ff7161',gray='93acc6',navy='344469',cream='ffd992'
function rect(x,y,w,h,c,d=K){r(x,y,w,h,d);r(x+1,y+1,w-2,h-2,c)}
function cross(x,y,c){r(x-2,y,5,1,c);r(x,y-2,1,5,c)}
function star(x,y){r(x-2,y-1,5,1,L);r(x,y-2,1,3,L);dot(x-1,y,L);dot(x+1,y,L);dot(x-1,y+1,L);dot(x+1,y+1,L)}
function hoop(x,y,a,b,c,d){for(let j=0;j<360;j+=3){let t=j*Math.PI/180;e(Math.round(x+a*Math.cos(t)),Math.round(y+b*Math.sin(t)),d,d,c)}}
function loop(x,y,a,b,c){hoop(x,y,a,b,K,2);hoop(x,y,a,b,c,1);l(W,x-a,y-1,x-a+2,y-3)}
function leaf(x,y){q(K,x,y,x-8,y,x-10,y-5,x-3,y-5,x,y-2);q(N,x-1,y-1,x-7,y-1,x-9,y-4,x-4,y-4);l(lime,x-7,y-4,x-3,y-2)}
function jar(x,y,w,h,c,d,t){e(x,y,w,2,K);r(x-w,y-h,2*w+1,h,K);e(x,y,w-1,1,d);r(x-w+1,y-h,w*2-1,h+1,d);r(x-w+1,y-h,w+1,h,c);r(x-w+2,y-h,1,h-2,W);e(x,y-h,w,2,K);e(x,y-h,w-1,1,t)}
function cube(x,y,w,h,c,d,t){q(K,x-w,y,x,y-w/2,x+w,y,x+w,y+h,x,y+h+w/2,x-w,y+h);q(c,x-w+1,y+1,x,y+w/2,x,y+w/2+h-1,x-w+1,y+h-1);q(d,x+1,y+w/2,x+w-1,y+1,x+w-1,y+h-1,x+1,y+w/2+h-1);q(t,x-w+2,y,x,y-w/2+1,x+w-2,y,x,y+w/2-1)}
function jewel(x,y,c,d){q(K,x-6,y,x-3,y-4,x+3,y-4,x+6,y,x,y+6);q(d,x-5,y,x+5,y,x,y+4);q(c,x-4,y,x-2,y-3,x+2,y-3,x+4,y);l(F,x-3,y,x,y-3);l(L,x,y,x+3,y);dot(x,y+1,F)}
const dr=p.make(240,168)
const violet='9955c4',plum='553278',lav='dfaaff',blush='ff94ae',empty='00000000'
function pipe(x,y,u,v,w,c,d){for(let j=w;j>=0;j--)for(let t=0;t<=24;t++)e(Math.round(x+(u-x)*t/24),Math.round(y+(v-y)*t/24),j,j,j===w?K:j?d:c)}
function chest(n){
 let [a,b,c,d]=[[U,B,H,gray],[U,B,cream,orange],[B,K,H,gray],[R,D,pink,G],[A,T,F,sky],[violet,plum,sky,lav]][n]
 cube(12,8,10,9,a,b,c)
 for(let x of [3,10,14,20]){let y=9+Math.round((10-Math.abs(x-12))/2);r(x,y,2,7,d);r(x,y,1,6,n?W:H);dot(x,y+5,K)}
 l(K,3,12,12,16);l(K,12,16,21,12)
 for(let j of [0,1]){l(d,5,9+j,13,5+j);l(d,11,12+j,19,8+j)}
 rect(5,12,5,6,d);r(7,14,1,2,K)
 if(n===0)l(B,9,8,14,10)
 if(n===1)e(16,15,1,1,G)
 if(n===2)cross(12,7,F)
 if(n===3)ball(12,7,3,3,R,D)
 if(n===4)star(12,8)
 if(n===5)jewel(12,6,sky,blue)
}
function orbit(n,x,y,a,b,fn,phase=0){
 for(let j=0;j<n;j++){let t=phase+j*2*Math.PI/n;fn(x+Math.round(a*Math.sin(t)),y-Math.round(b*Math.cos(t)),j,t)}
}
function bloom(x,y,c,d,s=2,n=5,core=G){
 let big=s===3
 for(let j of [0,1])orbit(n,x,y,big?5:s+1,big?4:s+1,(u,v)=>{
 e(u,v,s+1-j,s+1-j,j?d:K)})
 orbit(n,x,y,big?5:s+1,big?4:s+1,(u,v,t,a)=>{
 let dx=Math.round(Math.sin(a)),dy=-Math.round(Math.cos(a))
 l(d,u,v,x,y);e(u+dx,v+dy,big?1:s-1,big?1:s-1,c);l(c,u+dx,v+dy,u-dx,v-dy);dot(u-1,v-1,W)})
 if(big)orbit(n,x,y,7,6,(u,v,t,a)=>{l(d,u,v,u-Math.round(2*Math.sin(a)),v+Math.round(2*Math.cos(a)))},Math.PI/n)
 e(x,y,s+1,s,core===G?orange:B);e(x-1,y-1,s-1,s-1,core);dot(x-1,y-1,L)
}
function flower(n){
 pipe(4,19,15,10,1,green);leaf(13,16)
 q(K,7,19,13,14,20,14,17,19,10,20);q(N,9,18,14,15,18,15,16,18,10,19);l(lime,10,18,16,16)
 if(n===0)bloom(13,9,F,gray,3,9)
 if(n===1)for(let [x,y] of [[16,7],[8,8],[14,13]])bloom(x,y,pink,D,1)
 if(n===2){bloom(13,9,L,orange,3,12,U);e(13,9,4,3,B);for(let x of [11,13,15]){dot(x,8,H);dot(x-1,10,U)}}
 if(n===3){
 ball(14,9,8,7,R,D);e(14,7,6,4,pink);e(14,7,5,3,D);e(13,7,3,2,R);l(D,13,7,15,7)
 q(D,7,7,13,12,21,8,17,14,12,15);l(pink,8,8,13,12);l(pink,14,12,20,8);l(pink,10,7,13,5);l(D,9,11,14,14);l(D,14,14,19,10);dot(14,7,K)}
  if(n===5){pipe(6,18,20,3,1,green);ball(20,3,2,2,lav,violet);for(let [x,y] of [[10,6],[16,10],[8,14]]){bloom(x,y,lav,violet,1);e(x,y,2,2,lav);dot(x,y,G)}}
}
function stamp(x,y,rows,pal){
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(pal[ch])dot(x+i,y+j,pal[ch])}))
}
function lotus(){
 e(11,16,10,5,K);e(11,16,9,4,green);e(10,15,8,4,N)
 l(lime,4,17,10,15);l(lime,8,18,11,16)
 for(let [x,y,w,h] of [[12,8,4,6],[7,10,4,5],[17,10,4,5],[12,10,4,5]]){
 e(x,y,w,h,K);e(x,y,w-1,h-1,'e45082');e(x,y-1,w-1,h-2,blush);r(x-1,y-h+1,3,1,'ffe0dd')}
 e(12,11,4,3,D);e(12,11,3,2,G);r(10,10,4,1,L);dot(12,11,orange)
 for(let [x,y] of [[6,13],[18,13],[12,15]]){
 e(x,y,4,3,x===12?D:K);e(x,y,3,2,'ed5283');e(x,y-1,3,1,blush);r(x-1,y-2,3,1,'ffd9dd');dot(x-2,y-1,'ffd9dd')}
}
function bouquet(){
 q(K,2,20,7,5,19,15,4,22);q(H,3,20,8,6,18,14,4,21)
 q(W,3,20,8,6,16,13,4,20);l(cream,5,19,13,12)
 for(let [x,y,c,d] of [[10,6,L,orange],[18,11,F,gray],[16,5,R,D]]){
 stamp(x-4,y-4,['...###...','..#hhc#..','##hccc##.','#hcdcdcc#','#cccggcc#','#dccggcd#','##ddcdd##','..#ddd#..','...###...'],{'#':K,h:c===R?pink:F,c,d,g:c===L?B:G})}
 stamp(2,12,['..###.....','.#hrr#....','.#rrd#....','..##rh###.','...#rrdhr#','..#d##rrr#','..##.#dd#.','......##..'],{'#':K,h:pink,r:R,d:D})
}
function egg(n){
 let [a,b,c]=[[lime,N,green],[F,sky,blue],[G,orange,D]][n]
 const spans=[[13,17],[11,19],[9,20],[8,20],[7,21],[6,21],[5,21],[4,21],[4,21],[3,20],[3,20],[3,19],[3,18],[3,17],[4,16],[4,15],[5,14],[6,13],[8,11]]
 function inside(x,y){let row=spans[y-3];return row&&x>=row[0]&&x<=row[1]}
 spans.forEach(([u,v],j)=>{
 let y=j+3
 for(let x=u;x<=v;x++){
 if(x===u||x===v||!inside(x,y-1)||!inside(x,y+1)){dot(x,y,K);continue}
 let col=inside(x+2,y+3)?a:b
 if(!n)for(let [i,k] of [[9,10],[15,7],[13,15],[6,15],[18,12]])if((x-i)**2+(y-k)**2<=4)col=c
 if(n===2&&y>=8&&y<19){
 let dx=Math.abs((x+(y>>2)%2*2)%4-2)
 if(y%4===2-dx)col=c
 if(!dx&&y%4===1)col=L}
 dot(x,y,col)
 }})
 if(n===1)for(let [x,y] of [[9,14],[16,9],[13,17]]){e(x,y,3,1,c);e(x,y-1,3,1,sky);e(x,y-2,1,1,sky);dot(x,y-3,F)}
 r(10,7,2,2,F);dot(9,9,W)
}
function clover(n){
 let [a,b,c]=[[lime,N,green],[mint,'32ba77',green],[sky,A,T],[lav,violet,plum],[L,G,U]][n]
 pipe(6,20,13,10,1,c)
 let count=Math.min(6,n+3)
 let cy=n===4?13:10
 orbit(count,13,cy,5,4,(x,y,i,t)=>{
 let u=Math.round(Math.cos(t)),v=Math.round(Math.sin(t))
 for(let j of [0,1])for(let z of [-1,1])e(x+z*u,y+z*v,3-j,3-j,j?b:K)
 l(c,x,y,13,cy);r(x-1,y-1,2,1,a);dot(x-1,y-2,W)
 },.45)
 orbit(count,13,cy,7,6,(x,y,j,t)=>l(c,x,y,13+Math.round(2*Math.sin(t)),cy-Math.round(2*Math.cos(t))),.45+Math.PI/count)
 e(13,cy,1,1,a)
 if(n===4){rect(8,1,10,6,F);for(let x of [9,12,15])r(x,2,1,3,R);rect(6,5,14,4,navy);for(let x of [8,11,14,17])dot(x,6,F)}
}
function tonic(n){
 let [a,b,w,h]=[[G,orange,6,6],[R,D,5,7],[A,T,7,5],[lime,green,7,7],[violet,plum,4,8]][n]
 if(!n)for(let x of [5,18])loop(x,11,2,3,G)
 ball(12,20-h,w,h,a,b);e(12,17-h,w-1,2,K);e(12,17-h,w-2,1,a)
 rect(10,4,5,14-h,W);jar(12,6,4,3,H,B,cream);r(9,7,7,1,gray);r(13,8,1,8-h,gray)
 r(13-w,18-h,2,3,F)
 if(!n)star(12,15)
 if(n===1)cross(12,14,W)
 if(n===2)e(14,15,2,1,sky)
 if(n===3){l(W,10,16,14,13);l(W,13,17,16,15)}
 if(n===4)r(12,11,1,6,lav)
}
// Keep one clear pixel around every cell.
im=dr
for(let [i,key] of keys.entries()){
 X=i%10*24;Y=Math.floor(i/10)*24;e(12,19,9,2,'30213872')
 if(i>=4&&i<10)chest(i-4)
 else if(i===14)lotus()
 else if(i===16)bouquet()
 else if(i>=10&&i<17)flower(i-10)
 else if(i>=18&&i<21)egg(i-18)
 else if(i>=21&&i<26)clover(i-21)
 else if(i>=33&&i<38)tonic(i-33)
 else switch(key){
 case 'trash':
 pipe(8,14,16,9,6,R,D);l(pink,5,10,13,5);ball(7,15,6,5,F,gray);e(6,15,3,2,navy);l(gray,6,15,9,14);q(W,12,9,15,7,18,11,15,13);break
 case 'cake':
 jar(12,16,10,4,H,B,cream);e(12,12,10,6,K);e(12,12,9,5,H);e(11,11,8,4,cream)
 for(let [x,y] of [[6,11],[11,8],[16,10],[10,14],[15,14]])e(x,y,1,1,B);break
 case 'pearl':ball(12,12,9,9,R,D);e(10,10,6,6,pink);l(W,6,13,13,6);cross(9,9,F);r(15,16,2,1,blush);break
 case 'medal':q(K,2,6,13,1,21,10,10,15);q(R,4,6,13,2,19,10,11,14);q(blue,7,5,10,4,16,11,13,12);ball(14,14,8,7,G,U);e(14,13,6,5,orange);e(14,13,5,4,G);star(14,13);l(W,8,12,11,9);break
 case 'lasso':loop(11,11,8,6,orange);hoop(11,10,8,6,L,0);pipe(14,16,21,20,1,G);ball(15,16,2,2,R,D);l(orange,16,17,21,20);break
 case 'fishBone':jar(12,18,8,11,sky,A,F);jar(12,6,6,3,H,B,cream);rect(5,10,14,8,F,T);l(B,8,14,16,14);for(let x of [11,14])l(B,x,12,x,16);e(8,14,1,2,B);dot(7,13,W);l(B,16,14,17,12);l(B,16,14,17,16);break
 case 'glue':jar(11,18,7,9,sky,blue,F);q(K,6,9,11,1,16,9);q(R,8,8,11,3,14,8);r(6,12,11,5,G);r(7,13,5,2,W);ball(19,17,3,3,orange,D);break
 case 'iceBall':ball(12,12,10,9,A,blue);e(10,10,7,6,sky);q(F,5,11,9,5,15,5,10,10);cross(17,6,F);l(T,14,9,10,13);l(T,10,13,14,15);break
 case 'danceCandy':
 for(let [x,y] of [[2,12],[15,4]]){q(K,x,y,x+7,y+3,x+7,y+8,x,y+9);q(blush,x+1,y+2,x+6,y+4,x+6,y+7,x+1,y+8);l(D,x+1,y+5,x+5,y+6)}
 ball(12,13,6,6,blush,D);l(F,8,14,13,9);e(9,5,2,1,K);r(11,1,1,5,K);r(12,1,3,2,K);break
 case 'hexCharm':q(K,2,16,13,2,22,6,22,8,11,22,2,18);q(L,3,16,13,3,21,7,11,20);l(R,11,6,18,9);l(R,9,9,16,12);l(R,16,5,10,13);dot(8,14,K);dot(12,16,K);l(K,6,17,9,16);dot(10,18,K);break
 case 'towel':for(let y of [12,8]){cube(12,y,10,4,sky,blue,F);l(A,6,y-1,14,y+3);l(A,8,y-2,16,y+2);l(F,3,y+2,12,y+6);l(sky,13,y+6,21,y+2)}break
 case 'mirror':pipe(4,19,14,10,2,L,orange);ball(14,10,8,8,G,U);ball(14,10,6,6,sky,A);l(F,10,11,15,6);l(F,13,12,16,9);break
 case 'silk':case 'sailor':case 'jacket':case 'dress':case 'vest':{
 let [a,b,c]=[[gray,navy,G],[A,T,F],[gray,'514756',F],[F,blush,R],[F,gray,blue]][i-38]
 if(i!==42)for(let [x,y] of [[2,7],[14,8]]){
 q(K,x,y,x+5,y-3,x+8,y+4,x+4,y+7,x,y+5)
 q(b,x+1,y,x+5,y-2,x+7,y+4,x+4,y+6,x+1,y+4);l(a,x+1,y+1,x+5,y-1)}
 q(K,2,15,10,3,16,3,20,7,17,12,16,21,12,22,2,17)
 q(b,3,15,11,4,16,4,19,7,15,20,12,21,3,16)
 q(a,4,14,11,4,16,4,18,7,13,19)
 e(14,5,3,1,K);l(c,10,5,12,10);l(c,12,10,18,7)
 if(i===41){q(K,1,16,8,10,17,14,18,21,12,22);q(R,3,16,8,11,16,15,17,20,12,21);for(let x of [6,10,14])l(blush,x,11+(x>>2),x-2,15+(x>>2));l(G,7,11,16,15)}
 else if(i===39){l(navy,9,5,11,11);l(navy,11,11,18,8);l(W,4,14,13,18);l(navy,11,11,9,15)}
 else{l(b,12,10,8,16);for(let x of [9,11,13])dot(x,23-x,c);if(i===38){star(14,14);l(G,4,14,13,18);l(navy,10,6,14,14)};if(i===40){l(K,6,12,8,13);l(K,12,10,8,17);l(W,4,14,13,18);l(navy,10,5,12,10);l(navy,12,10,18,7);r(12,13,3,1,navy)}}
 break}
 case 'specs':case 'sunny':case 'stars':case 'aqua':{
 let c=[R,K,'ff4680',A][i-43]
 for(let [x,y] of [[7,15],[17,11]]){l(K,x-4,y,x-6,y-7);l(c,x-3,y,x-5,y-7);l(K,x-6,y-7,x-2,y-9);l(c,x-5,y-6,x-2,y-8)}
 l(K,7,14,17,10);l(c,7,15,17,11)
 for(let [x,y] of [[7,15],[17,11]]){
 ball(x,y,5,4,c,K);e(x,y,4,3,c);e(x,y,3,2,i===44?navy:i===43?empty:sky);l(F,x-2,y,x,y-2)
 if(i===45){
 const shape=['.....#.....','....#p#....','....#p#....','####pyp####','#ppyyyyypp#','.#pyyyyyp#.','..#pyyyp#..','..#pypyp#..','.#pp###pp#.','.#p#...#p#.','.##.....##.']
 shape.forEach((row,v)=>[...row].forEach((t,u)=>dot(x+u-5,y+v-5,({'#':K,p:c,y:L})[t]||empty)))
 dot(x-1,y-1,F)}}
 if(i===45){l(K,11,14,13,13);for(let [x,y] of [[2,8],[12,4]]){l(K,x,y,x+2,y+5);l(c,x+1,y,x+3,y+5)}}
 break}
 case 'sunhat':case 'rosehat':case 'blackhat':case 'minerHat':{
 let [a,b,c]=i===47?[blue,T,G]:i===48?[R,D,L]:i===53?['564d5a',K,gray]:[G,U,orange]
 ball(12,15,10,i===54?3:5,a,b);jar(13,13,7,6,a,b,a);e(13,7,7,3,K);e(13,7,6,2,a);r(7,8,13,3,a);l(i===53?gray:W,8,7,12,6);e(13,13,6,1,c);r(7,12,13,1,c)
 if(i===48)bloom(8,12,pink,D,1)
 if(i===53)e(14,7,4,1,K)
 if(i===54){rect(6,7,8,8,B);ball(10,11,3,3,F,L)}
 break}
 case 'beret':for(let j of [0,1,2])for(let t=0;t<3.7;t+=.05)e(12+Math.round(7*Math.cos(t+.3)),14+Math.round(7*Math.sin(-t-.3)),3-j,3-j,[K,gray,F][j]);ball(6,10,3,3,F,gray);break
 case 'crown':e(12,11,9,5,K);e(12,11,8,4,U)
 for(let [x,y] of [[2,7],[12,4],[21,7]]){q(K,x,y,x<10?5:x-6,17,x>14?19:x+6,17);q(G,x,y+2,x<10?6:x-4,16,x>14?18:x+4,16);e(x,y,1,1,K);dot(x,y,R)}
 jar(12,18,8,3,G,U,L);ball(12,16,3,3,R,D);break
 case 'ribbon':for(let [x,y] of [[6,14],[17,9]]){ball(x,y,5,6,R,D);l(pink,x-3,y-2,x,y-4);l(D,x,y,12,12)}ball(12,12,3,3,pink,D);break
 case 'chef':jar(12,18,7,7,W,gray,F);for(let j of [0,1,2])for(let [x,y] of [[7,10],[16,9],[12,7]])e(x,y,6-j,6-j,[K,gray,F][j]);r(6,16,13,2,G);break
 case 'angelWings':case 'devilWings':case 'fairyWings':case 'butterflyWings':{
 let [a,b]=[[F,gray],[D,'70213e'],[sky,mint],[orange,G]][i-55]
 for(let z of [0,1]){X+=23*z;m=z?-1:1;let y=z?2:6
 if(i===56){q(K,2,y,10,y+4,12,15,8,19,2,y+9);q(a,3,y+2,9,y+5,11,15,8,18,3,y+8);l(b,4,y+4,8,16);q(empty,1,y+11,4,y+7,7,y+13);l(K,3,y+9,4,y+7);l(K,4,y+7,7,y+11);l(R,3,y+3,9,y+6)}
 else if(i===55){
 stamp(1,y,[
 '##',
 '#w##',
 '#www##',
 '#swwww##',
 '.#sswwww##',
 '.#wwsswwww#',
 '.#swwwssww#',
 '..##swwwsw#',
 '..#wwsswww#',
 '..#swwwssw#',
 '...##swwww#',
 '....#wwssw#',
 '....#sswww#',
 ...(z?['.....#wwss#','.....#swww#','......####']:['.....#####'])
 ],{'#':K,w:F,s:gray})}
 else{ball(7,y+10,4,4,i===57?blush:L,b);ball(6,y+5,5,5,a,b);l(W,3,y+3,9,y+8);if(i===58)e(4,y+6,1,1,D)}
 X-=23*z;m=1}ball(12,14,2,2,G,B);break}
 case 'heroCape':case 'nightCape':{
 let a=i===59?R:navy,b=i===59?D:'222153',c=i===59?G:sky
 q(K,1,14,12,2,20,6,19,19,14,22,1,16);q(b,2,14,12,3,19,6,18,18,14,21,2,15);q(a,3,14,12,3,17,6,12,18);l(c,2,14,14,20);l(c,14,20,18,18);l(b,13,6,8,14);ball(15,5,3,2,c,B);if(i===60){star(12,12);dot(6,13,F);dot(16,16,F)}break}
 case 'guitar':ball(8,15,7,6,H,U);ball(12,11,5,5,H,B);e(9,14,5,4,H);pipe(11,12,20,3,1,B);ball(20,4,2,3,H,B);e(10,13,3,3,K);l(W,7,16,19,4);l(B,5,15,8,18);break
 case 'balloon':l(K,11,15,8,20);l(K,8,20,3,21);q(D,10,14,7,17,12,18);ball(14,9,7,8,R,D);e(11,6,3,3,pink);r(10,5,2,2,F);break
 case 'snowGlobe':jar(12,19,7,4,H,B,cream);ball(12,10,9,9,sky,blue);e(12,15,6,2,F);r(11,11,3,4,B);for(let y of [5,8])q(green,12,y,7,y+5,17,y+5);l(W,6,8,10,4);for(let x of [6,16,18])dot(x,8+x%5,F);break
 case 'pickleball':case 'badminton':
 pipe(4,19,13,10,2,i===64?W:R,B);ball(14,9,7,8,i===64?blue:R,i===64?navy:D)
 if(i===64){l(sky,9,9,13,4);ball(18,18,4,4,lime,green);dot(20,18,green)}
 else{e(14,9,5,6,F);for(let x of [11,14,17])r(x,5,1,9,gray);for(let y of [6,9,12])r(10,y,9,1,gray);q(K,15,16,22,16,19,22,17,22);q(F,16,17,21,17,18,21);r(17,20,3,2,R)}break
 case 'waterGun':pipe(6,12,8,20,2,R,D);pipe(16,9,21,7,1,A);pipe(6,10,15,6,4,sky,A);q(K,2,10,16,4,19,12,5,18);q(orange,3,11,15,5,18,11,6,16);l(L,4,11,15,6);l(R,6,15,17,10);ball(6,13,3,3,R,D);break
}};module.exports={keys,sheet:dr}
