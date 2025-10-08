import React, { useEffect, useState } from 'react';
import { timetableAPI } from '../../services/api';

const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

const StudentTimetable = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try { setLoading(true); const res = await timetableAPI.getAll(); setSlots(res.data); }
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
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Class Timetable</h1>
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {slots.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No timetable available.</div>
          ) : (
            <div className="divide-y">
              {slots.map(s => (
                <div key={s.id} className="p-4">
                  <p className="font-semibold">{weekdays[s.weekday]} · {s.start_time} - {s.end_time}</p>
                  <p className="text-sm text-gray-600">{s.subject_name || '—'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentTimetable;

