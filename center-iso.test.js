const assert = require('node:assert/strict')
const fs = require('node:fs'), vm = require('node:vm')
const api = require('./center-iso'), {centerIsoData:data} = require('./center-iso-data')
const file = __dirname+'/assets/retro/centers-iso.png', sheet = require('./tools/png').read(file)
const keys = 'pine fountain tet newyear hung moon ween flag kids pool fire'.split(' ')
assert.deepEqual([...api.keys].sort(), keys.sort())
assert.ok(api.ready() && sheet.w<=1024 && fs.statSync(file).size<250000)
for(const [k,[x,y,w,h]] of Object.entries(data)) {
  assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=sheet.w && y+h<=sheet.h,k)
}
let foot
for(const key of keys) {
  const [x,y,w,h,l,m] = data[key]
  const rows=[]
  for(let j=h-4;j<h;j++) {
    const start=((y+j)*sheet.w+x)*4
    rows.push(sheet.data.subarray(start,start+w*4))
  }
  const base=[l,w,m+h,...rows]
  foot ||= base
  assert.deepEqual(base,foot,key)
  assert.ok(api.lights(key).length)
  for(const [u,v,r,c] of api.lights(key)) assert.ok(Number.isFinite(u+v+r) && r>0 && c.startsWith('rgba('))
  const [half,top]=api.size(key)
  function frame(time) {
    const calls=[]
    function check(a,b,c,d) {
      assert.ok(a>=-half && a+c<=half && b>=-top && b+d<=48 && c>0 && d>0,key+' '+[time,a,b,c,d])
      calls.push([a,b,c,d,g.fillStyle,g.globalAlpha])
    }
    const g={globalAlpha:.8,imageSmoothingEnabled:true,fillRect:check,
      drawImage(im,s,t,w,h,a,b,c,d) {
        assert.equal(this.imageSmoothingEnabled,false)
        assert.equal(c,2*w)
        assert.equal(d,2*h)
        calls.push([s,t])
        check(a,b,c,d)
      }}
    assert.ok(api.draw(g,key,0,0,time))
    assert.equal(g.globalAlpha,.8)
    assert.ok(g.imageSmoothingEnabled)
    return calls
  }
  const still=frame(0)
  for(const t of [120,333,560,814,1000,1500,17000,1234567]) frame(t)
  assert.notDeepEqual(frame(417),still,key)
  assert.deepEqual(frame(0),still,key)
}
const image={naturalWidth:0}
const context=vm.createContext({scenery:path=>{assert.equal(path,'assets/retro/centers-iso.png');return image}})
for(const f of ['center-iso-data.js','center-iso.js']) vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),context)
assert.equal(vm.runInContext("centerIso.draw({},'pine',0,0,0)",context),false)
image.naturalWidth=sheet.w
assert.equal(vm.runInContext('centerIso.ready()',context),true)
console.log('11 cảnh giữa sân đạt kiểm thử')
