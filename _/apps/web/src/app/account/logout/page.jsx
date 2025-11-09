import useAuth from "@/utils/useAuth";
import { LogOut, ArrowRight } from "lucide-react";

function MainComponent() {
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#121212] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-xl border border-[#E4E8EE] dark:border-[#333333] p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#E9F6F1] dark:bg-[#0C8657]/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <LogOut
                size={32}
                className="text-[#0C8657] dark:text-[#22C55E]"
              />
            </div>
            <h1 className="text-3xl font-bold text-[#1F2739] dark:text-[#FFFFFF] mb-2">
              Sign Out
            </h1>
            <p className="text-[#5D667E] dark:text-[#B0B0B0] text-sm">
              Are you sure you want to sign out of your account?
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#0C8657] dark:bg-[#059669] text-white rounded-lg hover:bg-[#0a6b47] dark:hover:bg-[#047857] active:bg-[#085339] dark:active:bg-[#065f46] transition-colors font-medium"
            >
              <span>Yes, Sign Out</span>
              <ArrowRight size={16} />
            </button>

            <a
              href="/"
              className="w-full flex items-center justify-center px-4 py-3 border border-[#E4E8EE] dark:border-[#333333] text-[#1F2739] dark:text-[#FFFFFF] rounded-lg hover:bg-[#F6F8FA] dark:hover:bg-[#262626] active:bg-[#ECEFF4] dark:active:bg-[#333333] transition-colors font-medium"
            >
              Cancel
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;
