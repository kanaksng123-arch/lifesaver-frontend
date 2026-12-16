import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Tasks() {
    const [tasks, setTasks] = useState([]);
    const [filter, setFilter] = useState('all');
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', category: 'Academic', priority: 'MEDIUM', deadline: '', notes: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => { fetchTasks(); }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/api/tasks');
            setTasks(res.data);
        } catch { toast.error('Failed to load tasks'); }
    };

    const createTask = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/api/tasks', form);
            toast.success('Task created!');
            setShowForm(false);
            setForm({ title: '', category: 'Academic', priority: 'MEDIUM', deadline: '', notes: '' });
            fetchTasks();
        } catch { toast.error('Failed to create task'); }
        finally { setLoading(false); }
    };

    const toggleDone = async (id) => {
        try {
            await api.patch(`/api/tasks/${id}/done`);
            fetchTasks();
        } catch { toast.error('Failed to update task'); }
    };

    const deleteTask = async (id) => {
        if (!confirm('Delete this task?')) return;
        try {
            await api.delete(`/api/tasks/${id}`);
            toast.success('Task deleted');
            fetchTasks();
        } catch { toast.error('Failed to delete task'); }
    };

    const getUrgency = (deadline) => {
        const hrs = (new Date(deadline) - Date.now()) / 3600000;
        if (hrs < 0) return 'critical';
        if (hrs < 24) return 'critical';
        if (hrs < 72) return 'high';
        if (hrs < 168) return 'medium';
        return 'low';
    };

    const urgencyColor = { critical: '#ef4444', high: '#f59e0b', medium: '#3b82f6', low: '#22c55e' };
    const urgencyBg = { critical: '#3f1515', high: '#3f2a0a', medium: '#0a1f3f', low: '#0a2a18' };

    const timeLeft = (deadline) => {
        const diff = new Date(deadline) - Date.now();
        if (diff < 0) return 'Overdue';
        const hrs = Math.floor(diff / 3600000);
        if (hrs < 24) return `${hrs}h left`;
        return `${Math.floor(hrs / 24)}d left`;
    };

    const filtered = tasks.filter(t =>
        filter === 'all' ? true : filter === 'active' ? !t.done : t.done
    ).sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}> Tasks</h1>
                    <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel' : '+ New Task'}
                    </button>
                </div>

                {showForm && (
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>New Task</h2>
                        <form onSubmit={createTask} style={styles.form}>
                            <div style={styles.formGrid}>
                                <div style={styles.field}>
                                    <label style={styles.label}>Title</label>
                                    <input style={styles.input} value={form.title}
                                           onChange={e => setForm({ ...form, title: e.target.value })}
                                           placeholder="e.g. Submit assignment" required />
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Deadline</label>
                                    <input
                                        style={styles.dateInput}
                                        type="datetime-local"
                                        value={form.deadline}
                                        min={new Date().toISOString().slice(0, 16)}
                                        onChange={e => setForm({ ...form, deadline: e.target.value })}
                                        required
                                    />
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Category</label>
                                    <select style={styles.input} value={form.category}
                                            onChange={e => setForm({ ...form, category: e.target.value })}>
                                        {['Academic', 'Work', 'Personal', 'Financial', 'Health'].map(c =>
                                            <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Priority</label>
                                    <select style={styles.input} value={form.priority}
                                            onChange={e => setForm({ ...form, priority: e.target.value })}>
                                        {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p =>
                                            <option key={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div style={{ ...styles.field, gridColumn: '1/-1' }}>
                                    <label style={styles.label}>Notes (optional)</label>
                                    <textarea style={{ ...styles.input, minHeight: '70px', resize: 'vertical' }}
                                              value={form.notes}
                                              onChange={e => setForm({ ...form, notes: e.target.value })}
                                              placeholder="Any context or details..." />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <button style={styles.submitBtn} type="submit" disabled={loading}>
                                    {loading ? 'Creating...' : 'Create Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div style={styles.tabs}>
                    {['all', 'active', 'done'].map(f => (
                        <button key={f} onClick={() => setFilter(f)}
                                style={{ ...styles.tab, ...(filter === f ? styles.tabActive : {}) }}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {filtered.length === 0 ? (
                    <div style={styles.empty}>No tasks here. Add one above!</div>
                ) : (
                    filtered.map(task => {
                        const u = getUrgency(task.deadline);
                        return (
                            <div key={task.id} style={{ ...styles.taskCard, opacity: task.done ? 0.5 : 1 }}>
                                <div style={{ ...styles.urgencyBar, background: urgencyColor[u] }} />
                                <div style={styles.taskBody}>
                                    <div style={{ ...styles.taskTitle, textDecoration: task.done ? 'line-through' : 'none' }}>
                                        {task.title}
                                    </div>
                                    <div style={styles.taskMeta}>
                                        <span style={{ ...styles.badge, background: urgencyBg[u], color: urgencyColor[u] }}>{u}</span>
                                        <span style={styles.metaText}> {timeLeft(task.deadline)}</span>
                                        <span style={styles.metaText}> {task.category}</span>
                                        <span style={styles.metaText}> {task.priority}</span>
                                    </div>
                                    {task.notes && <div style={styles.notes}>{task.notes}</div>}
                                </div>
                                <div style={styles.actions}>
                                    <button style={styles.iconBtn} onClick={() => toggleDone(task.id)} title={task.done ? 'Undo' : 'Done'}>
                                        {task.done ? 'Undo' : 'Done'}
                                    </button>
                                    <button style={{ ...styles.iconBtn, color: '#ef4444' }} onClick={() => deleteTask(task.id)} title="Delete">
                                        
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: '100vh', padding: '2rem 1rem' },
    container: { maxWidth: '800px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { fontSize: '24px', fontWeight: '600', color: '#fff' },
    addBtn: { background: '#f59e0b', color: '#0f1117', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
    card: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.25rem' },
    cardTitle: { fontSize: '15px', fontWeight: '600', color: '#fff', marginBottom: '1rem' },
    form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '12px', color: '#888', fontWeight: '500' },
    input: { background: '#0f1117', border: '1px solid #2a2d3a', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', color: '#e8e8e8', outline: 'none' },
    dateInput: { background: '#0f1117', border: '1px solid #2a2d3a', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', color: '#e8e8e8', outline: 'none', colorScheme: 'dark' },
    submitBtn: { background: '#f59e0b', color: '#0f1117', border: 'none', borderRadius: '8px', padding: '10px 24px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
    tabs: { display: 'flex', gap: '6px', marginBottom: '1rem' },
    tab: { fontSize: '13px', padding: '6px 16px', border: '1px solid #2a2d3a', borderRadius: '8px', background: 'none', color: '#888', cursor: 'pointer' },
    tabActive: { background: '#1a1d27', color: '#fff', borderColor: '#444' },
    taskCard: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', gap: '12px', marginBottom: '10px' },
    urgencyBar: { width: '4px', borderRadius: '2px', flexShrink: 0 },
    taskBody: { flex: 1 },
    taskTitle: { fontSize: '15px', fontWeight: '500', color: '#fff' },
    taskMeta: { display: 'flex', gap: '8px', marginTop: '5px', flexWrap: 'wrap' },
    badge: { fontSize: '11px', padding: '2px 8px', borderRadius: '6px', fontWeight: '500' },
    metaText: { fontSize: '12px', color: '#888' },
    notes: { fontSize: '12px', color: '#666', marginTop: '5px' },
    actions: { display: 'flex', gap: '6px', flexShrink: 0 },
    iconBtn: { background: 'none', border: '1px solid #2a2d3a', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', color: '#888', fontSize: '14px' },
    empty: { textAlign: 'center', padding: '3rem', color: '#555', fontSize: '14px' },
};
