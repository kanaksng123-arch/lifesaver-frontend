import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success('Logged out');
        navigate('/login');
    };

    const navItems = [
        { path: '/', label: '⚡ Dashboard' },
        { path: '/tasks', label: '✅ Tasks' },
        { path: '/habits', label: '🔥 Habits' },
        { path: '/analytics', label: '📊 Analytics' },
    ];

    return (
        <nav style={styles.nav}>
            <div style={styles.inner}>
                <div style={styles.left}>
                    {navItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            style={{
                                ...styles.navLink,
                                ...(location.pathname === item.path ? styles.active : {}),
                            }}
                        >
                            {item.label}
                        </Link>
                    ))}
                </div>
                <div style={styles.right}>
                    <span style={styles.userName}>👤 {user?.name}</span>
                    <button style={styles.logoutBtn} onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}

const styles = {
    nav: {
        background: '#1a1d27',
        borderBottom: '1px solid #2a2d3a',
        padding: '0 1.5rem',
        position: 'sticky',
        top: 0,
        zIndex: 100,
    },
    inner: {
        maxWidth: '1100px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '60px',
    },
    left: { display: 'flex', gap: '4px' },
    navLink: {
        padding: '6px 14px',
        borderRadius: '8px',
        fontSize: '14px',
        color: '#888',
        transition: 'all 0.15s',
    },
    active: {
        background: '#2a2d3a',
        color: '#f59e0b',
    },
    right: { display: 'flex', alignItems: 'center', gap: '12px' },
    userName: { fontSize: '13px', color: '#888' },
    logoutBtn: {
        background: 'none',
        border: '1px solid #2a2d3a',
        borderRadius: '8px',
        padding: '6px 14px',
        fontSize: '13px',
        color: '#888',
        cursor: 'pointer',
    },
};