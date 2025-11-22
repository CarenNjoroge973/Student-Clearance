import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OtpVerification() {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate()

  const handleChange = (e) => {
    const value = e.target.value;
    if (/^\d{0,6}$/.test(value)) {
      setOtp(value);
    }
  };

  function handleSubmit(e){
    e.preventDefault();
    console.log("OTP Submitted:", otp);
    sessionStorage.setItem("userOtpCode",otp)
    navigate("/auth/enterPassword")
  }
  return (
    <div className="flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-center mb-2">Verify OTP</h1>
        <p className="text-gray-600 text-center mb-6">
          Enter the 6-digit code sent to your email
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={otp}
              onChange={handleChange}
              placeholder="Enter OTP"
              className="w-full text-center tracking-widest text-lg border rounded-lg px-4 py-3 focus:outline-none focus:ring focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={otp.length !== 6}
            className={`w-full py-3 rounded-lg text-white font-semibold transition ${
              otp.length === 6
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-400 cursor-not-allowed"
            }`}
          >
            Verify OTP
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Didn’t receive the code?{" "}
          <button className="text-blue-600 hover:underline">
            Resend OTP
          </button>
        </p>
      </div>
    </div>
  );
}
