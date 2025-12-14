import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // loading, success, error
  const [message, setMessage] = useState("");

  useEffect(() => {
    const error = searchParams.get("error");
    const success = searchParams.get("success");
    const msg = searchParams.get("message");

    if (error) {
      setStatus("error");
      setMessage(error);
    } else if (success === "true") {
      setStatus("success");
      setMessage(msg || "Email verified successfully. You can now login.");
    } else {
      // No error, no success - user might have navigated here directly
      // Show waiting message
      setStatus("waiting");
      setMessage("Please check your email and click the verification link.");
    }
  }, [searchParams]);

  return (
    <AuthLayout title="Email Verification">
      <div className="text-center space-y-4">
        {status === "loading" && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-700">Verifying your email...</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-green-600 text-5xl mb-4">✓</div>
            <p className="text-gray-700 font-medium">{message}</p>
            <a
              href="/login"
              className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Go to Login
            </a>
          </>
        )}

        {status === "error" && (
          <>
            <div className="text-red-600 text-5xl mb-4">✗</div>
            <p className="text-red-700 font-medium">{message}</p>
            <div className="mt-4 space-y-2">
              <a
                href="/register"
                className="inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Register Again
              </a>
              <p className="text-sm text-gray-600">or</p>
              <a
                href="/login"
                className="inline-block text-blue-600 hover:underline"
              >
                Go to Login
              </a>
            </div>
          </>
        )}

        {status === "waiting" && (
          <>
            <div className="text-blue-600 text-5xl mb-4">📧</div>
            <p className="text-gray-700 font-medium">{message}</p>
            <p className="text-sm text-gray-600 mt-2">
              Didn't receive the email? Check your spam folder or{" "}
              <a href="/register" className="text-blue-600 hover:underline">
                register again
              </a>
              .
            </p>
            <a
              href="/login"
              className="inline-block mt-4 text-blue-600 hover:underline"
            >
              Already verified? Go to Login
            </a>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

