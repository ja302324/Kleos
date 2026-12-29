import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import KleosOrb from '../components/KleosOrb';
import { styles } from './authStyles';

export default function SignUp() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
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
        const { error: authError } = await supabase.auth.signUp({
            email: formData.email,
            password: formData.password,
            options: { data: { name: formData.name } },
        });

        if (authError) {
            setOrbState('idle');
            setError(authError.message);
        } else {
            setOrbState('speaking');
            setTimeout(() => navigate('/signin'), 1200);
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

            <h1 style={styles.heading}>Begin your journey</h1>
            <p style={styles.subheading}>Kleos will remember everything you create</p>

            <form style={styles.form} onSubmit={handleSubmit}>
                <div style={styles.fieldWrap}>
                    <label htmlFor="name" style={styles.label}>Name</label>
                    <input
                        style={styles.input}
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your name"
                        required
                    />
                </div>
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
                <button type="submit" style={styles.submitBtn}>Create account</button>
            </form>

            <p style={styles.footer}>
                Already have an account?{' '}
                <Link to="/signin" style={styles.footerLink}>Sign in</Link>
            </p>
        </div>
    );
}
