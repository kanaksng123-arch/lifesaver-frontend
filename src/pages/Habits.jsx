import { useState, useEffect } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Habits() {
    const [habits, setHabits] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ title: '', frequency: 'DAILY' });

    useEffect(() => { fetchHabits(); }, []);

    const fetchHabits = async () => {
        try {
            const res = await api.get('/api/habits');
            setHabits(res.data);
        } catch { toast.error('Failed to load habits'); }
    };

    const createHabit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/api/habits', form);
            toast.success('Habit created!');
            setShowForm(false);
            setForm({ title: '', frequency: 'DAILY' });
            fetchHabits();
        } catch { toast.error('Failed to create habit'); }
    };

    const checkIn = async (id) => {
        try {
            await api.patch(`/api/habits/${id}/checkin`);
            toast.success('Checked in! 🔥');
            fetchHabits();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Already checked in today');
        }
    };

    const deleteHabit = async (id) => {
        if (!confirm('Delete this habit?')) return;
        try {
            await api.delete(`/api/habits/${id}`);
            toast.success('Habit deleted');
            fetchHabits();
        } catch { toast.error('Failed to delete'); }
    };

    const checkedInToday = (habit) => {
        const today = new Date().toISOString().split('T')[0];
        return habit.checkIns?.some(d => d === today || d?.startsWith(today));
    };

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <div style={styles.header}>
                    <h1 style={styles.title}>🔥 Habits</h1>
                    <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
                        {showForm ? 'Cancel' : '+ New Habit'}
                    </button>
                </div>

                {showForm && (
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>New Habit</h2>
                        <form onSubmit={createHabit} style={styles.form}>
                            <div style={styles.field}>
                                <label style={styles.label}>Habit title</label>
                                <input style={styles.input} value={form.title}
                                       onChange={e => setForm({ ...form, title: e.target.value })}
                                       placeholder="e.g. Read for 30 minutes" required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Frequency</label>
                                <select style={styles.input} value={form.frequency}
                                        onChange={e => setForm({ ...form, frequency: e.target.value })}>
                                    <option value="DAILY">Daily</option>
                                    <option value="WEEKLY">Weekly</option>
                                </select>
                            </div>
                            <button style={styles.submitBtn} type="submit">Create Habit</button>
                        </form>
                    </div>
                )}

                {habits.length === 0 ? (
                    <div style={styles.empty}>No habits yet. Build one above!</div>
                ) : (
                    habits.map(habit => {
                        const doneToday = checkedInToday(habit);
                        return (
                            <div key={habit.id} style={styles.habitCard}>
                                <div style={styles.habitLeft}>
                                    <div style={styles.habitTitle}>{habit.title}</div>
                                    <div style={styles.habitMeta}>
                                        <span style={styles.streak}>🔥 {habit.currentStreak} day streak</span>
                                        <span style={styles.metaText}>Best: {habit.longestStreak} days</span>
                                        <span style={styles.metaText}>{habit.frequency}</span>
                                    </div>
                                </div>
                                <div style={styles.habitActions}>
                                    <button
                                        style={{ ...styles.checkBtn, ...(doneToday ? styles.checkedBtn : {}) }}
                                        onClick={() => checkIn(habit.id)}
                                        disabled={doneToday}>
                                        {doneToday ? '✅ Done' : 'Check in'}
                                    </button>
                                    <button style={styles.deleteBtn} onClick={() => deleteHabit(habit.id)}>🗑</button>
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
    container: { maxWidth: '700px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
    title: { fontSize: '24px', fontWeight: '600', color: '#fff' },
    addBtn: { background: '#f59e0b', color: '#0f1117', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
    card: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.25rem' },
    cardTitle: { fontSize: '15px', fontWeight: '600', color: '#fff', marginBottom: '1rem' },
    form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '12px', color: '#888' },
    input: { background: '#0f1117', border: '1px solid #2a2d3a', borderRadius: '8px', padding: '10px 12px', fontSize: '14px', color: '#e8e8e8', outline: 'none' },
    submitBtn: { background: '#f59e0b', color: '#0f1117', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'flex-end' },
    habitCard: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '12px', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    habitLeft: { flex: 1 },
    habitTitle: { fontSize: '15px', fontWeight: '500', color: '#fff' },
    habitMeta: { display: 'flex', gap: '10px', marginTop: '5px', flexWrap: 'wrap' },
    streak: { fontSize: '13px', color: '#f59e0b', fontWeight: '600' },
    metaText: { fontSize: '12px', color: '#888' },
    habitActions: { display: 'flex', gap: '8px', alignItems: 'center' },
    checkBtn: { background: '#0f1117', border: '1px solid #f59e0b', borderRadius: '8px', padding: '8px 16px', fontSize: '13px', color: '#f59e0b', cursor: 'pointer' },
    checkedBtn: { background: '#0a2a18', border: '1px solid #22c55e', color: '#22c55e', cursor: 'default' },
    deleteBtn: { background: 'none', border: '1px solid #2a2d3a', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', color: '#888' },
    empty: { textAlign: 'center', padding: '3rem', color: '#555', fontSize: '14px' },
};