const fs=require('fs');
const path=require('path');
const crypto=require('crypto');

// HTML is not cached; its local assets get new URLs whenever their contents change.
// Cache file hashes for the life of this process (assets ship with the application).
// The returned function also carries versionOf(file), used to cache versioned URLs for good.
function createAssetVersioner(directory){
 const versions=new Map();
 const versionOf=file=>{
  if(!versions.has(file)){
   let content;
   try{content=fs.readFileSync(path.join(directory,file));}
   catch(error){if(error.code==='ENOENT')return null;throw error;}
   versions.set(file,crypto.createHash('sha256').update(content).digest('hex').slice(0,16));
  }
  return versions.get(file);
 };
 const version=html=>html.replace(/\b(src|href)="\/([a-zA-Z0-9_-]+\.(?:css|js))(?:\?[^"]*)?"/g,(tag,attribute,file)=>{
  const hash=versionOf(file);
  return hash?attribute+'="/'+file+'?v='+hash+'"':tag;
 });
 version.versionOf=versionOf;
 return version;
}
const versionPublicAssets=createAssetVersioner(path.join(__dirname,'../public'));
module.exports={createAssetVersioner,versionPublicAssets};
