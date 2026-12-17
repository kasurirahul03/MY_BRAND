function Privacy() {
  return (
    <main className="min-h-screen bg-[#f8f7f4]">

      {/* HEADER */}
      <section className="px-5 md:px-10 lg:px-14 py-20 md:py-28 border-b border-black/10">
        <div className="max-w-5xl mx-auto">

          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
            Legal
          </p>

          <h1 className="text-4xl md:text-6xl font-light tracking-[-0.03em]">
            Privacy Policy
          </h1>

          <p className="mt-6 text-sm text-black/50">
            Your privacy matters to us. This policy explains how AELITE
            collects, uses and protects your information.
          </p>

        </div>
      </section>

      {/* CONTENT */}
      <section className="px-5 md:px-10 lg:px-14 py-16 md:py-24">
        <div className="max-w-5xl mx-auto space-y-14">

          {/* 01 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              1. Information We Collect
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              When you create an account, place an order or interact with
              our website, we may collect information such as your name,
              email address, phone number, shipping address and order
              details.
            </p>
          </section>

          {/* 02 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              2. How We Use Your Information
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              We use the information we collect to process orders, provide
              customer support, manage your account, communicate important
              updates and improve our website and services.
            </p>
          </section>

          {/* 03 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              3. Payment Information
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              Payments are processed through our payment service providers.
              AELITE does not directly store your complete card or banking
              credentials on its servers.
            </p>
          </section>

          {/* 04 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              4. Cookies
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              Our website may use cookies and similar technologies to
              remember preferences, maintain sessions and understand how
              visitors use our website.
            </p>
          </section>

          {/* 05 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              5. Data Security
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              We take reasonable measures to protect your personal
              information from unauthorized access, alteration, disclosure
              or destruction.
            </p>
          </section>

          {/* 06 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              6. Third-Party Services
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              We may use trusted third-party services for payment processing,
              hosting, analytics, image storage and other website
              functionality. These services may process information according
              to their own privacy policies.
            </p>
          </section>

          {/* 07 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              7. Your Rights
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              You may contact us regarding your personal information,
              including requests to access, update or delete information
              associated with your account, subject to applicable laws.
            </p>
          </section>

          {/* 08 */}
          <section>
            <h2 className="text-xl md:text-2xl font-light mb-5">
              8. Changes to This Policy
            </h2>

            <p className="text-sm md:text-base leading-7 text-black/60">
              We may update this Privacy Policy from time to time. Any
              changes will be reflected on this page.
            </p>
          </section>

          {/* CONTACT */}
          <section className="border-t border-black/10 pt-10">
            <p className="text-[10px] tracking-[0.25em] uppercase text-black/40 mb-4">
              Contact
            </p>

            <p className="text-sm md:text-base text-black/60">
              If you have questions about this Privacy Policy, please
              contact AELITE through the contact information provided on
              our website.
            </p>
          </section>

        </div>
      </section>

    </main>
  );
}

export default Privacy;