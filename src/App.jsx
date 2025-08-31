import React, { useState } from "react";
import LoginView from "./components/LoginView";
import BankLogin from "./components/BankLogin";
import BankDashboard from "./components/BankDashboard";
import AssessmentDetail from "./components/AssessmentDetailView";
import BankManualReview from "./components/BankManualReview";
import CustomerAuth from "./components/CustomerAuth";

export default function App() {
  const [role, setRole] = useState(null);
  // CONFIRMED: `user` and `setUser` are correctly defined here with useState.
  const [user, setUser] = useState(null); 
  const [bankAuthenticated, setBankAuthenticated] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  
  const handleLogout = (targetRole) => {
    setUser(null);
    setBankAuthenticated(false);
    setSelectedAssessment(null);
    if (targetRole === 'customer') {
      setRole('customer');
    } else if (targetRole === 'bank') {
      setRole('bank');
    } else {
      setRole(null);
    }
  };

  // --- RENDER LOGIC ---

  if (!role) {
    return <LoginView setRole={setRole} />;
  }

  if (role === "customer") {
    // CONFIRMED: The `setUser` function is correctly passed as a prop to CustomerAuth.
    // This will prevent the "setUser is not a function" error.
    return (
      <CustomerAuth
        user={user}
        setUser={setUser}
        setRole={setRole}
        onLogout={() => handleLogout(null)}
      />
    );
  }

  if (role === "bank") {
    // Bank logic remains unchanged
    if (!bankAuthenticated) {
      return (
        <BankLogin
          setRole={setRole}
          onSuccess={() => setBankAuthenticated(true)}
        />
      );
    }

    if (selectedAssessment) {
      if (selectedAssessment.status === "Manual Review") {
        return (
          <BankManualReview
            assessment={selectedAssessment}
            onBack={() => setSelectedAssessment(null)}
            onLogout={() => handleLogout('bank')}
          />
        );
      }
      return (
        <AssessmentDetail
          assessment={selectedAssessment}
          onBack={() => setSelectedAssessment(null)}
          onLogout={() => handleLogout('bank')}
        />
      );
    }

    return (
      <BankDashboard
        setRole={setRole}
        onSelectAssessment={(a) => setSelectedAssessment(a)}
        onLogout={() => handleLogout('bank')}
      />
    );
  }

  return null;
}