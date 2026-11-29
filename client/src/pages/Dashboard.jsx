import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [courses, setCourses] = useState([]);
  const [source, setSource] = useState('');
  const [adminUsers, setAdminUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', price: 0 });

  const fetchData = async () => {
    const courseRes = await api.get('/courses');
    setCourses(courseRes.data.data);
    setSource(courseRes.data.source);

    if (user.role === 'ADMIN') {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data.stats);
      setAdminUsers(usersRes.data.data);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    await api.post('/courses', { ...newCourse, price: Number(newCourse.price) });
    setNewCourse({ title: '', description: '', price: 0 });
    fetchData();
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll`);
      alert('Enrolled successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleToggleBlock = async (userId, currentStatus) => {
    await api.patch(`/admin/users/${userId}/block`, { isBlocked: !currentStatus });
    fetchData();
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm">
          <div>
            <h1 className="text-xl font-bold">Welcome, {user.name}</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
              ROLE: {user.role}
            </span>
          </div>
          <button onClick={logout} className="bg-red-500 text-white px-4 py-1.5 rounded-lg text-sm">
            Logout
          </button>
        </div>

        {/* ADMIN CONTROL SECTION */}
        {user.role === 'ADMIN' && stats && (
          <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-800">Admin Control Room</h2>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-100 rounded-lg"><p className="text-xs">Users</p><p className="text-xl font-bold">{stats.totalUsers}</p></div>
              <div className="p-3 bg-slate-100 rounded-lg"><p className="text-xs">Courses</p><p className="text-xl font-bold">{stats.totalCourses}</p></div>
              <div className="p-3 bg-slate-100 rounded-lg"><p className="text-xs">Enrollments</p><p className="text-xl font-bold">{stats.totalEnrollments}</p></div>
              <div className="p-3 bg-red-50 rounded-lg"><p className="text-xs text-red-600">Blocked</p><p className="text-xl font-bold text-red-600">{stats.blockedUsers}</p></div>
            </div>

            <table className="w-full text-left text-sm border-t">
              <thead><tr className="border-b"><th className="py-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {adminUsers.map((u) => (
                  <tr key={u.id} className="border-b">
                    <td className="py-2">{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.isBlocked ? 'Blocked' : 'Active'}</td>
                    <td>
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleToggleBlock(u.id, u.isBlocked)}
                          className={`px-3 py-1 rounded text-white text-xs ${u.isBlocked ? 'bg-green-600' : 'bg-red-600'}`}
                        >
                          {u.isBlocked ? 'Unblock' : 'Block'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* INSTRUCTOR / ADMIN COURSE CREATOR */}
        {(user.role === 'INSTRUCTOR' || user.role === 'ADMIN') && (
          <form onSubmit={handleCreateCourse} className="bg-white p-6 rounded-xl shadow-sm space-y-3">
            <h2 className="text-lg font-bold">Publish New Course</h2>
            <input type="text" placeholder="Course Title" className="w-full border p-2 rounded" value={newCourse.title} onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })} required />
            <input type="text" placeholder="Description" className="w-full border p-2 rounded" value={newCourse.description} onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })} required />
            <input type="number" placeholder="Price" className="w-full border p-2 rounded" value={newCourse.price} onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })} />
            <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">Create Course</button>
          </form>
        )}

        {/* COURSES CATALOG (ALL ROLES) */}
        <div className="bg-white p-6 rounded-xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold">Published Courses</h2>
            <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded">Source: {source}</span>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div key={c.id} className="border p-4 rounded-lg flex flex-col justify-between">
                <div>
                  <h3 className="font-bold">{c.title}</h3>
                  <p className="text-sm text-slate-600">{c.description}</p>
                  <p className="text-xs text-slate-400 mt-1">By {c.instructor?.name}</p>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="font-bold text-indigo-600">₹{c.price}</span>
                  {user.role === 'STUDENT' && (
                    <button onClick={() => handleEnroll(c.id)} className="bg-slate-900 text-white px-3 py-1 rounded text-sm">
                      Enroll Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

