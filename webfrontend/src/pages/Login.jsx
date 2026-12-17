import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/API";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    user,
    isAuthenticated,
  } = useAuth();

  const redirectTo =
    location.state?.from?.pathname || "/";

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");

  const [step, setStep] = useState("mobile");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [msg91Ready, setMsg91Ready] = useState(false);

  // Guards against double initialization
  // and double submission
  const msg91Initialized = useRef(false);
  const sendingRef = useRef(false);
  const verifyingRef = useRef(false);


  // ======================================================
  // REDIRECT IF ALREADY AUTHENTICATED
  // ======================================================

  useEffect(() => {
    if (!isAuthenticated) return;

    // ADMIN → DIRECTLY TO ADMIN PANEL
    if (user?.role === "admin") {
      navigate("/admin", {
        replace: true,
      });

      return;
    }

    // CUSTOMER → NORMAL DESTINATION
    navigate(redirectTo, {
      replace: true,
    });

  }, [
    isAuthenticated,
    user,
    navigate,
    redirectTo,
  ]);


  // ======================================================
  // LOAD MSG91 SCRIPT
  // ======================================================

  useEffect(() => {
    const existingScript =
      document.querySelector(
        'script[data-msg91="otp-widget"]'
      );

    if (existingScript) {
      if (
        typeof window.initSendOTP ===
        "function"
      ) {
        setMsg91Ready(true);
      } else {
        existingScript.addEventListener(
          "load",
          () => setMsg91Ready(true)
        );
      }

      return;
    }

    const script =
      document.createElement("script");

    script.src =
      "https://verify.msg91.com/otp-provider.js";

    script.async = true;

    script.setAttribute(
      "data-msg91",
      "otp-widget"
    );

    script.onload = () =>
      setMsg91Ready(true);

    script.onerror = () =>
      setError(
        "Unable to load OTP service. Please refresh the page."
      );

    document.head.appendChild(script);

  }, []);


  // ======================================================
  // INITIALIZE MSG91 ONCE
  // ======================================================

  useEffect(() => {
    if (
      !msg91Ready ||
      msg91Initialized.current
    ) {
      return;
    }

    if (
      typeof window.initSendOTP !==
      "function"
    ) {
      return;
    }

    try {
      window.initSendOTP({
        widgetId:
          import.meta.env
            .VITE_MSG91_WIDGET_ID,

        tokenAuth:
          import.meta.env
            .VITE_MSG91_TOKEN_AUTH,

        exposeMethods: true,

        success: (data) => {
          console.log(
            "MSG91 SUCCESS:",
            data
          );
        },

        failure: (err) => {
          console.error(
            "MSG91 FAILURE:",
            err
          );
        },
      });

      msg91Initialized.current =
        true;

    } catch (err) {
      console.error(
        "MSG91 init error:",
        err
      );

      setError(
        "Unable to start OTP service. Please refresh the page."
      );
    }

  }, [msg91Ready]);


  // ======================================================
  // FRIENDLY ERROR
  // ======================================================

  const readableError = (
    err,
    fallback
  ) => {
    const message =
      err?.message || "";

    if (
      message === "IPBlocked" ||
      err?.code === "408"
    ) {
      return "Too many attempts. Please wait a few minutes and try again.";
    }

    return message || fallback;
  };


  // ======================================================
  // SEND OTP
  // ======================================================

  const sendOTP = (event) => {
    event.preventDefault();

    if (
      sendingRef.current ||
      loading
    ) {
      return;
    }

    setError("");


    // NAME VALIDATION
    if (!name.trim()) {
      setError(
        "Please enter your name."
      );

      return;
    }


    // MOBILE VALIDATION
    const cleanMobile =
      mobile.replace(/\D/g, "");

    if (
      cleanMobile.length !== 10
    ) {
      setError(
        "Please enter a valid 10-digit mobile number."
      );

      return;
    }


    // MSG91 CHECK
    if (
      !msg91Initialized.current ||
      typeof window.sendOtp !==
        "function"
    ) {
      setError(
        "OTP service is still loading. Please wait a moment."
      );

      return;
    }


    sendingRef.current = true;
    setLoading(true);

    const identifier =
      `91${cleanMobile}`;


    try {
      window.sendOtp(

        identifier,

        // --------------------------------
        // OTP SENT
        // --------------------------------
        (data) => {
          console.log(
            "OTP SENT:",
            data
          );

          sendingRef.current =
            false;

          setStep("otp");

          setLoading(false);

          setError("");
        },

        // --------------------------------
        // OTP SEND FAILED
        // --------------------------------
        (err) => {
          console.error(
            "OTP SEND ERROR:",
            err
          );

          sendingRef.current =
            false;

          setError(
            readableError(
              err,
              "Unable to send OTP. Please try again."
            )
          );

          setLoading(false);
        }
      );

    } catch (err) {
      console.error(
        "Send OTP Error:",
        err
      );

      sendingRef.current =
        false;

      setError(
        readableError(
          err,
          "Unable to send OTP. Please try again."
        )
      );

      setLoading(false);
    }
  };


  // ======================================================
  // VERIFY OTP
  // ======================================================

  const verifyOTP = (event) => {
    event.preventDefault();

    if (
      verifyingRef.current ||
      loading
    ) {
      return;
    }

    setError("");


    // OTP VALIDATION
    if (otp.length !== 4) {
      setError(
        "Please enter the 4-digit OTP."
      );

      return;
    }


    // MSG91 VERIFY CHECK
    if (
      typeof window.verifyOtp !==
      "function"
    ) {
      setError(
        "OTP service is not ready. Please refresh the page."
      );

      return;
    }


    verifyingRef.current = true;

    setLoading(true);

    const identifier =
      `91${mobile.replace(/\D/g, "")}`;


    try {
      window.verifyOtp(

        Number(otp),

        // ==================================================
        // OTP VERIFIED
        // ==================================================
        async (data) => {

          try {

            // ----------------------------------------------
            // EXTRACT MSG91 ACCESS TOKEN
            // ----------------------------------------------

            const accessToken =
              typeof data?.message ===
              "string"

                ? data.message

                : data?.accessToken ||
                  data?.access_token ||
                  data?.["access-token"] ||
                  data?.token ||
                  data?.jwt ||
                  data?.message
                    ?.accessToken ||
                  data?.message
                    ?.access_token ||
                  data?.message
                    ?.["access-token"];


            if (!accessToken) {
              throw new Error(
                "MSG91 access token was not received."
              );
            }


            // ----------------------------------------------
            // SEND VERIFIED TOKEN TO BACKEND
            // ----------------------------------------------

            const response =
              await API.post(
                "/api/auth/verify-msg91-token",
                {
                  name:
                    name.trim(),

                  mobile:
                    identifier,

                  accessToken,
                }
              );


            // ----------------------------------------------
            // VALIDATE RESPONSE
            // ----------------------------------------------

            if (
              !response.data?.token ||
              !response.data?.user
            ) {
              throw new Error(
                "Invalid response received from server."
              );
            }


            // ----------------------------------------------
            // GET USER
            // ----------------------------------------------

            const loggedInUser =
              response.data.user;


            console.log(
              "LOGIN USER:",
              loggedInUser
            );


            // ----------------------------------------------
            // SAVE LOGIN
            // ----------------------------------------------

            login(
              response.data.token,
              loggedInUser
            );


            // ==================================================
            // ADMIN → DIRECTLY OPEN ADMIN PANEL
            // ==================================================

            if (
              loggedInUser.role ===
              "admin"
            ) {

              navigate(
                "/admin",
                {
                  replace: true,
                }
              );

              return;
            }


            // ==================================================
            // CUSTOMER → NORMAL WEBSITE
            // ==================================================

            navigate(
              redirectTo,
              {
                replace: true,
              }
            );

          } catch (err) {

            console.error(
              "Backend authentication error:",
              err.response?.data ||
                err.message
            );

            setError(
              err.response?.data
                ?.message ||
                err.message ||
                "Login failed. Please try again."
            );

            setLoading(false);

          } finally {

            verifyingRef.current =
              false;
          }
        },


        // ==================================================
        // OTP VERIFICATION FAILED
        // ==================================================

        (err) => {

          console.error(
            "OTP VERIFICATION ERROR:",
            err
          );

          verifyingRef.current =
            false;

          setError(
            readableError(
              err,
              "Invalid OTP. Please try again."
            )
          );

          setLoading(false);
        }
      );

    } catch (err) {

      console.error(
        "Verify OTP Error:",
        err
      );

      verifyingRef.current =
        false;

      setError(
        readableError(
          err,
          "Unable to verify OTP."
        )
      );

      setLoading(false);
    }
  };


  // ======================================================
  // CHANGE NUMBER
  // ======================================================

  const changeNumber = () => {
    setOtp("");

    setError("");

    setStep("mobile");
  };


  // ======================================================
  // UI
  // ======================================================

  return (
    <main className="bg-[#f8f7f4] min-h-screen">

      <section className="min-h-[80vh] flex items-center justify-center px-5 py-16">

        <div className="w-full max-w-md">


          {/* HEADER */}

          <div className="text-center mb-12">

            <p className="text-[10px] tracking-[0.3em] uppercase text-black/40 mb-5">

              {step === "mobile"
                ? "Welcome to AELITE"
                : "Verification"}

            </p>


            <h1 className="text-4xl md:text-5xl font-light tracking-tight">

              {step === "mobile"
                ? "Sign In"
                : "Enter OTP"}

            </h1>

          </div>


          {/* ERROR */}

          {error && (

            <div className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">

              {error}

            </div>

          )}


          {/* MOBILE FORM */}

          {step === "mobile" && (

            <form
              onSubmit={sendOTP}
              className="space-y-7"
            >

              {/* NAME */}

              <div>

                <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">

                  Name

                </label>


                <input
                  type="text"
                  value={name}

                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }

                  required

                  autoComplete="name"

                  placeholder="Your name"

                  className="w-full bg-transparent border-b border-black/20 py-4 text-sm outline-none focus:border-black transition"
                />

              </div>


              {/* MOBILE */}

              <div>

                <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">

                  Mobile Number

                </label>


                <div className="flex items-center border-b border-black/20 focus-within:border-black transition">

                  <span className="text-sm text-black/50 pr-3">

                    +91

                  </span>


                  <input
                    type="tel"

                    inputMode="numeric"

                    value={mobile}

                    onChange={(event) => {

                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ""
                        );

                      setMobile(
                        value.slice(
                          0,
                          10
                        )
                      );

                    }}

                    required

                    autoComplete="tel"

                    placeholder="9876543210"

                    className="w-full bg-transparent py-4 text-sm outline-none"
                  />

                </div>

              </div>


              {/* CONTINUE */}

              <button
                type="submit"

                disabled={
                  loading ||
                  !msg91Ready
                }

                className="w-full bg-black text-white py-5 mt-4 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50"
              >

                {loading
                  ? "Sending OTP..."
                  : "Continue"}

              </button>

            </form>

          )}


          {/* OTP FORM */}

          {step === "otp" && (

            <form
              onSubmit={verifyOTP}
              className="space-y-7"
            >

              <div className="text-center">

                <p className="text-sm text-black/50">

                  OTP sent to

                </p>


                <p className="text-sm mt-2">

                  +91 {mobile}

                </p>

              </div>


              {/* OTP */}

              <div>

                <label className="block text-[10px] tracking-[0.2em] uppercase mb-3">

                  One-Time Password

                </label>


                <input
                  type="text"

                  inputMode="numeric"

                  autoComplete="one-time-code"

                  value={otp}

                  onChange={(event) => {

                    const value =
                      event.target.value.replace(
                        /\D/g,
                        ""
                      );

                    setOtp(
                      value.slice(
                        0,
                        4
                      )
                    );

                  }}

                  maxLength={4}

                  required

                  autoFocus

                  placeholder="Enter 4-digit OTP"

                  className="w-full bg-transparent border-b border-black/20 py-4 text-center text-lg tracking-[0.5em] outline-none focus:border-black transition"
                />

              </div>


              {/* VERIFY */}

              <button
                type="submit"

                disabled={loading}

                className="w-full bg-black text-white py-5 text-[10px] tracking-[0.2em] uppercase hover:bg-black/80 transition disabled:opacity-50"
              >

                {loading
                  ? "Verifying..."
                  : "Verify OTP"}

              </button>


              {/* CHANGE NUMBER */}

              <button
                type="button"

                onClick={changeNumber}

                disabled={loading}

                className="w-full text-[10px] tracking-[0.2em] uppercase text-black/50 hover:text-black transition disabled:opacity-50"
              >

                Change Mobile Number

              </button>

            </form>

          )}


          {/* FOOTER */}

          <div className="text-center mt-12">

            <p className="text-[10px] tracking-[0.15em] uppercase text-black/30">

              Secure login powered by OTP

            </p>

          </div>

        </div>

      </section>

    </main>
  );
}

export default Login;