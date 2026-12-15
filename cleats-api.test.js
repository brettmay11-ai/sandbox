const test=require('node:test');
const assert=require('node:assert/strict');
const {PGlite}=require('@electric-sql/pglite');
const handler=require('./cleats-api');
test('cleat story ownership, submission and scan pairing',async t=>{
  const pool=new PGlite();
  t.after(()=>pool.close());
  const schema=require('node:fs').readFileSync(__dirname+'/server.js','utf8').match(/CREATE TABLE IF NOT EXISTS cleat_stories_2026[^;]+;/)[0];
  await pool.exec('CREATE TABLE users(id BIGINT PRIMARY KEY, display_name TEXT, selected_team TEXT, class_id BIGINT);CREATE TABLE classes(id BIGINT,name TEXT);INSERT INTO users(id) VALUES(1),(2);'+schema);
  const call=(role,id,body,route='story')=>handler({
    pool:{async query(...args){const r=await pool.query(...args);return {...r,rowCount:r.rows.length}}},
    user:role&&{role,id},pathname:'/api/cleats/'+route,sendJson:(_,status,data)=>({status,data}),
    request:{method:body?'POST':'GET',headers:{'content-type':'application/json'}},readJson:async()=>body
  });
  const review=body=>call('super_admin',3,body,'review');
  const {code}=(await call('student',1)).data;
  assert.match(code,/^[A-F0-9]{8}$/);
  assert.notEqual((await call('student',2)).data.code,code);
  const draft={code,cause:'Kindness',story:'I chose hearts.',submit:false};
  assert.equal((await call('student',2,draft)).status,409);
  assert.equal((await call('student',1,draft)).status,200);
  assert.equal((await call('student',1)).data.story,draft.story);
  assert.equal((await review()).data.stories.length,0);
  assert.equal((await call('student',1,{...draft,submit:true})).status,200);
  assert.equal((await call('student',1,draft)).status,409);
  for(const role of [null,'teacher','student'])assert.ok((await call(role,1,null,'review')).status>=400);
  assert.equal((await review({code,drawing:'test.png'})).status,200);
  assert.equal((await review()).data.stories[0].drawing,'test.png');
});
