import React, { useState } from "react";

export default function CustomerRegister({ onBack, onRegister, loading, error, onLoginClick }) { // 🔹 Added onLoginClick prop
  const [form, setForm] = useState({
    fname: "",
    lname: "",
    gender: "",
    age: "",
    mobile: "",
    email: "",
    pan: "",
    accountNumber: "",
    confirmAccountNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const validateField = (name, value, currentForm = form) => {
    let message = "";
    switch (name) {
      case "fname":
      case "lname":
        if (!value || !value.trim()) {
          message = "This field is required";
        } else if (!/^[A-Za-z\s]+$/.test(value)) {
          message = "Only letters and spaces are allowed";
        }
        break;
      case "gender":
        if (!value) message = "Select gender";
        break;
      case "age":
        if (value === "" || value === null || value === undefined) {
          message = "Age is required";
        } else {
          const n = Number(value);
          if (Number.isNaN(n)) message = "Age must be a number";
          else if (n < 18 || n > 100) message = "Age must be between 18 and 100";
        }
        break;
      case "mobile":
        if (!value || !value.trim()) {
          message = "Mobile number is required";
        } else if (!/^[6-9][0-9]{9}$/.test(value)) {
          message = "Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9";
        }
        break;
      case "email":
        if (!value || !value.trim()) {
          message = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          message = "Invalid email address";
        }
        break;
      case "pan":
        if (!value || !value.trim()) {
          message = "PAN is required";
        } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((value || "").toUpperCase())) {
          message = "Invalid PAN format (e.g., ABCDE1234F)";
        }
        break;
      case "accountNumber":
        if (!value || !value.trim()) {
          message = "Account number is required";
        } else if (!/^[0-9]{9,18}$/.test(value)) {
          message = "Enter valid account number (9-18 digits)";
        }
        break;
      case "confirmAccountNumber":
        if (!value || !value.trim()) {
          message = "Confirm account number is required";
        } else if (value !== currentForm.accountNumber) {
          message = "Account numbers do not match";
        }
        break;
      case "password":
        if (!value) {
          message = "Password is required";
        } else {
          const missing = [];
          if (value.length < 8) missing.push("at least 8 characters");
          if (!/[A-Z]/.test(value)) missing.push("one uppercase letter");
          if (!/[a-z]/.test(value)) missing.push("one lowercase letter");
          if (!/[0-9]/.test(value)) missing.push("one digit");
          if (!/[!@#$%^&*(),.?":{}|<>]/.test(value))
            missing.push("one special character (e.g. !@#$%)");
          if (missing.length > 0) {
            message = "Password must contain " + missing.join(", ");
          }
        }
        break;
      case "confirmPassword":
        if (!value) {
          message = "Confirm password is required";
        } else if (value !== currentForm.password) {
          message = "Passwords do not match";
        }
        break;
      default:
        break;
    }
    return message;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    const newErrors = { ...errors, [name]: validateField(name, value, nextForm) };
    if (name === "password" && nextForm.confirmPassword) {
      newErrors.confirmPassword = validateField("confirmPassword", nextForm.confirmPassword, nextForm);
    }
    if (name === "accountNumber" && nextForm.confirmAccountNumber) {
      newErrors.confirmAccountNumber = validateField("confirmAccountNumber", nextForm.confirmAccountNumber, nextForm);
    }
    setErrors(newErrors);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    Object.keys(form).forEach((key) => {
      const msg = validateField(key, form[key], form);
      if (msg) newErrors[key] = msg;
    });
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      onRegister(form);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg">
      <h2 className="text-3xl font-extrabold text-center mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-wide">
        Customer Registration
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><input name="fname" type="text" placeholder="First Name" value={form.fname} onChange={handleChange} className={`w-full p-2 border rounded ${errors.fname ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.fname}</p></div>
        <div><input name="lname" type="text" placeholder="Last Name" value={form.lname} onChange={handleChange} className={`w-full p-2 border rounded ${errors.lname ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.lname}</p></div>
        <div><select name="gender" value={form.gender} onChange={handleChange} className={`w-full p-2 border rounded ${errors.gender ? "border-red-500" : "border-gray-300"}`} ><option value="">Select Gender</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select><p className="text-red-500 text-sm mt-1">{errors.gender}</p></div>
        <div><input name="age" type="number" placeholder="Age" value={form.age} onChange={handleChange} className={`w-full p-2 border rounded ${errors.age ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.age}</p></div>
        <div><input name="mobile" type="text" placeholder="Mobile Number" value={form.mobile} onChange={handleChange} className={`w-full p-2 border rounded ${errors.mobile ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.mobile}</p></div>
        <div><input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} className={`w-full p-2 border rounded ${errors.email ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.email}</p></div>
        <div><input name="pan" type="text" placeholder="PAN" value={form.pan} onChange={handleChange} className={`w-full p-2 border rounded ${errors.pan ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.pan}</p></div>
        <div><input name="accountNumber" type="text" placeholder="Account Number" value={form.accountNumber} onChange={handleChange} className={`w-full p-2 border rounded ${errors.accountNumber ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.accountNumber}</p></div>
        <div><input name="confirmAccountNumber" type="text" placeholder="Confirm Account Number" value={form.confirmAccountNumber} onChange={handleChange} className={`w-full p-2 border rounded ${errors.confirmAccountNumber ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.confirmAccountNumber}</p></div>
        <div><input name="password" type="password" placeholder="Create Password" value={form.password} onChange={handleChange} className={`w-full p-2 border rounded ${errors.password ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.password}</p></div>
        <div><input name="confirmPassword" type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={handleChange} className={`w-full p-2 border rounded ${errors.confirmPassword ? "border-red-500" : "border-gray-300"}`} /><p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p></div>
        {error && (<p className="text-red-500 text-sm mt-2 font-bold text-center">{error}</p>)}
        <div className="flex justify-between mt-6">
          <button type="button" onClick={onBack} className="px-4 py-2 bg-gray-400 text-white rounded" disabled={loading}>Back</button>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>{loading ? "Registering..." : "Register"}</button>
        </div>
      </form>
    </div>
  );
}