import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  // Where to go after login (the page the user came from, or home)
  const redirectTo = location.state?.from?.pathname || "/";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // If the user is logged in (just now, or already), leave the login page
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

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
      const response = await API.post("/api/auth/login", formData);

      const { token, user } = response.data;

      // Saves to localStorage and updates auth state.
      // The useEffect above then redirects automatically.
      login(token, user);
    } catch (error) {
      setError(
        error.response?.data?.message || "Invalid email or password."
      );
      setLoading(false);
    }
  };

  return (
    <main className="bg-[#f8f7f4] min-h-screen">
      <section className="min-h-[80vh] flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-12">
            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">
              Welcome Back
            </p>

            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              Sign In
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
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] tracking-[0.2em] uppercase">
                  Password
                </label>

                <button
                  type="button"
                  className="text-[9px] tracking-[0.1em] uppercase text-black/40 hover:text-black"
                >
                  Forgot Password?
                </button>
              </div>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Your password"
                className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-5 mt-4 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="text-center mt-10">
            <p className="text-sm text-black/50">Don't have an account?</p>

            <Link
              to="/register"
              className="inline-block mt-3 text-[10px] tracking-[0.2em] uppercase border-b border-black pb-1"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;