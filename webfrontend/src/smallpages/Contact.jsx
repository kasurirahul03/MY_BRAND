import { useState } from "react";
import { Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import API from "../services/api";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      await API.post("/api/contact", form);

      alert(
        "Thank you for contacting AELITE. We’ll get back to you soon."
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);

      alert(
        error.response?.data?.message ||
          "Something went wrong. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8f7f4]">
      {/* Header */}
      <section className="px-5 md:px-10 lg:px-16 pt-16 md:pt-24 pb-14">
        <div className="max-w-6xl mx-auto">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            Get In Touch
          </p>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight">
            Contact Us
          </h1>

          <p className="mt-6 max-w-xl text-sm md:text-base text-black/50 leading-7">
            Have a question about an order, product, delivery, or anything
            else? Our team is here to help.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-5 md:px-10 lg:px-16 pb-20 md:pb-28">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-14 lg:gap-24">

          {/* Contact Information */}
          <div>
            <h2 className="text-xl md:text-2xl font-light tracking-tight mb-8">
              Let’s talk.
            </h2>

            <div className="space-y-7">

              {/* Email */}
              <div className="flex gap-5">
                <div className="w-10 h-10 border border-black/10 flex items-center justify-center shrink-0">
                  <Mail size={17} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-2">
                    Email
                  </p>

                  <a
                    href="mailto:support@reign.com"
                    className="text-sm hover:opacity-50 transition-opacity"
                  >
                    support@reign.com
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex gap-5">
                <div className="w-10 h-10 border border-black/10 flex items-center justify-center shrink-0">
                  <Phone size={17} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-2">
                    Phone
                  </p>

                  <a
                    href="tel:+919999999999"
                    className="text-sm hover:opacity-50 transition-opacity"
                  >
                    +91 99999 99999
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex gap-5">
                <div className="w-10 h-10 border border-black/10 flex items-center justify-center shrink-0">
                  <MapPin size={17} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-2">
                    Location
                  </p>

                  <p className="text-sm leading-6 text-black/65">
                    AELITE
                    <br />
                    India
                  </p>
                </div>
              </div>
            </div>

            {/* Support Note */}
            <div className="mt-14 pt-8 border-t border-black/10">
              <p className="text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                Customer Support
              </p>

              <p className="text-sm text-black/55 leading-7">
                For order-related questions, please include your order number
                in your message so our team can assist you faster.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div>
            <form onSubmit={handleSubmit} className="space-y-7">

              {/* Name */}
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  required
                  className="w-full bg-transparent border-b border-black/20 py-3 text-sm outline-none placeholder:text-black/30 focus:border-black transition-colors"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  className="w-full bg-transparent border-b border-black/20 py-3 text-sm outline-none placeholder:text-black/30 focus:border-black transition-colors"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Phone
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91"
                  className="w-full bg-transparent border-b border-black/20 py-3 text-sm outline-none placeholder:text-black/30 focus:border-black transition-colors"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Subject
                </label>

                <input
                  type="text"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="How can we help?"
                  required
                  className="w-full bg-transparent border-b border-black/20 py-3 text-sm outline-none placeholder:text-black/30 focus:border-black transition-colors"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-[10px] tracking-[0.2em] uppercase text-black/40 mb-3">
                  Message
                </label>

                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  rows="5"
                  required
                  className="w-full resize-none bg-transparent border-b border-black/20 py-3 text-sm outline-none placeholder:text-black/30 focus:border-black transition-colors"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group inline-flex items-center gap-4 bg-black text-white px-7 py-4 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Send Message"}

                {!loading && (
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Bottom Statement */}
      <section className="border-t border-black/10 px-5 md:px-10 lg:px-16 py-16">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-4">
            AELITE
          </p>

          <h2 className="text-2xl md:text-4xl font-light tracking-tight">
            Designed to be remembered.
          </h2>
        </div>
      </section>
    </main>
  );
}

export default Contact;