import React, { useState } from "react";
import { Upload, XCircle, CheckCircle, FileText, Loader } from "lucide-react";

export default function DocumentUpload({ assessmentId, onUploadSuccess, onUploadFail }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' or 'error'

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
    setStatus(null);
  };

  const handleUpload = async () => {
    if (!selectedFile || !docType.trim()) {
      setStatus('error');
      onUploadFail("Please select a file and enter a document type.");
      return;
    }

    setUploading(true);
    setStatus(null);

    const formData = new FormData();
    formData.append("document", selectedFile);
    formData.append("assessmentId", assessmentId);
    formData.append("docType", docType); // 🔹 Append the new docType field

    try {
      const response = await fetch("https://aditi-backend-x0fe.onrender.com/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload document.");
      }

      const data = await response.json();
      setStatus('success');
      setSelectedFile(null);
      setDocType('');
      onUploadSuccess(data.document);
    } catch (err) {
      setStatus('error');
      console.error("Upload error:", err);
      onUploadFail("Failed to upload document. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border space-y-4">
      <h3 className="text-lg font-semibold text-gray-700">Upload Documents</h3>
      
      {/* Input for Document Type */}
      <div className="flex flex-col">
        <label htmlFor="docType" className="text-sm font-medium text-gray-700 mb-1">
          Document Type
        </label>
        <input
          type="text"
          id="docType"
          className="border p-2 rounded-lg"
          placeholder="e.g., Water Bill, Bank Statement"
          value={docType}
          onChange={(e) => setDocType(e.target.value)}
        />
      </div>

      {/* File Input */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 cursor-pointer bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition">
          <Upload size={20} className="text-blue-500" />
          <span className="text-blue-600 font-medium">Choose File</span>
          <input type="file" onChange={handleFileChange} className="hidden" />
        </label>
        {selectedFile && (
          <span className="text-sm text-gray-600 truncate">{selectedFile.name}</span>
        )}
      </div>

      {/* Upload Button */}
      <button
        onClick={handleUpload}
        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition flex items-center justify-center gap-2"
        disabled={uploading}
      >
        {uploading ? (
          <>
            <Loader size={20} className="animate-spin" />
            Uploading...
          </>
        ) : (
          "Upload Document"
        )}
      </button>

      {/* Status Messages */}
      {status === 'success' && (
        <p className="flex items-center gap-2 text-green-600 font-medium">
          <CheckCircle size={18} /> Upload successful!
        </p>
      )}
      {status === 'error' && (
        <p className="flex items-center gap-2 text-red-600 font-medium">
          <XCircle size={18} />
          {selectedFile && !docType.trim() ? "Please enter a document type." : "Upload failed."}
        </p>
      )}
    </div>
  );
}