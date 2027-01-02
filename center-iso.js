const centerIso = (() => {
  const node = typeof module !== 'undefined'
  const {centerIsoData: data, centerIsoEffects: fx} = node ? require('./center-iso-data') : {centerIsoData,centerIsoEffects}
  const sheet = typeof scenery === 'function' ? scenery('assets/retro/centers-iso.png') : node ? require('./tools/png').read(__dirname+'/assets/retro/centers-iso.png') : null
  const ready = () => !!(sheet?.naturalWidth || sheet?.w)
  const keys = Object.keys(data).filter(k=>!k.includes(':'))
  const {sin,cos,round,PI} = Math
  const colors = ['#ff6972','#68eeff','#fff16a','#ff9ad5']
  const warm = 'rgba(255,190,78,0.68)', cool = 'rgba(99,228,255,0.58)'
  const lighting = {}
  for(const key of keys) {
    const e=fx[key], list=lighting[key]=[]
    const light=([x,y],r,c=warm)=>list.push([2*x,2*y,r,c])
    for(const p of e.star || []) light(p,84)
    for(const p of e.lamp || []) light(p,46)
    for(const p of e.hang || []) light([p[0],p[1]+10],48)
    for(const p of e.candle || []) light(p,44)
    if(e.bulb) e.bulb.forEach((p,i)=>{if(i%3===1) light(p,55,i%6===1?'rgba(255,196,77,0.88)':'rgba(99,228,255,0.78)')})
    if(e.jet) {light(e.jet[0],54,cool); light([0,e.flow[0][1]],84,cool)}
    if(e.banner) light(e.banner[0],68)
    if(e.burst) for(const p of e.burst) light(p,40)
    if(e.face) {light(e.face[2],64); light(e.brew[0],40,'rgba(147,255,87,0.6)')}
    if(e.flame) light([0,e.flame[0][1]-16],115,'rgba(255,125,36,0.85)')
    if(!list.length || e.banner) light([0,-14],76,key==='pool'?cool:warm)
  }
  function size(key) {
    if(!keys.includes(key)) return [0,0]
    const [,,w,,x,y]=data[key]
    return [2*Math.max(-x,w+x),2*Math.max(-y,({fire:68,kids:106,fountain:101,newyear:103,pine:141})[key]||0)]
  }
  // The plinth throws its shade to the lower right, like everything else on the square. Drawn before the scene.
  function shade(g,x,y) {
    const alpha=g.globalAlpha??1, fill=g.fillStyle
    g.globalAlpha=alpha*.26
    g.fillStyle='#342854'
    for(let v=-27;v<=27;v++) {
      const u=round(54*Math.sqrt(1-(v/28)**2))
      g.fillRect(x+2*(7-u),y+2*(v+6),4*u,2)
    }
    g.globalAlpha=alpha
    g.fillStyle=fill
  }
  // A wrapped present, its lower middle at x and y.
  const box = ['...kkk.kkk...','..kyyykyyyk..','..kyykykyyk..','kkkkkyyykkkkk','krrrryyyrrrrk','krrrryyyrrrrk','kkkkkkkkkkkkk','.kRRRyyyRRRk.','.kRRRyyyRRRk.','.kdRRyyyRRdk.','.kddRyyyRddk.','.kkkkkkkkkkk.']
  const wrap = {k:'#3b2136',y:'#ffd75a',r:'#ff6a66',R:'#e8404a',d:'#b82c44'}
  function present(g,x,y) {
    const fill=g.fillStyle
    box.forEach((row,j)=>{for(let i=0;i<row.length;i++) if(wrap[row[i]]) {g.fillStyle=wrap[row[i]];g.fillRect(x-13+2*i,y-24+2*j,2,2)}})
    g.fillStyle=fill
  }
  function draw(g,key,x,y,time=0) {
    if(!ready() || !keys.includes(key)) return false
    const t=Math.max(0,time)/1000, e=fx[key], alpha=g.globalAlpha??1, smooth=g.imageSmoothingEnabled, fill=g.fillStyle
    g.imageSmoothingEnabled=false
    function stamp(k,u=0,v=0) {
      const [a,b,w,h,l,m]=data[k]
      g.drawImage(sheet,a,b,w,h,x+2*round(u+l),y+2*round(v+m),2*w,2*h)
    }
    function rect(u,v,w,h,c,a=1) {
      g.globalAlpha=alpha*a
      g.fillStyle=c
      g.fillRect(x+2*round(u),y+2*round(v),2*w,2*h)
    }
    function glow(u,v,r,a,c='#ffdf61') {
      for(let i=1;i<=4;i++) {
        const d=round(r*i/5)
        rect(u-d,v-d*.65,d*2,round(d*1.3),c,a*.09)
        rect(u-d*.65,v-d,round(d*1.3),d*2,c,a*.07)
      }
    }
    function sparkle(u,v,a,r=2) {
      rect(u-r,v,2*r+1,1,'#fffbd2',a)
      rect(u,v-r,1,2*r+1,'#ffffff',a)
    }
    stamp(key)
    if(e.star) {
      const [[u,v]]=e.star, a=.65+.32*cos(3*t)
      glow(u,v,key==='moon'?29:13,a)
      sparkle(u,v,a,4)
      for(let i=0;i<5;i++) {
        const angle=i*PI*.4,r=(key==='moon'?35:14)+sin(t*3)
        sparkle(u+r*sin(angle),v-r*cos(angle),a)
      }
    }
    switch(key) {
      case 'pine':
        e.bulb.forEach(([u,v,n])=>{
          const a=.59+.4*sin(3*t+n*PI/2)
          glow(u,v,7,a,colors[n])
          rect(u-1,v-1,3,3,colors[n],a)
          rect(u,v,1,1,'#ffffff',a)
        })
        e.glint.forEach(([u,v],i)=>sparkle(u,v,Math.max(0,cos(3*t+i*4))**4))
        break
      case 'fountain': {
        const [[u,v]]=e.jet
        for(let i=-2;i<=2;i++) {
          const high=27-6*Math.abs(i)+2*sin(4*t+i)
          for(let j=0;j<24;j++) {
            const d=j/24,p=u+i*9*d,q=v-4*high*d*(1-d)+d*9
            if(d>.54 && (j+6-Math.floor(t*24)%6)%6>2) continue
            rect(p-1,q,3,3,'#53cffa',1-d*.46)
            rect(p-1,q,1,2,'#dbffff',.9)
          }
        }
        sparkle(u,v-22,.68+.3*sin(5*t))
        for(const [a,b,c,d] of e.flow) {
          for(let j=0;j<=d-b;j++) {
            const q=j/(d-b), p=a+(c-a)*Math.sqrt(q)+Math.sign(a)*2*sin(PI*q)
            rect(p-1,b+j,3,1,'#48b9eb',.89)
            rect(p-1,b+j,1,1,'#dcffff',.7+.3*sin(j*.6-t*9))
            rect(p,b+j,1,1,'#ffffff',.42+.4*cos(j*.46-t*7))
          }
          const q=(t*1.2+Math.abs(c)*.13)%1,r=round(2+q*4)
          rect(c-r,d+1,r*2,1,'#ccffff',1-q)
          rect(c-r+1,d-1,r*2-2,1,'#ffffff',1-q)
          for(const s of [-1,1]) rect(c+s*r,d-11*q*(1-q),1,2,'#ffffff',1-q*.6)
        }
        e.coin.forEach(([a,b],i)=>sparkle(a,b,.5+.48*cos(4*t+i*2)))
        break
      }
      case 'tet':
        e.hang.forEach(([a,b],i)=>{
          const u=a+1.6*sin(2*t+i)
          g.globalAlpha=alpha
          stamp('tet:lamp',u,b)
          glow(u,b+10,7,.6)
        })
        e.petal.forEach(([a,b],i)=>{
          const q=(t*.24+i*.37)%1
          rect(a+5*sin(q*10+i),b*(1-q),3,2,'#ffde29',1-q*q)
        })
        break
      case 'newyear':
        e.burst.forEach(([a,b],i)=>{
          const q=(t*.57+i*.41+.33)%1
          sparkle(a,b,.7+.29*sin(4*t+i))
          for(let j=0;j<9;j++) {
            const d=Math.max(0,q-.40), h=i%3?26:42
            const u=a+sin(7*j)*d*26,v=b-h*Math.min(1,2*q)+cos(7*j)*d*28+d*d*36
            rect(u-1,v-1,4,4,'#fd7940',.28*(1-q**5))
            rect(u,v,2,2,j%2?'#ff652f':'#fffcd1',1-q**5)
            rect(u,v+3,1,3,'#ffb433',.7*(1-q))
          }
        })
        break
      case 'hung': {
        const [[a,b]]=e.smoke
        for(let i=0;i<26;i++) rect(a+sin(i*.25-t*2)*i*.14,b-i,2,1,'#f6f7ff',.65*(1-i/26))
        for(const [u,v] of e.candle) {
          glow(u,v-2,8,.8+.16*sin(t*5+u))
          rect(u-1,v-4,3,4,'#ffb328')
          rect(u,v-5+sin(t*5+u),1,5,'#fffddd')
        }
        break
      }
      case 'moon':
        for(const [a,b] of e.lamp) glow(a,b,11,.66+.33*sin(t*3+a))
        break
      case 'ween': {
        for(const [a,b] of e.face) glow(a,b,8,.7+.28*sin(5*t))
        const [[a,b]]=e.brew
        for(let i=0;i<5;i++) {
          const q=(t*.67+i*.23)%1
          rect(a-6+i*3+sin(q*6),b-q*13,2,2,'#caff67',1-q)
        }
        break
      }
      case 'flag': stamp('flag:cloth'+(Math.floor(t*12)%16)); break
      case 'kids': {
        const [[a,b]]=e.tie
        for(let i=0;i<3;i++) {
          const u=a+16*(i-1)+3*sin(t*2+i), v=b-34-(i===1?10:0)+2*cos(t*2+i)
          for(let j=0;j<b-v;j++) rect(a+(u-a)*j/(b-v),b-j,1,1,'#fff4d3')
          stamp('kids:'+i,u,v)
        }
        break
      }
      case 'pool': {
        const [[a,b]]=e.duck
        stamp('pool:duck',a+6*sin(t),b+cos(t*2))
        e.wave.forEach(([u,v],i)=>sparkle(u+2*sin(t+i),v,.5+.48*cos(t*3+i*4)))
        break
      }
      case 'fire': {
        const [[a,b]]=e.flame
        glow(a,b-16,26,.65)
        const flameColors=['#f44c28','#ff9923','#ffeb62']
        for(let layer=0;layer<3;layer++) for(let i=-2;i<=2;i++) {
          const h=42-10*Math.abs(i)-10*layer+4*sin(t*5+i*4)
          for(let j=0;j<h;j++) {
            const q=j/h,r=round((7-layer)*Math.sqrt(1-q))
            rect(a+i*5-r+q*4*sin(t*4+i+j*.17),b-j+3-Math.abs(i)*2,r*2+1,1,flameColors[layer])
          }
          if(layer) continue
          const q=(t*.59+i*.21+1)%1
          rect(a+7*i+sin(6*q)*3,b-q*49,1,2,'#ffcd40',1-q)
        }
      }
    }
    g.globalAlpha=alpha
    g.imageSmoothingEnabled=smooth
    g.fillStyle=fill
    return true
  }
  return {keys,ready,shade,present,draw,size,lights:key=>lighting[key]||[]}
})()
if(typeof module !== 'undefined') module.exports=centerIso
