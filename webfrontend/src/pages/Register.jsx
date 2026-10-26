import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await API.post("/api/auth/register", formData);

      navigate("/login");

    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#f8f7f4] min-h-screen">
      <section className="min-h-[80vh] flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">

          <div className="text-center mb-12">
            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
              Join AUREL
            </p>

            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              Create Account
            </h1>
          </div>

          {error && (
            <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="Your full name"
                className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">
                Email
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Your email address"
                className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">
                Phone
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="Your phone number"
                className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                placeholder="Create a password"
                className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-5 mt-4 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="text-center mt-10">
            <p className="text-sm text-black/50">
              Already have an account?
            </p>

            <Link
              to="/login"
              className="inline-block mt-3 text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1"
            >
              Sign In
            </Link>
          </div>

        </div>
      </section>
    </main>
  );
}

export default Register;