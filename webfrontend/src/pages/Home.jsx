import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import CategoryCard from "../components/CategoryCard";
import EditorialSection from "../components/EditorialSection";
import BrandStory from "../components/BrandStory";
import FeaturedCollection from "../components/FeaturedCollection";
import Newsletter from "../components/Newsletter";
import Footer from "../components/Footer";
import Men from "../assets/Men.png"
import shirt from "../assets/shirt.png"
import bottomwear from "../assets/bottomwear.png"
import shoee from "../assets/shoee.png"

import API from "../services/api";
import homepage from "../assets/homepage.png";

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

        const response = await API.get("/api/products");

        // Backend already returns newest products first
        // We only show the latest 4 on the homepage.
        setProducts(response.data.slice(0, 4));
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
          HERO
      ====================================================== */}

      <section className="relative w-full h-[100dvh] min-h-[560px] overflow-hidden">

        <picture>
  {/* Laptop / desktop (768px and wider) */}
  <source
    media="(min-width: 768px)"
    srcSet="https://res.cloudinary.com/dffutsw2a/image/upload/Golden_Hour_Patio_Apparel_Display.png"
  />

  {/* Phone (default) */}
  <img
    src="https://res.cloudinary.com/dffutsw2a/image/upload/Moody_Floral_Tote_Editorial.png"
    alt="REIGN new collection"
    className="absolute inset-0 w-full h-full object-cover object-center"
  />
</picture>

        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/5 to-black/50" />

        <div className="absolute inset-0 flex items-end">

          <div className="text-white w-full px-6 md:px-14 lg:px-20 pb-12 md:pb-16">

            {/* <p className="text-[10px] md:text-xs tracking-[0.35em] uppercase mb-4">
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
            </p> */}

            {/* <Link
              to="/shop"
              className="inline-block bg-white text-black px-8 py-4 text-[10px] tracking-[0.22em] uppercase hover:bg-black hover:text-white transition-all duration-300"
            >
              Shop Collection
            </Link> */}

          </div>

        </div>

      </section>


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