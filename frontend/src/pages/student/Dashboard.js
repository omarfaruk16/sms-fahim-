import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Calendar from '../../components/Calendar';
import Modal from '../../components/Modal';
import { attendanceAPI, timetableAPI, examAPI, markAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [records, setRecords] = useState([]);
  const [slots, setSlots] = useState([]);
  const [exams, setExams] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState(null);
  const [recentMarks, setRecentMarks] = useState([]);
  const header = useMemo(() => new Date(year, month, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }), [year, month]);

  useEffect(() => {
    const date_from = new Date(year, month, 1).toISOString().slice(0,10);
    const date_to = new Date(year, month + 1, 0).toISOString().slice(0,10);
    (async () => {
      try {
        const res = await attendanceAPI.getAll({ date_from, date_to });
        setRecords(res.data);
      } catch (e) { console.error(e); toast.error('Failed to load attendance'); }
    })();
    (async () => {
      try {
        const res = await timetableAPI.getAll();
        setSlots(res.data);
      } catch (e) { console.error(e); }
    })();
    (async () => {
      try {
        const res = await examAPI.getAll({ date_from, date_to });
        setExams(res.data);
      } catch (e) { console.error(e); }
    })();
    (async () => {
      try {
        const res = await markAPI.getAll();
        const published = (res.data || []).filter(m => m.published).sort((a,b)=> new Date(b.date) - new Date(a.date)).slice(0,5);
        setRecentMarks(published);
      } catch (e) { console.error(e); }
    })();
  }, [year, month]);

  const menuItems = [
    { title: 'Study Materials', path: '/student/materials', icon: '📚', description: 'Access class materials and resources' },
    { title: 'Fees & Payments', path: '/student/fees', icon: '💰', description: 'View and pay your fees' },
    { title: 'Attendance', path: '/student/attendance', icon: '✅', description: 'View your attendance' },
    { title: 'Timetable', path: '/student/timetable', icon: '🗓️', description: 'View class timetable' },
  ];

  return (
    <>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Student Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.first_name}!</p>
        </div>

        {/* Calendar overview */}
        <div className="mb-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Calendar
              year={year}
              month={month}
              header={header}
              onPrev={() => setMonth((m) => (m === 0 ? (setYear(y=>y-1), 11) : m - 1))}
              onNext={() => setMonth((m) => (m === 11 ? (setYear(y=>y+1), 0) : m + 1))}
              onDayClick={(date) => { setModalDate(date); setModalOpen(true); }}
              renderDay={(date) => {
                const isCurrentMonth = date.getMonth() === month;
                const dstr = date.toISOString().slice(0,10);
                const rec = records.find(r => r.date === dstr);
                const dayExams = exams.filter(e => e.date === dstr);
                const weekday = date.getDay() === 0 ? 6 : date.getDay()-1;
                const daySlots = slots.filter(s => s.weekday === weekday);
                return (
                  <div className={`text-sm ${isCurrentMonth ? 'text-gray-800' : 'text-gray-400'}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{date.getDate()}</span>
                      {rec && (
                        <span className={`text-xs px-2 py-0.5 rounded ${rec.status === 'present' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {rec.status === 'present' ? 'P' : 'A'}
                        </span>
                      )}
                    </div>
                    {daySlots.length > 0 && (
                      <div className="mt-1 flex items-center space-x-1">
                        <span className="inline-block w-1.5 h-1.5 bg-blue-500 rounded-full" title={`${daySlots.length} class(es)`}></span>
                        {daySlots.length > 1 && <span className="text-[10px] text-blue-600">{daySlots.length}</span>}
                      </div>
                    )}
                    {dayExams.length > 0 && (
                      <div className="mt-1 text-[10px] bg-blue-100 text-blue-800 inline-block px-1.5 py-0.5 rounded">Exam</div>
                    )}
                  </div>
                );
              }}
            />
            {/* Legend */}
            <div className="mt-3 flex items-center space-x-4 text-xs text-gray-600">
              <div className="flex items-center space-x-1"><span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span><span>Class(es) scheduled</span></div>
              <div className="flex items-center space-x-1"><span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">Exam</span><span>Exam on this day</span></div>
              <div className="flex items-center space-x-1"><span className="px-1.5 py-0.5 bg-green-100 text-green-800 rounded">P</span><span>Present</span></div>
              <div className="flex items-center space-x-1"><span className="px-1.5 py-0.5 bg-red-100 text-red-800 rounded">A</span><span>Absent</span></div>
            </div>
          </div>
          <div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="font-semibold mb-2">This Week</h2>
              <div className="space-y-2 text-sm">
                {slots.slice(0,5).map((s) => (
                  <div key={s.id} className="flex items-center justify-between">
                    <div className="truncate">{s.subject_name || '—'}</div>
                    <div className="text-gray-500">{s.start_time} - {s.end_time}</div>
                  </div>
                ))}
              </div>
              <Link to="/student/timetable" className="text-blue-600 text-sm inline-block mt-2">View timetable →</Link>
            </div>
            <div className="bg-white rounded-lg shadow-md p-4 mt-6">
              <h2 className="font-semibold mb-2">Recent Marks</h2>
              <div className="space-y-1 text-sm">
                {recentMarks.length === 0 ? (
                  <div className="text-gray-500">No published marks yet.</div>
                ) : (
                  recentMarks.map(m => (
                    <div key={m.id} className="flex items-center justify-between">
                      <div className="truncate"><span className="font-medium">{m.subject_name}</span> · {m.exam_name}</div>
                      <div className="text-gray-600">{m.score}/{m.max_score}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
        const dstr = modalDate.toISOString().slice(0,10);
        const rec = records.find(r => r.date === dstr);
        const weekday = modalDate.getDay() === 0 ? 6 : modalDate.getDay()-1;
        const daySlots = slots.filter(s => s.weekday === weekday);
        const dayExams = exams.filter(e => e.date === dstr);
        return (
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Attendance</h4>
              <div className="text-sm">{rec ? (rec.status === 'present' ? 'Present' : 'Absent') : 'No record'}</div>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Timetable</h4>
              {daySlots.length === 0 ? <div className="text-sm text-gray-500">No classes</div> : (
                <ul className="text-sm space-y-1">
                  {daySlots.map(s => (<li key={s.id} className="flex items-center justify-between"><span>{s.subject_name || '—'}</span><span className="text-gray-500">{s.start_time} - {s.end_time}</span></li>))}
                </ul>
              )}
            </div>
            <div>
              <h4 className="font-semibold mb-2">Exams</h4>
              {dayExams.length === 0 ? <div className="text-sm text-gray-500">No exams</div> : (
                <ul className="text-sm space-y-1">
                  {dayExams.map(e => (<li key={e.id}><span className="font-medium">{e.title}</span>{e.subject_name ? ` · ${e.subject_name}` : ''}{e.start_time ? ` · ${e.start_time}-${e.end_time||''}` : ''}</li>))}
                </ul>
              )}
            </div>
          </div>
        );
      })()}
    </Modal>
    </>
  );
};

export default StudentDashboard;
