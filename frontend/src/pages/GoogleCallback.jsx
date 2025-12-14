import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { setAuthData } from "../utils/auth";

export default function GoogleCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    const refresh = searchParams.get("refresh");
    const userParam = searchParams.get("user");

    if (token && refresh && userParam) {
      try {
        const user = JSON.parse(decodeURIComponent(userParam));
        
        // Store tokens and user data
        setAuthData({
          accessToken: token,
          refreshToken: refresh,
          user: user,
        });

        // Redirect based on role
        if (user.role === "admin") {
          navigate("/admin/users", { replace: true });
        } else {
          navigate("/profile", { replace: true });
        }
      } catch (err) {
        console.error("Error parsing Google callback data:", err);
        navigate("/login?error=google_auth_failed", { replace: true });
      }
    } else {
      navigate("/login?error=google_auth_failed", { replace: true });
    }
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Completing Google login...</p>
      </div>
    </div>
  );
}

