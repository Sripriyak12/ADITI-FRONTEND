// src/components/CustomerReviewActions.jsx
import React, { useState, useEffect } from "react";
import { Loader, Upload, Send, FileText, CheckCircle, XCircle, Clock, FileImage, FileUp } from "lucide-react";

export default function CustomerReviewActions({ assessment, user, onBack, onLogout }) {
  const [messages, setMessages] = useState(assessment.messages || []);
  const [newMessage, setNewMessage] = useState("");
  const [documents, setDocuments] = useState(assessment.documents || []);
  const [messageSending, setMessageSending] = useState(false);
  const [documentUploadLoading, setDocumentUploadLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState("");
  const [requiredDocTypes, setRequiredDocTypes] = useState([]);
  const [finalMessage, setFinalMessage] = useState(null);

  const [docRequestExists, setDocRequestExists] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const messagesResponse = await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/messages`);
        const messagesData = await messagesResponse.json();
        if (messagesResponse.ok) {
          setMessages(messagesData.messages);

          const latestRequestMessage = messagesData.messages.slice().reverse().find(msg => {
            try {
              const parsedText = JSON.parse(msg.text);
              return parsedText.type === 'document_request';
            } catch (e) {
              return false;
            }
          });

          if (latestRequestMessage) {
            setDocRequestExists(true);
            const requestedTypes = JSON.parse(latestRequestMessage.text).docTypes;
            const uploadedTypes = documents.map(doc => doc.docType);
            const remainingTypes = requestedTypes.filter(type => !uploadedTypes.includes(type));
            setRequiredDocTypes(remainingTypes);
          } else {
            setDocRequestExists(false);
            setRequiredDocTypes([]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      }
    };
    fetchData();

    if (assessment.status === 'Approved') {
        setFinalMessage('Congratulations! Your loan application has been approved.');
    } else if (assessment.status === 'Rejected') {
        setFinalMessage('Your loan application has been rejected. Please contact the bank for more information.');
    } else {
        setFinalMessage(null);
    }
  }, [assessment.id, documents, assessment.status]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleDocumentUpload = async () => {
    if (!selectedFile || !docType.trim()) {
      setMessages([...messages, { sender: "System", text: "Please select a file and a document type.", createdAt: new Date() }]);
      return;
    }

    setDocumentUploadLoading(true);
    const formData = new FormData();
    formData.append('document', selectedFile);
    formData.append('assessmentId', assessment.id);
    formData.append('docType', docType);

    try {
      const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/documents/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload document.');
      }
      setDocuments([...documents, data.document]);
      
      const messageText = `Customer uploaded a document: "${data.document.originalName}" (${data.document.docType || 'unspecified type'}).`;
      setMessages(prevMessages => [...prevMessages, { sender: "System", text: messageText, createdAt: new Date() }]);
      
      setSelectedFile(null);
      setDocType("");
      
    } catch (err) {
      console.error(err);
      setMessages([...messages, { sender: "System", text: `Error uploading document: ${err.message}`, createdAt: new Date() }]);
    } finally {
      setDocumentUploadLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setMessageSending(true);
    try {
      const response = await fetch(`https://aditi-backend-x0fe.onrender.com/api/assessments/${assessment.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: "Customer", text: newMessage }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }
      setMessages([...messages, data.newMessage]);
      setNewMessage("");
    } catch (err) {
      console.error(err);
    } finally {
      setMessageSending(false);
    }
  };
  
  const getTrackingStatus = (stepStatus) => {
    const status = assessment.status;
    
    if (stepStatus === 'Submitted') {
      if (status === 'Submitted') return 'bg-yellow-500 text-white';
      return 'bg-green-600 text-white';
    }
    if (stepStatus === 'Under Review') {
      if (status === 'Manual Review') return 'bg-yellow-500 text-white';
      if (status === 'Approved' || status === 'Rejected') return 'bg-green-600 text-white';
    }
    
    return 'bg-gray-200 text-gray-500';
  };

  const renderFilePreview = (doc) => {
    const extension = doc.originalName.split('.').pop().toLowerCase();
    const filePath = `https://aditi-backend-x0fe.onrender.com/${doc.filePath}`;
    const docTypeLabel = doc.docType ? `${doc.docType}: ` : '';

    if (['jpg', 'jpeg', 'png', 'gif'].includes(extension)) {
      return (
        <a href={filePath} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2">
            <FileImage size={20} className="text-blue-500" />
            <span className="text-gray-700">{docTypeLabel}{doc.originalName}</span>
        </a>
      );
    } else if (extension === 'pdf') {
      return (
        <a href={filePath} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2">
          <FileText size={20} className="text-red-500" />
          <span className="text-gray-700">{docTypeLabel}{doc.originalName}</span>
        </a>
      );
    } else {
      return (
        <a href={filePath} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2">
          <FileUp size={20} className="text-gray-500" />
          <span className="text-gray-700">{docTypeLabel}{doc.originalName}</span>
        </a>
      );
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-xl font-semibold hover:bg-gray-300 transition"
          >
            ← Back to Details
          </button>
          <h2 className="text-3xl font-bold text-gray-800">Review Actions</h2>
          <div className="w-1/4 flex justify-end">
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* 🔹 Removed the timeline section */}
        
        {finalMessage && (
            <div className={`p-4 rounded-xl text-center font-bold text-white shadow-lg ${assessment.status === 'Approved' ? 'bg-green-500' : 'bg-red-500'}`}>
                <p>{finalMessage}</p>
                <button
                    onClick={onBack}
                    className="mt-4 px-6 py-2 bg-white text-gray-800 rounded-lg hover:bg-gray-100 transition"
                >
                    Go to Dashboard
                </button>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200" style={{ height: '500px' }}>
            <h3 className="text-xl font-bold text-gray-700 mb-6">Required Documents</h3>
            <p className="text-sm text-gray-500 mb-6">
              You can upload files here whenever a bank employee requests.
            </p>
            
            {requiredDocTypes.length > 0 ? (
                <>
                <p className="text-sm text-red-500 mb-4 font-medium">Please upload the following documents:</p>
                
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Select Document Type
                    </label>
                    <select
                        className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                    >
                        <option value="" disabled>Choose document type</option>
                        {requiredDocTypes.map((type, index) => (
                            <option key={index} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
    
                <div className="flex items-center space-x-4 mb-6">
                    <label className="flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 text-gray-800 rounded-lg cursor-pointer hover:bg-gray-200 transition">
                        <FileUp size={20} />
                        <span>Choose File</span>
                        <input type="file" className="hidden" onChange={handleFileChange} disabled={documentUploadLoading} />
                    </label>
                    
                    <button
                        onClick={handleDocumentUpload}
                        className="flex-grow flex items-center justify-center space-x-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        disabled={!selectedFile || !docType.trim() || documentUploadLoading}
                    >
                        {documentUploadLoading ? <Loader size={20} className="animate-spin mr-2" /> : ''}
                        <span className="font-semibold">Upload</span>
                    </button>
                </div>
                {selectedFile && (
                    <p className="text-sm text-gray-500 mt-2">Selected file: **{selectedFile.name}**</p>
                )}
                </>
            ) : docRequestExists ? (
                <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-green-700 font-medium">All required documents have been uploaded.</p>
                </div>
            ) : (
                <div className="text-center p-4 bg-gray-100 rounded-lg">
                    <p className="text-gray-500">No documents have been requested yet.</p>
                </div>
            )}
            
            {documents.length > 0 && (
                <ul className="mt-6 text-base text-gray-700 space-y-3 overflow-y-auto pr-2" style={{ maxHeight: '200px' }}>
                {documents.map((doc, index) => (
                    <li key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <span className="flex items-center space-x-2">
                        {renderFilePreview(doc)}
                    </span>
                    <span className="text-xs text-green-600 font-semibold">✓ Uploaded</span>
                    </li>
                ))}
                </ul>
            )}
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-200 flex flex-col" style={{ height: '500px' }}>
            <h3 className="text-xl font-bold text-gray-700 mb-6">Messages</h3>
            <div className="flex-grow overflow-y-auto p-4 mb-6 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
              {messages.map((msg, index) => {
                let content;
                try {
                  const parsedText = JSON.parse(msg.text);
                  if (parsedText.type === 'document_request') {
                    content = (
                      <p className="text-sm text-purple-700 italic">
                        Bank manager requested: {parsedText.docTypes.join(', ')}
                      </p>
                    );
                  } else {
                    content = <p>{msg.text}</p>;
                  }
                } catch (e) {
                  content = <p>{msg.text}</p>;
                }

                return (
                  <div key={index} className={`flex ${msg.sender === "Customer" ? "justify-end" : "justify-start"}`}>
                    <div className={`p-4 rounded-xl max-w-[80%] text-base ${msg.sender === "Customer" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-800"}`}>
                      <p className="font-bold text-sm mb-1">{msg.sender}</p>
                      {content}
                    </div>
                  </div>
                );
              })}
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
    </div>
  );
}