import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
  LineChart,
  Line,
  CartesianGrid,
  Cell,
} from "recharts";

// Helper component for text filter inputs
const FilterInput = ({ name, value, onChange }) => (
  <input
    type="text"
    name={name}
    value={value}
    onChange={onChange}
    placeholder={`Filter by ${name}...`}
    className="w-full p-1 border rounded text-sm font-normal"
  />
);

// Helper component for dropdown select filters
const FilterDropdown = ({ name, value, onChange, options }) => (
  <select
    name={name}
    value={value}
    onChange={onChange}
    className="w-full p-1 border rounded text-sm font-normal bg-white"
  >
    <option value="">All</option>
    {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
  </select>
);


export default function BankDashboard({ setRole, onSelectAssessment, onLogout }) {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [processedFilters, setProcessedFilters] = useState({ customer: '', status: '', score: '' });
  const [manualFilters, setManualFilters] = useState({ customer: '', status: '', score: '' });

  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://aditi-backend-x0fe.onrender.com/api/assessments');
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch assessments.');
        }
        setAssessments(data.assessments);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAssessments();
  }, []);
  
  const handleFilterChange = (e, tableType) => {
    const { name, value } = e.target;
    const filterSetter = tableType === 'processed' ? setProcessedFilters : setManualFilters;
    filterSetter(prevFilters => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const processedRequests = assessments.filter(
    (a) => a.status === "Approved" || a.status === "Rejected"
  );
  const manualRequests = assessments.filter((a) => a.status === "Manual Review");

  const filteredProcessedRequests = processedRequests.filter(a => {
    const customerName = `${a.customer.fname} ${a.customer.lname}`;
    return (
      customerName.toLowerCase().includes(processedFilters.customer.toLowerCase()) &&
      a.status.toLowerCase().includes(processedFilters.status.toLowerCase()) &&
      a.score.toString().includes(processedFilters.score)
    );
  });

  const filteredManualRequests = manualRequests.filter(a => {
    const customerName = `${a.customer.fname} ${a.customer.lname}`;
    return (
      customerName.toLowerCase().includes(manualFilters.customer.toLowerCase()) &&
      a.score.toString().includes(manualFilters.score)
    );
  });
  
  const total = assessments.length;
  const approved = assessments.filter((a) => a.status === "Approved").length;
  const rejected = assessments.filter((a) => a.status === "Rejected").length;
  const manual = assessments.filter((a) => a.status === "Manual Review").length;
  const approvalRate = total > 0 ? ((approved / total) * 100).toFixed(1) : 0;
  
  const chartData = [
    { name: "Approved", count: approved, color: "#22c55e" },
    { name: "Rejected", count: rejected, color: "#ef4444" },
    { name: "Manual Review", count: manual, color: "#3b82f6" },
  ];
  
  const dailyTrends = assessments.reduce((acc, current) => {
    const date = new Date(current.createdAt).toISOString().split('T')[0];
    if (!acc[date]) { acc[date] = { Approved: 0, Rejected: 0, Manual: 0 }; }
    if (current.status === 'Approved') acc[date].Approved += 1;
    else if (current.status === 'Rejected') acc[date].Rejected += 1;
    else acc[date].Manual += 1;
    return acc;
  }, {});
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const { count } = payload[0].payload;
      const percent = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
      return ( 
        <div className="p-2 bg-white border rounded shadow text-sm"> 
          <p className="font-semibold">{label}</p> 
          <p>Count: {count}</p> 
          <p>Share: {percent}%</p> 
        </div> 
      );
    }
    return null;
  };
  
  if (loading) return <div className="p-6 text-center"><h2 className="text-xl">Loading Bank Dashboard...</h2></div>;
  if (error) return <div className="p-6 text-center"><h2 className="text-xl text-red-500">Error: {error}</h2></div>;

  return (
    <div className="p-6 space-y-6 bg-gray-50">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Bank Dashboard</h2>
        <button onClick={onLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition"> Logout </button>
      </div>

      {/* 🔹 UPDATED: Stat boxes now have consistent styling with colored top borders */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-4 bg-white shadow-lg rounded-lg text-center border-t-4 border-gray-300">
          <h3 className="font-semibold text-gray-600">Total Applications</h3>
          <p className="text-3xl font-bold text-gray-800">{total}</p>
        </div>
        <div className="p-4 bg-white shadow-lg rounded-lg text-center border-t-4 border-green-500">
          <h3 className="font-semibold text-green-700">Approved</h3>
          <p className="text-3xl font-bold text-green-600">{approved}</p>
        </div>
        <div className="p-4 bg-white shadow-lg rounded-lg text-center border-t-4 border-red-500">
          <h3 className="font-semibold text-red-700">Rejected</h3>
          <p className="text-3xl font-bold text-red-600">{rejected}</p>
        </div>
        <div className="p-4 bg-white shadow-lg rounded-lg text-center border-t-4 border-blue-500">
          <h3 className="font-semibold text-blue-700">Approval Rate</h3>
          <p className="text-3xl font-bold text-blue-600">{approvalRate}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow-lg">
          <h3 className="font-semibold mb-4 text-gray-700">Status Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={chartData} barSize={60}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="count" isAnimationActive>
                <LabelList dataKey="count" position="top" />
                {chartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-lg">
          <h3 className="font-semibold mb-4 text-gray-700">Daily Trends (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={Object.entries(dailyTrends).map(([date, counts]) => ({ date, ...counts }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Approved" stroke="#22c55e" strokeWidth={2} />
              <Line type="monotone" dataKey="Rejected" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="Manual" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <h3 className="font-semibold p-4 border-b text-gray-700">Processed Requests</h3>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200 text-left text-sm font-semibold text-gray-600">
              <th className="p-2">Customer</th>
              <th className="p-2">Status</th>
              <th className="p-2">Score</th>
              <th className="p-2 text-center">Action</th>
            </tr>
            <tr className="bg-gray-50">
              <th className="p-2 font-normal">
                <FilterInput name="customer" value={processedFilters.customer} onChange={(e) => handleFilterChange(e, 'processed')} />
              </th>
              <th className="p-2 font-normal">
                <FilterDropdown name="status" value={processedFilters.status} onChange={(e) => handleFilterChange(e, 'processed')} options={["Approved", "Rejected"]} />
              </th>
              <th className="p-2 font-normal">
                <FilterInput name="score" value={processedFilters.score} onChange={(e) => handleFilterChange(e, 'processed')} />
              </th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filteredProcessedRequests.length > 0 ? (
              filteredProcessedRequests.map((a) => (
                <tr key={a.id} className="text-center hover:bg-gray-100 transition">
                  <td className="border-t p-2 text-left">{a.customer.fname} {a.customer.lname}</td>
                  <td className="border-t p-2 text-left">
                    <span className={`font-medium ${a.status === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="border-t p-2 text-left">{a.score}</td>
                  <td className="border-t p-2">
                    <button onClick={() => onSelectAssessment(a)} className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md shadow hover:bg-blue-700 transition">View Details</button>
                  </td>
                </tr>
              ))
            ) : ( 
              <tr>
                <td colSpan="4" className="p-4 text-gray-500 text-center">No matching processed requests found</td>
              </tr> 
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <h3 className="font-semibold p-4 border-b text-gray-700">Manual Review Requests</h3>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200 text-left text-sm font-semibold text-gray-600">
              <th className="p-2">Customer</th>
              <th className="p-2">Status</th>
              <th className="p-2">Score</th>
              <th className="p-2 text-center">Action</th>
            </tr>
            <tr className="bg-gray-50">
              <th className="p-2 font-normal">
                <FilterInput name="customer" value={manualFilters.customer} onChange={(e) => handleFilterChange(e, 'manual')} />
              </th>
              <th className="p-2 font-normal">
                {/* Status filter is removed as it's redundant for this table */}
              </th>
              <th className="p-2 font-normal">
                <FilterInput name="score" value={manualFilters.score} onChange={(e) => handleFilterChange(e, 'manual')} />
              </th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {filteredManualRequests.length > 0 ? (
              filteredManualRequests.map((a) => (
                <tr key={a.id} className="text-center hover:bg-gray-100 transition">
                  <td className="border-t p-2 text-left">{a.customer.fname} {a.customer.lname}</td>
                  <td className="border-t p-2 text-left">
                    <span className="font-medium text-orange-500">
                      {a.status}
                    </span>
                  </td>
                  <td className="border-t p-2 text-left">{a.score}</td>
                  <td className="border-t p-2">
                    <button onClick={() => onSelectAssessment(a)} className="px-4 py-1 bg-yellow-500 text-white text-sm rounded-md shadow hover:bg-yellow-600 transition">Review</button>
                  </td>
                </tr>
              ))
            ) : ( 
              <tr>
                <td colSpan="4" className="p-4 text-gray-500 text-center">No manual review requests</td>
              </tr> 
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}