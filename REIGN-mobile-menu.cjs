const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const file='webfrontend/src/components/Navbar.jsx';
if(!fs.existsSync(file))throw Error('Run from the REIGN project root.');
const old=fs.readFileSync(file,'utf8');
if(old.includes('reign-mobile-drawer')){console.log('Mobile menu already updated.');process.exit(0)}
let s=old.replaceAll('\r\n','\n');
const start=s.indexOf('  // Prevent background page scrolling when mobile menu is open');
const end=s.indexOf('  // Transparent only',start);
const menu=s.indexOf('      {mobileMenuOpen && (',end);
const links=s.indexOf('            {/* NAVIGATION LINKS */}',menu);
const close=s.indexOf('        </div>\n      )}\n    </header>',links);
if(start<0||end<0||menu<0||links<0||close<0||!s.includes('import { useEffect, useState }')||!s.includes('pt-[105px]'))throw Error('Navbar differs from expected layout. No changes made.');
const updated=s.slice(0,start).replace('import { useEffect, useState }','import { useEffect, useState, useRef }')+`  const drawerRef = useRef(null);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const drawer = drawerRef.current;
    const desktop = window.matchMedia("(min-width: 48rem)");
    if (desktop.matches) { setMobileMenuOpen(false); return; }
    const previous = document.body.style.overflow;
    const trigger = document.activeElement;
    const dismiss = () => setMobileMenuOpen(false);
    desktop.addEventListener("change", dismiss);
    document.body.style.overflow = "hidden";
    drawer.showModal();
    return () => {
      desktop.removeEventListener("change", dismiss);
      drawer.close();
      document.body.style.overflow = previous;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [mobileMenuOpen]);

`+s.slice(end,menu).replace('aria-expanded={mobileMenuOpen}', 'aria-expanded={mobileMenuOpen} aria-haspopup="dialog"').replace('py-5 border-b border-black/10 text-sm tracking-[0.18em]', 'py-4 border-b border-black/10 text-[12px] tracking-[0.14em]')+`      {mobileMenuOpen && (
        <dialog ref={drawerRef} id="reign-mobile-drawer" aria-label="Mobile navigation"
          onCancel={event => { event.preventDefault(); setMobileMenuOpen(false); }}
          onClick={event => { if (event.target === event.currentTarget) setMobileMenuOpen(false); }}
          className="backdrop:bg-black/40"
          style={{ position: "fixed", inset: "0 auto 0 0", margin: 0, padding: 0,
            width: "62.5vw", maxWidth: "none", height: "100dvh", maxHeight: "100dvh",
            overflow: "hidden", border: 0, background: "#f8f7f4", color: "#111" }}>
          <div className="h-full overflow-y-auto overscroll-contain px-4 pb-8">
            <div className="sticky top-0 z-10 flex justify-end bg-[#f8f7f4]"
              style={{ paddingTop: "max(8px, env(safe-area-inset-top))" }}>
              <button type="button" aria-label="Close menu"
                className="flex items-center justify-center w-11 h-11 -mr-2 text-black"
                onClick={() => setMobileMenuOpen(false)}>
                <X size={24} strokeWidth={1.7} />
              </button>
            </div>
`+s.slice(links,close)+'        </dialog>'+s.slice(close+'        </div>'.length);
const backup=path.join(fs.mkdtempSync(path.join(os.homedir(),'REIGN-menu-backup-')),'Navbar.jsx');
fs.writeFileSync(backup,old);
fs.writeFileSync(file,updated);
console.log("Mobile menu updated. Backup:",backup);
