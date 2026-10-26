import { useEffect, useState } from "react";

import ProductCard from "../components/ProductCard";
import API from "../services/api";

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/api/products");

        setProducts(response.data);
      } catch (error) {
        console.error("Fetch Products Error:", error);

        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section className="px-6 md:px-10 pt-6 md:pt-8 pb-5">

        <div className="max-w-3xl">

          <p className="text-[12px] tracking-[0.3em] uppercase text-black/50">
            THE MEN COLLECTIONS
          </p>

        </div>

      </section>


      {/* =====================================================
          FILTER BAR
      ====================================================== */}

      <section className="px-5 md:px-10 pb-10">

        <div
          className="
            border-y
            border-black/10
            py-5
            flex
            items-center
            justify-between
          "
        >

          <div className="flex items-center gap-6">

            <button
              type="button"
              className="
                text-[10px]
                tracking-[0.2em]
                uppercase
              "
            >
              All
            </button>


            <button
              type="button"
              className="
                text-[10px]
                tracking-[0.2em]
                uppercase
                text-black/40
                hover:text-black
                transition
              "
            >
              Men
            </button>


            {/* <button
              type="button"
              className="
                text-[10px]
                tracking-[0.2em]
                uppercase
                text-black/40
                hover:text-black
                transition
              "
            >
              Women
            </button> */}


            <button
              type="button"
              className="
                hidden
                md:block
                text-[10px]
                tracking-[0.2em]
                uppercase
                text-black/40
                hover:text-black
                transition
              "
            >
              Shirts
            </button>


            <button
              type="button"
              className="
                hidden
                md:block
                text-[10px]
                tracking-[0.2em]
                uppercase
                text-black/40
                hover:text-black
                transition
              "
            >
              Bottoms
            </button>

          </div>


          <button
            type="button"
            className="
              text-[10px]
              tracking-[0.2em]
              uppercase
              text-black/50
              hover:text-black
              transition
            "
          >
            Filter + Sort
          </button>

        </div>

      </section>


      {/* =====================================================
          PRODUCTS
      ====================================================== */}

      <section className="px-5 md:px-10 pb-24">

        {/* =================================================
            LOADING
        ================================================== */}

        {loading && (
          <div
            className="
              grid
              grid-cols-2
              md:grid-cols-3
              lg:grid-cols-4
              gap-x-4
              md:gap-x-6
              gap-y-12
            "
          >

            {[1, 2, 3, 4, 5, 6, 7, 8].map(
              (item) => (

                <div key={item}>

                  <div
                    className="
                      aspect-[3/4]
                      bg-black/[0.04]
                      animate-pulse
                    "
                  />

                  <div className="pt-4 space-y-2">

                    <div
                      className="
                        h-3
                        bg-black/[0.04]
                        w-3/4
                        animate-pulse
                      "
                    />

                    <div
                      className="
                        h-3
                        bg-black/[0.04]
                        w-1/3
                        animate-pulse
                      "
                    />

                  </div>

                </div>

              )
            )}

          </div>
        )}


        {/* =================================================
            ERROR
        ================================================== */}

        {!loading && error && (
          <div
            className="
              min-h-[400px]
              flex
              items-center
              justify-center
            "
          >

            <p className="text-sm text-red-500">
              {error}
            </p>

          </div>
        )}


        {/* =================================================
            EMPTY
        ================================================== */}

        {!loading &&
          !error &&
          products.length === 0 && (

            <div
              className="
                min-h-[400px]
                flex
                items-center
                justify-center
              "
            >

              <p className="text-sm text-black/40">
                No products available.
              </p>

            </div>

          )}


        {/* =================================================
            PRODUCT GRID
        ================================================== */}

        {!loading &&
          !error &&
          products.length > 0 && (

            <div
              className="
                grid
                grid-cols-2
                md:grid-cols-3
                lg:grid-cols-4
                gap-x-4
                md:gap-x-6
                gap-y-12
              "
            >

              {products.map((product) => (

                <ProductCard
                  key={product._id}
                  product={product}
                />

              ))}

            </div>

          )}

      </section>

    </main>
  );
}

export default Shop;