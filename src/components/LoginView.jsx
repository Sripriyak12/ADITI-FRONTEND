import React from "react";

export default function LoginView({ setRole }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">
          A.D.I.T.I. Platform
        </h1>
        <p className="mb-6 text-gray-600">
          Choose your role to continue:
        </p>
        <div className="flex flex-col gap-4">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold"
            onClick={() => setRole("customer")}
          >
            Customer Login
          </button>
          <button
            className="bg-blue-900 hover:bg-blue-700 text-white py-3 px-6 rounded-lg font-semibold"
            onClick={() => setRole("bank")}
          >
            Bank Login
          </button>
        </div>
      </div>
    </div>
  );
}