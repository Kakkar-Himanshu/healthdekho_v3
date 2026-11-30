import React, {useState} from 'react';
import {BadgeCheck, HeartPulse, ShieldCheck} from 'lucide-react';
import api from '../../api';
import {errorText, localToday} from '../../utils/formatters';

const defaultSignupFields = [
    {name: 'name', label: 'Full name', type: 'text'},
    {name: 'username', label: 'Email address', type: 'email'},
    {name: 'password', label: 'Password', type: 'password'},
    {name: 'phone', label: 'Phone number', type: 'tel'},
    {name: 'dateOfBirth', label: 'Date of birth', type: 'date'}
];

export default function Login({onLogin}) {
    const [username, setUsername] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [loading, setLoading] = useState(false);
    const [mode, setMode] = useState('login'), [signupFields, setSignupFields] = useState(defaultSignupFields), [signupForm, setSignupForm] = useState({
        name: '',
        username: '',
        password: '',
        phone: '',
        dateOfBirth: ''
    }), [notice, setNotice] = useState('');

    async function submit(event) {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            const {data} = await api.post('/auth/login', {username, password});
            onLogin(data);
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }

    async function openSignup() {
        setSignupFields(defaultSignupFields);
        setMode('signup');
        setError('');
        setNotice('');
        try {
            const {data} = await api.get('/auth/signup');
            if (Array.isArray(data.fields) && data.fields.length) {
                setSignupFields(data.fields);
            }
        } catch (e) {
            setError(errorText(e));
        }
    }

    async function signUp(event) {
        event.preventDefault();
        setLoading(true);
        setError('');
        setNotice('');
        const newCustomer = {
            ...signupForm,
            name: signupForm.name.trim(),
            username: signupForm.username.trim(),
            phone: signupForm.phone.trim()
        };
        try {
            await api.post('/auth/signup', newCustomer);
            try {
                const {data} = await api.post('/auth/login', {
                    username: newCustomer.username,
                    password: newCustomer.password
                });
                onLogin(data);
            } catch (loginError) {
                setUsername(newCustomer.username);
                setPassword('');
                setSignupForm({name: '', username: '', password: '', phone: '', dateOfBirth: ''});
                setMode('login');
                setNotice('Your account was created. Please sign in to continue.');
                setError(`Automatic sign-in failed: ${errorText(loginError)}`);
            }
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }

    function showLogin() {
        setMode('login');
        setError('');
        setNotice('');
    }

    return <main className="login-screen">
        <section className="login-left">
            <div className="brand"><span className="brand-mark"><HeartPulse size={21}/></span><span>health<span
                className="brand-accent">dekho</span></span></div>
            <div className="login-copy"><span className="eyebrow light">COVER THAT CARES</span><h1>Feel ready for<br/>what
                life brings.</h1><p>Your insurance, your way. Keep your cover close and your next steps simple.</p>
                <div className="login-proof"><ShieldCheck size={20}/><span>Trusted protection, made personal</span>
                </div>
            </div>
            <div className="login-art">
                <div className="orb orb-one"/>
                <div className="orb orb-two"/>
                <div className="float-card"><span className="small-muted">YOUR WELLBEING</span>
                    <div className="float-number">100<span>%</span></div>
                    <div className="progress"><i/></div>
                    <span className="float-foot"><BadgeCheck size={15}/> Looking good</span></div>
                <div className="float-leaf">✳</div>
            </div>
            <div className="login-bottom">A little more peace of mind, every day.</div>
        </section>
        <section className="login-right">
            <div className="login-mobile-brand brand"><span className="brand-mark"><HeartPulse size={21}/></span><span>health<span
                className="brand-accent">dekho</span></span></div>
            <div className="login-form-wrap"><span className="eyebrow">{mode === 'signup' ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>
                {mode === 'signup' ? 'Create your account' : 'Sign in to HealthDekho'}</h2><p className="muted">{mode === 'signup' ? 'A few details are all we need to get you started.' : 'Your cover and care, all in one place.'}</p>
                {notice && <div className="login-notice">{notice}</div>}
                <form onSubmit={mode === 'signup' ? signUp : submit}>
                    {mode === 'signup' ? <div className="signup-fields">{signupFields.map(field => <label key={field.name}>{field.label}<input
                        type={field.type}
                        value={signupForm[field.name] || ''}
                        onChange={e => setSignupForm({...signupForm, [field.name]: e.target.value})}
                        autoComplete={field.name === 'password' ? 'new-password' : field.name === 'username' ? 'username' : field.name === 'name' ? 'name' : field.name === 'phone' ? 'tel' : undefined}
                        max={field.type === 'date' ? localToday() : undefined}
                        required/></label>)}</div> : <>
                        <label>Email address<input type="email" value={username}
                                                       onChange={e => setUsername(e.target.value)}
                                                       autoComplete="username" required/></label><label>Password<input
                            type="password" value={password} onChange={e => setPassword(e.target.value)}
                            autoComplete="current-password" required/></label>
                    </>}{error &&
                    <div className="error-banner">{error}</div>}
                    <button className="button primary full"
                            disabled={loading}>{loading ? (mode === 'signup' ? 'Creating account…' : 'Signing in…') : (mode === 'signup' ? 'Create account' : 'Sign in')}<span>→</span></button>
                </form>
                <button className="auth-switch" type="button" onClick={mode === 'signup' ? showLogin : openSignup} disabled={loading}>
                    {mode === 'signup' ? 'Already have an account? Sign in' : 'New to HealthDekho? Create an account'}
                </button>
                {mode === 'signup' && <div className="demo-note"><div>If your email is already in the imported customer records, enter it here to set up your sign-in.</div></div>}
            </div>
            <footer className="login-footer">© 2026 HealthDekho <span>·</span> Secure customer access</footer>
        </section>
    </main>;
}
