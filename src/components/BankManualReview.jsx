import React, { useState, useEffect } from "react";
import { CheckCircle, XCircle, Send, Loader, FileText } from "lucide-react";
import ScoreGauge from "./ScoreGauge";
// Removed the obsolete import for questions
// import { questions } from "../utils/questions";

// Removed the old helper functions as the data is now directly in the assessment object
// const getQuestionText = (id) => {
//   const question = questions.find((q) => q.id === id);
//   return question ? question.question : id;
// };

// const getAnswerText = (questionId, value) => {
//   const question = questions.find((q) => q.id === questionId);
//   if (question && question.options) {
//     const option = question.options.find((o) => o.value === value);
//     if (option) {
//       return option.text;
//     }
//   }
//   return value;
// };

export default function BankManualReview({ assessment, onBack, onLogout }) {
  const [messages, setMessages] = useState(assessment.messages || []);
  const [newMessage, setNewMessage] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedDocTypes, setSelectedDocTypes] = useState([]);
  const [modalError, setModalError] = useState(null);
  const commonDocTypes = ["Payslip", "Bank Statement", "PAN Card", "Aadhaar Card", "Utility Bill"];

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/messages`);
        const data = await response.json();
        if (response.ok) {
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      }
    };
    fetchMessages();
  }, [assessment.id]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setMessageSending(true);
    try {
      const response = await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender: "Bank Manager", text: newMessage }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessages([...messages, data.newMessage]);
        setNewMessage("");
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setMessageSending(false);
    }
  };
  
  const handleDocRequest = async () => {
    if (selectedDocTypes.length === 0) return;
    setMessageSending(true);
    setModalError(null);
    try {
      const response = await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/request-docs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docTypes: selectedDocTypes }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send document request.');
      }
      setMessages([...messages, data.newMessage]);
      setIsRequestModalOpen(false);
      setSelectedDocTypes([]);
    } catch (err) {
      console.error("Failed to send document request:", err);
      setModalError(err.message);
    } finally {
      setMessageSending(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    setStatusLoading(true);
    try {
      await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      onBack();
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setStatusLoading(false);
    }
  };

  const renderMessages = () => {
    return messages.map((msg, index) => {
      let content;
      let senderStyle = "";
      let messageBubbleStyle = "bg-gray-200 text-gray-800";

      try {
        const parsedText = JSON.parse(msg.text);
        if (parsedText.type === 'document_request') {
          senderStyle = "justify-end";
          messageBubbleStyle = "bg-blue-600 text-white";
          content = (
            <div>
              <p className="font-semibold text-sm mb-1">Document Request Sent</p>
              <p>Requested documents: {parsedText.docTypes.join(', ')}</p>
            </div>
          );
        } else {
          content = <p>{msg.text}</p>;
          if (msg.sender === "Bank Manager") {
            senderStyle = "justify-end";
            messageBubbleStyle = "bg-blue-600 text-white";
          } else {
            senderStyle = "justify-start";
            messageBubbleStyle = "bg-gray-200 text-gray-800";
          }
        }
      } catch (e) {
        content = <p>{msg.text}</p>;
        if (msg.sender === "Bank Manager") {
          senderStyle = "justify-end";
          messageBubbleStyle = "bg-blue-600 text-white";
        } else {
          senderStyle = "justify-start";
          messageBubbleStyle = "bg-gray-200 text-gray-800";
        }
      }

      return (
        <div key={index} className={`flex ${senderStyle}`}>
          <div className={`p-4 rounded-xl max-w-[80%] text-base ${messageBubbleStyle}`}>
            <p className="font-bold text-sm mb-1">{msg.sender}</p>
            {content}
          </div>
        </div>
      );
    });
  };
  
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBack}
            className="text-blue-600 hover:underline flex items-center gap-1"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Review Application</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setIsRequestModalOpen(true)}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded flex items-center gap-2"
            >
              Request Docs
            </button>
            <button
              onClick={() => handleStatusUpdate("Approved")}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2"
              disabled={statusLoading}
            >
              {statusLoading ? <Loader className="animate-spin h-5 w-5" /> : <CheckCircle size={20} />}
              Approve
            </button>
            <button
              onClick={() => handleStatusUpdate("Rejected")}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded flex items-center gap-2"
              disabled={statusLoading}
            >
              {statusLoading ? <Loader className="animate-spin h-5 w-5" /> : <XCircle size={20} />}
              Reject
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Top Left: Score Meter */}
          <div className="bg-white p-6 rounded-2xl shadow-md border text-center">
            <h3 className="text-xl font-bold text-gray-700 mb-6">A.D.I.T.I. Score</h3>
            <ScoreGauge score={assessment.score} />
            <p className="mt-4 text-lg font-semibold text-gray-600">Score: {assessment.score}</p>
          </div>

          {/* Top Right: Uploaded Documents */}
          <div className="bg-white p-6 rounded-2xl shadow-md border">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Uploaded Documents</h3>
            {assessment.documents && assessment.documents.length > 0 ? (
              <ul className="list-disc pl-6 space-y-2">
                {assessment.documents.map((doc, idx) => (
                  <li key={idx}>
                    <a
                      href={`https://aditi-backend-x0fe.onrender.com/uploads/${doc.fileName}`}
                      target="_blank" // 🔹 Opens in a new tab for previewing
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <FileText size={16} />
                      <span>
                        {doc.docType ? `${doc.docType}: ` : ''}
                        {doc.originalName}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 italic">No documents uploaded yet.</p>
            )}
          </div>

          {/* Bottom Left: Questions and Answers */}
          <div 
            className="bg-white p-6 rounded-2xl shadow-md border col-span-1 flex flex-col"
            style={{ height: '500px' }}
          >
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Assessment Answers</h3>
            <div 
              className="space-y-4 flex-grow overflow-y-auto pr-2"
            >
              {/* 🔹 The Fix: Directly access the 'question' and 'answer' properties */}
              {assessment.answers ? (
                Object.entries(assessment.answers).map(([questionId, response]) => (
                  <div key={questionId} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-700 mb-1">{response.question}</p>
                    <p className="text-gray-900 font-normal">{response.answer}</p>
                  </div>
                ))
              ) : (
                <div className="text-4 p-4">No answers provided.</div>
              )}
            </div>
          </div>

          {/* Bottom Right: Messages */}
          <div className="bg-white p-6 rounded-2xl shadow-md border col-span-1 flex flex-col" style={{ height: '500px' }}>
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Messages</h3>
            <div className="flex-grow overflow-y-auto p-4 mb-6 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
              {renderMessages()}
            </div>
            <div className="flex space-x-4">
              <input
                type="text"
                className="flex-grow p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                placeholder="Type your message here..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                disabled={messageSending}
              />
              <button
                onClick={handleSendMessage}
                className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-xl transition"
                disabled={messageSending}
              >
                {messageSending ? <Loader className="animate-spin h-6 w-6" /> : <Send size={24} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {isRequestModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Request Documents</h3>
            <p className="text-gray-600 mb-4">Select the documents you need from the customer.</p>
            {modalError && (
              <p className="text-red-500 mb-4">{modalError}</p>
            )}
            <div className="space-y-2 mb-4">
              {commonDocTypes.map((type, index) => (
                <label key={index} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedDocTypes.includes(type)}
                    onChange={() => {
                      setSelectedDocTypes(prev =>
                        prev.includes(type)
                          ? prev.filter(t => t !== type)
                          : [...prev, type]
                      );
                    }}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => {
                  setIsRequestModalOpen(false);
                  setSelectedDocTypes([]);
                }}
                className="px-4 py-2 text-gray-600 rounded-lg hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDocRequest}
                disabled={selectedDocTypes.length === 0 || messageSending}
                className={`px-4 py-2 text-white rounded-lg transition ${
                  selectedDocTypes.length === 0
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {messageSending ? "Sending..." : "Send Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}