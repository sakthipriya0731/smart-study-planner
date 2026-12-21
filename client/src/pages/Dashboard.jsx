import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const emptyForm = {
  subject: '',
  topic: '',
  studyDate: '',
  duration: '',
  reminderTime: '',
};

function getTag(s) {
  if (s.status === 'Completed') return { text: 'Completed', color: 'green' };
  const date = s.studyDate.slice(0, 10);
  const today = new Date().toLocaleDateString('en-CA');
  const nowTime = new Date().toTimeString().slice(0, 5);
  if (date < today) return { text: 'Overdue', color: 'red' };
  if (date === today && (s.reminderTime || '00:00') <= nowTime)
    return { text: 'Due Now', color: 'orange' };
  return { text: 'Upcoming', color: 'gray' };
}

export default function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const loadSessions = async () => {
    try {
      const res = await api.get('/sessions');
      setSessions(res.data);
    } catch (err) {
      if (err.response?.status === 401) logout();
      else setError('Could not load sessions');
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const addSession = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/sessions', { ...form, duration: Number(form.duration) });
      setForm(emptyForm);
      loadSessions();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add session');
    }
  };

  const markCompleted = async (id) => {
    await api.put(`/sessions/${id}`, { status: 'Completed' });
    loadSessions();
  };

  const deleteSession = async (id) => {
    await api.delete(`/sessions/${id}`);
    loadSessions();
  };

  return (
    <div style={{ maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>My Study Sessions</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <h3>Add Session</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={addSession}>
        <input name="subject" placeholder="Subject" value={form.subject}
          onChange={handleChange} required />{' '}
        <input name="topic" placeholder="Topic" value={form.topic}
          onChange={handleChange} required />
        <br /><br />
        <input name="studyDate" type="date" value={form.studyDate}
          onChange={handleChange} required />{' '}
        <input name="duration" type="number" placeholder="Duration (min)"
          value={form.duration} onChange={handleChange} required />{' '}
        <input name="reminderTime" type="time" value={form.reminderTime}
          onChange={handleChange} required />
        <br /><br />
        <button type="submit">Add Session</button>
      </form>

      <h3>Sessions</h3>
      {sessions.length === 0 && <p>No sessions yet.</p>}
      {sessions.map((s) => {
        const tag = getTag(s);
        return (
          <div key={s._id}
            style={{ border: '1px solid #555', borderRadius: 6,
              padding: 12, marginBottom: 10 }}>
            <strong>{s.subject}</strong> - {s.topic}{' '}
            <span style={{ color: tag.color, fontWeight: 'bold' }}>
              [{tag.text}]
            </span>
            <br />
            {s.studyDate.slice(0, 10)} | {s.reminderTime} | {s.duration} min
            <br /><br />
            {s.status !== 'Completed' && (
              <button onClick={() => markCompleted(s._id)}>
                Mark Completed
              </button>
            )}{' '}
            <button onClick={() => deleteSession(s._id)}>Delete</button>
          </div>
        );
      })}
    </div>
  );
}