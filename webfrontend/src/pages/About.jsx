import fashionImage from "../assets/fashion.png";
import lastpageImage from "../assets/aelite-collar.avif";
import fabricWeave from "../assets/aelite-weave.avif";
function About() {
  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#111111]">

      {/* =====================================================
          HERO
      ====================================================== */}

      <section className="relative min-h-[78vh] md:min-h-[88vh] overflow-hidden">

        {/* Background image */}

        <img
          src={fashionImage}
          alt="AELITE collection"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay */}

        <div className="absolute inset-0 bg-black/25" />

        {/* Hero content */}

        <div className="relative z-10 h-full min-h-[78vh] md:min-h-[88vh] flex flex-col justify-between px-6 md:px-10 lg:px-16 py-8 md:py-12 text-white">

          <div className="flex justify-between items-start">

            <p className="text-[9px] md:text-[10px] tracking-[0.35em] uppercase">
              AELITE / ABOUT
            </p>

            <p className="hidden md:block text-[9px] tracking-[0.25em] uppercase">
              EST. 2026
            </p>

          </div>


          <div className="max-w-5xl">

            <p className="text-[10px] tracking-[0.35em] uppercase mb-6">
              THE AELITE STANDARD
            </p>

            <h1 className="text-5xl sm:text-6xl md:text-8xl lg:text-[9rem] font-light tracking-[-0.055em] leading-[0.82]">
              Made to
              <br />
              <span className="text-white/65">
                define.
              </span>
            </h1>

          </div>


          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">

            <p className="max-w-md text-sm md:text-base leading-7 text-white/80">
              Modern essentials created for people who move
              with confidence, think independently and define
              their own standard.
            </p>

            <span className="text-[9px] tracking-[0.25em] uppercase text-white/65">
              Scroll to discover
            </span>

          </div>

        </div>

      </section>


      {/* =====================================================
          INTRO
      ====================================================== */}

      <section className="px-6 md:px-10 lg:px-16 py-24 md:py-36">

        <div className="max-w-7xl mx-auto">

          <div className="grid md:grid-cols-12 gap-10 md:gap-16">

            <div className="md:col-span-3">

              <p className="text-[9px] tracking-[0.3em] uppercase text-black/40">
                01 / THE BRAND
              </p>

            </div>


            <div className="md:col-span-8 md:col-start-5">

              <h2 className="text-3xl md:text-5xl lg:text-6xl font-light tracking-[-0.04em] leading-[1.05]">
                AELITE is not about
                <span className="text-black/35">
                  {" "}following the standard.
                </span>
              </h2>

              <div className="mt-12 grid md:grid-cols-2 gap-8 md:gap-14">

                <p className="text-sm md:text-base leading-7 text-black/55">
                  We create modern wardrobe essentials built
                  around clean design, considered details and
                  effortless versatility.
                </p>

                <p className="text-sm md:text-base leading-7 text-black/55">
                  Every piece is designed to become part of your
                  everyday uniform — something you reach for
                  because it feels right, not because it demands
                  attention.
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FULL WIDTH IMAGE
      ====================================================== */}

      <section className="px-4 md:px-8 lg:px-12">
        <figure className="relative overflow-hidden bg-stone-200">
          <img src={fabricWeave} loading="lazy" decoding="async"
            alt="Ivory fabric folded in soft ridges, with individual threads visible where the light falls."
            className="w-full aspect-[4/5] md:aspect-[2/1] object-cover" />
          <figcaption className="absolute bottom-0 inset-x-0 p-6 md:p-12 text-white"
            style={{background:"linear-gradient(transparent,rgba(22,20,17,.78))",paddingTop:"7rem"}}>
            <p className="text-[10px] uppercase tracking-[.25em] mb-3">Fabric study / 01</p>
            <h2 className="text-3xl md:text-5xl font-light tracking-tight">The weave</h2>
            <p className="mt-4 text-sm md:text-base leading-6 max-w-md">Look closely at the crossing threads. Small variations in their thickness give the cloth its uneven texture and catch the light along each fold.</p>
          </figcaption>
        </figure>
      </section>


      {/* =====================================================
          PHILOSOPHY
      ====================================================== */}

      <section className="px-6 md:px-10 lg:px-16 py-24 md:py-36">

        <div className="max-w-7xl mx-auto">

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 border-b border-black/10 pb-10">

            <div>

              <p className="text-[9px] tracking-[0.3em] uppercase text-black/40 mb-5">
                02 / OUR PHILOSOPHY
              </p>

              <h2 className="text-4xl md:text-6xl font-light tracking-[-0.04em]">
                The details matter.
              </h2>

            </div>

            <p className="max-w-sm text-sm leading-7 text-black/45">
              A considered approach to clothing, from the
              silhouette to the smallest detail.
            </p>

          </div>


          <div className="grid md:grid-cols-3 mt-14">

            {/* 01 */}

            <div className="border-b md:border-b-0 md:border-r border-black/10 pb-12 md:pb-0 md:pr-12">

              <p className="text-[10px] tracking-[0.2em] text-black/30">
                01
              </p>

              <h3 className="mt-8 text-2xl md:text-3xl font-light">
                Quality
              </h3>

              <p className="mt-6 text-sm leading-7 text-black/50">
                We look beyond the obvious. Materials, construction
                and finishing are considered together to create
                pieces that feel as good as they look.
              </p>

            </div>


            {/* 02 */}

            <div className="border-b md:border-b-0 md:border-r border-black/10 py-12 md:py-0 md:px-12">

              <p className="text-[10px] tracking-[0.2em] text-black/30">
                02
              </p>

              <h3 className="mt-8 text-2xl md:text-3xl font-light">
                Simplicity
              </h3>

              <p className="mt-6 text-sm leading-7 text-black/50">
                Clean silhouettes. Strong proportions. Nothing
                unnecessary. We believe simplicity gives a piece
                room to become your own.
              </p>

            </div>


            {/* 03 */}

            <div className="pt-12 md:pt-0 md:pl-12">

              <p className="text-[10px] tracking-[0.2em] text-black/30">
                03
              </p>

              <h3 className="mt-8 text-2xl md:text-3xl font-light">
                Individuality
              </h3>

              <p className="mt-6 text-sm leading-7 text-black/50">
                AELITE is a foundation, not a uniform. The clothes
                should reflect the person wearing them — their
                character, their movement and their identity.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          LARGE STATEMENT
      ====================================================== */}

      <section className="bg-[#111111] text-white">

        <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-16 py-28 md:py-40">

          <p className="text-[9px] tracking-[0.3em] uppercase text-white/40 mb-12">
            03 / THE AELITE STANDARD
          </p>

          <h2 className="text-5xl md:text-7xl lg:text-[8rem] font-light tracking-[-0.055em] leading-[0.88]">

            Less noise.

            <br />

            More character.

            <br />

            <span className="text-white/30">
              Always AELITE.
            </span>

          </h2>

        </div>

      </section>


      {/* =====================================================
          BRAND PRINCIPLES
      ====================================================== */}

      <section className="px-6 md:px-10 lg:px-16 py-24 md:py-36">

        <div className="max-w-7xl mx-auto">

          <div className="grid md:grid-cols-12 gap-12">

            <div className="md:col-span-4">

              <p className="text-[9px] tracking-[0.3em] uppercase text-black/40">
                04 / WHAT WE BELIEVE
              </p>

            </div>


            <div className="md:col-span-7 md:col-start-6">

              <div className="border-t border-black/10">

                <div className="py-8 border-b border-black/10 flex items-center justify-between gap-6">

                  <span className="text-xl md:text-2xl font-light">
                    Design should feel effortless.
                  </span>

                  <span className="text-[9px] tracking-[0.15em] text-black/30">
                    01
                  </span>

                </div>


                <div className="py-8 border-b border-black/10 flex items-center justify-between gap-6">

                  <span className="text-xl md:text-2xl font-light">
                    Confidence does not need volume.
                  </span>

                  <span className="text-[9px] tracking-[0.15em] text-black/30">
                    02
                  </span>

                </div>


                <div className="py-8 border-b border-black/10 flex items-center justify-between gap-6">

                  <span className="text-xl md:text-2xl font-light">
                    Details create distinction.
                  </span>

                  <span className="text-[9px] tracking-[0.15em] text-black/30">
                    03
                  </span>

                </div>


                <div className="py-8 border-b border-black/10 flex items-center justify-between gap-6">

                  <span className="text-xl md:text-2xl font-light">
                    Your style is your own.
                  </span>

                  <span className="text-[9px] tracking-[0.15em] text-black/30">
                    04
                  </span>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FINAL IMAGE / CLOSING
      ====================================================== */}

      <section className="px-6 md:px-10 lg:px-16 pb-24 md:pb-36">

        <div className="max-w-7xl mx-auto">

          <div className="grid md:grid-cols-2 gap-5 md:gap-8">

            <div className="aspect-[4/5] bg-[#e9e8e4] overflow-hidden">

              <img
                src={lastpageImage} loading="lazy" decoding="async" alt="Close-up of a slate shirt collar with tonal stitching and a four-hole button"
                className="w-full h-full object-cover"
              />

            </div>


            <div className="flex flex-col justify-center bg-[#eeede8] p-7 md:p-10 lg:p-16">
              <div>
                <p className="text-[10px] tracking-[.25em] uppercase text-black/60">Fabric study / 02</p>
                <h2 className="mt-6 text-4xl lg:text-6xl font-light tracking-tight">The finish</h2>
              </div>
              <div className="mt-7 max-w-md text-sm leading-7 text-black/75">
                <p>Follow the stitching around the collar point. The thread matches the cloth, so the shape of the collar stands out.</p>
                <p className="mt-4">Below it, a narrow fold frames the buttons. A second line of stitching keeps that edge straight.</p>
                <a
                  href="/shop"
                  className="inline-flex mt-8 px-8 py-4 bg-black text-white text-[9px] tracking-[0.2em] uppercase hover:bg-black/80 transition"
                >
                  Explore Collection
                </a>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =====================================================
          FINAL BRAND MARK
      ====================================================== */}

      <section className="border-t border-black/10 px-6 md:px-10 lg:px-16 py-16">

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">

          <p className="text-[9px] tracking-[0.35em] uppercase text-black/40">
            AELITE
          </p>

          <p className="text-[9px] tracking-[0.25em] uppercase text-black/30">
            Designed for those who define their own.
          </p>

        </div>

      </section>

    </main>
  );
}

export default About;