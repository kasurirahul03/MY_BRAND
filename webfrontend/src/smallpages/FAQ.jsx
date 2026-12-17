import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "How can I place an order?",
    answer:
      "Browse our collection, select the product you want, choose the available size and quantity, and add it to your cart. Proceed to checkout, enter your delivery details, and complete the payment.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept online payments through our secure payment gateway. Available payment options may include cards, UPI, net banking, and other supported payment methods.",
  },
  {
    question: "How long will my order take to arrive?",
    answer:
      "Delivery time depends on your location and the courier service. Once your order is shipped, you will receive the relevant shipping and tracking information.",
  },
  {
    question: "Do you offer returns or exchanges?",
    answer:
      "Yes. Eligible products can be returned or exchanged according to our Return & Exchange Policy. Please check the policy before submitting a request.",
  },
  {
    question: "How do I request a return or exchange?",
    answer:
      "You can submit a request through the Exchange/Return Request option available under our Policies section. Make sure your order meets the eligibility requirements.",
  },
  {
    question: "Can I cancel my order?",
    answer:
      "Orders can only be cancelled before they are dispatched. Once an order has been dispatched, cancellation may no longer be possible.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Once your order has been shipped, you can use the tracking information provided to follow its delivery status.",
  },
  {
    question: "What should I do if I receive a damaged or incorrect product?",
    answer:
      "Please contact us as soon as possible after receiving the order. Provide your order details and clear photographs of the product and packaging so we can review the issue.",
  },
  {
    question: "Can I change my shipping address after placing an order?",
    answer:
      "Please contact us as soon as possible if you need to change your shipping address. Address changes may not be possible once the order has been processed or dispatched.",
  },
  {
    question: "Are shipping charges refundable?",
    answer:
      "Shipping charges are generally non-refundable. Please refer to our Return & Exchange Policy for the complete terms.",
  },
  {
    question: "Are sale or promotional products eligible for return?",
    answer:
      "Certain sale, promotional, coupon, bundle, or special-offer products may be final sale and may not qualify for return or exchange. Please check the product or promotion terms before purchasing.",
  },
  {
    question: "How can I contact AELITE?",
    answer:
      "For questions regarding orders, products, returns, or other assistance, please use the contact information provided on our website.",
  },
];

function FAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <main className="min-h-screen bg-[#f8f7f4]">
      {/* Header */}
      <section className="px-5 md:px-10 lg:px-16 pt-16 md:pt-24 pb-12">
        <div className="max-w-4xl mx-auto">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            Help Centre
          </p>

          <h1 className="text-4xl md:text-6xl font-light tracking-tight">
            Frequently Asked Questions
          </h1>

          <p className="mt-5 max-w-2xl text-sm md:text-base text-black/50 leading-7">
            Find answers to some of the most common questions about AELITE,
            orders, delivery, returns, exchanges, and payments.
          </p>
        </div>
      </section>

      {/* FAQ List */}
      <section className="px-5 md:px-10 lg:px-16 pb-20 md:pb-28">
        <div className="max-w-4xl mx-auto border-t border-black/10">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={index}
                className="border-b border-black/10"
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="text-sm md:text-base font-medium tracking-tight">
                    {faq.question}
                  </span>

                  <ChevronDown
                    size={18}
                    strokeWidth={1.5}
                    className={`shrink-0 transition-transform duration-300 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100 pb-6"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-3xl pr-8 text-sm leading-7 text-black/55">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-black/10 px-5 md:px-10 lg:px-16 py-16 md:py-20">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            Still Need Help?
          </p>

          <h2 className="text-2xl md:text-3xl font-light tracking-tight">
            We’re here to help.
          </h2>

          <p className="mt-4 text-sm text-black/50 leading-7 max-w-xl mx-auto">
            If you cannot find the answer you are looking for, feel free to
            reach out to our team.
          </p>

          <a
            href="/about"
            className="inline-flex mt-7 border border-black px-7 py-3 text-[10px] tracking-[0.2em] uppercase hover:bg-black hover:text-white transition-colors"
          >
            Contact Us
          </a>
        </div>
      </section>
    </main>
  );
}

export default FAQ;