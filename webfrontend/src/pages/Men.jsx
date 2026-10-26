import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import API from "../services/api";

function Men() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const categories = [
    "ALL",
    "SHIRTS",
    "T-SHIRTS",
    "TROUSERS",
    "OUTERWEAR",
  ];

  /* =====================================================
     FETCH MEN'S PRODUCTS
  ====================================================== */

  useEffect(() => {
    const fetchMenProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/api/products/men");

        setProducts(response.data);
      } catch (error) {
        console.error("Fetch Men's Products Error:", error);

        setError("Unable to load men's products.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenProducts();
  }, []);

  /* =====================================================
     FILTER PRODUCTS
  ====================================================== */

  const filteredProducts =
    activeCategory === "ALL"
      ? products
      : products.filter(
          (product) =>
            product.category?.toLowerCase() ===
            activeCategory.toLowerCase()
        );

  /* =====================================================
     CATEGORY CLICK
  ====================================================== */

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
  };

  /* =====================================================
     ACCESSORIES
  ====================================================== */

  const handleAccessoriesClick = () => {
    navigate("/accessories");
  };

  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#111111]">

      {/* =================================================
          PAGE HEADER
      ================================================== */}

      <section className="px-6 md:px-10 pt-6 md:pt-8 pb-5">

        <div className="max-w-3xl">

          <p className="text-[12px] tracking-[0.3em] uppercase text-black/50">
            THE MEN COLLECTIONS
          </p>

        </div>

      </section>


      {/* =================================================
          CATEGORY NAVIGATION
      ================================================== */}

      <section className="px-6 md:px-10 pb-10">

        <div className="border-y border-black/10 py-5">

          <div className="flex items-center gap-8 overflow-x-auto whitespace-nowrap">

            {/* ALL */}

            <button
              type="button"
              onClick={() =>
                handleCategoryClick("ALL")
              }
              className={`
                text-[10px]
                tracking-[0.2em]
                uppercase
                transition
                ${
                  activeCategory === "ALL"
                    ? "text-black"
                    : "text-black/35 hover:text-black"
                }
              `}
            >
              All
            </button>


            {/* SHIRTS */}

            <button
              type="button"
              onClick={() =>
                handleCategoryClick("SHIRTS")
              }
              className={`
                text-[10px]
                tracking-[0.2em]
                uppercase
                transition
                ${
                  activeCategory === "SHIRTS"
                    ? "text-black"
                    : "text-black/35 hover:text-black"
                }
              `}
            >
              Shirts
            </button>


            {/* T-SHIRTS */}

            <button
              type="button"
              onClick={() =>
                handleCategoryClick("T-Shirts")
              }
              className={`
                text-[10px]
                tracking-[0.2em]
                uppercase
                transition
                ${
                  activeCategory === "T-Shirts"
                    ? "text-black"
                    : "text-black/35 hover:text-black"
                }
              `}
            >
              T-Shirts
            </button>


            {/* TROUSERS */}

            <button
              type="button"
              onClick={() =>
                handleCategoryClick("TROUSERS")
              }
              className={`
                text-[10px]
                tracking-[0.2em]
                uppercase
                transition
                ${
                  activeCategory === "TROUSERS"
                    ? "text-black"
                    : "text-black/35 hover:text-black"
                }
              `}
            >
              Trousers
            </button>


            {/* OUTERWEAR */}

            <button
              type="button"
              onClick={() =>
                handleCategoryClick("OUTERWEAR")
              }
              className={`
                text-[10px]
                tracking-[0.2em]
                uppercase
                transition
                ${
                  activeCategory === "OUTERWEAR"
                    ? "text-black"
                    : "text-black/35 hover:text-black"
                }
              `}
            >
              Outerwear
            </button>


            {/* ACCESSORIES */}

            <button
              type="button"
              onClick={handleAccessoriesClick}
              className="
                text-[10px]
                tracking-[0.2em]
                uppercase
                text-black/35
                hover:text-black
                transition
              "
            >
              Accessories
            </button>

          </div>

        </div>

      </section>


      {/* =================================================
          PRODUCT SECTION
      ================================================== */}

      <section className="px-6 md:px-10 pb-24">

        {/* =================================================
            PRODUCT COUNT
        ================================================== */}

        {!loading && !error && (
          <div className="mb-8">

            <p className="text-[10px] tracking-[0.2em] uppercase text-black/40">

              {filteredProducts.length}{" "}

              {filteredProducts.length === 1
                ? "Product"
                : "Products"}

            </p>

          </div>
        )}


        {/* =================================================
            LOADING
        ================================================== */}

        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-12">

            {[1, 2, 3, 4, 5, 6, 7, 8].map(
              (item) => (
                <div key={item}>

                  <div className="aspect-[3/4] bg-black/5 animate-pulse" />

                  <div className="h-3 w-2/3 bg-black/5 mt-4 animate-pulse" />

                  <div className="h-3 w-1/3 bg-black/5 mt-3 animate-pulse" />

                </div>
              )
            )}

          </div>
        )}


        {/* =================================================
            ERROR
        ================================================== */}

        {!loading && error && (
          <div className="min-h-[400px] flex items-center justify-center">

            <p className="text-sm text-red-500">
              {error}
            </p>

          </div>
        )}


        {/* =================================================
            NO PRODUCTS
        ================================================== */}

        {!loading &&
          !error &&
          filteredProducts.length === 0 && (

            <div className="min-h-[400px] flex flex-col items-center justify-center text-center">

              <p className="text-xl font-light">
                No products found.
              </p>

              <p className="text-sm text-black/40 mt-3">
                There are no products in this category yet.
              </p>

              <button
                type="button"
                onClick={() =>
                  setActiveCategory("ALL")
                }
                className="mt-6 px-7 py-4 bg-black text-white text-[10px] tracking-[0.15em] uppercase"
              >
                View All Products
              </button>

            </div>
          )}


        {/* =================================================
            PRODUCT GRID
        ================================================== */}

        {!loading &&
          !error &&
          filteredProducts.length > 0 && (

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-12">

              {filteredProducts.map(
                (product) => (

                  <ProductCard
  key={product._id}
  product={product}
/>

                )
              )}

            </div>
          )}

      </section>

    </main>
  );
}

export default Men;