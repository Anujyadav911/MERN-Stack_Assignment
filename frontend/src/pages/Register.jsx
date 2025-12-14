import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import AuthLayout from "../components/AuthLayout";
import api from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationLink, setVerificationLink] = useState("");
  const [showVerificationInfo, setShowVerificationInfo] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset,
  } = useForm();

  const profileImage = watch("profileImage");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setValue("profileImage", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("name", data.name);
      formData.append("email", data.email);
      formData.append("password", data.password);
      if (data.profileImage) {
        formData.append("profileImage", data.profileImage);
      }

      const res = await api.post("/auth/register", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage(res.data.message || "Registration successful! Please check your email to verify your account.");
      setMessageType("success");
      setShowVerificationInfo(true);
      
      if (res.data.verificationLink) {
        setVerificationLink(res.data.verificationLink);
      }
      
      reset();
      setImagePreview("");
    } catch (err) {
      if (err.response?.data?.errors && Array.isArray(err.response.data.errors)) {
        const errorMessages = err.response.data.errors.map(e => e.msg).join(", ");
        setMessage(errorMessages || "Validation failed");
      } else {
        setMessage(
          err.response?.data?.message || "Registration failed"
        );
      }
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create Account">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Profile Image Preview */}
        {imagePreview && (
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-blue-500">
              <img
                src={imagePreview}
                alt="Profile preview"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Profile Image (Optional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <input
            type="text"
            placeholder="Name"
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
          <input
            type="email"
            placeholder="Email"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email address",
              },
            })}
            className={`w-full border ${
              errors.email ? "border-red-500" : "border-gray-300"
            } p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Password"
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
            className={`w-full border ${
              errors.password ? "border-red-500" : "border-gray-300"
            } p-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          disabled={loading}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        {message && (
          <div
            className={`text-center text-sm p-3 rounded ${
              messageType === "success" 
                ? "bg-green-50 text-green-700 border border-green-200" 
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            <p className="font-medium">{message}</p>
            
            {showVerificationInfo && messageType === "success" && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-gray-600">
                  Please check your email inbox (and spam folder) for the verification link.
                </p>
                {verificationLink ? (
                  <div className="mt-3 p-3 bg-gray-50 rounded border border-gray-200">
                    <p className="text-xs text-gray-700 mb-2 font-semibold">🔗 Verification Link (Click to verify):</p>
                    <a
                      href={verificationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline break-all block p-2 bg-white rounded border border-blue-200"
                    >
                      {verificationLink}
                    </a>
                    <p className="text-xs text-gray-500 mt-2">
                      Click the link above or copy it to your browser to verify your email.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 p-2 bg-yellow-50 rounded border border-yellow-200">
                    <p className="text-xs text-yellow-700">
                      ⚠️ Verification link not received. Please check your email or contact support.
                    </p>
                  </div>
                )}
                <p className="text-xs text-gray-600 mt-2">
                  After verifying your email, you can{" "}
                  <a href="/login" className="text-blue-600 hover:underline font-medium">
                    login here
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        )}

        {!showVerificationInfo && (
          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <a href="/login" className="text-blue-600 hover:underline font-medium">
              Login
            </a>
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
