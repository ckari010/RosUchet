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
