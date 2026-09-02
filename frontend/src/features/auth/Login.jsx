import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { 
  Lock, 
  User, 
  Mail, 
  ArrowRight, 
  Droplet, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2
} from "lucide-react";

const Login = () => {
  const [mode, setMode] = useState("login"); // "login" | "register"
  
  // Login Form State
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register Form State
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  // Status & Feedback
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Password Validation Rules
  const criteria = {
    length: regPassword.length >= 8,
    upper: /[A-Z]/.test(regPassword),
    lower: /[a-z]/.test(regPassword),
    number: /[0-9]/.test(regPassword),
    special: /[!@#$%^&*(),.?":{}|<>_\-+=\[\]\\/`~]/.test(regPassword),
  };

  const passedCount = Object.values(criteria).filter(Boolean).length;
  const isPasswordStrong = passedCount === 5;
  const doPasswordsMatch = regConfirmPassword.length > 0 && regPassword === regConfirmPassword;
  const isRegisterFormValid = 
    regUsername.trim().length >= 3 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail) &&
    isPasswordStrong &&
    doPasswordsMatch;

  const getStrengthMeta = () => {
    if (regPassword.length === 0) return { label: "", color: "bg-slate-200", textColor: "text-slate-400", width: "0%" };
    if (passedCount <= 2) return { label: "Weak", color: "bg-red-500", textColor: "text-red-600", width: "30%" };
    if (passedCount <= 4) return { label: "Medium", color: "bg-amber-500", textColor: "text-amber-600", width: "70%" };
    return { label: "Strong & Secure", color: "bg-emerald-500", textColor: "text-emerald-600", width: "100%" };
  };

  const strengthMeta = getStrengthMeta();

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setIsLoading(true);

    try {
      await login(loginUsername, loginPassword);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid username or password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!isPasswordStrong) {
      setError("Please meet all password requirements before submitting.");
      return;
    }

    if (!doPasswordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      await register(regUsername.trim(), regEmail.trim(), regPassword, "customer");
      setSuccessMsg("Account created successfully! Redirecting...");
      setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccessMsg("");
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans">
      
      {/* Left Side - 7BLUE Product Showcase */}
      <div className="lg:w-7/12 bg-gradient-to-br from-blue-50 via-white to-blue-100/70 flex flex-col justify-center items-center p-6 md:p-12 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200/80">
        {/* Decorative background glows */}
        <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-300/30 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-sky-300/30 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-2xl flex flex-col items-center">
          <div className="w-full bg-white/70 backdrop-blur-md rounded-3xl p-4 md:p-6 shadow-xl shadow-blue-900/5 border border-white/90 transition-transform duration-500 hover:scale-[1.01]">
            <img
              src="/login-banner.png"
              alt="7BLUE Bottled Drinking Water Range"
              className="w-full h-auto max-h-[58vh] object-contain rounded-2xl drop-shadow-md"
            />
          </div>

          <div className="mt-6 text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-bold tracking-wide uppercase mb-2">
              <Droplet size={14} className="text-blue-600 fill-blue-600" />
              100% Pure Drinking Water
            </div>
            <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
              7BLUE Enterprise & POS Management
            </h2>
            <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Real-time inventory tracking, smart cashier point-of-sale, online customer ordering, and automated shift reconciliation.
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Form Panel */}
      <div className="lg:w-5/12 flex items-center justify-center p-6 sm:p-10 md:p-12 bg-white overflow-y-auto">
        <div className="w-full max-w-md">
          
          {/* Header Brand */}
          <div className="flex items-center gap-3 mb-6">
            <img src="/logo.jpeg" alt="7BLUE" className="h-12 w-auto bg-white p-1 rounded-xl shadow-sm border border-slate-100" />
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-blue-600">Secure Portal</span>
              <h3 className="text-lg font-black text-slate-900">7BLUE Bottled Water</h3>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex p-1 bg-slate-100/90 rounded-2xl mb-6 border border-slate-200/80">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                mode === "login"
                  ? "bg-white text-blue-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                mode === "register"
                  ? "bg-white text-blue-700 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Alert Messages */}
          {error && (
            <div className="mb-5 bg-red-50 border-l-4 border-red-500 text-red-700 p-3.5 rounded-r-xl text-xs sm:text-sm font-medium animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-5 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 p-3.5 rounded-r-xl text-xs sm:text-sm font-medium flex items-center gap-2 animate-in fade-in duration-200">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ─── SIGN IN FORM ─── */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Welcome Back</h1>
                <p className="text-slate-500 text-xs sm:text-sm mt-1">Please enter your credentials to sign in.</p>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">Username</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Enter username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">Password</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button 
                type="submit" 
                className={`mt-2 w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-blue-600/25 active:scale-[0.98] cursor-pointer ${isLoading ? "opacity-80 cursor-not-allowed" : ""}`}
                disabled={isLoading}
              >
                <span>{isLoading ? "Signing In..." : "Sign In to Account"}</span>
                {!isLoading && <ArrowRight size={18} />}
              </button>

              <div className="text-center mt-2">
                <span className="text-xs text-slate-500">Don't have an account? </span>
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Create one now
                </button>
              </div>
            </form>
          )}

          {/* ─── REGISTER FORM ─── */}
          {mode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-3.5">
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create Account</h1>
                <p className="text-slate-500 text-xs sm:text-sm mt-0.5">Join 7BLUE to place orders and manage water deliveries.</p>
              </div>

              {/* Username */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">Username</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Choose a username"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">Email Address</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-400"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex justify-between items-center">
                  <span>Password</span>
                  {regPassword.length > 0 && (
                    <span className={`text-[11px] font-bold ${strengthMeta.textColor}`}>
                      {strengthMeta.label}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showRegPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className={`w-full pl-11 pr-11 py-2.5 bg-slate-50 border rounded-xl text-slate-900 text-sm outline-none focus:bg-white transition-all placeholder:text-slate-400 ${
                      regPassword.length > 0
                        ? isPasswordStrong
                          ? "border-emerald-500 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10"
                          : "border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                        : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* Live Strength Bar */}
                {regPassword.length > 0 && (
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full transition-all duration-300 ${strengthMeta.color}`}
                      style={{ width: strengthMeta.width }}
                    />
                  </div>
                )}
              </div>

              {/* Password Validation Checklist */}
              {regPassword.length > 0 && (
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5 text-[11px]">
                  <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px] mb-1">
                    Password Requirements:
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className={`flex items-center gap-1.5 ${criteria.length ? "text-emerald-600 font-semibold" : "text-slate-500"}`}>
                      {criteria.length ? <Check size={13} className="stroke-[3]" /> : <X size={13} className="text-slate-300" />}
                      <span>8+ characters</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${criteria.upper ? "text-emerald-600 font-semibold" : "text-slate-500"}`}>
                      {criteria.upper ? <Check size={13} className="stroke-[3]" /> : <X size={13} className="text-slate-300" />}
                      <span>1 uppercase (A-Z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${criteria.lower ? "text-emerald-600 font-semibold" : "text-slate-500"}`}>
                      {criteria.lower ? <Check size={13} className="stroke-[3]" /> : <X size={13} className="text-slate-300" />}
                      <span>1 lowercase (a-z)</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${criteria.number ? "text-emerald-600 font-semibold" : "text-slate-500"}`}>
                      {criteria.number ? <Check size={13} className="stroke-[3]" /> : <X size={13} className="text-slate-300" />}
                      <span>1 number (0-9)</span>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 pt-0.5 ${criteria.special ? "text-emerald-600 font-semibold" : "text-slate-500"}`}>
                    {criteria.special ? <Check size={13} className="stroke-[3]" /> : <X size={13} className="text-slate-300" />}
                    <span>1 special symbol (e.g. !@#$%^&*)</span>
                  </div>
                </div>
              )}

              {/* Confirm Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex justify-between items-center">
                  <span>Confirm Password</span>
                  {regConfirmPassword.length > 0 && (
                    <span className={`text-[11px] font-bold ${doPasswordsMatch ? "text-emerald-600" : "text-red-500"}`}>
                      {doPasswordsMatch ? "✓ Passwords Match" : "✕ Passwords Don't Match"}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showRegConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className={`w-full pl-11 pr-11 py-2.5 bg-slate-50 border rounded-xl text-slate-900 text-sm outline-none focus:bg-white transition-all placeholder:text-slate-400 ${
                      regConfirmPassword.length > 0
                        ? doPasswordsMatch
                          ? "border-emerald-500 focus:border-emerald-600 focus:ring-4 focus:ring-emerald-500/10"
                          : "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                        : "border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showRegConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit Register Button */}
              <button 
                type="submit" 
                className={`mt-2 w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-lg shadow-blue-600/25 active:scale-[0.98] cursor-pointer ${
                  isLoading || !isRegisterFormValid ? "opacity-75 cursor-not-allowed" : ""
                }`}
                disabled={isLoading || !isRegisterFormValid}
              >
                <ShieldCheck size={18} />
                <span>{isLoading ? "Creating Account..." : "Create Free Account"}</span>
              </button>

              <div className="text-center mt-1">
                <span className="text-xs text-slate-500">Already registered? </span>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Sign In here
                </button>
              </div>
            </form>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-400">
              7BLUE Bottled Water Management &copy; {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
