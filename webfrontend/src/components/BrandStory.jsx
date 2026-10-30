function BrandStory() {
  return (
    <section className="px-5 md:px-10 pb-20 md:pb-28">

      <div className="grid grid-cols-1 md:grid-cols-2 min-h-[650px]">

        {/* Image */}
        <div className="relative min-h-[500px] md:min-h-full overflow-hidden">

          <img
            src="https://res.cloudinary.com/dffutsw2a/image/upload/f_auto/q_auto/Moody_Minimalist_Concrete_Clothing_Boutique.png"
            alt="Our approach to fashion"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
          />

        </div>


        {/* Content */}
        <div className="bg-[#ebe9e4] flex items-center">

          <div className="px-8 py-16 md:px-16 lg:px-24 max-w-xl">

            {/* Small Heading */}
            <p className="text-[10px] tracking-[0.3em] uppercase text-black/50 mb-6">
              Our Philosophy
            </p>


            {/* Main Heading */}
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight leading-[1] mb-8">
              Less,
              <br />
              but better.
            </h2>


            {/* Description */}
            <div className="space-y-5 text-sm md:text-base text-black/60 font-light leading-relaxed">

              <p>
                We believe clothing should feel effortless, timeless,
                and intentional.
              </p>

              <p>
                Every piece is designed with a focus on clean silhouettes,
                considered details, and everyday comfort.
              </p>

              <p>
                No unnecessary noise. Just pieces you will want to wear
                again and again.
              </p>

            </div>


            {/* Link */}
            <a
              href="/about"
              className="inline-block mt-10 text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1 hover:opacity-50 transition"
            >
              Discover Our Story
            </a>

          </div>

        </div>

      </div>

    </section>
  );
}

export default BrandStory;