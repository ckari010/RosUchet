const assert=require('node:assert/strict')
const mod={exports:{}}
const code=require('esbuild').buildSync({entryPoints:['src/year/generate.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text
new Function('module','require',code)(mod,require)
const {devices,month}=mod.exports
let count=0
const months=Array.from({length:12},(_,i)=>{
 const data=month({hours:[7,23],rates:[6.4,2.85,420]},i)
 count+=data.rows.length
 assert.equal(data.rows.length,data.days*24*devices.length)
 for(const r of data.rows)assert.equal(r.c,r.e*(r.day?6.4:2.85))
 return data.rows.reduce((s,r)=>s+r.e,0)
})
assert.equal(count,365*24*devices.length)
console.log(devices.length,count,months.map(Math.round))
const annual=mod.exports.year({hours:[7,23],rates:[6.4,2.85,420]})
assert.equal(annual.dates.length,365)
assert.equal(annual.rows.length,count)
assert.ok(Math.abs(annual.rows.reduce((s,r)=>s+r.e,0)-months.reduce((a,b)=>a+b))<1e-6)
for(const name of ["Чайник","Тостер"]){
 const id=devices.find(d=>d.name===name).device_id
 const starts=annual.rows.filter(r=>r.id===id&&!r.standby)
 assert.ok(new Set(starts.map(r=>r.h)).size>=5)
 assert.ok(new Set(starts.map(r=>r.date)).size<365)
}
const manual={exports:{}}
new Function('module','require',require('esbuild').buildSync({entryPoints:['src/devices/manual.ts'],bundle:true,platform:'node',write:false}).outputFiles[0].text)(manual,require)
const {valid,withManual}=manual.exports
const custom={name:'Проектор',device_id:'USER-demo',zone:'Кабинет',rated_kw:1,standby_w:0,weekdays:[3],start:22,minutes:150,shiftable:false}
assert.ok(valid(custom))
for(const bad of [{minutes:0},{minutes:1441},{weekdays:[]},{standby_w:1001},{rated_kw:-1}])assert.ok(!valid({...custom,...bad}))
const expanded=withManual(annual,[custom])
assert.equal(annual.devices.length,44)
assert.equal(expanded.devices.length,45)
const extra=expanded.rows.slice(count)
assert.equal(extra.length,8760)
assert.equal(extra[22].c,6.4)
assert.equal(extra[23].c,2.85)
assert.equal(extra[24].c,2.85/2)
assert.equal(extra[25].e,0)
assert.equal(extra[46].e,0)
