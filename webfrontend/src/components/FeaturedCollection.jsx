import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import ProductCard from "./ProductCard";
import { optimize } from "../utils/optimizeImage";
function FeaturedCollection() {
  const navigate = useNavigate();

  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        const response = await API.get("/api/products/bestsellers");

        setBestSellers(response.data || []);
      } catch (error) {
        console.error("Fetch Best Sellers Error:", error);
        setBestSellers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBestSellers();
  }, []);

  if (loading) {
    return (
      <section className="px-5 md:px-10 pb-20 md:pb-28">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-[10px] tracking-[0.25em] uppercase text-black/50 mb-3">
              The Collection
            </p>

            <h2 className="text-3xl md:text-4xl font-light tracking-tight">
              Best Sellers
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="aspect-[3/4] bg-black/5 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (bestSellers.length === 0) {
    return null;
  }

  const mainProduct = bestSellers[0];
  const smallerProducts = bestSellers.slice(1, 3);

  return (
    <section className="px-5 md:px-10 pb-20 md:pb-28">
      {/* Section Header */}
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-[10px] tracking-[0.25em] uppercase text-black/50 mb-3">
            The Collection
          </p>

          <h2 className="text-3xl md:text-4xl font-light tracking-tight">
            Best Sellers
          </h2>
        </div>

        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="hidden md:block text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1 hover:opacity-50 transition"
        >
          Explore Collection
        </button>
      </div>

      {/* Best Seller Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Best Seller */}
        <div className="group">
          <button
            type="button"
            onClick={() => navigate(`/product/${mainProduct._id}`)}
            className="block w-full text-left"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-[#e9e8e4]">
              <img
                src={optimize(mainProduct.images?.[0], 700)}
                alt={mainProduct.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Best Seller Badge */}
              <span className="absolute top-5 left-5 bg-white px-3 py-1.5 text-[9px] tracking-[0.15em] uppercase">
                Best Seller
              </span>

              {/* View Product */}
              <span className="absolute bottom-0 left-0 right-0 bg-black text-white py-4 text-center text-[10px] tracking-[0.2em] uppercase translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                View Product
              </span>
            </div>
          </button>

          {/* Product Info */}
          <div className="pt-4">
            <p className="text-[9px] text-black/50 tracking-[0.15em] uppercase mb-1.5">
              {mainProduct.category}
            </p>

            <div className="flex justify-between gap-4">
              <h3 className="text-sm font-normal">
                {mainProduct.name}
              </h3>

              <div className="flex items-center gap-2">
                {mainProduct.oldPrice && (
                  <span className="text-xs text-black/35 line-through">
                    ₹{mainProduct.oldPrice.toLocaleString("en-IN")}
                  </span>
                )}

                <span className="text-sm whitespace-nowrap">
                  ₹{mainProduct.price.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Smaller Best Sellers */}
        <div className="grid grid-cols-2 gap-4">
          {smallerProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
            />
          ))}
        </div>
      </div>

      {/* Mobile Explore Button */}
      <div className="flex justify-center mt-12 md:hidden">
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1"
        >
          Explore Collection
        </button>
      </div>
    </section>
  );
}

export default FeaturedCollection;