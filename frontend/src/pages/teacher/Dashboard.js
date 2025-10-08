import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Calendar from '../../components/Calendar';
import Modal from '../../components/Modal';
import { timetableAPI } from '../../services/api';

const TeacherDashboard = () => {
  const { user } = useAuth();

  const menuItems = [
    { title: 'Quick Attendance', path: '/teacher/attendance', icon: '✅', description: 'Tap to take attendance' },
    { title: 'My Classes', path: '/teacher/classes', icon: '📚', description: 'View your classes' },
    { title: 'Results', path: '/teacher/results', icon: '📊', description: 'Record exam results' },
    { title: 'Students', path: '/teacher/students', icon: '👩‍🎓', description: 'Check student progress' },
    { title: 'Class Materials', path: '/teacher/materials', icon: '📝', description: 'Upload materials' },
    { title: 'Timetable', path: '/teacher/timetable', icon: '🗓️', description: 'Weekly schedule' },
  ];

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [slots, setSlots] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState(null);
  const header = useMemo(() => new Date(year, month, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }), [year, month]);

  useEffect(() => { (async()=>{ try { const res = await timetableAPI.getAll(); setSlots(res.data); } catch(e){ console.error(e); }})(); }, [year, month]);

  // compute next 5 upcoming classes from weekly slots
  const upcoming = useMemo(() => {
    const nowDt = new Date();
    const items = slots.map(s => {
      const next = new Date(nowDt);
      const todayWeekday = (nowDt.getDay() + 6) % 7; // Mon=0
      const delta = (s.weekday - todayWeekday + 7) % 7;
      next.setDate(nowDt.getDate() + delta);
      // set time from slot
      const [sh, sm] = String(s.start_time || '00:00').split(':').map(Number);
      next.setHours(sh || 0, sm || 0, 0, 0);
      return { ...s, nextAt: next };
    }).filter(x => x.nextAt >= nowDt);
    items.sort((a,b) => a.nextAt - b.nextAt);
    return items.slice(0,5);
  }, [slots]);

  return (
    <>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Teacher Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.first_name}!</p>
        </div>

        <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Calendar
              year={year}
              month={month}
              header={header}
              onPrev={() => setMonth((m) => (m === 0 ? (setYear(y=>y-1), 11) : m - 1))}
              onNext={() => setMonth((m) => (m === 11 ? (setYear(y=>y+1), 0) : m + 1))}
              onDayClick={(date)=>{ setModalDate(date); setModalOpen(true); }}
              renderDay={(date) => {
                const isCurrentMonth = date.getMonth() === month;
                const weekday = date.getDay() === 0 ? 6 : date.getDay()-1;
                const daySlots = slots.filter(s => s.weekday === weekday);
                return (
                  <div className={`text-sm ${isCurrentMonth ? 'text-gray-800' : 'text-gray-400'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{date.getDate()}</span>
                      {daySlots.length > 0 && (
                        <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">{daySlots.length}</span>
                      )}
                    </div>
                  </div>
                );
              }}
            />
            {/* Legend */}
            <div className="mt-3 flex items-center space-x-4 text-xs text-gray-600">
              <div className="flex items-center space-x-1"><span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded">#</span><span>Classes count</span></div>
            </div>
          </div>
          <div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="font-semibold mb-2">Upcoming Classes</h2>
              <div className="space-y-2 text-sm">
                {upcoming.length === 0 ? (
                  <div className="text-gray-500">No upcoming classes</div>
                ) : (
                  upcoming.map(u => (
                    <div key={u.id} className="flex items-center justify-between">
                      <div className="truncate">
                        <span className="font-medium">{u.subject_name || '—'}</span>
                        <span className="text-xs text-gray-500"> · {u.class_name}</span>
                      </div>
                      <div className="text-gray-600 text-xs">{u.nextAt.toLocaleDateString()} {u.start_time}</div>
                    </div>
                  ))
                )}
              </div>
              <Link to="/teacher/timetable" className="text-blue-600 text-sm inline-block mt-2">View timetable →</Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
            >
              <div className="text-4xl mb-3">{item.icon}</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{item.title}</h3>
              <p className="text-gray-600 text-sm">{item.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
    <Modal open={modalOpen} onClose={()=>setModalOpen(false)} title={modalDate ? modalDate.toDateString() : ''}>
      {modalDate && (() => {
        const weekday = modalDate.getDay() === 0 ? 6 : modalDate.getDay()-1;
        const daySlots = slots.filter(s => s.weekday === weekday);
        return (
          <div className="space-y-2 text-sm">
            {daySlots.length === 0 ? (
              <div className="text-gray-600">No classes on this date.</div>
            ) : (
              daySlots.map(s => (
                <div key={s.id} className="flex items-center justify-between border-b py-1">
                  <div>
                    <div className="font-medium">{s.subject_name || '—'}</div>
                    <div className="text-xs text-gray-500">{s.class_name}</div>
                  </div>
                  <div className="text-gray-600">{s.start_time} - {s.end_time}</div>
                </div>
              ))
            )}
          </div>
        );
      })()}
    </Modal>
    </>
  );
};

export default TeacherDashboard;
