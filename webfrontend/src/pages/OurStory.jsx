function OurStory() {
  return (
    <main className="min-h-screen bg-[#f8f7f4]">

      {/* HERO */}
      <section className="px-5 md:px-10 lg:px-14 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-6">
            Our Story
          </p>

          <h1 className="text-5xl md:text-7xl font-light tracking-[-0.04em] max-w-4xl">
            Designed for those
            <br />
            who choose differently.
          </h1>

        </div>
      </section>

      {/* STORY CONTENT */}
      <section className="px-5 md:px-10 lg:px-14 pb-24 md:pb-32">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 md:gap-24">

          <div>
            <h2 className="text-2xl md:text-3xl font-light">
              The beginning
            </h2>
          </div>

          <div className="space-y-6 text-sm md:text-base leading-7 text-black/60">
            <p>
              AELITE was created with a simple idea — clothing should feel
              intentional, timeless and distinctly yours.
            </p>

            <p>
              We believe great style does not need to be loud. It is found
              in the details, the proportions, the materials and the way
              every piece becomes part of your everyday life.
            </p>

            <p>
              Our collections are designed around modern essentials,
              refined silhouettes and pieces that can remain relevant
              beyond a single season.
            </p>
          </div>

        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="border-t border-black/10 px-5 md:px-10 lg:px-14 py-24 md:py-32">
        <div className="max-w-6xl mx-auto">

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-6">
            Our Philosophy
          </p>

          <h2 className="text-4xl md:text-6xl font-light tracking-[-0.03em] max-w-4xl">
            Less noise.
            <br />
            More character.
          </h2>

        </div>
      </section>

    </main>
  );
}

export default OurStory;