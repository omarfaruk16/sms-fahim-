import React, { useEffect, useState } from 'react';
import { attendanceAPI } from '../../services/api';

const StudentAttendance = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { setLoading(true); const res = await attendanceAPI.getAll(); setRecords(res.data); }
    catch(e){ console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Attendance</h1>
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {records.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No records yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {records.map(r => (
                    <tr key={r.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{r.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{r.class_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;

