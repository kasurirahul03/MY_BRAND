function Footer() {
  return (
    <footer className="bg-[#111111] text-white">

      <div className="px-5 md:px-10 py-16 md:py-20">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div>

            <h2 className="text-2xl tracking-[0.25em] font-medium mb-6"><img src="/aelite-ivory.svg" width="128" height="90" alt="AELITE" /></h2>

            <p className="text-sm text-white/50 leading-relaxed max-w-xs">
              Contemporary essentials designed with intention,
              crafted for everyday living.
            </p>

          </div>


          {/* Shop */}
          <div>

            <h3 className="text-[10px] tracking-[0.25em] uppercase mb-6">
              Shop
            </h3>

            <div className="flex flex-col gap-4">

              <a href="/shop" className="text-sm text-white/50 hover:text-white">
                All Products
              </a>

              <a href="/men" className="text-sm text-white/50 hover:text-white">
                Men
              </a>

              <a href="/accessories" className="text-sm text-white/50 hover:text-white">Accessories</a>

              <a
                href="/collections"
                className="text-sm text-white/50 hover:text-white"
              >
                Collections
              </a>

            </div>

          </div>


          {/* Help */}
          <div>

            <h3 className="text-[10px] tracking-[0.25em] uppercase mb-6">
              Help
            </h3>

            <div className="flex flex-col gap-4">

              <a
                href="/contact"
                className="text-sm text-white/50 hover:text-white"
              >
                Contact Us
              </a>

              <a
                href="/shipping"
                className="text-sm text-white/50 hover:text-white"
              >
                Shipping & Delivery
              </a>

              <a
                href="/returns"
                className="text-sm text-white/50 hover:text-white"
              >
                Returns & Refunds
              </a>

              <a
                href="/faq"
                className="text-sm text-white/50 hover:text-white"
              >
                FAQs
              </a>

            </div>

          </div>


          {/* Company */}
          <div>

            <h3 className="text-[10px] tracking-[0.25em] uppercase mb-6">
              Company
            </h3>

            <div className="flex flex-col gap-4">

              <a
                href="/about"
                className="text-sm text-white/50 hover:text-white"
              >
                About Us
              </a>

              <a
                href="/story"
                className="text-sm text-white/50 hover:text-white"
              >
                Our Story
              </a>

              <a
                href="/privacy"
                className="text-sm text-white/50 hover:text-white"
              >
                Privacy Policy
              </a>

              <a
                href="/terms"
                className="text-sm text-white/50 hover:text-white"
              >
                Terms & Conditions
              </a>

            </div>

          </div>

        </div>


        {/* Bottom */}
        <div className="border-t border-white/10 mt-16 pt-8">

          <p className="text-[10px] text-white/30 tracking-[0.1em]">
            © {new Date().getFullYear()} AELITE. All rights reserved.
          </p>

        </div>

      </div>

    </footer>
  );
}

export default Footer;