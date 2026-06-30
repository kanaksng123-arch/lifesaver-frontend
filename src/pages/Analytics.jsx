import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api/axios';

export default function Analytics() {
    const [tasks, setTasks] = useState([]);
    const [analytics, setAnalytics] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [tasksRes, analyticsRes] = await Promise.all([
                api.get('/api/tasks'),
                api.get('/api/tasks/analytics'),
            ]);
            setTasks(tasksRes.data);
            setAnalytics(analyticsRes.data);
        } catch {}
    };

    const categoryData = () => {
        const map = {};
        tasks.forEach(t => {
            map[t.category] = (map[t.category] || 0) + 1;
        });
        return Object.entries(map).map(([name, value]) => ({ name, value }));
    };

    const statusData = [
        { name: 'Pending', value: analytics?.pendingCount || 0 },
        { name: 'Overdue', value: analytics?.overdueCount || 0 },
        { name: 'Done', value: tasks.filter(t => t.done).length },
    ];

    const COLORS = ['#3b82f6', '#ef4444', '#22c55e'];

    return (
        <div style={styles.page}>
            <div style={styles.container}>
                <h1 style={styles.title}>📊 Analytics</h1>

                {/* Stats */}
                {analytics && (
                    <div style={styles.statsRow}>
                        <div style={styles.stat}>
                            <div style={styles.statNum}>{tasks.length}</div>
                            <div style={styles.statLabel}>Total Tasks</div>
                        </div>
                        <div style={styles.stat}>
                            <div style={{ ...styles.statNum, color: '#22c55e' }}>
                                {Math.round(analytics.completionRate)}%
                            </div>
                            <div style={styles.statLabel}>Completion Rate</div>
                        </div>
                        <div style={styles.stat}>
                            <div style={{ ...styles.statNum, color: '#ef4444' }}>
                                {analytics.overdueCount}
                            </div>
                            <div style={styles.statLabel}>Overdue</div>
                        </div>
                        <div style={styles.stat}>
                            <div style={{ ...styles.statNum, color: '#f59e0b' }}>
                                {analytics.pendingCount}
                            </div>
                            <div style={styles.statLabel}>Pending</div>
                        </div>
                    </div>
                )}

                <div style={styles.grid}>
                    {/* Category Chart */}
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Tasks by Category</h2>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={categoryData()}>
                                <XAxis dataKey="name" stroke="#888" fontSize={12} />
                                <YAxis stroke="#888" fontSize={12} />
                                <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '8px' }} />
                                <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Status Pie */}
                    <div style={styles.card}>
                        <h2 style={styles.cardTitle}>Task Status</h2>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={statusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                                    {statusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '8px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: { minHeight: '100vh', padding: '2rem 1rem' },
    container: { maxWidth: '1000px', margin: '0 auto' },
    title: { fontSize: '24px', fontWeight: '600', color: '#fff', marginBottom: '1.5rem' },
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '1.5rem' },
    stat: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '12px', padding: '1rem 1.25rem' },
    statNum: { fontSize: '28px', fontWeight: '600', color: '#fff' },
    statLabel: { fontSize: '12px', color: '#888', marginTop: '3px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' },
    card: { background: '#1a1d27', border: '1px solid #2a2d3a', borderRadius: '14px', padding: '1.25rem' },
    cardTitle: { fontSize: '15px', fontWeight: '600', color: '#fff', marginBottom: '1rem' },
};