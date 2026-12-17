import { useCart } from "../context/CartContext";
import { AeliteSavings } from "../components/AelitePrice";
function Shipping() {
  const { cartItems } = useCart();
  return (
    <main className="min-h-screen bg-[#f8f7f4]">
      {/* Header */}
      <section className="px-5 md:px-10 lg:px-16 pt-16 md:pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            Delivery
          </p>

          <h1 className="text-4xl md:text-6xl font-light tracking-tight">
            Shipping & Delivery
          </h1>

          <p className="mt-5 max-w-2xl text-sm md:text-base text-black/50 leading-7">
            Everything you need to know about how your AELITE order is
            processed, shipped, and delivered.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-5"><AeliteSavings items={cartItems}/></div>
      {/* Content */}
      <section className="px-5 md:px-10 lg:px-16 pb-20 md:pb-28">
        <div className="max-w-4xl mx-auto space-y-12">

          {/* Order Processing */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              1. Order Processing
            </h2>

            <p className="text-sm leading-7 text-black/65">
              Once your order has been successfully placed and payment has
              been confirmed, our team begins processing it for dispatch.
              Orders are carefully checked, packed, and prepared before being
              handed over to our delivery partner.
            </p>
          </section>

          {/* Delivery Time */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              2. Delivery Time
            </h2>

            <p className="text-sm leading-7 text-black/65">
              Delivery times may vary depending on your location, courier
              availability, and other factors. Once your order has been
              dispatched, tracking information will be provided so you can
              follow its delivery progress.
            </p>
          </section>

          {/* Pan India */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              3. Pan-India Delivery
            </h2>

            <p className="text-sm leading-7 text-black/65">
              AELITE offers delivery across India to serviceable pin codes.
              Availability and delivery timelines may differ depending on
              the destination.
            </p>
          </section>

          {/* Tracking */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              4. Order Tracking
            </h2>

            <p className="text-sm leading-7 text-black/65">
              After your order has been shipped, you will receive the relevant
              tracking details. You can use these details to check the current
              status of your shipment.
            </p>
          </section>

          {/* Delays */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              5. Delivery Delays
            </h2>

            <p className="text-sm leading-7 text-black/65">
              While we work to ensure your order reaches you within the
              expected timeframe, delays can occasionally occur due to
              weather, operational issues, courier delays, public holidays,
              or circumstances outside our control.
            </p>
          </section>

          {/* Incorrect Address */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              6. Incorrect Shipping Information
            </h2>

            <p className="text-sm leading-7 text-black/65">
              Please make sure that your shipping address, phone number, and
              other delivery details are accurate before completing your
              order. AELITE may not be responsible for delays or failed
              deliveries caused by incorrect or incomplete information
              provided during checkout.
            </p>
          </section>

          {/* Failed Delivery */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              7. Failed Delivery Attempts
            </h2>

            <p className="text-sm leading-7 text-black/65">
              If a delivery attempt is unsuccessful because the recipient is
              unavailable or the provided delivery information cannot be
              verified, the courier may make additional attempts or return
              the shipment according to its delivery process.
            </p>
          </section>

          {/* Shipping Charges */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              8. Shipping Charges
            </h2>

            <p className="text-sm leading-7 text-black/65">
              Applicable shipping charges, if any, will be displayed during
              checkout before you place your order. Shipping charges may vary
              depending on the order and delivery destination.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-4">
              9. Need Help?
            </h2>

            <p className="text-sm leading-7 text-black/65">
              If you have questions regarding your shipment or delivery,
              please contact our support team with your order details. We will
              be happy to assist you.
            </p>
          </section>

        </div>
      </section>

      {/* Bottom Note */}
      <section className="border-t border-black/10 px-5 md:px-10 lg:px-16 py-10">
        <div className="max-w-4xl mx-auto">
          <p className="text-[10px] tracking-[0.2em] uppercase text-black/40">
            Shipping & Delivery · AELITE
          </p>
        </div>
      </section>
    </main>
  );
}

export default Shipping;