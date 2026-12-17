const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const file = "webfrontend/src/pages/ProductDetails.jsx";
if (!fs.existsSync(file)) throw Error("Run from the REIGN project root.");
const original = fs.readFileSync(file,"utf8");
const start = original.indexOf("{/* DESCRIPTION */}");
const logo = original.indexOf("<GooglePayLogo />");
const trust = original.indexOf("{/* TRUST FEATURES");
const end = original.indexOf("{/*",start+1);
const size=original.search(/\{\/\*\s*=+\s*SIZE\b/);
if(start>=0 && start<size && end===size){console.log("Already restored. No changes needed.");process.exit(0);}
if(size<0 || logo<size || start<logo || end!==trust || trust<0 || !original.slice(start,end).includes("{product.description}") || !/^<GooglePayLogo\s*\/>\s*<\/div>\s*<\/div>\s*$/.test(original.slice(logo,start))) throw Error("Unexpected layout. No changes made.");
const block=original.slice(start,end).replace('mt-7 pt-7 mb-8','pt-7 mb-8');
const updated=original.slice(0,size)+block+original.slice(size,start)+original.slice(end);
const backup=path.join(fs.mkdtempSync(path.join(os.homedir(),'REIGN-description-')),'ProductDetails.jsx');
fs.copyFileSync(file,backup);
fs.writeFileSync(file,updated);
console.log("Description restored above size selection. Backup:",backup);
