const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=__dirname, ctx={};vm.createContext(ctx);
for(const f of ['data.js','kk1.js','kk2.js','kk3.js','kk4.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const DATA=vm.runInContext('DATA',ctx);let checked=0;
function assert(ok,msg){if(!ok)throw Error(msg)}
assert(DATA.ru.CASES.length===11,'Expected 11 cases');
assert(DATA.ru.CASES.length===DATA.kk.CASES.length,'Language case count');
for(const lang of ['ru','kk'])for(const c of DATA[lang].CASES){
 const base=DATA.ru.CASES.find(b=>b.n===c.n);
 assert(c.tasks.length===base.tasks.length,`${lang} ${c.n}: task count`);
 assert(c.tasks.length===(c.n===11?10:4),`${lang} ${c.n}: expected tasks`);
 assert(c.max===c.pts.reduce((a,b)=>a+b,0),'Score total');
 for(const [i,t]of c.tasks.entries()){
  const label=`${lang} ${c.n}/${i+1}`;
  assert(t.q&&t.h&&t.ex,`${label}: missing text`);
  assert(t.step>=0&&t.step<=3,`${label}: step`);
  if(t.k==='c')assert(Number.isInteger(t.a)&&t.a>=0&&t.a<t.o.length,`${label}: choice`);
  if(t.k==='m')assert(t.a.length&&t.a.every(a=>Number.isInteger(a)&&a>=0&&a<t.o.length),`${label}: multi choice`);
  assert(JSON.stringify(t.a)===JSON.stringify(base.tasks[i].a),`${label}: translated answer key`);
  for(const ev of [t.ev,t.extra].filter(Boolean))for(const key of ['src','before','after'])if(ev[key])assert(fs.existsSync(path.join(root,ev[key])),`${label}: missing ${ev[key]}`);
  checked++;
 }
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(/^<!doctype html>/i.test(html),'doctype');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const f of ['space-detective.html','it-detective.html','site/index.html','deploy/railway/index.html']){
 const built=fs.readFileSync(path.join(root,f),'utf8');assert(built.includes('data:image/svg+xml;base64,'),'Embedded images '+f);
 assert(!built.includes('<script src='),'External data scripts '+f);
 for(const m of built.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
}
console.log(`PASS: ${checked} localized tasks, answer keys, 4 stages, assets, JS syntax, 4 portable builds`);
