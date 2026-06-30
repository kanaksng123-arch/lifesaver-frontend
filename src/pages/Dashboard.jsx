import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Dashboard() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [aiResult, setAiResult] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const [energyLevel, setEnergyLevel] = useState(2);

    useEffect(() => {
        fetchTasks();
        fetchAnalytics();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/api/tasks/pending');
            setTasks(res.data);
        } catch {
            toast.error('Failed to load tasks');
        }
    };

    const fetchAnalytics = async () => {
        try {
            const res = await api.get('/api/tasks/analytics');
            setAnalytics(res.data);
        } catch {}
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

    const aiAction = async (type) => {
        setAiLoading(true);
        setAiResult('');
        try {
            let res;
            if (type === 'prioritize') {
                res = await api.post('/api/ai/prioritize');
            } else if (type === 'now') {
                res = await api.post('/api/ai/now', { energyLevel });
            } else {
                res = await api.post('/api/ai/plan', { availableHours: 8 });
            }
            setAiResult(res.data.result);
        } catch {
            toast.error('AI request failed');
        } finally {
            setAiLoading(false);
        }
    };

    const criticalCount = tasks.filter(t => getUrgency(t.deadline) === 'critical').length;

    return (
        <div style={styles.page}>
            <div style={styles.container}>

                {/* Header */}
                <div style={styles.header}>
                    <div>
                        <h1 style={styles.greeting}>Good {getTimeOfDay()}, {user?.name} 👋</h1>
                        <p style={styles.subGreeting}>
                            {criticalCount > 0
                                ? `⚠️ You have ${criticalCount} critical task${criticalCount > 1 ? 's' : ''} due soon`
                                : '✅ No critical tasks right now'}
                        </p>
                    </div>
                    <Link to="/tasks" style={styles.addBtn}>+ Add Task</Link>
                </div>

                {/* Stats */}
                {analytics && (
                    <div style={styles.statsRow}>
                        <div style={styles.stat}>
                            <div style={styles.statNum}>{analytics.pendingCount}</div>
                            <div style={styles.statLabel}>Pending</div>
                        </div>
                        <div style={styles.stat}>
                            <div style={{ ...styles.statNum, color: '#ef4444' }}>{analytics.overdueCount}</div>
                            <div style={styles.statLabel}>Overdue</div>
                        </div>
                        <div style={styles.stat}>
                            <div style={{ ...styles.statNum, color: '#22c55e' }}>
                                {Math.round(analytics.completionRate)}%
                            </div>
                            <div style={styles.statLabel}>Completion Rate</div>
                        </div>
                    </div>
                )}

                <div style={styles.grid}>
                    {/* Tasks */}
                    <div style={styles.section}>
                        <div style={styles.sectionHeader}>
                            <h2 style={styles.sectionTitle}>Pending Tasks</h2>
                            <Link to="/tasks" style={styles.seeAll}>See all →</Link>
                        </div>

                        {tasks.length === 0 ? (
                            <div style={styles.empty}>
                                No pending tasks 🎉 <Link to="/tasks" style={styles.link}>Add one</Link>
                            </div>
                        ) : (
                            tasks.slice(0, 5).map(task => {
                                const u = getUrgency(task.deadline);
                                return (
                                    <div key={task.id} style={styles.taskCard}>
                                        <div style={{ ...styles.urgencyBar, background: urgencyColor[u] }} />
                                        <div style={styles.taskBody}>
                                            <div style={styles.taskTitle}>{task.title}</div>
                                            <div style={styles.taskMeta}>
                        <span style={{
                            ...styles.badge,
                            background: urgencyBg[u],
                            color: urgencyColor[u]
                        }}>{u}</span>
                                                <span style={styles.metaText}>🕐 {timeLeft(task.deadline)}</span>
                                                <span style={styles.metaText}>🏷 {task.category}</span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* AI Panel */}
                    <div style={styles.aiPanel}>
                        <h2 style={styles.sectionTitle}>✨ AI Assistant</h2>

                        <div style={styles.energyRow}>
                            <span style={styles.energyLabel}>Your energy level:</span>
                            <div style={styles.energyBtns}>
                                {[1, 2, 3].map(l => (
                                    <button
                                        key={l}
                                        onClick={() => setEnergyLevel(l)}
                                        style={{
                                            ...styles.energyBtn,
                                            ...(energyLevel === l ? styles.energyActive : {}),
                                        }}
                                    >
                                        {l === 1 ? '😴 Low' : l === 2 ? '😊 Medium' : '🚀 High'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={styles.aiBtns}>
                            <button style={styles.aiBtn} onClick={() => aiAction('prioritize')}>
                                📋 Prioritize my tasks
                            </button>
                            <button style={styles.aiBtn} onClick={() => aiAction('now')}>
                                ▶️ What to do right now?
                            </button>
                            <button style={styles.aiBtn} onClick={() => aiAction('plan')}>
                                📅 Build my day plan
                            </button>
                        </div>

                        <div style={styles.aiOutput}>
                            {aiLoading ? (
                                <div style={styles.aiLoading}>⏳ Gemini is thinking...</div>
                            ) : aiResult ? (
                                <pre style={styles.aiText}>{aiResult}</pre>
                            ) : (
                                <p style={styles.aiHint}>Click a button above to get AI-powered advice on your tasks.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function getTimeOfDay() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}

const styles = {
    page: { minHeight: '100vh', padding: '2rem 1rem' },
    container: { maxWidth: '1100px', margin: '0 auto' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' },
    greeting: { fontSize: '26px', fontWeight: '600', color: '#fff' },
    subGreeting: { fontSize: '14px', color: '#888', marginTop: '4px' },
    addBtn: { background: '#f59e0b', color: '#0f1117', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '1.5rem' },
    stat: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '12px', padding: '1rem 1.25rem' },
    statNum: { fontSize: '28px', fontWeight: '600', color: '#fff' },
    statLabel: { fontSize: '12px', color: '#888', marginTop: '3px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' },
    section: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '14px', padding: '1.25rem' },
    sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
    sectionTitle: { fontSize: '15px', fontWeight: '600', color: '#fff' },
    seeAll: { fontSize: '13px', color: '#f59e0b' },
    empty: { fontSize: '14px', color: '#555', textAlign: 'center', padding: '2rem' },
    link: { color: '#f59e0b' },
    taskCard: { display: 'flex', gap: '10px', padding: '10px 0', borderBottom: '1px solid #2a2d3a' },
    urgencyBar: { width: '4px', borderRadius: '2px', flexShrink: 0 },
    taskBody: { flex: 1 },
    taskTitle: { fontSize: '14px', fontWeight: '500', color: '#fff' },
    taskMeta: { display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' },
    badge: { fontSize: '11px', padding: '2px 8px', borderRadius: '6px', fontWeight: '500' },
    metaText: { fontSize: '12px', color: '#888' },
    aiPanel: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '14px', padding: '1.25rem' },
    energyRow: { margin: '1rem 0' },
    energyLabel: { fontSize: '13px', color: '#888', display: 'block', marginBottom: '8px' },
    energyBtns: { display: 'flex', gap: '6px' },
    energyBtn: { fontSize: '12px', padding: '6px 12px', border: '1px solid #2a2d3a', borderRadius: '8px', background: 'none', color: '#888', cursor: 'pointer' },
    energyActive: { borderColor: '#f59e0b', color: '#f59e0b', background: '#1f1500' },
    aiBtns: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1rem' },
    aiBtn: { background: '#0f1117', border: '1px solid #2a2d3a', borderRadius: '8px', padding: '10px', fontSize: '13px', color: '#ccc', cursor: 'pointer', textAlign: 'left' },
    aiOutput: { background: '#0f1117', borderRadius: '8px', padding: '1rem', minHeight: '120px' },
    aiLoading: { fontSize: '14px', color: '#888' },
    aiText: { fontSize: '13px', color: '#ccc', lineHeight: '1.7', whiteSpace: 'pre-wrap', fontFamily: 'inherit' },
    aiHint: { fontSize: '13px', color: '#555' },
};