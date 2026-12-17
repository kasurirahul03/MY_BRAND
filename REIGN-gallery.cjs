const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const file = "webfrontend/src/pages/ProductDetails.jsx";
if (!fs.existsSync(file)) throw Error("Run from your REIGN project root.");
let s = fs.readFileSync(file,"utf8");
if (s.includes("function ReignShirtGuide(")) {
  console.log("Gallery and size guide already installed.");
  process.exit(0);
}
const original=s;
function replaceOne(pattern, value) {
  const next=s.replace(pattern,()=>value);
  if(next===s) throw Error("Unexpected ProductDetails layout. No files changed.");
  s=next;
}
replaceOne(/<div className="flex flex-col items-center">\s*\{\/\* MAIN IMAGE \(swipe enabled\) \*\/\}/,
`<div className={hasMultipleImages ? "reign-photo-grid" : "flex flex-col items-center"}>
            {/* MAIN IMAGE (swipe enabled) */}`);
replaceOne(/<div className="w-full max-w-\[450px\] mt-3 flex gap-2 overflow-x-auto pb-1">/,
`<div className="reign-photo-rail" role="group" aria-label="Product photos" ref={photoRail}>`);
replaceOne(/flex-1\s+min-w-\[64px\]\s+aspect-\[3\/4\]/, "shrink-0 w-full aspect-[3/4]");
replaceOne(/aria-label=\{\x60View image \$\{index \+ 1\}\x60\}/,
'aria-label={`View image ${index + 1}`} aria-pressed={currentImageIndex === index}');
replaceOne(/const \[currentImageIndex, setCurrentImageIndex\]\s*=\s*useState\(0\);/,
`const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const photoRail = useRef(null);
  useEffect(() => {
    const rail = photoRail.current;
    const item = rail?.children[currentImageIndex];
    if (!item) return;
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < rail.scrollTop) rail.scrollTop = top;
    else if (bottom > rail.scrollTop + rail.clientHeight) rail.scrollTop = bottom - rail.clientHeight;
  }, [currentImageIndex]);`);
replaceOne(/<button\s+type="button"\s+className="[^"]*"\s*>\s*Size Guide\s*<\/button>/,
`{(/\\bshirts?\\b/i.test([product.category, product.name].join(" ")) ||
                      (product.productType === "clothing" && !/trouser|pant|jeans|shorts|bottom/i.test(product.category || ""))) &&
                      <ReignShirtGuide selectedSize={selectedSize} />}`);
replaceOne(/function ProductDetails\(\) \{/, `const shirtSizes = ["S", "M", "L", "XL", "XXL"];
const shirtChart = [
  ["Chest", 45, 47, 49, 51, 53],
  ["Front length", 26, 27, 28, 29, 30],
  ["Back length", 29, 30, 31, 32, 33],
  ["Shoulder", 21, 21.5, 22, 22.5, 23],
];

function ReignShirtGuide({ selectedSize }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  const chosen = String(selectedSize || "").toUpperCase();
  return <>
    <button type="button" aria-haspopup="dialog" aria-expanded={open}
      onClick={() => { dialog.current.showModal(); setOpen(true); }}
      className="text-[10px] tracking-[0.15em] uppercase underline underline-offset-4 hover:text-black/50">
      Size Guide
    </button>
    <dialog className="reign-chart" ref={dialog} aria-labelledby="reign-chart-title"
      onClose={() => setOpen(false)}
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="reign-chart-inner">
        <header className="flex items-center justify-between gap-2 mb-5">
          <h2 id="reign-chart-title">Size chart <span>(inches)</span></h2>
          <button type="button" className="p-2 rounded-full hover:bg-black/5"
            aria-label="Close size guide" onClick={() => dialog.current.close()}><X size={20} /></button>
        </header>
        <table aria-label="Shirt measurements in inches">
          <thead><tr><th scope="col">Tones</th>{shirtSizes.map(size =>
            <th key={size} scope="col" data-chosen={size === chosen}>{size}</th>)}</tr></thead>
          <tbody>{shirtChart.map(([name, ...values]) =>
            <tr key={name}><th scope="row">{name}</th>{values.map((value,i) =>
              <td key={shirtSizes[i]} data-chosen={shirtSizes[i] === chosen}>{value}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </dialog>
  </>;
}

function ProductDetails() {`);
replaceOne(/\{\/\* MAIN IMAGE \(swipe enabled\) \*\/\}/,`<style>{\`
              .reign-photo-grid{display:grid;grid-template-columns:clamp(44px,14vw,74px) minmax(0,450px);justify-content:center;gap:clamp(8px,1vw,15px);align-items:start;min-width:0}
              .reign-photo-grid>div:first-of-type{grid-area:1/2;min-width:0}
              .reign-photo-rail{grid-area:1/1;align-self:stretch;height:0;min-height:100%;position:relative;display:flex;flex-direction:column;gap:8px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
              .reign-photo-rail::-webkit-scrollbar{display:none}
              .reign-photo-rail button{flex:none;width:100%;aspect-ratio:3/4;cursor:pointer}
              .reign-photo-rail button:focus-visible{outline:2px solid #222;outline-offset:-4px}
              .reign-chart{margin:auto;padding:0;border:0;width:min(94vw,760px);max-width:94vw;max-height:90dvh;overflow:auto;background:white;color:#101624;border-radius:8px}
              .reign-chart::backdrop{background:rgb(12 14 18 / .52)}
              .reign-chart-inner{padding:clamp(10px,3vw,34px)}
              .reign-chart h2{font-size:clamp(17px,3vw,27px);font-weight:700;letter-spacing:.09em;text-transform:uppercase}
              .reign-chart h2 span{font-size:.62em;font-weight:500}
              .reign-chart table{border-collapse:collapse;width:100%;table-layout:fixed;font-variant-numeric:tabular-nums}
              .reign-chart td,.reign-chart th{border:1px solid #181b22;text-align:center;padding:clamp(12px,2.8vw,24px) 1px;line-height:1.35;font-size:clamp(11px,2.5vw,18px);font-weight:600}
              .reign-chart th{text-transform:uppercase;letter-spacing:.03em}
              .reign-chart th:first-child{width:29%;font-size:clamp(10px,2.4vw,16px);overflow-wrap:anywhere}
              .reign-chart [data-chosen="true"]{background:#eeeae1}
              .reign-chart thead [data-chosen="true"]{background:#151515;color:white}
            \`}</style>
            {/* MAIN IMAGE (swipe enabled) */}`);
const backup=path.join(fs.mkdtempSync(path.join(os.homedir(),"REIGN-gallery-backup-")),"ProductDetails.jsx");
fs.writeFileSync(backup,original,{flag:"wx"});
fs.writeFileSync(file,s);
console.log("Gallery and size guide updated. Backup:",backup);
