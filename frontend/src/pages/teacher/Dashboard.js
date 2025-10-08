import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const TeacherDashboard = () => {
  const { user } = useAuth();

  const menuItems = [
    { title: 'Quick Attendance', path: '/teacher/attendance', icon: '✅', description: 'Tap to take attendance' },
    { title: 'My Classes', path: '/teacher/classes', icon: '📚', description: 'View your classes' },
    { title: 'Students', path: '/teacher/students', icon: '👩‍🎓', description: 'Check student progress' },
    { title: 'Class Materials', path: '/teacher/materials', icon: '📝', description: 'Upload materials' },
    { title: 'Timetable', path: '/teacher/timetable', icon: '🗓️', description: 'Weekly schedule' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Teacher Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.first_name}!</p>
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
  );
};

export default TeacherDashboard;
