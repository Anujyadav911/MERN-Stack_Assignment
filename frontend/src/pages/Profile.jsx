import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { getUser, setAuthData } from "../utils/auth";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm();

  const profileImage = watch("profileImage");

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser) {
      setUser(currentUser);
      setValue("name", currentUser.name || "");
      if (currentUser.profileImage) {
        const imagePath = currentUser.profileImage.startsWith("http") 
          ? currentUser.profileImage 
          : `http://localhost:5000${currentUser.profileImage}`;
        setImagePreview(imagePath);
      } else {
        setImagePreview("");
      }
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/users/me");
      const userData = res.data;
      setUser(userData);
      setValue("name", userData.name || "");
      if (userData.profileImage) {
        const imagePath = userData.profileImage.startsWith("http") 
          ? userData.profileImage 
          : `http://localhost:5000${userData.profileImage}`;
        setImagePreview(imagePath);
      } else {
        setImagePreview("");
      }
      setAuthData({ user: userData });
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValue("profileImage", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      if (user?.profileImage) {
        const imagePath = user.profileImage.startsWith("http") 
          ? user.profileImage 
          : `http://localhost:5000${user.profileImage}`;
        setImagePreview(imagePath);
      } else {
        setImagePreview("");
      }
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", data.name);
      if (data.profileImage) {
        formData.append("profileImage", data.profileImage);
      }

      const res = await api.put("/users/me", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const updatedUser = res.data.user || res.data;
      setUser(updatedUser);
      setAuthData({ user: updatedUser });
      
      if (updatedUser.profileImage) {
        const imagePath = updatedUser.profileImage.startsWith("http") 
          ? updatedUser.profileImage 
          : `http://localhost:5000${updatedUser.profileImage}`;
        setImagePreview(imagePath);
      }
      
      setMessage("Profile updated successfully!");
      setMessageType("success");
      setValue("profileImage", null);
      
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Failed to update profile"
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Profile</h1>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Profile Image */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden relative">
                {imagePreview ? (
                  <img
                    key={imagePreview} // Force re-render when image changes
                    src={imagePreview}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // If image fails to load, show placeholder
                      setImagePreview("");
                    }}
                  />
                ) : (
                  <span className="text-gray-400 text-4xl">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2">User Information</h2>
                <div className="space-y-2">
                  <p>
                    <span className="font-medium">Name:</span> {user.name || "N/A"}
                  </p>
                  <p>
                    <span className="font-medium">Email:</span> {user.email}
                  </p>
                  <p>
                    <span className="font-medium">Role:</span>{" "}
                    <span className="capitalize">{user.role}</span>
                  </p>
                </div>
              </div>

              {/* Update Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    {...register("name", {
                      required: "Name is required",
                      minLength: {
                        value: 2,
                        message: "Name must be at least 2 characters",
                      },
                    })}
                    className={`w-full border ${
                      errors.name ? "border-red-500" : "border-gray-300"
                    } p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                  {errors.name && (
                    <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Profile Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? "Updating..." : "Update Profile"}
                </button>

                {message && (
                  <p
                    className={`text-sm ${
                      messageType === "success" ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
