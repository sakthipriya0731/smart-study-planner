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

const todayStr = () => new Date().toLocaleDateString('en-CA');
const nowTime = () => new Date().toTimeString().slice(0, 5);
const dateOf = (s) => s.studyDate.slice(0, 10);

function getTag(s) {
  if (s.status === 'Completed') return { text: 'Completed', color: 'green' };
  const date = dateOf(s);
  if (date < todayStr()) return { text: 'Overdue', color: 'red' };
  if (date === todayStr() && s.reminderTime <= nowTime())
    return { text: 'Due Now', color: 'orange' };
  return { text: 'Pending', color: 'gray' };
}

function SessionCard({ session, onEdit, onToggle, onDelete }) {
  const tag = getTag(session);
  return (
    <div
      style={{
        border: '1px solid #555',
        borderRadius: 6,
        padding: 12,
        marginBottom: 10,
      }}
    >
      <strong>{session.subject}</strong> - {session.topic}{' '}
      <span style={{ color: tag.color, fontWeight: 'bold' }}>[{tag.text}]</span>
      <br />
      {dateOf(session)} | {session.reminderTime} | {session.duration} min
      <br />
      <br />
      <button onClick={() => onToggle(session)}>
        {session.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
      </button>{' '}
      <button onClick={() => onEdit(session)}>Edit</button>{' '}
      <button onClick={() => onDelete(session._id)}>Delete</button>
    </div>
  );
}

function SessionList({ title, items, onEdit, onToggle, onDelete }) {
  return (
    <>
      <h3>{title}</h3>
      {items.length === 0 && <p>No sessions.</p>}
      {items.map((s) => (
        <SessionCard
          key={s._id}
          session={s}
          onEdit={onEdit}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </>
  );
}

export default function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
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

  const validate = () => {
    if (!form.subject.trim()) return 'Subject is required';
    if (!form.topic.trim()) return 'Topic is required';
    if (!form.studyDate) return 'Study date is required';
    if (!form.duration || Number(form.duration) <= 0)
      return 'Duration must be greater than 0';
    if (!form.reminderTime) return 'Reminder time is required';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }
    setError('');
    const payload = { ...form, duration: Number(form.duration) };
    try {
      if (editingId) await api.put(`/sessions/${editingId}`, payload);
      else await api.post('/sessions', payload);
      setForm(emptyForm);
      setEditingId(null);
      loadSessions();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save session');
    }
  };

  const startEdit = (s) => {
    setForm({
      subject: s.subject,
      topic: s.topic,
      studyDate: dateOf(s),
      duration: String(s.duration),
      reminderTime: s.reminderTime,
    });
    setEditingId(s._id);
    setError('');
    window.scrollTo(0, 0);
  };

  const cancelEdit = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
  };

  const toggleStatus = async (s) => {
    const status = s.status === 'Completed' ? 'Pending' : 'Completed';
    await api.put(`/sessions/${s._id}`, { status });
    loadSessions();
  };

  const deleteSession = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    await api.delete(`/sessions/${id}`);
    loadSessions();
  };

  const today = todayStr();
  const todaySessions = sessions.filter((s) => dateOf(s) === today);
  const overdueSessions = sessions.filter(
    (s) => dateOf(s) < today && s.status === 'Pending'
  );
  const otherSessions = sessions.filter(
    (s) =>
      dateOf(s) > today || (dateOf(s) < today && s.status === 'Completed')
  );
  const completedToday = todaySessions.filter((s) => s.status === 'Completed');
  const minutesDone = completedToday.reduce((sum, s) => sum + s.duration, 0);

  return (
    <div style={{ maxWidth: 640, margin: '40px auto', padding: '0 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>My Study Sessions</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <h3>Today's Progress</h3>
      <p>
        Completed: {completedToday.length} / {todaySessions.length} sessions
        <br />
        Minutes completed: {minutesDone} min
      </p>

      <h3>{editingId ? 'Edit Session' : 'Add Session'}</h3>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          name="subject"
          placeholder="Subject"
          value={form.subject}
          onChange={handleChange}
        />{' '}
        <input
          name="topic"
          placeholder="Topic"
          value={form.topic}
          onChange={handleChange}
        />
        <br />
        <br />
        <input
          name="studyDate"
          type="date"
          value={form.studyDate}
          onChange={handleChange}
        />{' '}
        <input
          name="duration"
          type="number"
          placeholder="Duration (min)"
          value={form.duration}
          onChange={handleChange}
        />{' '}
        <input
          name="reminderTime"
          type="time"
          value={form.reminderTime}
          onChange={handleChange}
        />
        <br />
        <br />
        <button type="submit">{editingId ? 'Save Changes' : 'Add Session'}</button>{' '}
        {editingId && (
          <button type="button" onClick={cancelEdit}>
            Cancel
          </button>
        )}
      </form>

      <SessionList
        title="Today's Sessions"
        items={todaySessions}
        onEdit={startEdit}
        onToggle={toggleStatus}
        onDelete={deleteSession}
      />
      <SessionList
        title="Overdue Sessions"
        items={overdueSessions}
        onEdit={startEdit}
        onToggle={toggleStatus}
        onDelete={deleteSession}
      />
      <SessionList
        title="Other Sessions"
        items={otherSessions}
        onEdit={startEdit}
        onToggle={toggleStatus}
        onDelete={deleteSession}
      />
    </div>
  );
}