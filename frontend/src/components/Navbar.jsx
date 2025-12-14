import { useNavigate } from "react-router-dom";
import { getUser, logout, isAdmin } from "../utils/auth";
import api from "../services/api";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between h-auto sm:h-16 py-3 sm:py-0">
          <div className="flex items-center space-x-4 sm:space-x-8 mb-3 sm:mb-0">
            <div
              className="text-xl font-bold text-blue-600 cursor-pointer"
              onClick={() => navigate("/profile")}
            >
              MyApp
            </div>
            <div className="flex space-x-2 sm:space-x-4">
              <button
                onClick={() => navigate("/profile")}
                className="text-gray-700 hover:text-blue-600 px-2 sm:px-3 py-2 rounded-md text-sm font-medium"
              >
                Profile
              </button>
              {isAdmin() && (
                <button
                  onClick={() => navigate("/admin/users")}
                  className="text-gray-700 hover:text-blue-600 px-2 sm:px-3 py-2 rounded-md text-sm font-medium"
                >
                  Admin
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end space-x-2 sm:space-x-4">
            {user && (
              <span className="text-gray-700 text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">
                {user.name || user.email}
              </span>
            )}
            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-3 sm:px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

