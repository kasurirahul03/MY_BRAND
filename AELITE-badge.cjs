const fs=require("node:fs"),os=require("node:os"),path=require("node:path");
const file="webfrontend/src/components/AelitePrice.jsx";
if(!fs.existsSync(file))throw Error("Run from the project root after installing AELITE-prices.cjs.");
const original=fs.readFileSync(file,"utf8");
const style="inline-block whitespace-nowrap rounded-md bg-[#DCF4E5] text-[#145333] font-semibold leading-tight px-2 py-1";
if(original.includes(style)){console.log("Badge already updated.");process.exit(0)}
const updated=original.replace("font-medium whitespace-nowrap text-[#246245]",style);
if(updated===original)throw Error("Unexpected badge layout. No changes made.");
const backup=path.join(fs.mkdtempSync(path.join(os.homedir(),"AELITE-badge-")),"AelitePrice.jsx");
fs.copyFileSync(file,backup);
fs.writeFileSync(file,updated);
console.log("Savings badge updated. Backup:",backup);
