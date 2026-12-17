const fs=require("node:fs"),path=require("node:path"),os=require("node:os");
const root="webfrontend/src";
if(!fs.existsSync(root+"/App.jsx")||!fs.existsSync("backend/server.js"))throw Error("Run in the project folder containing webfrontend and backend.");
const edits=[], contacts=new Set();
function walk(dir){
 for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const file=dir+"/"+e.name;
   if(e.isDirectory()&&!["node_modules","dist","build","assets","public","uploads","scripts","seeds","fixtures","tests"].includes(e.name)&&!e.name.startsWith("."))walk(file);
   if(e.isFile()&&/\.(?:jsx?|tsx?|mjs|html)$/.test(e.name)&&!/\.(test|spec)\./.test(e.name))processFile(file);
 }
}
function processFile(file){
 const old=fs.readFileSync(file,"utf8");
 const base=path.basename(file);
 // Protect contact destinations, paths, class names, tokens and identifiers.
 let s=old.replace(/(?:https?:\/\/|mailto:|www\.)[^\s"'<>]+|[\w.+-]+@[\w.-]+|(?:[./][\w.-]+)*\/[\w./-]+|(?:REIGN|REGIN|Reign|Regin)\.(?:com|in|co|net|org|shop|png|svg|webp|jpg)\b|\b(?:REIGN|REGIN|Reign|Regin|REign|regin|reign)\b/g,(word,i)=>{
   if(!/^(reign|regin)$/i.test(word)){
     if(/regin|reign/i.test(word))contacts.add(file);
     return word;
   }
   const next=old.slice(i+word.length);
   if (/^[-_:]/.test(next)&& !/^(?:REIGN|REGIN)-(?:shipping|orders)-/.test(old.slice(i)))return word;
   if(/^(?:regin|reign)$/.test(word) && !/["' >]/.test(old[i-1]||""))return word;
   if(/(?:const|let|var|function|class|import)\s+$/.test(old.slice(Math.max(0,i-20),i)) || /^\s*(?:=>|=|\()/.test(next))return word;
   if(/^\.[a-zA-Z]/.test(next))return word;
   return "AELITE";
 });
 // Existing catalogue and historical order labels only. Never rewrite stored data.
 if(!s.includes("function aeliteLabel(")){
   let out=s;
   if(base==="ProductCard.jsx")out=out.replaceAll("{name}", "{aeliteLabel(name)}").replace('alt={name ||','alt={aeliteLabel(name) ||');
   if(/^(ProductDetails|Cart|Checkout|Products|Orders|Myorders|MyOrders|Dashboard|Navbar|Search|Wishlist|FeaturedCollection)\.jsx$/.test(base)){
     out=out.replace(/\{((?:product|item|p|i|relatedProduct|productToDelete)\.(?:name|description))\}/g,"{aeliteLabel($1)}")
        .replace('index === 0 ? product.name :','index === 0 ? aeliteLabel(product.name) :')
        .replace('...o.items.map(i=>i.name)','...o.items.map(i=>aeliteLabel(i.name))')
        .replace('[p._id, p.name, p.category','[p._id, aeliteLabel(p.name), p.category');
   }
   if(base==="shippingSheet.js")out=out.replaceAll("esc(i.name)","esc(aeliteLabel(i.name))");
   if(out!==s)s=out+'\n\nfunction aeliteLabel(value) {\n  return typeof value === "string" ? value.replace(/\\b(?:reign|regin)\\b/gi, "AELITE") : value;\n}\n';
 }
 if(old!==s)edits.push({file,old,s});
}
walk(root);
processFile("webfrontend/index.html");
processFile("backend/server.js");
if(fs.existsSync("backend/routes"))walk("backend/routes");
if(edits.length){
 const backup=fs.mkdtempSync(path.join(os.homedir(),"AELITE-brand-backup-"));
 for(const {file,old} of edits){
   const dst=path.join(backup,file);
   fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,old);
 }
 const done=[];
 try{
  for(const change of edits){
   if(fs.readFileSync(change.file,"utf8")!==change.old) throw Error("File changed during update: "+change.file);
   done.push(change);fs.writeFileSync(change.file,change.s);
  }
 }catch(e){for(const {file,old} of done)fs.writeFileSync(file,old);throw e}
 console.log("Source backup:",backup);
}
console.log("AELITE branding updated in",edits.length,"files.");
if(contacts.size)console.log("Preserved existing links, paths or contact addresses in:",[...contacts].join(", "));
