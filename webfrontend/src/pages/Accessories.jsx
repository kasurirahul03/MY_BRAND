import React from "react";

const Accessories = () => {
  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center bg-[#f8f7f4] px-6">
      <div className="text-center max-w-xl">

        <p className="text-[10px] tracking-[0.35em] uppercase text-black/40 mb-6">
          AELITE ACCESSORIES
        </p>

        <h1 className="text-5xl md:text-7xl font-light tracking-[-0.04em] text-black">
          Coming Soon
        </h1>

        <div className="w-10 h-px bg-black/30 mx-auto my-8" />

        <p className="text-sm md:text-base text-black/50 leading-relaxed tracking-wide">
          A curated collection of accessories is on its way.
          <br />
          Designed to complete the AELITE aesthetic.
        </p>

        <p className="mt-10 text-[9px] tracking-[0.3em] uppercase text-black/30">
          Stay tuned
        </p>

      </div>
    </div>
  );
};

export default Accessories;