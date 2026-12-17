import wideCourtyard from "../assets/aelite-grey-ivory.avif";
import wideWalnut from "../assets/aelite-grey-cocoa.avif";
import wideCoast from "../assets/aelite-grey-stripe.avif";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import EditorialSection from "../components/EditorialSection";
import BrandStory from "../components/BrandStory";
import FeaturedCollection from "../components/FeaturedCollection";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Men from "../assets/Men.png"
import shirt from "../assets/shirt.png"
import bottomwear from "../assets/bottomwear.png"
import shoee from "../assets/shoee.png"

import { listProducts } from "../services/catalog";
import homepage from "../assets/homepage.png";

/* =====================================================
   HERO SLIDER
====================================================== */

const EVERYDAY_IMG =
  "https://res.cloudinary.com/dffutsw2a/image/upload/f_auto/q_auto/Luxury_Essentials__Everyday_Better.avif";

const Third_image =
  "https://res.cloudinary.com/dffutsw2a/image/upload/f_auto/q_auto/Linen_Redefined__Sunlit_Textures.avif";

// Add more slides here any time
const heroSlides = [
  {
    id: "golden-hour",
    desktop: wideCourtyard,
    mobile:
      "https://res.cloudinary.com/dffutsw2a/image/upload/f_auto/q_auto/Moody_Floral_Streetwear_in_Golden_Light.avif",
    alt: "AELITE new collection",
  },
  {
    id: "everyday-better",
    desktop: wideWalnut,
    mobile: EVERYDAY_IMG, // swap in a separate phone image here if you have one
    alt: "Everyday Better - Premium Essentials",
  },
  {
    id: "third-image",
    desktop: wideCoast,
    mobile: Third_image, // swap in a separate phone image here if you have one
    alt: "Linen Redefined - Sunlit Textures",
  },
];

const AUTOPLAY_MS = 5000;
const TRANSITION_MS = 1000;

function HeroSlider() {
  const n = heroSlides.length;

  // Clone last slide at the start and first slide at the end
  // so the loop never "rewinds" - it always keeps moving forward smoothly.
  const extended = [heroSlides[n - 1], ...heroSlides, heroSlides[0]];

  const [index, setIndex] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);

  const containerRef = useRef(null);
  const startX = useRef(0);
  const lockRef = useRef(false);

  const goTo = (i) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setAnimate(true);
    setIndex(i);
  };

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  // After sliding onto a clone, silently jump to the real slide
  const handleTransitionEnd = (e) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform") return;

    lockRef.current = false;

    if (index === 0) {
      setAnimate(false);
      setIndex(n);
    } else if (index === n + 1) {
      setAnimate(false);
      setIndex(1);
    }
  };

  // Re-enable animation right after the silent jump
  useEffect(() => {
    if (animate) return;
    const t = setTimeout(() => setAnimate(true), 50);
    return () => clearTimeout(t);
  }, [animate]);

  // Autoplay
  useEffect(() => {
    if (paused || dragging) return;
    const t = setTimeout(() => goTo(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, dragging]);

  // ---------- Swipe / drag ----------
  const onPointerDown = (e) => {
    if (lockRef.current) return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    setDragX(e.clientX - startX.current);
  };

  const endDrag = () => {
    if (!dragging) return;

    const width = containerRef.current?.offsetWidth || 1;
    const threshold = width * 0.15;

    setDragging(false);

    if (dragX < -threshold) next();
    else if (dragX > threshold) prev();

    setDragX(0);
  };

  const activeDot = (index - 1 + n) % n;

  return (
    <section
      className="relative w-full h-[100dvh] min-h-[560px] md:h-[min(56.25vw,100dvh)] md:min-h-[max(48vw,480px)] overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* DRAGGABLE SLIDES */}
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="flex h-full"
          style={{
            transform: `translateX(calc(${-index * 100}% + ${dragX}px))`,
            transition:
              animate && !dragging
                ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
                : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {extended.map((slide, i) => (
            <picture
              key={`${slide.id}-${i}`}
              className="block h-full w-full min-w-full shrink-0"
            >
              {/* Laptop / desktop (768px and wider) */}
              <source media="(min-width: 768px)" srcSet={slide.desktop} />

              {/* Phone (default) */}
              <img
                src={slide.mobile}
                fetchPriority={i === index ? "high" : "low"}
                loading={i === index ? "eager" : "lazy"}
                decoding="async"
                alt={slide.alt}
                draggable={false}
                className="w-full h-full object-cover object-center md:object-[74%_top]"
              />
            </picture>
          ))}
        </div>
      </div>

      {/* DARK GRADIENT (doesn't block swiping) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-black/5 to-black/50 md:hidden" />
      <div className="hidden md:block absolute inset-0 pointer-events-none" style={{background:"linear-gradient(to bottom,rgba(15,18,22,.37),transparent 24%,transparent 85%,rgba(15,18,22,.19))"}} data-overlay="grey" />
      <div className="hidden md:block absolute left-[11%] top-[55%] -translate-y-1/2 text-white pointer-events-none">
        <p className="text-[clamp(10px,0.85vw,16px)] uppercase tracking-[0.31em] mb-3">AELITE / Menswear</p>
        <h2 style={{fontFamily:"Georgia,serif",fontSize:"5.3vw",lineHeight:0.98,letterSpacing:"-0.045em"}}>
          {["Soft","Everyday","Fine"][activeDot]}<br/>{["Textures","Essentials","Stripes"][activeDot]}
        </h2>
        <Link to="/shop" className="pointer-events-auto inline-block mt-6 border-b border-current pb-1 uppercase text-[11px] tracking-[0.17em]">Shop collection ↗</Link>
      </div>

      {/* ARROWS (laptop only) */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="hidden md:flex absolute left-6 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center border border-black/20 bg-white/65 text-black hover:bg-white transition"
      >
        <ChevronLeft size={20} strokeWidth={1.5} />
      </button>

      <button
        onClick={next}
        aria-label="Next slide"
        className="hidden md:flex absolute right-6 top-1/2 -translate-y-1/2 w-11 h-11 items-center justify-center border border-black/20 bg-white/65 text-black hover:bg-white transition"
      >
        <ChevronRight size={20} strokeWidth={1.5} />
      </button>

      {/* DOTS */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3">
        {heroSlides.map((slide, i) => (
          <button
            key={slide.id}
            onClick={() => goTo(i + 1)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-[3px] transition-all duration-500 ${
              activeDot === i ? "w-10 bg-white" : "w-5 bg-white/40"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

function Home() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  /* =====================================================
     FETCH NEW ARRIVALS
  ====================================================== */

  useEffect(() => {
    const fetchNewArrivals = async () => {
      try {
        setLoadingProducts(true);
        setProductError("");

        const rows = await listProducts();

        // Backend already returns newest products first
        // We only show the latest 4 on the homepage.
        setProducts(rows.slice(0, 4));
      } catch (error) {
        console.error("Fetch New Arrivals Error:", error);

        setProductError("Unable to load new arrivals.");
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchNewArrivals();
  }, []);

  return (
    <main className="w-full min-h-screen bg-[#f8f7f4] overflow-x-hidden">

      {/* =====================================================
          HERO (sliding images - HeroSlider is defined above in this file)
      ====================================================== */}

      <HeroSlider />

      {/* Old hero text (kept for later, currently disabled)

          <p className="text-[10px] md:text-xs tracking-[0.35em] uppercase mb-4">
            New Collection
          </p>

          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[96px] font-light tracking-[-0.04em] leading-[0.9] mb-5">
            The New
            <br />
            Standard.
          </h1>

          <p className="text-sm md:text-base font-light max-w-md leading-relaxed mb-7">
            Contemporary essentials designed with intention, crafted for
            everyday living.
          </p>

          <Link
            to="/shop"
            className="inline-block bg-white text-black px-8 py-4 text-[10px] tracking-[0.22em] uppercase hover:bg-black hover:text-white transition-all duration-300"
          >
            Shop Collection
          </Link>
      */}


      {/* =====================================================
          NEW ARRIVALS
      ====================================================== */}

      <section className="px-5 md:px-10 py-20 md:py-28">

        <div className="flex items-end justify-between mb-10">

          <div>

            <p className="text-[10px] tracking-[0.25em] uppercase text-black/50 mb-3">
              Just In
            </p>

            <h2 className="text-3xl md:text-4xl font-light tracking-tight">
              New Arrivals
            </h2>

          </div>

          <Link
            to="/shop"
            className="hidden md:block text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1 hover:opacity-50 transition"
          >
            View All
          </Link>

        </div>


        {/* =================================================
            LOADING
        ================================================== */}

        {loadingProducts && (

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10">

            {[1, 2, 3, 4].map((item) => (

              <div key={item}>

                <div className="aspect-[3/4] bg-black/5 animate-pulse" />

                <div className="h-3 w-2/3 bg-black/5 mt-4 animate-pulse" />

                <div className="h-3 w-1/3 bg-black/5 mt-3 animate-pulse" />

              </div>

            ))}

          </div>

        )}


        {/* =================================================
            ERROR
        ================================================== */}

        {!loadingProducts && productError && (

          <div className="py-20 text-center">

            <p className="text-sm text-black/50">
              {productError}
            </p>

          </div>

        )}


        {/* =================================================
            NO PRODUCTS
        ================================================== */}

        {!loadingProducts &&
          !productError &&
          products.length === 0 && (

            <div className="py-20 text-center">

              <p className="text-xl font-light">
                New arrivals coming soon.
              </p>

              <p className="text-sm text-black/40 mt-3">
                We're preparing something new for you.
              </p>

              <Link
                to="/shop"
                className="inline-block mt-7 px-7 py-4 bg-black text-white text-[10px] tracking-[0.15em] uppercase"
              >
                Explore Collection
              </Link>

            </div>

          )}


        {/* =================================================
            REAL PRODUCTS FROM MONGODB
        ================================================== */}

        {!loadingProducts &&
          !productError &&
          products.length > 0 && (

            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10">

              {products.map((product) => (

                <ProductCard
                  key={product._id}
                  product={product}
                />

              ))}

            </div>

          )}


        {/* MOBILE VIEW ALL */}

        <div className="flex justify-center mt-12 md:hidden">

          <Link
            to="/shop"
            className="text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1"
          >
            View All Products
          </Link>

        </div>

      </section>


  
{/* =====================================================
    SHOP BY CATEGORY
====================================================== */}

<section className="px-5 md:px-10 pb-20 md:pb-28">

  <div className="mb-10">

    <p className="text-[10px] tracking-[0.25em] uppercase text-black/50 mb-3">
      Explore
    </p>

    <h2 className="text-3xl md:text-4xl font-light tracking-tight">
      Shop by Category
    </h2>

  </div>


  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

    {/* MEN */}

    <CategoryCard
      image={Men}
      title="Men"
      description="The Menswear Edit"
    />


    {/* SHIRTS */}

    <CategoryCard
      image={shirt}
      title="Shirts"
      description="Refined Everyday Shirts"
    />


    {/* BOTTOM WEAR */}

    <CategoryCard
      image={bottomwear}
      title="Bottom Wear"
      description="Trousers & Everyday Bottoms"
    />


    {/* ACCESSORIES */}

    <CategoryCard
      image={shoee}
      title="Shoes"
      description="Step Up Your Style"
    />

  </div>

</section>


      {/* =====================================================
          OTHER SECTIONS
      ====================================================== */}

      <EditorialSection />

      <BrandStory />

      <FeaturedCollection />

      <Newsletter />

      {/* <Footer /> */}

    </main>
  );
}

export default Home;