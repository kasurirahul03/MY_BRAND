import { ArrowRight } from "lucide-react";

function Newsletter() {
  return (
    <section className="border-t border-black/10 border-b">

      <div className="px-5 md:px-10 py-20 md:py-28">

        <div className="max-w-2xl mx-auto text-center">

          {/* Small Heading */}
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/50 mb-5">
            Stay Connected
          </p>


          {/* Main Heading */}
          <h2 className="text-4xl md:text-5xl font-light tracking-tight mb-5">
            Join the world of AELITE.
          </h2>


          {/* Description */}
          <p className="text-sm md:text-base text-black/50 font-light leading-relaxed max-w-md mx-auto mb-10">
            Be the first to discover new collections, exclusive pieces,
            and stories from the world of AELITE.
          </p>


          {/* Newsletter Form */}
          <form className="max-w-lg mx-auto">

            <div className="flex border-b border-black">

              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 bg-transparent px-0 py-4 text-sm outline-none placeholder:text-black/40"
              />

              <button
                type="submit"
                className="flex items-center gap-3 text-[10px] tracking-[0.2em] uppercase hover:opacity-50 transition"
              >
                Subscribe

                <ArrowRight
                  size={16}
                  strokeWidth={1.5}
                />

              </button>

            </div>

          </form>


          {/* Privacy Text */}
          <p className="text-[9px] text-black/40 mt-5">
            By subscribing, you agree to receive updates from AELITE.
          </p>

        </div>

      </div>

    </section>
  );
}

export default Newsletter;