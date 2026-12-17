import { useNavigate } from "react-router-dom";

function ReturnExchange() {
  const navigate = useNavigate();

  return (
    <main className="bg-[#f8f7f4] min-h-screen text-[#111111]">
      {/* HERO */}
      <section className="px-5 md:px-10 lg:px-14 pt-16 md:pt-24 pb-14">
        <div className="max-w-5xl mx-auto">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
            AELITE Policies
          </p>

          <h1 className="text-4xl md:text-6xl font-light tracking-[-0.03em]">
            Returns & Refunds Policy
          </h1>

          <p className="mt-6 max-w-2xl text-sm md:text-base leading-7 text-black/55">
            We want you to be completely satisfied with your AELITE purchase.
            Please read the following policy carefully before initiating a
            return, exchange, refund, or cancellation request.
          </p>
        </div>
      </section>

      {/* POLICY CONTENT */}
      <section className="px-5 md:px-10 lg:px-14 pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="border-t border-black/10">

            {/* 01 */}
            <PolicyItem number="01" title="Return & Exchange Window">
              <p>
                AELITE offers{" "}
                <strong>3 days hassle-free returns and exchanges</strong>{" "}
                from the date of delivery.
              </p>

              <p>
                An additional{" "}
                <strong>5–7 days</strong> may be required for returned
                product(s) to reach us, depending on the courier service and
                location.
              </p>

              <p>
                Return and exchange requests must be initiated within the
                applicable return window. Requests submitted after the
                permitted period may not be accepted.
              </p>

              <p>
                AELITE also offers reverse pick-up services, subject to
                availability in your area.
              </p>

              <p>
                The first reverse pick-up attempt is free. A charge of{" "}
                <strong>₹100</strong> will apply for subsequent reverse
                shipment attempts.
              </p>
            </PolicyItem>

            {/* 02 */}
            <PolicyItem number="02" title="Defective, Incorrect or Damaged Products">
              <p>
                Any product received in a defective, incorrect, or damaged
                condition must be reported to AELITE within{" "}
                <strong>24 hours of delivery</strong>.
              </p>

              <p>
                Please contact our support team with your Order ID and clear
                photographs and/or videos showing the product and its packaging.
              </p>

              <p>
                Our team may review the submitted information before approving
                the return, replacement, or other applicable resolution.
              </p>
            </PolicyItem>

            {/* 03 */}
            <PolicyItem number="03" title="How to Initiate a Return or Exchange">
              <p>
                To initiate a return or exchange request, please navigate to
                the{" "}
                <strong>“Exchange/Return Request”</strong> section under the
                Policies section in the footer of our website.
              </p>

              <button
                type="button"
                onClick={() => navigate("/exchange-return-request")}
                className="mt-5 inline-flex items-center text-[10px] tracking-[0.18em] uppercase border-b border-black pb-1 hover:text-black/50 hover:border-black/30 transition"
              >
                Exchange / Return Request
              </button>

              <p>
                Please keep your Order ID and registered contact details
                available when submitting a request.
              </p>
            </PolicyItem>

            {/* 04 */}
            <PolicyItem number="04" title="Reverse Pick-up">
              <p>
                Reverse pick-up will be attempted a maximum of{" "}
                <strong>two times</strong>.
              </p>

              <p>
                The first pick-up attempt is free. For the second attempt, a
                transportation charge of <strong>₹100</strong> will apply.
              </p>

              <p>
                Once the applicable payment has been made, please share the
                payment screenshot with our support team where requested.
              </p>
            </PolicyItem>

            {/* 05 */}
            <PolicyItem number="05" title="Excessive Return Charges">
              <p>
                A reverse shipment charge of <strong>₹100</strong> may apply
                for excessive return requests.
              </p>

              <p>
                Where applicable, the applicable amount may be deducted from
                the store credit or refund amount.
              </p>
            </PolicyItem>

            {/* 06 */}
            <PolicyItem number="06" title="Courier Pick-up Unavailability">
              <p>
                If the courier company is unable to pick up the return
                shipment, the customer may be required to send the shipment
                back to the AELITE warehouse address.
              </p>

              <p>
                Reverse pick-up is subject to the availability of logistics
                services for your area PIN code.
              </p>
            </PolicyItem>

            {/* 07 */}
            <PolicyItem number="07" title="Non-Serviceable PIN Codes">
              <p>
                If your PIN code is not serviceable for reverse pick-up, you
                will be required to courier the product(s) to the designated
                AELITE return address at your own cost and risk.
              </p>

              <div className="mt-5 border border-black/10 p-5 md:p-6">
                <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Return Address
                </p>

                <p className="text-sm leading-6 text-black/60">
                  AELITE return address will be provided by our support team
                  after your return request is approved.
                </p>
              </div>
            </PolicyItem>

            {/* 08 */}
            <PolicyItem number="08" title="Condition & Packaging Requirements">
              <p>
                All returned products must be securely packed to prevent loss
                or damage during transit.
              </p>

              <ul className="mt-5 space-y-3">
                <PolicyBullet>
                  The Order ID and registered mobile number must be clearly
                  mentioned on the package.
                </PolicyBullet>

                <PolicyBullet>
                  Products must be in unused and unworn condition.
                </PolicyBullet>

                <PolicyBullet>
                  All original tags must remain attached.
                </PolicyBullet>

                <PolicyBullet>
                  Original packaging should remain intact.
                </PolicyBullet>

                <PolicyBullet>
                  Products should not have any stains, marks, damage, or signs
                  of use.
                </PolicyBullet>
              </ul>
            </PolicyItem>

            {/* 09 */}
            <PolicyItem number="09" title="Return Inspection">
              <p>
                Once we receive your returned product, it will be inspected by
                our team.
              </p>

              <p>
                The return will be reviewed to ensure that the product meets
                the applicable return and packaging requirements.
              </p>

              <p>
                After inspection, we will notify you via email or registered
                contact details regarding the approval or rejection of your
                return.
              </p>
            </PolicyItem>

            {/* 10 */}
            <PolicyItem number="10" title="Refunds & Store Credit">
              <p>
                For approved returns, AELITE provides{" "}
                <strong>store credit</strong> equivalent to the eligible
                order amount, subject to the applicable deductions and
                conditions described in this policy.
              </p>

              <p>
                Store credit will be issued and shared with you through your
                registered email address or contact number within{" "}
                <strong>5–7 business days</strong> after the returned product
                has been received and successfully inspected.
              </p>

              <p>
                AELITE does{" "}
                <strong>
                  not offer refunds to the original payment method
                </strong>{" "}
                under this returns policy.
              </p>

              <p>
                Shipping charges are non-refundable unless otherwise required
                by applicable law or specifically communicated by AELITE.
              </p>
            </PolicyItem>

            {/* 11 */}
            <PolicyItem number="11" title="Store Credit">
              <p>
                Store credit may be issued as the applicable resolution for an
                approved return.
              </p>

              <p>
                Store credit may be issued within{" "}
                <strong>1–3 working days</strong> following completion of the
                return pick-up process where applicable.
              </p>

              <p>
                Store credit details will be shared through your registered
                email address or contact number.
              </p>

              <p>
                Store credit can be redeemed on the official AELITE website,
                subject to the applicable terms.
              </p>
            </PolicyItem>

            {/* 12 */}
            <PolicyItem number="12" title="Reward Points & Store Credits">
              <p>
                Reward points and store credits are{" "}
                <strong>non-refundable</strong>.
              </p>

              <p>
                They can only be redeemed on the official AELITE website,
                subject to the applicable redemption terms.
              </p>
            </PolicyItem>

            {/* 13 */}
            <PolicyItem number="13" title="Shipping Charges">
              <p>
                Shipping charges are <strong>non-refundable</strong> unless
                otherwise required by applicable law or specifically stated by
                AELITE.
              </p>

              <p>
                AELITE currently offers free shipping on orders above the
                applicable threshold displayed on the website.
              </p>
            </PolicyItem>

            {/* 14 */}
            <PolicyItem number="14" title="Order Cancellation">
              <p>
                An order can only be cancelled if the order has{" "}
                <strong>not yet been dispatched</strong> from the AELITE
                warehouse.
              </p>

              <p>
                Once an order has been dispatched, cancellation will no longer
                be possible through the standard cancellation process.
              </p>

              <p>
                Customers who wish to cancel an eligible order should contact
                the AELITE support team as soon as possible with their Order ID.
              </p>
            </PolicyItem>

            {/* 15 */}
            <PolicyItem number="15" title="Sale & Promotional Products">
              <p>
                Products purchased using discounted prices, coupon codes,
                promotional offers, BOGO offers, or other special sale
                campaigns may not be eligible for return or exchange.
              </p>

              <p>
                This includes promotional offers such as:
              </p>

              <ul className="mt-5 space-y-3">
                <PolicyBullet>Buy 1 Get 1 Free</PolicyBullet>
                <PolicyBullet>Buy 2 Get 1 Free</PolicyBullet>
                <PolicyBullet>Buy 3 Pay for 2</PolicyBullet>
                <PolicyBullet>
                  Other promotional offers where free products are included
                </PolicyBullet>
              </ul>

              <p className="mt-5">
                AELITE may also exclude specific coupon-based orders from
                return or exchange eligibility. Such exclusions will be
                communicated with the applicable promotion.
              </p>
            </PolicyItem>

            {/* 16 */}
            <PolicyItem number="16" title="Price Drop Products">
              <p>
                Products purchased from the <strong>Price Drop</strong>{" "}
                collection are not eligible for return, exchange, refund, or
                store credit.
              </p>

              <p>
                All purchases made under the Price Drop collection are{" "}
                <strong>final sale</strong>.
              </p>
            </PolicyItem>

            {/* 17 */}
            <PolicyItem number="17" title="Policy Changes">
              <p>
                AELITE reserves the right to update or modify this Returns &
                Refunds Policy from time to time.
              </p>

              <p>
                Any updated policy will be published on this page with the
                revised effective or updated date.
              </p>

              <p>
                Customers are encouraged to review this policy before placing
                an order.
              </p>
            </PolicyItem>
          </div>

          {/* CONTACT */}
          <div className="mt-16 border-t border-black/10 pt-10">
            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
              Need Help?
            </p>

            <h2 className="text-2xl md:text-3xl font-light tracking-tight">
              We're here to help.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-black/55">
              If you have any questions regarding returns, exchanges,
              refunds, damaged products, cancellations, or your return
              request, please contact the AELITE support team.
            </p>

            <div className="mt-7">
              <a
                href="mailto:support@reign.com"
                className="text-[10px] tracking-[0.18em] uppercase border-b border-black pb-1 hover:text-black/50 hover:border-black/30 transition"
              >
                Contact Support
              </a>
            </div>
          </div>

          {/* LAST UPDATED */}
          <div className="mt-16 pt-6 border-t border-black/10">
            <p className="text-[10px] tracking-[0.15em] uppercase text-black/35">
              Last Updated: October 2026
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ========================================
   POLICY ITEM
======================================== */

function PolicyItem({ number, title, children }) {
  return (
    <article className="grid grid-cols-1 md:grid-cols-[80px_1fr] gap-5 md:gap-8 py-10 border-b border-black/10">
      <div>
        <span className="text-[11px] tracking-[0.15em] text-black/35">
          {number}
        </span>
      </div>

      <div>
        <h2 className="text-xl md:text-2xl font-light tracking-tight mb-5">
          {title}
        </h2>

        <div className="space-y-4 text-sm md:text-[15px] leading-7 text-black/60">
          {children}
        </div>
      </div>
    </article>
  );
}

/* ========================================
   POLICY BULLET
======================================== */

function PolicyBullet({ children }) {
  return (
    <li className="flex gap-3">
      <span className="mt-[11px] w-1 h-1 rounded-full bg-black/40 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export default ReturnExchange;