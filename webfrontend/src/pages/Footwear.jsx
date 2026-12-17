function Footwear() {
  return (
    <main className="min-h-screen bg-[#f8f7f4] text-[#111111]">

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <section className="min-h-[calc(100vh-125px)] flex items-center justify-center px-6 md:px-10">

        <div className="w-full max-w-4xl text-center">

          {/* LABEL */}

          <p className="text-[10px] tracking-[0.35em] uppercase text-black/40 mb-8">
            AELITE / FOOTWEAR
          </p>


          {/* TITLE */}

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-[-0.045em] leading-[0.95]">
            Footwear
          </h1>


          {/* DIVIDER */}

          <div className="w-12 h-px bg-black/20 mx-auto my-10" />


          {/* MESSAGE */}

          <p className="max-w-md mx-auto text-sm md:text-base leading-7 text-black/50">
            Our footwear collection is currently being developed.
            New silhouettes, refined details and everyday essentials
            are coming soon.
          </p>


          {/* STATUS */}

          <div className="mt-10">

            <span className="inline-flex items-center gap-3 border border-black/10 px-5 py-3 text-[9px] tracking-[0.25em] uppercase text-black/50">

              <span className="w-1.5 h-1.5 rounded-full bg-black/40" />

              Coming Soon

            </span>

          </div>

        </div>

      </section>


      {/* =====================================================
          BOTTOM STATEMENT
      ====================================================== */}

      <section className="border-t border-black/10">

        <div className="px-6 md:px-10 lg:px-16 py-8">

          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <p className="text-[9px] tracking-[0.25em] uppercase text-black/35">
              THE AELITE COLLECTION
            </p>

            <p className="text-[9px] tracking-[0.2em] uppercase text-black/35">
              COMING SOON
            </p>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Footwear;