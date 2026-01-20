import React, { useState, useEffect } from "react";
import { Link, NavLink, useSearchParams } from "react-router-dom";
import {
  Menu,
  X,
  Plus,
  Eye,
  EyeOff,
  User,
  LogOut,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/treksbe_logo.png";

const Navbar = () => {
  const { user, login, signup, logout, isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const activeStatus = searchParams.get("status");

  const [isOpen, setIsOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);

  // New state for the "Not Updated" popup
  const [showComingSoon, setShowComingSoon] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  // Prevent scrolling when modals are open
  useEffect(() => {
    document.body.style.overflow =
      showLogin || showSignup || isOpen || showComingSoon ? "hidden" : "unset";
  }, [showLogin, showSignup, isOpen, showComingSoon]);

  // Close modals on successful auth
  useEffect(() => {
    if (isAuthenticated) {
      setShowLogin(false);
      setShowSignup(false);
      setError("");
      setLoginForm({ email: "", password: "" });
      setSignupForm({ username: "", email: "", password: "" });
    }
  }, [isAuthenticated]);

  const navLinks = [
    { name: "New Launch", path: "/new-launches" },
    { name: "Buy", status: "sale" },
    { name: "Rent", status: "rent" },
    { name: "Commercial Sale", status: "commercial-sale" },
    { name: "Commercial Lease", status: "commercial-lease" },
  ];

  // --- Handlers ---

  const handleInputChange = (e, formType) => {
    const { name, value } = e.target;
    if (formType === "login") {
      setLoginForm((prev) => ({ ...prev, [name]: value }));
    } else {
      setSignupForm((prev) => ({ ...prev, [name]: value }));
    }
    setError(""); // Clear error on type
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(loginForm.email, loginForm.password);
      if (!result.success) setError(result.error || "Login failed");
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    if (signupForm.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    setLoading(true);
    try {
      const result = await signup(
        signupForm.username,
        signupForm.email,
        signupForm.password
      );
      if (!result.success) setError(result.error || "Signup failed");
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  const switchModal = (to) => {
    setError("");
    if (to === "signup") {
      setShowLogin(false);
      setShowSignup(true);
    } else {
      setShowSignup(false);
      setShowLogin(true);
    }
  };

  // Logic to handle Commercial links
  const handleLinkClick = (e, link) => {
    if (link.status === "commercial-sale" || link.status === "commercial-lease") {
      e.preventDefault(); // Stop navigation
      setIsOpen(false);   // Close mobile menu if open
      setShowComingSoon(true); // Show the popup
    } else {
      // For other links, just close mobile menu (if open)
      setIsOpen(false);
    }
  };

  const getLink = (link) =>
    link.status ? `/properties?status=${link.status}` : link.path;

  const isActive = (link) =>
    link.status
      ? activeStatus === link.status
      : window.location.pathname === link.path;

  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  return (
    <>
      {/* ================= NAVBAR ================= */}
      {/* Changed: Added bg-white/90 and backdrop-blur-md for glass effect, refined border */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-[50] h-[72px] flex items-center transition-all">
        <div className="max-w-7xl mx-auto px-4 w-full flex items-center justify-between">
          <Link to="/">
            <img
              src={logo}
              alt="Treksbe"
              className="h-9 sm:h-10 md:h-11 w-auto object-contain hover:opacity-90 transition-opacity"
            />
          </Link>

          {/* DESKTOP LINKS */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={getLink(link)}
                onClick={(e) => handleLinkClick(e, link)}
                // Changed: From underline to pill-shaped hover effect
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  isActive(link)
                    ? "bg-blue-50 text-[#0052A1]"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* ACTIONS (Desktop) */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Changed: Refined user badge style */}
                <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 pl-2 pr-4 py-1.5 rounded-full">
                  <div className="bg-white p-1 rounded-full shadow-sm">
                    <User size={16} className="text-[#0052A1]" />
                  </div>
                  <span className="font-semibold text-gray-700 text-sm">
                    {user?.username || "User"}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => setShowLogin(true)}
                  className="text-gray-600 font-semibold hover:text-[#0052A1] px-4 py-2 transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => setShowSignup(true)}
                  // Changed: Softer shadow, refined border
                  className="border border-gray-200 text-gray-700 px-5 py-2 rounded-full font-semibold hover:border-[#0052A1] hover:text-[#0052A1] bg-white transition-all shadow-sm"
                >
                  Sign Up
                </button>
              </>
            )}

            <Link
              to="/post-property"
              // Changed: Better shadow, gradient feel on hover
              className="bg-[#0052A1] text-white px-5 py-2.5 rounded-full flex items-center gap-2 hover:bg-[#004080] transition shadow-lg shadow-blue-900/20"
            >
              <Plus size={16} />
              <span className="font-medium text-sm">Post Property</span>
              <span className="bg-yellow-400 text-yellow-900 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">
                FREE
              </span>
            </Link>
          </div>

          {/* MOBILE MENU TOGGLE */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {/* ================= MOBILE MENU ================= */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b shadow-xl overflow-hidden fixed w-full z-40 top-[72px]"
          >
            <div className="flex flex-col p-4 space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={getLink(link)}
                  onClick={(e) => handleLinkClick(e, link)}
                  // Changed: Added hover background and rounded corners
                  className={`text-base font-medium px-4 py-3 rounded-xl transition-colors ${
                    isActive(link) 
                      ? "bg-blue-50 text-[#0052A1]" 
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="h-px bg-gray-100 my-2" />

              {!isAuthenticated ? (
                <div className="flex flex-col gap-3 pt-2">
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setShowLogin(true);
                    }}
                    className="w-full text-center py-3 text-[#0052A1] font-bold bg-blue-50 rounded-xl"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      setShowSignup(true);
                    }}
                    className="w-full text-center py-3 bg-[#0052A1] text-white font-bold rounded-xl shadow-md"
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 w-full py-3 bg-red-50 text-red-600 font-bold rounded-xl mt-2"
                >
                  <LogOut size={18} /> Logout
                </button>
              )}

              <Link
                to="/post-property"
                onClick={() => setIsOpen(false)}
                className="bg-[#0052A1] text-white text-center py-3.5 rounded-xl font-bold flex justify-center items-center gap-2 mt-2 shadow-lg shadow-blue-900/20"
              >
                Post Property <span className="bg-yellow-400 text-yellow-900 text-xs px-1.5 py-0.5 rounded font-extrabold uppercase">FREE</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= COMING SOON / NOT UPDATED MODAL ================= */}
      <AnimatePresence>
        {showComingSoon && (
          <motion.div
            // Changed: Darker overlay with blur
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={backdropVariants}
            onClick={() => setShowComingSoon(false)}
          >
            <motion.div
              // Changed: More rounded, cleaner shadow
              className="bg-white rounded-3xl w-full max-w-sm p-8 relative shadow-2xl flex flex-col items-center text-center border border-white/50"
              variants={modalVariants}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-blue-50 p-4 rounded-full mb-5 text-[#0052A1]">
                <AlertCircle size={40} />
              </div>
              
              <h2 className="text-xl font-bold text-gray-900 mb-2">Coming Soon</h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                This feature is not updated yet. Please check back later!
              </p>

              <button
                onClick={() => setShowComingSoon(false)}
                className="bg-[#0052A1] text-white px-8 py-3 rounded-xl font-semibold hover:bg-[#004080] transition shadow-lg shadow-blue-900/20 w-full"
              >
                Okay, Got it
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= LOGIN MODAL ================= */}
      <AnimatePresence>
        {showLogin && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={backdropVariants}
            onClick={() => setShowLogin(false)}
          >
            <motion.div
              className="bg-white rounded-3xl w-full max-w-md p-8 sm:p-10 relative shadow-2xl"
              variants={modalVariants}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowLogin(false)}
                className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>

              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                <p className="text-gray-500">Login to continue to Treksbe</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl mb-6 text-sm font-medium flex items-center gap-2">
                  <AlertCircle size={16}/> {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                  {/* Changed: Input style to gray background */}
                  <input
                    type="email"
                    name="email"
                    required
                    value={loginForm.email}
                    onChange={(e) => handleInputChange(e, "login")}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-[#0052A1] outline-none transition placeholder:text-gray-400"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      required
                      value={loginForm.password}
                      onChange={(e) => handleInputChange(e, "login")}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-[#0052A1] outline-none transition placeholder:text-gray-400"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link to="/forgot-password" onClick={() => setShowLogin(false)} className="text-sm font-medium text-[#0052A1] hover:underline">
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0052A1] text-white py-3.5 rounded-xl font-bold hover:bg-[#004080] transition shadow-lg shadow-blue-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : "Login"}
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-gray-600">
                Don't have an account?{" "}
                <button
                  onClick={() => switchModal("signup")}
                  className="text-[#0052A1] font-bold hover:underline"
                >
                  Sign Up
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SIGNUP MODAL ================= */}
      <AnimatePresence>
        {showSignup && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={backdropVariants}
            onClick={() => setShowSignup(false)}
          >
            <motion.div
              className="bg-white rounded-3xl w-full max-w-md p-8 sm:p-10 relative shadow-2xl"
              variants={modalVariants}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowSignup(false)}
                className="absolute top-4 right-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>

              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Create Account</h2>
                <p className="text-gray-500">Join Treksbe for free</p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-xl mb-6 text-sm font-medium flex items-center gap-2">
                  <AlertCircle size={16}/> {error}
                </div>
              )}

              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="username"
                    required
                    value={signupForm.username}
                    onChange={(e) => handleInputChange(e, "signup")}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-[#0052A1] outline-none transition placeholder:text-gray-400"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => handleInputChange(e, "signup")}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-[#0052A1] outline-none transition placeholder:text-gray-400"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showSignupPassword ? "text" : "password"}
                      name="password"
                      required
                      value={signupForm.password}
                      onChange={(e) => handleInputChange(e, "signup")}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-[#0052A1] outline-none transition placeholder:text-gray-400"
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword(!showSignupPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                    >
                      {showSignupPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0052A1] text-white py-3.5 rounded-xl font-bold hover:bg-[#004080] transition shadow-lg shadow-blue-900/20 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center mt-2"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : "Sign Up"}
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-gray-600">
                Already have an account?{" "}
                <button
                  onClick={() => switchModal("login")}
                  className="text-[#0052A1] font-bold hover:underline"
                >
                  Login
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;