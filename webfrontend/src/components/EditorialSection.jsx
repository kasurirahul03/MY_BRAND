import essential from '../assets/essential.png'
function EditorialSection() {
  return (
    <section className="px-5 md:px-10 pb-20 md:pb-28">

      <div className="relative h-[70vh] min-h-[500px] overflow-hidden">

        {/* Background Image */}
        <img
          src={essential}
          alt="The Essential Edit"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/25" />

        {/* Content */}
        <div className="absolute inset-0 flex items-center justify-center text-center text-white">

          <div className="px-6">

            <p className="text-[10px] tracking-[0.3em] uppercase mb-5">
              The Essential Edit
            </p>

            <h2 className="text-4xl md:text-6xl font-light tracking-tight mb-5">
              Made for
              <br />
              Every Day.
            </h2>

            <p className="text-sm md:text-base font-light max-w-md mx-auto leading-relaxed mb-8">
              A considered collection of timeless pieces,
              designed to become part of your everyday.
            </p>

            <button className="border border-white px-8 py-4 text-[10px] tracking-[0.2em] uppercase hover:bg-white hover:text-black transition duration-300">
              Discover Collection
            </button>

          </div>

        </div>

      </div>

    </section>
  );
}

export default EditorialSection;