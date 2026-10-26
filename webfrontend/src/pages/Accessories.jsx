import { useEffect, useRef, useState } from "react";

/* =========================================================
   ASSETS
   ========================================================= */
import front1 from "../assets/hang1.png";
import side1 from "../assets/hang2.png";

const PRODUCTS = [
  {
    id: 1,
    name: "Reign Cream Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-cream-polo",
  },
  {
    id: 2,
    name: "Reign Navy Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-navy-polo",
  },
  {
    id: 3,
    name: "Reign Black Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-black-polo",
  },
  {
    id: 4,
    name: "Reign Green Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-green-polo",
  },
  {
    id: 5,
    name: "Reign White Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-white-polo",
  },
  {
    id: 6,
    name: "Reign Beige Polo",
    price: 199,
    side: side1,
    front: front1,
    href: "/products/reign-beige-polo",
  },
];


/* =========================================================
   IMAGE COMPONENT
   ========================================================= */
function Img({ src, alt }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src) return null;

  if (failed) {
    return (
      <span className="rk-missing">
        Image not found
        <br />
        {String(src)}
      </span>
    );
  }

  return (
    <img
      className="rk-garment"
      src={src}
      alt={alt}
      draggable="false"
      onError={() => setFailed(true)}
    />
  );
}


/* =========================================================
   MAIN COMPONENT
   ========================================================= */
export default function RackCarousel({
  products = PRODUCTS,
  label = "New Collection",
  sublabel = "Premium Streetwear",
  currency = "$",
}) {
  const trackRef = useRef(null);
  const runRef = useRef(null);
  const frame = useRef(0);

  const drag = useRef({
    moved: false,
    startX: 0,
    startLeft: 0,
  });

  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);


  /* =========================================================
     GET ITEMS
     ========================================================= */
  const items = () =>
    Array.from(
      runRef.current?.querySelectorAll(".rk-item") ?? []
    );


  /* =========================================================
     UPDATE ACTIVE ITEM
     ========================================================= */
  const handleScroll = () => {
    cancelAnimationFrame(frame.current);

    frame.current = requestAnimationFrame(() => {
      const el = trackRef.current;

      if (!el) return;

      const centre =
        el.scrollLeft + el.clientWidth / 2;

      let best = 0;
      let bestDist = Infinity;

      items().forEach((child, i) => {
        const d = Math.abs(
          child.offsetLeft +
            child.offsetWidth / 2 -
            centre
        );

        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      });

      setActive(best);
    });
  };


  /* =========================================================
     CLEANUP
     ========================================================= */
  useEffect(() => {
    return () => {
      cancelAnimationFrame(frame.current);
    };
  }, []);


  /* =========================================================
     SCROLL TO PRODUCT
     ========================================================= */
  const scrollToIndex = (i) => {
    const n = Math.max(
      0,
      Math.min(i, products.length - 1)
    );

    items()[n]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  };


  /* =========================================================
     MOUSE DRAG
     ========================================================= */
  const onMouseDown = (e) => {
    const el = trackRef.current;

    if (!el || e.button !== 0) return;

    drag.current = {
      moved: false,
      startX: e.clientX,
      startLeft: el.scrollLeft,
    };

    const onMove = (ev) => {
      const dx =
        ev.clientX - drag.current.startX;

      if (
        !drag.current.moved &&
        Math.abs(dx) > 5
      ) {
        drag.current.moved = true;
        setDragging(true);
      }

      if (drag.current.moved) {
        el.scrollLeft =
          drag.current.startLeft - dx;
      }
    };

    const onUp = () => {
      window.removeEventListener(
        "mousemove",
        onMove
      );

      window.removeEventListener(
        "mouseup",
        onUp
      );

      setDragging(false);

      setTimeout(() => {
        drag.current.moved = false;
      }, 0);
    };

    window.addEventListener(
      "mousemove",
      onMove
    );

    window.addEventListener(
      "mouseup",
      onUp
    );
  };


  /* =========================================================
     PREVENT CLICK AFTER DRAG
     ========================================================= */
  const onItemClick = (e) => {
    if (drag.current.moved) {
      e.preventDefault();
    }
  };


  return (
    <section className="rk-root">

      <style>{CSS}</style>


      {/* =====================================================
          HEADER
          ===================================================== */}
      <p className="rk-tagline">
        <span className="rk-tagline-main">
          {label}
        </span>

        <span className="rk-tagline-sep" />

        <span className="rk-tagline-sub">
          {sublabel}
        </span>
      </p>


      {/* =====================================================
          RACK
          ===================================================== */}
      <div className="rk-stage">

        <button
          className="rk-arrow rk-arrow--prev"
          onClick={() =>
            scrollToIndex(active - 1)
          }
          disabled={active === 0}
          aria-label="Previous product"
        >
          ‹
        </button>


        <button
          className="rk-arrow rk-arrow--next"
          onClick={() =>
            scrollToIndex(active + 1)
          }
          disabled={
            active === products.length - 1
          }
          aria-label="Next product"
        >
          ›
        </button>


        <div
          className={
            dragging
              ? "rk-track rk-track--drag"
              : "rk-track"
          }
          ref={trackRef}
          onScroll={handleScroll}
          onMouseDown={onMouseDown}
        >

          <div
            className="rk-run"
            ref={runRef}
          >

            {/* METAL ROD */}
            <div
              className="rk-rod"
              aria-hidden="true"
            />

            <span
              className="rk-bracket rk-bracket--l"
              aria-hidden="true"
            />

            <span
              className="rk-bracket rk-bracket--r"
              aria-hidden="true"
            />


            {/* =================================================
                PRODUCTS
                ================================================= */}
            {products.map((p, i) => (

              <a
                key={p.id}
                href={p.href || undefined}
                className={
                  i === active
                    ? "rk-item rk-item--on"
                    : "rk-item"
                }
                onClick={onItemClick}
                draggable="false"
                aria-label={`${p.name}, ${currency}${p.price}`}
              >

                {/* SHIRT */}
                <span className="rk-swing">

                  <span className="rk-flip">

                    {/* SIDE */}
                    <span className="rk-face rk-face--side">
                      <Img
                        src={p.side || p.front}
                        alt={`${p.name}, side view`}
                      />
                    </span>


                    {/* FRONT */}
                    <span className="rk-face rk-face--front">
                      <Img
                        src={p.front || p.side}
                        alt={`${p.name}, front view`}
                      />
                    </span>

                  </span>


                  {/* FLOOR SHADOW */}
                  <span className="rk-floor" />

                </span>


                {/* ROD OVER HOOK */}
                <span
                  className="rk-wrap"
                  aria-hidden="true"
                />


                {/* PRODUCT INFO */}
                <span className="rk-label">

                  <span className="rk-label-name">
                    {p.name}
                  </span>

                  <span className="rk-label-price">
                    {currency}
                    {Number(p.price).toFixed(2)}
                  </span>

                </span>

              </a>

            ))}

          </div>

        </div>

      </div>


      {/* =====================================================
          DOTS
          ===================================================== */}
      <div
        className="rk-dots"
        role="tablist"
        aria-label="Products"
      >

        {products.map((p, i) => (

          <button
            key={p.id}
            role="tab"
            aria-selected={i === active}
            aria-label={`Go to ${p.name}`}
            className={
              i === active
                ? "rk-dot rk-dot--on"
                : "rk-dot"
            }
            onClick={() =>
              scrollToIndex(i)
            }
          />

        ))}

      </div>

    </section>
  );
}


/* =========================================================
   CSS
   ========================================================= */

const CSS = `

.rk-root{
  --iw:180px;

  /* RACK */
  --rod-y:46px;
  --rod-h:11px;

  /* HANGER ROTATION POINT */
  --hook-x:50.3%;
  --hook-y:6.2%;

  /* SIDE IMAGE ALIGNMENT */
  --side-dx:-1.5%;
  --side-dy:2.1%;

  --ink:#141414;
  --mute:#8d8d8d;
  --line:#dcdcdc;
  --chip:#f1f1f3;
  --bg:#fff;

  position:relative;

  width:100%;
  max-width:1400px;

  margin:0 auto;

  min-height:100vh;

  background:var(--bg);
  color:var(--ink);

  font-family:
    "Helvetica Neue",
    Helvetica,
    Arial,
    sans-serif;

  padding:28px 0 32px;

  box-sizing:border-box;

  overflow:hidden;
}


@media (min-width:768px){

  .rk-root{
    --iw:clamp(
      220px,
      21vw,
      320px
    );

    --rod-y:60px;
    --rod-h:13px;

    padding-top:56px;
  }

}


.rk-root *{
  box-sizing:border-box;
}


.rk-root button{
  font:inherit;
  color:inherit;

  background:none;

  border:0;

  cursor:pointer;

  -webkit-tap-highlight-color:transparent;
}


.rk-root button:focus-visible,
.rk-root a:focus-visible{

  outline:
    2px solid var(--ink);

  outline-offset:3px;

  border-radius:6px;
}


/* =========================================================
   HEADER
   ========================================================= */

.rk-tagline{

  display:flex;

  align-items:center;
  justify-content:center;

  gap:14px;

  margin:0 0 30px;

  font-size:12px;

  font-weight:600;

  letter-spacing:.2em;

  text-transform:uppercase;
}


.rk-tagline-main{
  color:var(--ink);
}


.rk-tagline-sub{
  color:var(--mute);
}


.rk-tagline-sep{

  width:1px;

  height:18px;

  background:var(--line);
}


@media (min-width:768px){

  .rk-tagline{

    font-size:14px;

    margin-bottom:44px;

  }

}


/* =========================================================
   STAGE
   ========================================================= */

.rk-stage{
  position:relative;
}


.rk-track{

  overflow-x:auto;
  overflow-y:hidden;

  scroll-snap-type:x mandatory;

  scrollbar-width:none;

  -webkit-overflow-scrolling:touch;
}


.rk-track::-webkit-scrollbar{
  display:none;
}


@media (min-width:768px){

  .rk-track{
    cursor:grab;
  }

}


.rk-track--drag{

  scroll-snap-type:none;

  cursor:grabbing;

  user-select:none;
}


.rk-track--drag .rk-item{
  pointer-events:none;
}


/* =========================================================
   RACK RUN
   ========================================================= */

.rk-run{

  position:relative;

  display:flex;

  align-items:flex-start;

  width:max-content;

  min-width:100%;

  padding:
    0
    calc(
      50vw -
      var(--iw) * .41
    );
}


@media (min-width:1400px){

  .rk-run{

    padding:
      0
      calc(
        700px -
        var(--iw) * .41
      );

  }

}


/* =========================================================
   METAL ROD
   ========================================================= */

.rk-rod{

  position:absolute;

  left:14px;
  right:14px;

  top:
    calc(
      var(--rod-y) -
      var(--rod-h) / 2
    );

  height:var(--rod-h);

  border-radius:
    calc(
      var(--rod-h) / 2
    );

  z-index:2;

  pointer-events:none;

  background:
    linear-gradient(
      180deg,
      #f7f7f7 0%,
      #e0e0e0 14%,
      #bababa 34%,
      #898989 58%,
      #6a6a6a 78%,
      #a4a4a4 100%
    );

  box-shadow:
    inset 0 1px 0
      rgba(255,255,255,.9),

    inset 0 -1px 1px
      rgba(0,0,0,.25),

    0 1px 1px
      rgba(0,0,0,.18),

    0 8px 10px -3px
      rgba(0,0,0,.2);
}


.rk-rod::after{

  content:"";

  position:absolute;

  left:0;
  right:0;

  top:18%;

  height:16%;

  border-radius:4px;

  background:
    linear-gradient(
      90deg,
      rgba(255,255,255,0),
      rgba(255,255,255,.85) 20%,
      rgba(255,255,255,.2) 55%,
      rgba(255,255,255,.75) 85%,
      rgba(255,255,255,0)
    );
}


/* =========================================================
   BRACKETS
   ========================================================= */

.rk-bracket{

  position:absolute;

  top:
    calc(
      var(--rod-y) - 20px
    );

  width:16px;
  height:40px;

  border-radius:3px;

  z-index:3;

  background:
    linear-gradient(
      90deg,
      #d6d6d6,
      #9a9a9a 60%,
      #bdbdbd
    );

  box-shadow:
    0 3px 6px
      rgba(0,0,0,.2),

    inset 0 1px 0
      rgba(255,255,255,.7);
}


.rk-bracket--l{
  left:0;
}


.rk-bracket--r{
  right:0;
}


/* =========================================================
   PRODUCT SPACING

   Shirts are now MUCH closer together.

   .82 = realistic rack spacing
   ========================================================= */

.rk-item{

  position:relative;

  flex:
    0 0
    calc(
      var(--iw) * .82
    );

  width:
    calc(
      var(--iw) * .82
    );

  height:
    calc(
      var(--rod-y) +
      var(--iw) * 1.5 *
      (1 - 0.062) +
      70px
    );

  scroll-snap-align:center;

  display:block;

  text-decoration:none;

  color:inherit;

  -webkit-user-drag:none;
}


/* =========================================================
   SHIRT
   ========================================================= */

.rk-swing{

  position:absolute;

  left:50%;

  margin-left:
    calc(
      var(--iw) / -2
    );

  top:
    calc(
      var(--rod-y) -
      var(--iw) * 1.5 *
      0.062
    );

  display:block;

  width:var(--iw);

  height:
    calc(
      var(--iw) * 1.5
    );

  perspective:1500px;

  perspective-origin:
    50% 8%;

  z-index:3;
}


/* =========================================================
   SLOW TURNING

   1.4 seconds makes the movement
   smooth and premium.
   ========================================================= */

.rk-flip{

  display:block;

  position:relative;

  width:100%;
  height:100%;

  transform-style:preserve-3d;

  transform-origin:
    var(--hook-x)
    var(--hook-y);

  transform:rotateY(0deg);

  transition:
    transform
    1.4s
    cubic-bezier(
      .42,
      0,
      .18,
      1
    );

  will-change:transform;
}


.rk-item:hover .rk-flip,
.rk-item:focus-visible .rk-flip{

  transform:
    rotateY(180deg);
}


@media (hover:none){

  .rk-item--on .rk-flip{

    transform:
      rotateY(180deg);

  }

}


/* =========================================================
   FRONT / SIDE
   ========================================================= */

.rk-face{

  position:absolute;

  inset:0;

  display:block;

  backface-visibility:hidden;

  -webkit-backface-visibility:hidden;
}


.rk-face--side{

  transform:
    rotateY(0deg)
    translate(
      var(--side-dx),
      var(--side-dy)
    );
}


.rk-face--front{

  transform:
    rotateY(180deg);
}


/* =========================================================
   IMAGE
   ========================================================= */

.rk-garment{

  display:block;

  width:100%;
  height:100%;

  object-fit:contain;

  object-position:
    50% 0;

  filter:
    drop-shadow(
      0 10px 10px
      rgba(0,0,0,.13)
    );

  user-select:none;

  -webkit-user-drag:none;
}


/* =========================================================
   MISSING IMAGE
   ========================================================= */

.rk-missing{

  display:flex;

  align-items:center;

  justify-content:center;

  text-align:center;

  width:100%;

  height:60%;

  padding:10px;

  border:
    1px dashed #bbb;

  border-radius:8px;

  font-size:11px;

  line-height:1.4;

  color:#777;

  word-break:break-all;
}


/* =========================================================
   ROD OVER HOOK
   ========================================================= */

.rk-wrap{

  position:absolute;

  z-index:5;

  pointer-events:none;

  top:
    calc(
      var(--rod-y) -
      var(--rod-h) / 2
    );

  height:var(--rod-h);

  left:
    calc(
      50% -
      var(--iw) / 2 +
      var(--iw) * .44
    );

  width:
    calc(
      var(--iw) * .045
    );

  background:
    linear-gradient(
      180deg,
      #f2f2f2 0%,
      #bababa 34%,
      #898989 58%,
      #6a6a6a 78%,
      #a4a4a4 100%
    );

  opacity:1;

  transition:
    opacity .3s ease .95s;
}


.rk-item:hover .rk-wrap,
.rk-item:focus-visible .rk-wrap{

  opacity:0;

  transition:
    opacity .25s ease 0s;
}


@media (hover:none){

  .rk-item--on .rk-wrap{

    opacity:0;

    transition:
      opacity .25s ease 0s;
  }

}


/* =========================================================
   FLOOR SHADOW
   ========================================================= */

.rk-floor{

  position:absolute;

  left:50%;

  bottom:-26px;

  width:60%;

  height:16px;

  transform:
    translateX(-50%);

  background:
    radial-gradient(
      ellipse at center,
      rgba(0,0,0,.15),
      rgba(0,0,0,0) 70%
    );

  pointer-events:none;
}


/* =========================================================
   LABEL
   ========================================================= */

.rk-label{

  position:absolute;

  left:0;
  right:0;

  bottom:6px;

  display:flex;

  flex-direction:column;

  align-items:center;

  gap:2px;

  text-align:center;

  pointer-events:none;
}


.rk-label-name{

  font-size:13px;

  font-weight:600;
}


.rk-label-price{

  font-size:13px;

  color:var(--mute);
}


@media (min-width:768px){

  .rk-label-name,
  .rk-label-price{

    font-size:14px;

  }

}


/* =========================================================
   ARROWS
   ========================================================= */

.rk-arrow{
  display:none;
}


@media (min-width:768px) and (hover:hover){

  .rk-arrow{

    display:grid;

    place-items:center;

    position:absolute;

    top:45%;

    z-index:15;

    width:48px;
    height:48px;

    border-radius:50%;

    background:#fff;

    border:
      1px solid var(--line);

    box-shadow:
      0 2px 8px
      rgba(0,0,0,.1);

    font-size:28px;

    line-height:1;

    padding-bottom:4px;

    transform:
      translateY(-50%);

    transition:
      background .15s,
      opacity .15s;
  }


  .rk-arrow:hover:not(:disabled){

    background:
      var(--chip);

  }


  .rk-arrow:disabled{

    opacity:.35;

    cursor:default;
  }


  .rk-arrow--prev{
    left:18px;
  }


  .rk-arrow--next{
    right:18px;
  }

}


/* =========================================================
   DOTS
   ========================================================= */

.rk-dots{

  display:flex;

  gap:9px;

  align-items:center;

  justify-content:center;

  width:max-content;

  margin:
    22px auto 0;

  padding:
    12px 16px;

  border-radius:999px;

  background:
    var(--chip);
}


.rk-dot{

  width:8px;
  height:8px;

  border-radius:4px;

  background:#c4c4c8;

  padding:0;

  transition:
    width .25s,
    background .25s;
}


.rk-dot--on{

  width:34px;

  background:
    var(--ink);
}


/* =========================================================
   REDUCED MOTION
   ========================================================= */

@media (prefers-reduced-motion:reduce){

  .rk-track{

    scroll-behavior:auto;

  }

  .rk-flip,
  .rk-dot,
  .rk-wrap{

    transition-duration:.01s;

    transition-delay:0s;

  }

}
`;