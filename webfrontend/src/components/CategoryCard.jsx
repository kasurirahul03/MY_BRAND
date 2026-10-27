import { optimize } from "../utils/optimizeImage";
function CategoryCard({ image, title, description }) {
  return (
    <a
      href="/shop"
      className="group relative block aspect-[4/5] overflow-hidden bg-[#e9e8e4]"
    >
      {/* Image */}
      <img
       src={optimize(image, 500)}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition duration-500" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-end text-white text-center p-8">

        <p className="text-[9px] tracking-[0.25em] uppercase mb-3 opacity-80">
          {description}
        </p>

        <h3 className="text-3xl md:text-4xl font-light tracking-tight mb-5">
          {title}
        </h3>

        <span className="text-[10px] tracking-[0.2em] uppercase border-b border-white pb-1 group-hover:opacity-70 transition">
          Shop Now
        </span>

      </div>
    </a>
  );
}

export default CategoryCard;