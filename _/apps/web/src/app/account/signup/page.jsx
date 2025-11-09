import { useState } from "react";
import useAuth from "@/utils/useAuth";
import {
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  UserCheck,
  Truck,
  Store,
} from "lucide-react";

function MainComponent() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);

  const { signUpWithCredentials, signInWithGoogle } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !name) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      // Store role in localStorage for onboarding
      localStorage.setItem("pendingRole", role);

      await signUpWithCredentials({
        email,
        password,
        name,
        callbackUrl: "/onboarding",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin:
          "Couldn't start sign-up. Please try again or use a different method.",
        OAuthCallback: "Sign-up failed after redirecting. Please try again.",
        OAuthCreateAccount:
          "Couldn't create an account with this sign-up option. Try another one.",
        EmailCreateAccount:
          "This email can't be used. It may already be registered.",
        Callback: "Something went wrong during sign-up. Please try again.",
        OAuthAccountNotLinked:
          "This account is linked to a different sign-in method. Try using that instead.",
        CredentialsSignin:
          "Invalid email or password. If you already have an account, try signing in instead.",
        AccessDenied: "You don't have permission to sign up.",
        Configuration:
          "Sign-up isn't working right now. Please try again later.",
        Verification: "Your sign-up link has expired. Request a new one.",
      };

      setError(
        errorMessages[err.message] || "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      // Store role in localStorage for onboarding
      localStorage.setItem("pendingRole", role);

      await signInWithGoogle({
        callbackUrl: "/onboarding",
        redirect: true,
      });
    } catch (err) {
      setError("Google sign-up failed. Please try again.");
    }
  };

  const roles = [
    {
      id: "customer",
      label: "Customer",
      description: "Order food from restaurants",
      icon: User,
    },
    {
      id: "driver",
      label: "Delivery Driver",
      description: "Deliver orders to customers",
      icon: Truck,
    },
    {
      id: "restaurant",
      label: "Restaurant Owner",
      description: "Manage restaurant and menu",
      icon: Store,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl border border-[#E4E8EE] dark:border-[#333333] p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              Join FoodDelivery
            </h1>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm">
              Create your account to get started
            </p>
          </div>

          {/* Google Sign Up */}
          <button
            onClick={handleGoogleSignUp}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-[#E4E8EE] dark:border-[#333333] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] active:bg-[#ECEFF4] dark:active:bg-[#333333] transition-colors mb-6"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-[#1F2739] dark:text-[#FFFFFF] font-medium">
              Continue with Google
            </span>
          </button>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E4E8EE] dark:border-[#333333]"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white dark:bg-[#1E1E1E] text-[#5D667E] dark:text-[#B0B0B0]">
                Or continue with email
              </span>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-6">
            {/* Role Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                I want to
              </label>
              <div className="grid gap-3">
                {roles.map((roleOption) => {
                  const IconComponent = roleOption.icon;
                  return (
                    <button
                      key={roleOption.id}
                      type="button"
                      onClick={() => setRole(roleOption.id)}
                      className={`flex items-center gap-3 p-3 border rounded-lg transition-colors text-left ${
                        role === roleOption.id
                          ? "border-[#0C8657] dark:border-[#22C55E] bg-[#E9F6F1] dark:bg-[#0C8657]/20"
                          : "border-[#E4E8EE] dark:border-[#333333] hover:bg-[#F6F8FA] dark:hover:bg-[#262626]"
                      }`}
                    >
                      <IconComponent
                        size={20}
                        className={
                          role === roleOption.id
                            ? "text-[#0C8657] dark:text-[#22C55E]"
                            : "text-[#9DA5BC] dark:text-[#888888]"
                        }
                      />
                      <div>
                        <div
                          className={`font-medium ${
                            role === roleOption.id
                              ? "text-[#0C8657] dark:text-[#22C55E]"
                              : "text-[#1F2739] dark:text-[#FFFFFF]"
                          }`}
                        >
                          {roleOption.label}
                        </div>
                        <div
                          className={`text-xs ${
                            role === roleOption.id
                              ? "text-[#0C8657] dark:text-[#22C55E]"
                              : "text-[#5D667E] dark:text-[#B0B0B0]"
                          }`}
                        >
                          {roleOption.description}
                        </div>
                      </div>
                      {role === roleOption.id && (
                        <UserCheck
                          size={16}
                          className="text-[#0C8657] dark:text-[#22C55E] ml-auto"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                Full Name
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                />
                <input
                  required
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                />
                <input
                  required
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-10 pr-4 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#1F2739] dark:text-[#FFFFFF]">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888]"
                />
                <input
                  required
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full pl-10 pr-12 py-3 bg-[#F6F8FA] dark:bg-[#262626] border border-[#E4E8EE] dark:border-[#333333] rounded-lg text-[#1F2739] dark:text-[#FFFFFF] placeholder-[#9DA5BC] dark:placeholder-[#888888] focus:border-[#0C8657] dark:focus:border-[#22C55E] focus:outline-none focus:ring-2 focus:ring-[#0C8657]/20 dark:focus:ring-[#22C55E]/20 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#9DA5BC] dark:text-[#888888] hover:text-[#5D667E] dark:hover:text-[#B0B0B0] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-[#FEF2F2] dark:bg-[#EF4444]/20 border border-[#FCA5A5] dark:border-[#EF4444]/30 rounded-lg">
                <p className="text-sm text-[#E95D5D] dark:text-[#EF4444]">
                  {error}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] active:bg-[#085339] dark:active:bg-[#065f46] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>

            <p className="text-center text-sm text-[#5D667E] dark:text-[#B0B0B0]">
              Already have an account?{" "}
              <a
                href={`/account/signin${
                  typeof window !== "undefined" ? window.location.search : ""
                }`}
                className="text-[#0C8657] dark:text-[#22C55E] hover:text-[#0a6b47] dark:hover:text-[#16A34A] font-medium transition-colors"
              >
                Sign in
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;
