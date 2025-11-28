import React from "react";
import UI_IMG from "../../assets/images/auth-image.jpg";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Left Section */}
      <div className="w-full md:w-[50%] flex flex-col px-10 py-10">
        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
          Task Manager
        </h2>

        <div className="mt-10">{children}</div>

        <p className="mt-auto text-sm text-gray-400 text-center md:text-left">
          © {new Date().getFullYear()} Task Manager. All rights reserved.
        </p>
      </div>

      {/* Right Section - Illustration */}
      <div className="hidden md:flex w-[50%] h-screen items-center justify-center bg-gradient-to-br from-blue-100 to-blue-300">
        <div className="rounded-2xl overflow-hidden shadow-lg p-4 bg-white/30 backdrop-blur-sm">
          <img
            src={UI_IMG}
            className="w-[90%] max-w-sm rounded-xl shadow-md"
            alt="UI Illustration"
          />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
