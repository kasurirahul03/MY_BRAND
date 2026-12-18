const fs=require('node:fs'),path=require('node:path')
if(fs.existsSync('webfrontend/src/components/Navbar.jsx')) process.chdir('webfrontend')
const nav='src/components/Navbar.jsx',foot='src/components/Footer.jsx'
if(!fs.existsSync(nav))throw Error('Run from REIGN or webfrontend.')
const read=f=>fs.readFileSync(f,'utf8')
const emblem='<path d="M317 781 562 284H691L939 790 575 639 722 534 626 351 534 537 616 595Z"/>'
const name='<path fill-rule="evenodd" d="M149 956 211 869H244L304 956H279L266 937H187L175 956ZM199 921H255L227 881Z M365 869H480V886H388V902H475V919H388V937H482V956H365Z M554 869H577V937H657V956H554Z M726 869H749V956H726Z M815 869H931V886H885V956H861V886H815Z M992 869H1107V886H1015V902H1102V919H1015V937H1109V956H992Z"/>'
function svg(color,icon=false){
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+(icon?'305 215 646 646':'145 280 968 680')+'" fill="'+color+'"><title>AELITE</title>'+(icon?'<style>@media(prefers-color-scheme:dark){svg{fill:#faebda}}</style>':'')+emblem+(icon?'':name)+'</svg>\n'
}
const changes={'public/aelite-logo.svg':svg('#000000'),'public/aelite-ivory.svg':svg('#faebda'),'public/aelite-icon.svg':svg('#000000',true)}
let s=read(nav)
if(!s.includes('/aelite-logo.svg')){
const imp=/import\s+logo\s+from\s+["']\.\.\/assets\/logo\.png["'];?/
let count=0
if(!imp.test(s)) throw Error('Unexpected Navbar logo import. No changes made.')
s=s.replace(imp,'').replace(/<img\s+src=\{logo\}\s+alt="AELITE"[^>]*?\/>/g,()=>{
count++
return '<img src={transparent ? "/aelite-ivory.svg" : "/aelite-logo.svg"} alt="AELITE" width="80" height="56" className="w-[68px] md:w-20 h-auto object-contain" />'
})
if(count!==2||s.includes('{logo}'))throw Error('Unexpected Navbar markup. No changes made.')
changes[nav]=s
}
if(fs.existsSync(foot))changes[foot]=read(foot).replace(/<h2([^>]*)>\s*AELITE\s*<\/h2>/,'<h2$1><img src="/aelite-ivory.svg" width="128" height="90" alt="AELITE" /></h2>')
if(fs.existsSync('index.html'))changes['index.html']=read('index.html').replace(/<link\s+rel="icon"[^>]*>/,'<link rel="icon" type="image/svg+xml" href="/aelite-icon.svg" />')
const files=Object.keys(changes).filter(f=>!fs.existsSync(f)||read(f)!==changes[f])
if(!files.length){console.log('Logo already installed.');process.exit(0)}
const backup=fs.mkdtempSync(path.resolve('..','AELITE-logo-backup-'))
for(const f of files)if(fs.existsSync(f)){
const b=path.join(backup,f)
fs.mkdirSync(path.dirname(b),{recursive:true})
fs.copyFileSync(f,b)
}
fs.mkdirSync('public',{recursive:true})
for(const f of files)fs.writeFileSync(f,changes[f])
console.log('Updated',files.join(', '),'\nOriginals saved in',backup)
