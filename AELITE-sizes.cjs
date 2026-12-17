const fs=require("fs"),path=require("path"),os=require("os");
const f="webfrontend/src/pages/ProductDetails.jsx";
let s=fs.readFileSync(f,"utf8");
if(s.includes("function aeliteSizes("))process.exit(0);
const helper=String.raw`function aeliteSizes(p){
 const sizes=p?.sizes||[];
 const shirt=/\bshirts?\b/i.test([p?.category,p?.name].join(" ")) ||
 (p?.productType==="clothing"&&!/trouser|pant|jeans|shorts|bottom/i.test(p.category||""));
 const labels=shirt?["S","M","L","XL"]:sizes;
 return labels.map(label=>{
   const i=sizes.findIndex(x=>String(x).trim().toUpperCase()===String(label).trim().toUpperCase());
   const available=i>=0&&p.stock>0&&(!p.units?.length||p.units[i]>0);
   return {label,value:sizes[i],available};
 });
}
`;
function edit(a,b){if(!s.includes(a))throw Error("Different product layout. No changes made.");s=s.replace(a,b)}
edit("function ProductDetails() {",helper+"\nfunction ProductDetails() {\n");
edit("  const validateProduct = () => {",`  const sizeOptions=aeliteSizes(product);
  const soldOut=sizeOptions.length>0&&!sizeOptions.some(o=>o.available);
  const validateProduct = () => {
    if(sizeOptions.length&&!sizeOptions.some(o=>o.available&&o.value===selectedSize)){
      showNotification("error",soldOut?"Out of stock":"Please select an available size.");
      return false;
    }`);
edit("{product.sizes?.length > 0 && (","{sizeOptions.length > 0 && (");
const start=s.indexOf("{product.sizes.map((size, index) => ("),end=s.indexOf("))}",start);
if(start<0||end<0||!s.slice(start,end).includes("</button>"))throw Error("Size buttons changed");
s=s.slice(0,start)+`{sizeOptions.map(({label,value,available},index)=>(
  <button type="button" key={label} disabled={loading||!available}
    aria-label={label+(available?"":" unavailable")} aria-pressed={available&&selectedSize===value}
    onClick={()=>{setSelectedSize(value);setQuantity(1)}}
    className={"relative flex-1 h-14 text-xs tracking-wider transition "+
      (index?"border-l border-black/15 ":"")+
      (!available?"bg-black/[0.035] text-black/50 cursor-not-allowed":
       selectedSize===value?"bg-black text-white":"hover:bg-black/5")}>
    <span className={available?"":"line-through"}>{label}</span>
    {!available&&<span aria-hidden="true" className="absolute right-2 top-1 text-lg leading-none text-black/60">×</span>}
  </button>
))}`+s.slice(end+3);
s=s.replaceAll("disabled={loading || buying || !product.stock","disabled={soldOut || loading || buying || !product.stock").replace('{product.stock > 0 ? "Add to Bag"', '{!soldOut && product.stock > 0 ? "Add to Bag"').replace('{buying ? "Please wait…" : "Buy Now"}','{soldOut?"Out of Stock":buying ? "Please wait…" : "Buy Now"}').replace('{product.stock <= 5 && product.stock > 0 && (','{!soldOut && product.stock <= 5 && product.stock > 0 && (');
const backup=fs.mkdtempSync(path.join(os.homedir(),"AELITE-sizes-backup-"));
fs.copyFileSync(f,path.join(backup,"ProductDetails.jsx"));fs.writeFileSync(f,s);
console.log("Sizes updated. Backup:",backup);
