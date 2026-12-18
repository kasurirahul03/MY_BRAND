const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const home=os.homedir(),src='webfrontend/src/',read=f=>fs.readFileSync(f,'utf8');
const app=src+'App.jsx',nav=src+'components/Navbar.jsx',footer=src+'components/Footer.jsx',acct=src+'pages/Account.jsx',admin=src+'admin/AdminLayout.jsx',server='backend/server.js';
const original=Object.fromEntries([app,nav,footer,acct,admin,server].map(f=>[f,read(f)]));
const s={...original};
if(!s[app].includes('CustomizeRedirect')&&s[nav].includes('/accessories')&&!s[server].includes('api/tailoring')){console.log('Accessories already active');process.exit()}
const rich=s[app].includes('<Shop type="footwear"');
s[app]=s[app].replace('import {Navigate as CustomizeRedirect} from "react-router-dom";\n','').replace('const Customize = lazy(()=>import("./pages/Customize"));\nconst TailorAdmin = lazy(()=>import("./pages/Customize").then(m=>({default:m.TailorAdmin})));\n',rich?'':'const Accessories = lazy(() => import("./pages/Accessories"));\n').replace('<Route path="/customize" element={<Customize />} />\n          <Route path="/accessories" element={<CustomizeRedirect replace to="/customize" />} />',rich?'<Route path="/accessories" element={<Shop type="accessory" />} />':'<Route path="/accessories" element={<Accessories />} />').replace('<Route path="customize" element={<TailorAdmin />} />\n            ','');
for(const f of [nav,footer])s[f]=s[f].replaceAll('/customize','/accessories').replaceAll('Customize','Accessories');
s[acct]=s[acct].replace('\n            <a href="/customize" className="inline-block mt-5 underline">My customization requests →</a>','');
s[admin]=s[admin].replace('\n    {name:"Customize",path:"/admin/customize",icon:Package},','');
s[server]=s[server].replace('import tailoring from "./routes/tailoring.js";\n','').replace('app.use("/api/tailoring",tailoring);\n','');
if(Object.values(s).some(x=>/customize|tailoradmin|tailoring/i.test(x))||!s[app].includes('path="/accessories"')||!s[nav].includes('/accessories'))throw Error("Unexpected layout. No changes made.");
const hashes={"backend/routes/tailoring.js":"839b5915aba7c238d3f76e87a7cef7fa1ac59ed19da593eb250fdce07494e2c8","webfrontend/src/pages/Customize.jsx":"8dc52419f09c5eb2ba6ad4778d3c392bdafd2bfd4f2bbe62e5961be053909cca"};
const extra=Object.keys(hashes).filter(f=>fs.existsSync(f)&&crypto.createHash('sha256').update(read(f)).digest('hex')===hashes[f]);
const backup=fs.mkdtempSync(path.join(home,'AELITE-restore-backup-')),files=[...Object.keys(s),...extra];
for(const f of files){const dest=path.join(backup,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest)}
try{for(const f in s)fs.writeFileSync(f,s[f]);for(const f of extra)fs.unlinkSync(f)}
catch(e){for(const f of files)fs.copyFileSync(path.join(backup,f),f);throw e}
console.log("Accessories restored. Backup:",backup);
