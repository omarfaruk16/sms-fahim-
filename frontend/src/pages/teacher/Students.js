import React, { useEffect, useState } from 'react';
import { teacherAPI, studentAPI, subjectAPI, attendanceAPI, markAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useToast } from '../../context/ToastContext';

const TeacherStudents = () => {
  const toast = useToast();
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState(new Date().toISOString().slice(0,10));
  const [scores, setScores] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const [tRes, sRes] = await Promise.all([teacherAPI.getAll(), subjectAPI.getAll()]);
        const me = Array.isArray(tRes.data) && tRes.data.length > 0 ? tRes.data[0] : null;
        setClasses(me?.assigned_classes || []);
        setSubjects(sRes.data);
      } catch (e) { console.error(e); toast.error('Failed to load initial data'); }
    })();
  }, []);

  useEffect(() => {
    if (!selectedClass) { setStudents([]); setSelectedStudent(null); return; }
    (async () => {
      try {
        const res = await studentAPI.getByClass(Number(selectedClass));
        setStudents(res.data);
      } catch (e) { console.error(e); toast.error('Failed to load students'); }
    })();
  }, [selectedClass]);

  useEffect(() => {
    if (!selectedStudent || !selectedSubject) { setAttendance([]); setMarks([]); return; }
    (async () => {
      try {
        const [aRes, mRes] = await Promise.all([
          attendanceAPI.getAll({ student_id: selectedStudent.id, subject_id: Number(selectedSubject) }),
          markAPI.getAll({ student: selectedStudent.id, subject: Number(selectedSubject) }),
        ]);
        setAttendance(aRes.data);
        setMarks(mRes.data);
      } catch (e) { console.error(e); toast.error('Failed to load student data'); }
    })();
  }, [selectedStudent, selectedSubject]);

  const saveMarks = async () => {
    if (!selectedClass || !selectedSubject || !examName || !examDate) {
      toast.error('Select class, subject and enter exam details');
      return;
    }
    const payloads = students
      .map(s => ({ student: s.id, class_assigned: Number(selectedClass), subject: Number(selectedSubject), exam_name: examName, score: parseFloat(scores[s.id]), max_score: 100, date: examDate }))
      .filter(p => !Number.isNaN(p.score));
    if (payloads.length === 0) { toast.info('No scores to save'); return; }
    try {
      await Promise.all(payloads.map(p => markAPI.create(p)));
      toast.success('Marks saved');
      setScores({});
      if (selectedStudent) {
        const mRes = await markAPI.getAll({ student: selectedStudent.id, subject: Number(selectedSubject) });
        setMarks(mRes.data);
      }
    } catch (e) { console.error(e); toast.error('Failed to save marks'); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">My Students</h1>
        <div className="bg-white rounded-lg shadow-md p-4 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={selectedClass} onChange={(e)=>setSelectedClass(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="">Select Class</option>
            {classes.map(c => (<option key={c.id} value={c.id}>{c.name}{c.section?` - ${c.section}`:''}</option>))}
          </select>
          <select value={selectedSubject} onChange={(e)=>setSelectedSubject(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="">Select Subject</option>
            {subjects.filter(s => !selectedClass || (s.classes || []).includes(Number(selectedClass))).map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select value={selectedStudent?.id || ''} onChange={(e)=>setSelectedStudent(students.find(x=>x.id===Number(e.target.value)) || null)} className="px-3 py-2 border rounded-lg">
            <option value="">Select Student</option>
            {students.map(s => (<option key={s.id} value={s.id}>{s.user.first_name} {s.user.last_name}</option>))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-4">
            <h2 className="font-semibold mb-2">Students</h2>
            <div className="divide-y max-h-[480px] overflow-auto">
              {students.map(s => (
                <button key={s.id} onClick={()=>setSelectedStudent(s)} className={`w-full text-left p-3 ${selectedStudent?.id===s.id ? 'bg-blue-50' : ''}`}>
                  <div className="font-medium">{s.user.first_name} {s.user.last_name}</div>
                  <div className="text-xs text-gray-500">{s.user.email}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="font-semibold mb-2">Attendance</h2>
              {attendance.length === 0 ? (
                <div className="text-gray-500 text-sm">No attendance records for this subject.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Date</th>
                        <th className="px-4 py-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map(a => (
                        <tr key={a.id} className="border-t">
                          <td className="px-4 py-2">{a.date}</td>
                          <td className="px-4 py-2">{a.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="font-semibold mb-2">Marks</h2>
              {marks.length === 0 ? (
                <div className="text-gray-500 text-sm">No marks recorded for this subject.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Exam</th>
                        <th className="px-4 py-2 text-left">Score</th>
                        <th className="px-4 py-2 text-left">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marks.map(m => (
                        <tr key={m.id} className="border-t">
                          <td className="px-4 py-2">{m.exam_name}</td>
                          <td className="px-4 py-2">{m.score} / {m.max_score}</td>
                          <td className="px-4 py-2">{m.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="font-semibold mb-4">Record Marks (Bulk)</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                <input type="text" value={examName} onChange={(e)=>setExamName(e.target.value)} placeholder="Exam name" className="px-3 py-2 border rounded-lg" />
                <input type="date" value={examDate} onChange={(e)=>setExamDate(e.target.value)} className="px-3 py-2 border rounded-lg" />
                <button onClick={saveMarks} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Save Marks</button>
              </div>
              {students.length === 0 ? (
                <div className="text-sm text-gray-500">Select a class and subject</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Student</th>
                        <th className="px-4 py-2 text-left">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(s => (
                        <tr key={s.id} className="border-t">
                          <td className="px-4 py-2">{s.user.first_name} {s.user.last_name}</td>
                          <td className="px-4 py-2">
                            <input type="number" min="0" max="100" value={scores[s.id] || ''} onChange={(e)=>setScores({...scores, [s.id]: e.target.value})} className="px-3 py-2 border rounded-lg w-32" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherStudents;
