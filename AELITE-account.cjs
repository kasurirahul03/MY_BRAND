const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const f="webfrontend/src/pages/Account.jsx",s=fs.readFileSync(f,"utf8");
if(s.includes("AeliteAccountLink")){console.log("Already installed.");process.exit()}
const i=s.indexOf("My Orders"),a=s.lastIndexOf('<div className="border border-black/10 p-8">',i),b=s.indexOf("</div>",i);
if(i<0||a<0||b<i||!(/Your orders will appear here|Track orders and manage returns/.test(s.slice(a,b)))||s.slice(a,b).includes("Personal Information"))throw Error("Different account layout. No changes made.");
const card=`<div className="relative border border-black/10 hover:border-black/50 transition-colors">
              <AeliteAccountLink to="/orders" className="block h-full p-8 pb-16 focus-visible:outline-2">
                <p className="text-[10px] tracking-[0.2em] uppercase text-black/50 mb-4">Orders</p>
                <h2 className="text-lg mb-3 flex justify-between">My Orders <span aria-hidden="true">→</span></h2>
                <p className="text-sm text-black/60">View your orders and track deliveries</p>
              </AeliteAccountLink>
              ${s.slice(a,b).includes('/wishlist')?'<AeliteAccountLink to="/wishlist" className="absolute left-8 bottom-4 py-2 text-sm underline">Wishlist</AeliteAccountLink>':''}
            </div>`;
const backup=fs.mkdtempSync(path.join(os.homedir(),"AELITE-account-backup-"));
fs.copyFileSync(f,path.join(backup,"Account.jsx"));
fs.writeFileSync(f,'import {Link as AeliteAccountLink} from "react-router-dom";\n'+s.slice(0,a)+card+s.slice(b+6));
console.log("My Orders linked. Backup:",backup);
