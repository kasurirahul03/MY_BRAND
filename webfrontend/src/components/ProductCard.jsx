import { prepareProduct } from "../services/catalog";
import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { optimize } from "../utils/optimizeImage";

function ProductCard({ product }) {
  /* =====================================================
     PRODUCT DATA
  ====================================================== */

  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), [product]);

  const {
    _id,
    name,
    category,
    price,
    oldPrice,
    badge,
    images = [],
  } = product || {};


  /* =====================================================
     PRODUCT IMAGES
  ====================================================== */

  const productImages =
    Array.isArray(images) && images.length > 0
      ? images
      : [];

  const [currentImageIndex, setCurrentImageIndex] =
    useState(0);

  const [isHovered, setIsHovered] =
    useState(false);

  const hasMultipleImages =
    productImages.length > 1;

  const currentImage =
    productImages[currentImageIndex] || "";


  /* =====================================================
     NEXT IMAGE
  ====================================================== */

  const handleNextImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!hasMultipleImages) return;

    setCurrentImageIndex((currentIndex) => {
      if (
        currentIndex ===
        productImages.length - 1
      ) {
        return 0;
      }

      return currentIndex + 1;
    });
  };


  /* =====================================================
     PREVIOUS IMAGE
  ====================================================== */

  const handlePreviousImage = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!hasMultipleImages) return;

    setCurrentImageIndex((currentIndex) => {
      if (currentIndex === 0) {
        return productImages.length - 1;
      }

      return currentIndex - 1;
    });
  };


  /* =====================================================
     MOUSE ENTER
  ====================================================== */

  const handleMouseEnter = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => prepareProduct(product), 130);
    setIsHovered(true);
  };


  /* =====================================================
     MOUSE LEAVE
  ====================================================== */

  const handleMouseLeave = () => {
    clearTimeout(timer.current);
    setIsHovered(false);
    setCurrentImageIndex(0);
  };


  if (!product) return null;
  return (
    <Link
      to={`/product/${_id}`}
      onFocus={event => { if (event.target === event.currentTarget) prepareProduct(product); }}
      onPointerDown={event => {
        if (event.button === 0 && event.pointerType === "mouse" && !event.target.closest("button"))
          prepareProduct(product, true);
      }}
      onClick={event => {
        if (!event.defaultPrevented) prepareProduct(product, true);
      }}
      className="group block"
    >

      {/* =================================================
          IMAGE
      ================================================== */}

      <div
        className="
          relative
          aspect-[3/4]
          bg-[#eeeeeb]
          overflow-hidden
        "
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >

        {currentImage ? (
          <img
            src={optimize(currentImage, 500)}
            decoding="async"
            loading="lazy"
            alt={name || "Product"}
            className="
              w-full
              h-full
              object-cover
              transition-transform
              duration-700
              ease-out
              group-hover:scale-[1.02]
            "
          />
        ) : (
          <div
            className="
              w-full
              h-full
              flex
              items-center
              justify-center
            "
          >
            <span
              className="
                text-[9px]
                tracking-[0.2em]
                uppercase
                text-black/30
              "
            >
              REIGN
            </span>
          </div>
        )}


        {/* =================================================
            LEFT ARROW
        ================================================== */}

        {hasMultipleImages && (
          <button
            type="button"
            aria-label="Previous image"
            onClick={handlePreviousImage}
            className={`
              absolute
              left-3
              top-1/2
              -translate-y-1/2
              z-20
              p-1
              text-black
              transition-opacity
              duration-300
              ${
                isHovered
                  ? "opacity-100"
                  : "opacity-0 pointer-events-none"
              }
            `}
          >
            <ChevronLeft
              size={22}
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
            aria-label="Next image"
            onClick={handleNextImage}
            className={`
              absolute
              right-3
              top-1/2
              -translate-y-1/2
              z-20
              p-1
              text-black
              transition-opacity
              duration-300
              ${
                isHovered
                  ? "opacity-100"
                  : "opacity-0 pointer-events-none"
              }
            `}
          >
            <ChevronRight
              size={22}
              strokeWidth={1.2}
            />
          </button>
        )}


        {/* =================================================
            IMAGE COUNTER
        ================================================== */}

        {hasMultipleImages && isHovered && (
          <div
            className="
              absolute
              bottom-3
              left-1/2
              -translate-x-1/2
              z-20
              text-[8px]
              tracking-[0.15em]
              text-black/50
            "
          >
            {currentImageIndex + 1} /{" "}
            {productImages.length}
          </div>
        )}


        {/* =================================================
            BADGE
        ================================================== */}

        {badge && (
          <span
            className="
              absolute
              top-3
              left-3
              z-30
              bg-white
              px-3
              py-1.5
              text-[8px]
              tracking-[0.15em]
              uppercase
            "
          >
            {badge}
          </span>
        )}

      </div>


      {/* =================================================
          PRODUCT INFORMATION
      ================================================== */}

      <div className="pt-4">

        <div
          className="
            flex
            items-start
            justify-between
            gap-3
          "
        >

          {/* PRODUCT NAME */}

          <h2
            className="
              text-[11px]
              md:text-xs
              tracking-[0.04em]
              leading-5
            "
          >
            {name}
          </h2>


          {/* PRICE */}

          <div
            className="
              text-right
              whitespace-nowrap
            "
          >

            <span
              className="
                text-[11px]
                md:text-xs
              "
            >
              ₹{Number(price || 0).toLocaleString("en-IN")}
            </span>

            {oldPrice && (
              <span
                className="
                  block
                  text-[9px]
                  text-black/35
                  line-through
                  mt-0.5
                "
              >
                ₹{Number(oldPrice).toLocaleString("en-IN")}
              </span>
            )}

          </div>

        </div>


        {/* CATEGORY */}

        <p
          className="
            mt-1
            text-[9px]
            tracking-[0.12em]
            uppercase
            text-black/35
          "
        >
          {category}
        </p>

      </div>

    </Link>
  );
}

export default ProductCard;