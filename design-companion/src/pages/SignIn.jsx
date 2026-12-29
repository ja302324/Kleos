import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import KleosOrb from '../components/KleosOrb';
import { styles } from './authStyles';

export default function SignIn() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [orbState, setOrbState] = useState('idle');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setOrbState('listening');
        const { error: authError } = await supabase.auth.signInWithPassword({
            email: formData.email,
            password: formData.password,
        });

        if (authError) {
            setOrbState('idle');
            setError(authError.message);
        } else {
            setOrbState('speaking');
            setTimeout(() => navigate('/dashboard'), 1200);
        }
    };

    return (
        <div style={styles.page}>
            <nav style={styles.nav}>
                <Link to="/" style={styles.navLogo}>
                    <div style={styles.navIcon}><span style={styles.navK}>K</span></div>
                    <span style={styles.navName}>Kleos</span>
                </Link>
            </nav>

            <div style={styles.orbWrap}>
                <KleosOrb size={120} state={orbState} />
            </div>

            <h1 style={styles.heading}>Welcome back</h1>
            <p style={styles.subheading}>Kleos is ready when you are</p>

            <form style={styles.form} onSubmit={handleSubmit}>
                <div style={styles.fieldWrap}>
                    <label htmlFor="email" style={styles.label}>Email</label>
                    <input
                        style={styles.input}
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                    />
                </div>
                <div style={styles.fieldWrap}>
                    <label htmlFor="password" style={styles.label}>Password</label>
                    <input
                        style={styles.input}
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="••••••••"
                        required
                    />
                </div>
                {error && <p style={styles.error}>{error}</p>}
                <button type="submit" style={styles.submitBtn}>Sign in</button>
            </form>

            <p style={styles.footer}>
                Don't have an account?{' '}
                <Link to="/signup" style={styles.footerLink}>Sign up</Link>
            </p>
        </div>
    );
}
