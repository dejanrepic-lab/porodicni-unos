const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const express=require('express');
const {createAssetVersioner}=require('../lib/public-assets');
const {securityHeaders,immutableVersionedAssets}=require('../lib/security-headers');

async function serve(t,directory){
 const app=express();
 app.set('trust proxy',1);
 app.use(securityHeaders);
 const version=createAssetVersioner(directory);
 app.use(immutableVersionedAssets(version.versionOf));
 app.use(express.static(directory,{index:false}));
 app.get('/health',(_req,res)=>res.json({ok:true}));
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 t.after(()=>server.close());
 return {base:'http://127.0.0.1:'+server.address().port,version};
}

test('every response carries the protection headers and HSTS only over HTTPS',async t=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'family-headers-'));
 t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 const {base}=await serve(t,directory);
 const plain=await fetch(base+'/health');
 assert.equal(plain.headers.get('x-content-type-options'),'nosniff');
 assert.equal(plain.headers.get('x-frame-options'),'SAMEORIGIN');
 assert.equal(plain.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
 assert.match(plain.headers.get('permissions-policy'),/camera=\(\)/);
 assert.equal(plain.headers.get('strict-transport-security'),null);
 const secure=await fetch(base+'/health',{headers:{'x-forwarded-proto':'https'}});
 assert.match(secure.headers.get('strict-transport-security'),/max-age=\d+/);
});

test('only assets whose URL carries their current hash are cached for good',async t=>{
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'family-immutable-'));
 t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
 fs.writeFileSync(path.join(directory,'app.js'),'console.log(1)');
 fs.writeFileSync(path.join(directory,'icon.png'),'png');
 const {base,version}=await serve(t,directory);
 const hash=version.versionOf('app.js');
 assert.match((await fetch(base+'/app.js?v='+hash)).headers.get('cache-control'),/immutable/);
 assert.doesNotMatch((await fetch(base+'/app.js?v=stale')).headers.get('cache-control')||'',/immutable/);
 assert.doesNotMatch((await fetch(base+'/app.js')).headers.get('cache-control')||'',/immutable/);
 assert.doesNotMatch((await fetch(base+'/icon.png?v='+hash)).headers.get('cache-control')||'',/immutable/);
});
