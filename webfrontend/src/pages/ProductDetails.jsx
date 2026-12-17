import { preview, loadProduct, related } from "../services/catalog";
import { Fragment, useEffect, useRef, useState } from "react";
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
  BadgeCheck,
  Truck,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import API from "../services/api";
import ProductCard from "../components/ProductCard";
import { optimize } from "../utils/optimizeImage";

/* =====================================================
   PAYMENT LOGOS
====================================================== */

const PhonePeLogo = () => (
  <div className="flex items-center gap-1.5">
    <div className="w-[22px] h-[22px] rounded-full bg-[#5F259F] text-white flex items-center justify-center text-[11px] font-bold leading-none">
      पे
    </div>
    <span className="text-[13px] font-bold text-[#5F259F] tracking-tight">
      PhonePe
    </span>
  </div>
);

const PaytmLogo = () => (
  <span className="text-[19px] font-extrabold tracking-tight leading-none">
    <span className="text-[#002E6E]">Pay</span>
    <span className="text-[#00BAF2]">tm</span>
  </span>
);

const GooglePayLogo = () => (
  <div className="flex items-center gap-1">
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
    <span className="text-[13px] font-medium text-[#5F6368] whitespace-nowrap tracking-tight">
      Google Pay
    </span>
  </div>
);

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();
  const { logout } = useAuth();
  const [buying, setBuying] = useState(false);
  const submitting = useRef(false);

  const signInForProduct = () => {
    try {
      sessionStorage.setItem("reign:selection:" + id, JSON.stringify({
        selectedSize, quantity, saved: Date.now(),
      }));
    } catch { /* Storage can be disabled. Login still works. */ }
    navigate("/login", { state: { from: { pathname: "/product/" + id } } });
  };

  const [initial] = useState(() => preview(id));
  const [product, setProduct] = useState(initial);

  // Related products
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  // Product options
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Product image
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isImageHovered, setIsImageHovered] = useState(false);

  // Swipe (touch) tracking
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const isHorizontalSwipe = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Page state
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
    let active = true;
    setRelatedLoading(true);
    setRelatedProducts([]);
    setError("");
    loadProduct(id).then(productData => {
        if (!active) return;
        setProduct(productData);
        // Reset selections
        let saved;
        try {
          saved = JSON.parse(sessionStorage.getItem("reign:selection:" + id));
        } catch { /* Use default selections. */ }
        const recent = saved && Date.now() - saved.saved < 15 * 60 * 1000;
        setQuantity(recent && Number.isInteger(saved.quantity) && saved.quantity > 0
          ? Math.min(saved.quantity, productData.stock || 1) : 1);
        setSelectedSize(recent && productData.sizes?.includes(saved.selectedSize)
          ? saved.selectedSize : "");
        setShowFullDescription(false);
        setLoading(false);
        // Recommendations must never gate the product or its controls.
        related(id).then(rows => {
          if (active && Array.isArray(rows)) setRelatedProducts(rows);
        }).catch(() => {}).finally(() => {
          if (active) setRelatedLoading(false);
        });
    }).catch(error => {
      if (!active) return;
      setError(error.response?.data?.message || "Unable to load product.");
      setProduct(null);
      setLoading(false);
      setRelatedLoading(false);
    });
    return () => { active = false; };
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
     CREATE CART ITEM
  ====================================================== */

  const getCartItem = () => {
    return {
      ...product,
      image: product.images?.[0] || "",
      size: selectedSize,
      quantity,
    };
  };

  /* =====================================================
     VALIDATE PRODUCT
  ====================================================== */

  const validateProduct = () => {
    if (loading) return false;
    if (!product?.stock || product.stock <= 0) {
      showNotification("error", "This product is currently out of stock.");
      return false;
    }

    if (product.sizes?.length > 0 && !selectedSize) {
      showNotification("error", "Please select a size.");
      return false;
    }

    return true;
  };

  /* =====================================================
     ADD TO BAG
  ====================================================== */

  const handleAddToCart = async () => {
    if (submitting.current || !validateProduct()) return;
    submitting.current = true;
    setBuying(true);
    try {
      const result = await addToCart(getCartItem());
      if (result?.loginRequired) return signInForProduct();
      if (!result?.success) return;
      try { sessionStorage.removeItem("reign:selection:" + id); } catch { /* optional */ }
      showNotification("success", "Added to bag successfully.");
    } catch {
      showNotification("error", "Unable to continue. Please try again.");
    } finally {
      submitting.current = false;
      setBuying(false);
    }
  };

  const handleBuyNow = async () => {
    if (submitting.current || !validateProduct()) return;
    if (!localStorage.getItem("token")) return signInForProduct();
    submitting.current = true;
    setBuying(true);
    try {
      const item = { id, size: selectedSize, quantity, price: Number(product.price),
        name: product.name, image: product.images?.[0] || "" };
      const purchaseId = crypto.randomUUID();
      let delivery = null;
      try {
        const { data } = await API.get("/api/orders/live/delivery", { timeout: 4000 });
        const address = data?.shippingAddress;
        if (address && window.confirm(
          "Deliver to " + address.address + ", " + address.city + " " + address.pinCode +
          "?\nOK opens Razorpay for ₹" + (item.price * quantity).toLocaleString("en-IN") +
          ". Cancel lets you edit delivery details."
        )) {
          delivery = { email: data.email, phone: data.phone, ...address };
        }
      } catch (error) {
        if (error.response?.status === 401) {
          logout();
          return signInForProduct();
        }
      }
      navigate("/checkout", { state: { item, purchaseId, delivery } });
    } catch {
      showNotification("error", "Could not start checkout. Use HTTPS or localhost.");
    } finally {
      submitting.current = false;
      setBuying(false);
    }
  };

  /* =====================================================
     NEXT / PREVIOUS IMAGE
  ====================================================== */

  const handleNextImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!product?.images || product.images.length <= 1) {
      return;
    }

    setCurrentImageIndex((current) =>
      Math.min(current + 1, product.images.length - 1)
    );
  };

  const handlePreviousImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!product?.images || product.images.length <= 1) {
      return;
    }

    setCurrentImageIndex((current) => Math.max(current - 1, 0));
  };

  /* =====================================================
     SWIPE (TOUCH) SUPPORT - image follows the finger
  ====================================================== */

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
    touchStartY.current = event.touches[0].clientY;
    isHorizontalSwipe.current = false;
  };

  const handleTouchMove = (event) => {
    if (touchStartX.current === null) return;
    if (!product?.images || product.images.length <= 1) return;

    const diffX = event.touches[0].clientX - touchStartX.current;
    const diffY = event.touches[0].clientY - touchStartY.current;

    // Decide once whether this is a sideways swipe or a vertical scroll
    if (!isHorizontalSwipe.current) {
      if (Math.abs(diffX) > 8 && Math.abs(diffX) > Math.abs(diffY)) {
        isHorizontalSwipe.current = true;
        setIsDragging(true);
      } else {
        return;
      }
    }

    // Resist dragging past the first / last image
    const atStart = currentImageIndex === 0 && diffX > 0;
    const atEnd =
      currentImageIndex === product.images.length - 1 && diffX < 0;

    setDragOffset(atStart || atEnd ? diffX * 0.3 : diffX);
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;

    const swiped = isHorizontalSwipe.current;
    const offset = dragOffset;

    touchStartX.current = null;
    touchStartY.current = null;
    isHorizontalSwipe.current = false;

    setIsDragging(false);
    setDragOffset(0);

    if (!swiped || !product?.images) return;

    // Move to the next / previous image if the swipe was long enough
    if (offset < -50) {
      setCurrentImageIndex((current) =>
        Math.min(current + 1, product.images.length - 1)
      );
    } else if (offset > 50) {
      setCurrentImageIndex((current) => Math.max(current - 1, 0));
    }
  };

  /* =====================================================
     MOUSE LEAVE IMAGE
  ====================================================== */

  const handleImageMouseLeave = () => {
    setIsImageHovered(false);
  };

  /* =====================================================
     QUANTITY
  ====================================================== */

  const decreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const increaseQuantity = () => {
    setQuantity((current) => {
      if (product?.stock && current >= product.stock) {
        return current;
      }

      return current + 1;
    });
  };

  /* =====================================================
     LOADING
  ====================================================== */

  if (loading && !product) {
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

  const hasMultipleImages = product.images?.length > 1;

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
                <Check size={16} strokeWidth={1.5} />
              ) : (
                <X size={16} strokeWidth={1.5} />
              )}
            </div>

            {/* MESSAGE */}

            <div className="flex-1">
              <p className="text-[9px] tracking-[0.2em] uppercase text-black/40 mb-1">
                {notification.type === "success" ? "REIGN" : "Attention"}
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
              className="text-black/30 hover:text-black transition shrink-0"
            >
              <X size={14} strokeWidth={1.5} />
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
              PRODUCT IMAGE + THUMBNAILS
          ================================================== */}

          <div className="flex flex-col items-center">
            {/* MAIN IMAGE (swipe enabled) */}

            <div
              className="
                relative
                w-full
                max-w-[450px]
                aspect-[3/5]
                md:aspect-auto
                md:h-[560px]
                lg:h-[650px]
                bg-[#eeeeeb]
                overflow-hidden
              "
              style={{ touchAction: "pan-y" }}
              onMouseEnter={() => setIsImageHovered(true)}
              onMouseLeave={handleImageMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onTouchCancel={handleTouchEnd}
            >
              {product.images?.length > 0 ? (
                <div
                  className="flex h-full w-full"
                  style={{
                    transform: `translate3d(calc(${
                      -currentImageIndex * 100
                    }% + ${dragOffset}px), 0, 0)`,
                    transition: isDragging
                      ? "none"
                      : "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                    willChange: "transform",
                  }}
                >
                  {product.images.map((img, index) => (
                    <div
                      key={img + index}
                      className="h-full w-full shrink-0 grow-0 basis-full bg-[#eeeeeb]"
                    >
                      <img
                        src={optimize(img, 900)}
                        fetchPriority={index === currentImageIndex ? "high" : "low"}
                        style={index === 0 && initial?.images?.[0] === img ? {
                          backgroundImage: "url(" + JSON.stringify(optimize(img, 500)) + ")",
                          backgroundSize: "cover", backgroundPosition: "center"
                        } : undefined}
                        alt={index === 0 ? product.name : ""}
                        draggable={false}
                        loading={
                          index === currentImageIndex
                            ? "eager"
                            : "lazy"
                        }
                        decoding="async"
                        className="w-full h-full object-cover select-none"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/30">
                    No Image
                  </p>
                </div>
              )}

              {/* LEFT ARROW (desktop hover) */}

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
                    hover:scale-110

                    ${
                      isImageHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2 pointer-events-none"
                    }
                  `}
                >
                  <ChevronLeft size={24} strokeWidth={1.2} />
                </button>
              )}

              {/* RIGHT ARROW (desktop hover) */}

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
                    hover:scale-110

                    ${
                      isImageHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 translate-x-2 pointer-events-none"
                    }
                  `}
                >
                  <ChevronRight size={24} strokeWidth={1.2} />
                </button>
              )}

              {/* IMAGE COUNTER */}

              {hasMultipleImages && isImageHovered && (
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
                  {currentImageIndex + 1} / {product.images.length}
                </div>
              )}
            </div>

            {/* THUMBNAILS */}

            {hasMultipleImages && (
              <div className="w-full max-w-[450px] mt-3 flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, index) => (
                  <button
                    key={img + index}
                    type="button"
                    onClick={() => setCurrentImageIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    className={`
                      flex-1
                      min-w-[64px]
                      aspect-[3/4]
                      overflow-hidden
                      bg-[#eeeeeb]
                      rounded-md
                      border
                      transition

                      ${
                        currentImageIndex === index
                          ? "border-black border-2"
                          : "border-black/15 hover:border-black/40"
                      }
                    `}
                  >
                    <img
                      src={optimize(img, 150)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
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
                  <Heart size={18} strokeWidth={1.5} />
                </button>
              </div>

              {/* PRICE */}

              <div className="flex items-center gap-4 mb-8">
                <p className="text-lg">
                  ₹{product.price?.toLocaleString("en-IN")}
                </p>

                {product.oldPrice && (
                  <p className="text-sm text-black/30 line-through">
                    ₹{product.oldPrice?.toLocaleString("en-IN")}
                  </p>
                )}
              </div>

              {/* DESCRIPTION */}

              {product.description && (
                <div className="border-t border-black/10 pt-7 mb-8">
                  <p
                    className={`text-sm text-black/60 leading-7 ${
                      showFullDescription ? "" : "line-clamp-3"
                    }`}
                  >
                    {product.description}
                  </p>

                  {product.description.length > 120 && (
                    <button
                      type="button"
                      onClick={() => setShowFullDescription((prev) => !prev)}
                      className="mt-3 text-[10px] tracking-[0.15em] uppercase underline underline-offset-4 hover:text-black/50 transition"
                    >
                      {showFullDescription ? "Read Less" : "Read More"}
                    </button>
                  )}
                </div>
              )}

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
                      className="
                        text-[10px]
                        tracking-[0.15em]
                        uppercase
                        underline
                        underline-offset-4
                        hover:text-black/50
                        transition
                      "
                    >
                      Size Guide
                    </button>
                  </div>

                  <div className="border border-black/20 flex w-full">
                    {product.sizes.map((size, index) => (
                      <button
                        key={size}
                        type="button"
                        disabled={loading}
                        onClick={() => setSelectedSize(size)}
                        className={`
                          flex-1
                          h-14
                          text-xs
                          tracking-[0.08em]
                          transition

                          ${
                            index !== product.sizes.length - 1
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
                    ))}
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
                    {product.colors.map((color) => (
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
                    ))}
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

                  {product.stock <= 5 && product.stock > 0 && (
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
                    <Minus size={15} strokeWidth={1.5} />
                  </button>

                  <span className="w-12 text-center text-sm">{quantity}</span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={loading || (product.stock > 0 && quantity >= product.stock)}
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
                    <Plus size={15} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* =================================================
                  ADD TO BAG
              ================================================== */}

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={loading || buying || !product.stock || product.stock <= 0}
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
                <ShoppingBag size={17} strokeWidth={1.5} />

                {product.stock > 0 ? "Add to Bag" : "Out of Stock"}
              </button>

              {/* =================================================
                  BUY NOW
              ================================================== */}

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={loading || buying || !product.stock || product.stock <= 0}
                className="
                  w-full
                  mt-4
                  bg-transparent
                  text-black
                  border
                  border-black
                  py-5
                  flex
                  items-center
                  justify-center
                  text-[10px]
                  tracking-[0.2em]
                  uppercase
                  hover:bg-black
                  hover:text-white
                  transition
                  disabled:border-black/20
                  disabled:text-black/30
                  disabled:cursor-not-allowed
                "
              >
                {buying ? "Please wait…" : "Buy Now"}
              </button>

              {/* SECURE PAYMENT */}

              <div className="mt-7">
                <div className="flex items-center gap-4">
                  <div className="h-px bg-black/10 flex-1" />

                  <p className="text-[10px] tracking-[0.18em] uppercase text-black/40 whitespace-nowrap">
                    Secure Payment With
                  </p>

                  <div className="h-px bg-black/10 flex-1" />
                </div>

                <div className="flex items-center justify-center gap-3 mt-5">
                  <PhonePeLogo />
                  <div className="h-5 w-px bg-black/20" />
                  <PaytmLogo />
                  <div className="h-5 w-px bg-black/20" />
                  <GooglePayLogo />
                </div>
              </div>

              {/* TRUST FEATURES - 4 IN ONE LINE */}

              <div className="mt-7 py-6 border-y border-black/10">
                <div className="flex items-center justify-between">
                  {[
                    { icon: BadgeCheck, line1: "Premium", line2: "Quality" },
                    { icon: Truck, line1: "Fast", line2: "Delivery" },
                    { icon: PackageCheck, line1: "Easy", line2: "Returns" },
                    { icon: ShieldCheck, line1: "Verified", line2: "Store" },
                  ].map(({ icon: Icon, line1, line2 }, index) => (
                    <Fragment key={line1}>
                      {index !== 0 && (
                        <div className="h-10 w-px bg-black/15 shrink-0" />
                      )}

                      <div className="flex-1 flex flex-col items-center text-center px-1">
                        <Icon size={24} strokeWidth={1.4} />

                        <p className="mt-2 text-[8px] sm:text-[9px] tracking-[0.04em] uppercase leading-4">
                          {line1}
                          <br />
                          {line2}
                        </p>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>

              {/* PRODUCT ID */}

              <div className="mt-5">
                <p className="text-[9px] text-black/30 tracking-[0.15em] uppercase break-all">
                  Product ID: {product._id}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          RELATED PRODUCTS
      ====================================================== */}

      {!relatedLoading && relatedProducts.length > 0 && (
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
                  onClick={() => navigate("/shop")}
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
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct._id}
                  product={relatedProduct}
                />
              ))}
            </div>

            {/* MOBILE VIEW ALL */}

            <div className="mt-10 md:hidden">
              <button
                type="button"
                onClick={() => navigate("/shop")}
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
