import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await api.post('/api/auth/register', form);
            login({ name: res.data.name, email: res.data.email }, res.data.token);
            toast.success(`Welcome, ${res.data.name}!`);
            navigate('/');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <div style={styles.logo}>⚡ Life Saver</div>
                <h2 style={styles.title}>Create account</h2>
                <p style={styles.subtitle}>Start beating your deadlines today</p>

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>Full name</label>
                        <input
                            style={styles.input}
                            type="text"
                            placeholder="Kanak Singh"
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            required
                        />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Email</label>
                        <input
                            style={styles.input}
                            type="email"
                            placeholder="kanak@example.com"
                            value={form.email}
                            onChange={e => setForm({ ...form, email: e.target.value })}
                            required
                        />
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Password</label>
                        <input
                            style={styles.input}
                            type="password"
                            placeholder="Min 6 characters"
                            value={form.password}
                            onChange={e => setForm({ ...form, password: e.target.value })}
                            required
                        />
                    </div>
                    <button style={styles.btn} type="submit" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>

                <p style={styles.footer}>
                    Already have an account?{' '}
                    <Link to="/login" style={styles.link}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
    },
    card: {
        background: '#1a1d27',
        border: '1px solid #2a2d3a',
        borderRadius: '16px',
        padding: '2.5rem',
        width: '100%',
        maxWidth: '420px',
    },
    logo: { fontSize: '22px', fontWeight: '700', color: '#f59e0b', marginBottom: '1.5rem' },
    title: { fontSize: '24px', fontWeight: '600', color: '#fff', marginBottom: '6px' },
    subtitle: { fontSize: '14px', color: '#888', marginBottom: '2rem' },
    form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '13px', color: '#888', fontWeight: '500' },
    input: {
        background: '#0f1117',
        border: '1px solid #2a2d3a',
        borderRadius: '8px',
        padding: '10px 14px',
        fontSize: '14px',
        color: '#e8e8e8',
        outline: 'none',
    },
    btn: {
        background: '#f59e0b',
        color: '#0f1117',
        border: 'none',
        borderRadius: '8px',
        padding: '12px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '0.5rem',
    },
    footer: { fontSize: '14px', color: '#888', textAlign: 'center', marginTop: '1.5rem' },
    link: { color: '#f59e0b', fontWeight: '500' },
};