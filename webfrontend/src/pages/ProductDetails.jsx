import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import API from "../services/api";
import ProductCard from "../components/ProductCard";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);

  // Related products
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");

  // Product image
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isImageHovered, setIsImageHovered] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Notification
  const [notification, setNotification] = useState({
    show: false,
    type: "",
    message: "",
  });

  /* =====================================================
     FETCH PRODUCT + RELATED PRODUCTS
  ====================================================== */

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setRelatedLoading(true);

        // ============================================
        // FETCH CURRENT PRODUCT
        // ============================================

        const response = await API.get(
          `/api/products/${id}`
        );

        const productData = response.data;

        setProduct(productData);

        // Reset product selections when opening
        // another product
        setQuantity(1);
        setSelectedSize("");
        setCurrentImageIndex(0);

        // ============================================
        // FETCH RELATED PRODUCTS
        // ============================================

        try {
          const relatedResponse = await API.get(
            `/api/products/related/${id}`
          );

          setRelatedProducts(
            relatedResponse.data || []
          );
        } catch (relatedError) {
          console.error(
            "Fetch Related Products Error:",
            relatedError
          );

          setRelatedProducts([]);
        }

      } catch (error) {
        console.error(
          "Fetch Product Error:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Unable to load product."
        );

        setProduct(null);
        setRelatedProducts([]);

      } finally {
        setLoading(false);
        setRelatedLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  /* =====================================================
     SHOW NOTIFICATION
  ====================================================== */

  const showNotification = (type, message) => {
    setNotification({
      show: true,
      type,
      message,
    });

    setTimeout(() => {
      setNotification({
        show: false,
        type: "",
        message: "",
      });
    }, 3000);
  };

  /* =====================================================
     CLOSE NOTIFICATION
  ====================================================== */

  const closeNotification = () => {
    setNotification({
      show: false,
      type: "",
      message: "",
    });
  };

  /* =====================================================
     GO TO CART
  ====================================================== */

  const handleNotificationClick = () => {
    if (notification.type === "success") {
      closeNotification();
      navigate("/cart");
    }
  };

  /* =====================================================
     ADD TO CART
  ====================================================== */

  const handleAddToCart = async () => {
    if (
      product.sizes?.length > 0 &&
      !selectedSize
    ) {
      showNotification(
        "error",
        "Please select a size."
      );

      return;
    }

    const result = await addToCart({
      ...product,
      image: product.images?.[0] || "",
      size: selectedSize,
      quantity,
    });

    if (result?.success) {
      showNotification(
        "success",
        "Added to bag successfully."
      );
    }
  };

  /* =====================================================
     NEXT IMAGE
  ====================================================== */

  const handleNextImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      !product?.images ||
      product.images.length <= 1
    ) {
      return;
    }

    setCurrentImageIndex((current) => {
      return (
        (current + 1) %
        product.images.length
      );
    });
  };

  /* =====================================================
     PREVIOUS IMAGE
  ====================================================== */

  const handlePreviousImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      !product?.images ||
      product.images.length <= 1
    ) {
      return;
    }

    setCurrentImageIndex((current) => {
      return current === 0
        ? product.images.length - 1
        : current - 1;
    });
  };

  /* =====================================================
     MOUSE LEAVE IMAGE
  ====================================================== */

  const handleImageMouseLeave = () => {
    setIsImageHovered(false);

    // Return to first image
    setCurrentImageIndex(0);
  };

  /* =====================================================
     QUANTITY
  ====================================================== */

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(1, current - 1)
    );
  };

  const increaseQuantity = () => {
    setQuantity((current) => {
      if (
        product?.stock &&
        current >= product.stock
      ) {
        return current;
      }

      return current + 1;
    });
  };

  /* =====================================================
     LOADING
  ====================================================== */

  if (loading) {
    return (
      <main className="bg-[#f8f7f4] min-h-screen flex items-center justify-center">
        <p className="text-[10px] tracking-[0.3em] uppercase text-black/40">
          Loading Product...
        </p>
      </main>
    );
  }

  /* =====================================================
     ERROR
  ====================================================== */

  if (error || !product) {
    return (
      <main className="bg-[#f8f7f4] min-h-screen flex items-center justify-center px-5">
        <div className="text-center">

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            Product
          </p>

          <h1 className="text-2xl font-light">
            {error || "Product not found."}
          </h1>

        </div>
      </main>
    );
  }

  const currentImage =
    product.images?.[currentImageIndex];

  const hasMultipleImages =
    product.images?.length > 1;

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      {/* =====================================================
          NOTIFICATION
      ====================================================== */}

      {notification.show && (
        <div className="fixed top-6 right-6 z-[100]">

          <div
            onClick={handleNotificationClick}
            className={`
              min-w-[300px]
              max-w-[380px]
              bg-white
              border
              border-black/10
              shadow-[0_15px_45px_rgba(0,0,0,0.12)]
              px-5
              py-4
              flex
              items-center
              gap-4
              animate-[slideIn_0.35s_ease-out]

              ${
                notification.type === "success"
                  ? "cursor-pointer hover:shadow-[0_18px_50px_rgba(0,0,0,0.16)] transition-shadow"
                  : ""
              }
            `}
          >

            {/* ICON */}

            <div
              className={`
                w-9
                h-9
                shrink-0
                flex
                items-center
                justify-center

                ${
                  notification.type === "success"
                    ? "bg-black text-white"
                    : "border border-black/15 text-black"
                }
              `}
            >
              {notification.type === "success" ? (
                <Check
                  size={16}
                  strokeWidth={1.5}
                />
              ) : (
                <X
                  size={16}
                  strokeWidth={1.5}
                />
              )}
            </div>

            {/* MESSAGE */}

            <div className="flex-1">

              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-1">
                {notification.type === "success"
                  ? "REIGN"
                  : "Attention"}
              </p>

              <p className="text-xs tracking-[0.02em]">
                {notification.message}
              </p>

              {notification.type === "success" && (
                <p className="text-[9px] tracking-[0.15em] uppercase mt-2 text-black/40">
                  Click to view bag
                </p>
              )}

            </div>

            {/* CLOSE */}

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                closeNotification();
              }}
              className="
                text-black/30
                hover:text-black
                transition
                shrink-0
              "
            >
              <X
                size={14}
                strokeWidth={1.5}
              />
            </button>

          </div>

        </div>
      )}

      {/* =====================================================
          PRODUCT SECTION
      ====================================================== */}

      <section className="px-5 md:px-10 lg:px-14 py-8 md:py-12">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 max-w-[1500px] mx-auto">

          {/* =================================================
              PRODUCT IMAGE
          ================================================== */}

          <div className="flex justify-center">

            <div
              className="
                relative
                w-full
                max-w-[450px]
                h-[650px]
                bg-[#eeeeeb]
                overflow-hidden
              "
              onMouseEnter={() =>
                setIsImageHovered(true)
              }
              onMouseLeave={
                handleImageMouseLeave
              }
            >

              {/* IMAGE */}

              {currentImage ? (
                <img
                  key={currentImage}
                  src={currentImage}
                  alt={product.name}
                  className="
                    w-full
                    h-full
                    object-cover
                    transition-opacity
                    duration-700
                    ease-out
                  "
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">

                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/30">
                    No Image
                  </p>

                </div>
              )}

              {/* =================================================
                  LEFT ARROW
              ================================================== */}

              {hasMultipleImages && (
                <button
                  type="button"
                  onClick={handlePreviousImage}
                  aria-label="Previous image"
                  className={`
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    z-20
                    text-black
                    transition-all
                    duration-300

                    ${
                      isImageHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2 pointer-events-none"
                    }

                    hover:scale-110
                  `}
                >
                  <ChevronLeft
                    size={24}
                    strokeWidth={1.2}
                  />
                </button>
              )}

              {/* =================================================
                  RIGHT ARROW
              ================================================== */}

              {hasMultipleImages && (
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next image"
                  className={`
                    absolute
                    right-4
                    top-1/2
                    -translate-y-1/2
                    z-20
                    text-black
                    transition-all
                    duration-300

                    ${
                      isImageHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 translate-x-2 pointer-events-none"
                    }

                    hover:scale-110
                  `}
                >
                  <ChevronRight
                    size={24}
                    strokeWidth={1.2}
                  />
                </button>
              )}

              {/* =================================================
                  IMAGE COUNTER
              ================================================== */}

              {hasMultipleImages &&
                isImageHovered && (
                  <div
                    className="
                      absolute
                      bottom-4
                      left-1/2
                      -translate-x-1/2
                      text-black
                      text-[9px]
                      tracking-[0.15em]
                      z-20
                    "
                  >
                    {currentImageIndex + 1} /{" "}
                    {product.images.length}
                  </div>
                )}

            </div>

          </div>

          {/* =================================================
              PRODUCT INFORMATION
          ================================================== */}

          <div className="flex items-center">

            <div className="w-full max-w-xl">

              {/* CATEGORY */}

              <p className="text-[10px] tracking-[0.25em] uppercase text-black/50 mb-4">
                {product.category}
              </p>

              {/* NAME + WISHLIST */}

              <div className="flex items-start justify-between gap-6 mb-5">

                <h1 className="text-3xl md:text-5xl font-light tracking-[-0.03em] leading-tight">
                  {product.name}
                </h1>

                <button
                  type="button"
                  className="
                    w-11
                    h-11
                    border
                    border-black/10
                    rounded-full
                    flex
                    items-center
                    justify-center
                    shrink-0
                    hover:bg-black
                    hover:text-white
                    transition
                  "
                >
                  <Heart
                    size={18}
                    strokeWidth={1.5}
                  />
                </button>

              </div>

              {/* PRICE */}

              <div className="flex items-center gap-4 mb-8">

                <p className="text-lg">
                  ₹
                  {product.price?.toLocaleString(
                    "en-IN"
                  )}
                </p>

                {product.oldPrice && (
                  <p className="text-sm text-black/30 line-through">
                    ₹
                    {product.oldPrice?.toLocaleString(
                      "en-IN"
                    )}
                  </p>
                )}

              </div>

              {/* DESCRIPTION */}

              <div className="border-t border-black/10 pt-7 mb-8">

                <p className="text-sm text-black/60 leading-7">
                  {product.description}
                </p>

              </div>

              {/* =================================================
                  SIZE
              ================================================== */}

              {product.sizes?.length > 0 && (
                <div className="mb-8">

                  <div className="flex justify-between items-center mb-4">

                    <p className="text-[10px] tracking-[0.2em] uppercase">
                      Select Size
                    </p>

                    <button
                      type="button"
                      className="text-[10px] tracking-[0.15em] uppercase underline underline-offset-4"
                    >
                      Size Guide
                    </button>

                  </div>

                  <div className="border border-black/20 flex w-full">

                    {product.sizes.map(
                      (size, index) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() =>
                            setSelectedSize(size)
                          }
                          className={`
                            flex-1
                            h-14
                            text-xs
                            tracking-[0.08em]
                            transition

                            ${
                              index !==
                              product.sizes.length - 1
                                ? "border-r border-black/15"
                                : ""
                            }

                            ${
                              selectedSize === size
                                ? "bg-black text-white"
                                : "text-black hover:bg-black/[0.04]"
                            }
                          `}
                        >
                          {size}
                        </button>
                      )
                    )}

                  </div>

                </div>
              )}

              {/* =================================================
                  COLORS
              ================================================== */}

              {product.colors?.length > 0 && (
                <div className="mb-8">

                  <p className="text-[10px] tracking-[0.2em] uppercase mb-4">
                    Available Colors
                  </p>

                  <div className="flex flex-wrap gap-2">

                    {product.colors.map(
                      (color) => (
                        <span
                          key={color}
                          className="
                            border
                            border-black/15
                            px-4
                            py-3
                            text-xs
                            hover:border-black
                            transition
                          "
                        >
                          {color}
                        </span>
                      )
                    )}

                  </div>

                </div>
              )}

              {/* =================================================
                  QUANTITY
              ================================================== */}

              <div className="mb-8">

                <div className="flex items-center justify-between mb-4">

                  <p className="text-[10px] tracking-[0.2em] uppercase">
                    Quantity
                  </p>

                  {product.stock <= 5 &&
                    product.stock > 0 && (
                      <p className="text-[9px] tracking-[0.15em] uppercase text-black/40">
                        Only {product.stock} left
                      </p>
                    )}

                </div>

                <div className="flex items-center border border-black/20 w-fit">

                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    className="
                      w-12
                      h-12
                      flex
                      items-center
                      justify-center
                      hover:bg-black/5
                      transition
                    "
                  >
                    <Minus
                      size={15}
                      strokeWidth={1.5}
                    />
                  </button>

                  <span className="w-12 text-center text-sm">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={
                      product.stock > 0 &&
                      quantity >= product.stock
                    }
                    className="
                      w-12
                      h-12
                      flex
                      items-center
                      justify-center
                      hover:bg-black/5
                      disabled:opacity-30
                      transition
                    "
                  >
                    <Plus
                      size={15}
                      strokeWidth={1.5}
                    />
                  </button>

                </div>

              </div>

              {/* =================================================
                  ADD TO BAG
              ================================================== */}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={
                  !product.stock ||
                  product.stock <= 0
                }
                className="
                  w-full
                  bg-black
                  text-white
                  py-5
                  flex
                  items-center
                  justify-center
                  gap-3
                  text-[10px]
                  tracking-[0.2em]
                  uppercase
                  hover:bg-black/80
                  transition
                  disabled:bg-black/20
                  disabled:cursor-not-allowed
                "
              >

                <ShoppingBag
                  size={17}
                  strokeWidth={1.5}
                />

                {product.stock > 0
                  ? "Add to Bag"
                  : "Out of Stock"}

              </button>

              {/* PRODUCT ID */}

              <p className="text-[9px] text-black/30 tracking-[0.15em] uppercase mt-6">
                Product ID: {product._id}
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================================
          RELATED PRODUCTS
      ====================================================== */}

      {!relatedLoading &&
        relatedProducts.length > 0 && (
          <section className="px-5 md:px-10 lg:px-14 pb-24">

            <div className="max-w-[1500px] mx-auto">

              {/* SECTION HEADER */}

              <div className="border-t border-black/10 pt-10 mb-10">

                <div className="flex items-end justify-between gap-6">

                  <div>

                    <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-3">
                      Curated For You
                    </p>

                    <h2 className="text-2xl md:text-3xl font-light tracking-[-0.02em]">
                      You May Also Like
                    </h2>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/shop")
                    }
                    className="
                      hidden
                      md:block
                      text-[10px]
                      tracking-[0.18em]
                      uppercase
                      border-b
                      border-black
                      pb-1
                      hover:text-black/50
                      hover:border-black/30
                      transition
                    "
                  >
                    View All
                  </button>

                </div>

              </div>

              {/* RELATED PRODUCTS GRID */}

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

                {relatedProducts.map(
                  (relatedProduct) => (
                    <ProductCard
                      key={relatedProduct._id}
                      product={relatedProduct}
                    />
                  )
                )}

              </div>

              {/* MOBILE VIEW ALL */}

              <div className="mt-10 md:hidden">

                <button
                  type="button"
                  onClick={() =>
                    navigate("/shop")
                  }
                  className="
                    text-[10px]
                    tracking-[0.18em]
                    uppercase
                    border-b
                    border-black
                    pb-1
                  "
                >
                  View All Products
                </button>

              </div>

            </div>

          </section>
        )}

      {/* =====================================================
          CUSTOM ANIMATION
      ====================================================== */}

      <style>
        {`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateX(30px);
            }

            to {
              opacity: 1;
              transform: translateX(0);
            }
          }
        `}
      </style>

    </main>
  );
}

export default ProductDetails;