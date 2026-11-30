import React, {useEffect, useState} from 'react';
import {
    Activity,
    Bell,
    Check,
    ChevronDown,
    CircleHelp,
    HeartPulse,
    LogOut,
    Shield,
    ShieldCheck,
    Sparkles,
    WalletCards,
    X
} from 'lucide-react';
import api from './api';
import Login from './components/auth/Login';
import DashboardPage from './pages/DashboardPage';
import PoliciesPage from './pages/PoliciesPage';
import DiscoverPage from './pages/DiscoverPage';
import RecommendationsPage from './pages/RecommendationsPage';
import PaymentsPage from './pages/PaymentsPage';
import ProfilePage from './pages/ProfilePage';
import Modal from './components/modals/RegisterModal';
import PolicyDetail from './components/modals/PolicyDetail';
import {errorText, localToday} from './utils/formatters';

function App() {
    const [customer, setCustomer] = useState(null), [page, setPage] = useState('dashboard'), [policies, setPolicies] = useState([]), [products, setProducts] = useState([]), [recommendations, setRecommendations] = useState([]), [payments, setPayments] = useState([]), [query, setQuery] = useState(''), [notice, setNotice] = useState(''), [error, setError] = useState(''), [loading, setLoading] = useState(false), [selected, setSelected] = useState(null), [detailPolicy, setDetailPolicy] = useState(null), [recommendForm, setRecommendForm] = useState({
        insuranceGoalsAndPreferences: '',
        preferredPolicyTerm: '',
        insuranceType: ''
    });
    const [recommendDob, setRecommendDob] = useState('');

    useEffect(() => {
        api.get('/auth/me').then(({data}) => setCustomer(data)).catch(() => {
        });
    }, []);

    function resetRecommendationSession() {
        setRecommendations([]);
        setRecommendForm({
            insuranceGoalsAndPreferences: '',
            preferredPolicyTerm: '',
            insuranceType: ''
        });
        setRecommendDob('');
    }

    function handleLogin(data) {
        resetRecommendationSession();
        setCustomer(data);
    }

    async function loadAll() {
        setLoading(true);
        setError('');
        try {
            const [p, a, h] = await Promise.all([api.get('/dashboard'), api.get('/products/available'), api.get('/payments')]);
            setPolicies(p.data);
            setProducts(a.data);
            setPayments(h.data);
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (customer) loadAll();
    }, [customer]);

    async function logout() {
        try {
            await api.post('/auth/logout');
        } finally {
            resetRecommendationSession();
            setCustomer(null);
            setPage('dashboard');
        }
    }

    async function runSearch(value) {
        setQuery(value);
        if (!value.trim()) {
            loadAll();
            return;
        }
        try {
            const {data} = await api.get('/policies/search', {params: {query: value}});
            setPolicies(data);
        } catch (e) {
            setError(errorText(e));
        }
    }

    async function getRecommendations(event) {
        event.preventDefault();
        setLoading(true);
        setError('');
        setNotice('');
        try {
            const {data} = await api.post('/recommendations', {
                ...recommendForm,
                dateOfBirth: recommendDob || customer.dateOfBirth,
                preferredPolicyTerm: recommendForm.preferredPolicyTerm ? Number(recommendForm.preferredPolicyTerm) : null,
                insuranceType: recommendForm.insuranceType || null
            });
            setRecommendations(data);
            setNotice(data.length ? 'Your personalized suggestions are ready.' : 'No eligible products match these preferences. Try changing your filters.');
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }

    async function registerPolicy(event) {
        event.preventDefault();
        setLoading(true);
        setError('');
        try {
            const {data} = await api.post('/policies', {
                productCode: selected.productCode,
                policyStartDate: localToday()
            });
            setNotice(`You're covered! Policy ${data.policyIdentifier} is now active.`);
            setSelected(null);
            setPage('dashboard');
            await loadAll();
        } catch (e) {
            setError(errorText(e));
        } finally {
            setLoading(false);
        }
    }

    async function markPaid(id) {
        try {
            await api.post(`/payments/${id}/pay`);
            setNotice('Premium installment marked as paid.');
            await loadAll();
        } catch (e) {
            setError(errorText(e));
        }
    }

    const upcoming = payments.filter(p => p.paymentStatus === 'PENDING').sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const dueTotal = upcoming.reduce((sum, p) => sum + Number(p.premiumAmount), 0);
    const nav = [{id: 'dashboard', label: 'Overview', icon: Activity}, {
        id: 'policies',
        label: 'My policies',
        icon: Shield
    }, {id: 'discover', label: 'Explore cover', icon: HeartPulse}, {
        id: 'recommendations',
        label: 'Smart suggestions',
        icon: Sparkles
    }, {id: 'payments', label: 'Premiums & payments', icon: WalletCards}];

    if (!customer) return <Login onLogin={handleLogin}/>;

    let content;
    switch (page) {
        case 'dashboard':
            content = <DashboardPage customer={customer} policies={policies} upcoming={upcoming}
                                     setPage={setPage} setDetailPolicy={setDetailPolicy}/>;
            break;
        case 'policies':
            content = <PoliciesPage policies={policies} query={query} runSearch={runSearch}
                                    setPage={setPage} setDetailPolicy={setDetailPolicy}/>;
            break;
        case 'discover':
            content = <DiscoverPage products={products} setPage={setPage} setSelected={setSelected}/>;
            break;
        case 'recommendations':
            content = <RecommendationsPage customer={customer} recommendDob={recommendDob}
                                           setRecommendDob={setRecommendDob} recommendForm={recommendForm}
                                           setRecommendForm={setRecommendForm} getRecommendations={getRecommendations}
                                           loading={loading} recommendations={recommendations}
                                           setSelected={setSelected}/>;
            break;
        case 'payments':
            content = <PaymentsPage payments={payments} upcoming={upcoming} dueTotal={dueTotal}
                                    markPaid={markPaid} setPage={setPage}/>;
            break;
        case 'profile':
            content = <ProfilePage customer={customer} policies={policies}/>;
            break;
        default:
            content = null;
    }

    return <div className="app-shell">
        <aside className="sidebar">
            <div className="brand"><span className="brand-mark"><HeartPulse size={21}/></span><span>health<span
                className="brand-accent">dekho</span></span></div>
            <div className="side-label">YOUR SPACE</div>
            <nav>{nav.map(({id, label, icon: Icon}) => <button key={id}
                                                               className={`nav-item ${page === id ? 'active' : ''}`}
                                                               onClick={() => {
                                                                   setPage(id);
                                                                   setNotice('');
                                                                   setError('');
                                                                   if (id === 'policies' && query) runSearch('');
                                                               }}><Icon
                size={19}/><span>{label}</span>{id === 'payments' && upcoming.length > 0 &&
                <i className="nav-indicator" aria-hidden="true"/>}</button>)}</nav>
            <div className="sidebar-help">
                <div className="help-icon"><CircleHelp size={18}/></div>
                <b>Need a hand?</b><span>We're here for you, every step of the way.</span><a
                href="mailto:support@healthdekho.example">Get in touch <span>↗</span></a></div>
            <button className="profile-card" onClick={() => setPage('profile')}><span
                className="avatar">{customer.customerName.split(' ').map(x => x[0]).slice(0, 2).join('')}</span><span
                className="profile-meta"><b>{customer.customerName}</b><small>My account</small></span><ChevronDown
                size={16}/></button>
        </aside>
        <main className="main-area">
            <header className="topbar">
                <div className="breadcrumb">My space <span>/</span>
                    <b>{nav.find(n => n.id === page)?.label || 'My account'}</b></div>
                <div className="top-actions"><span className="secure-tag"><ShieldCheck size={15}/> Secure account</span>
                    <button className="icon-button" aria-label="Notifications"><Bell size={19}/><i/></button>
                    <button className="logout-button" onClick={logout}><LogOut size={17}/><span>Sign out</span></button>
                </div>
            </header>
            <div className="page-content">
                {notice && <div className="success-banner"><Check size={17}/>{notice}
                    <button onClick={() => setNotice('')}><X size={16}/></button>
                </div>}{error && <div className="error-banner page-alert">{error}
                <button onClick={() => setError('')}><X size={16}/></button>
            </div>}
                {content}
            </div>
            <footer className="main-footer">
                <span>HealthDekho <i>·</i> Here for your health and peace of mind.</span><span><ShieldCheck size={14}/> Your information is secure</span>
            </footer>
        </main>
        {selected &&
            <Modal product={selected} onClose={() => setSelected(null)} onSubmit={registerPolicy} loading={loading}
                   customer={customer}/>}
        {detailPolicy && <PolicyDetail policy={detailPolicy} onClose={() => setDetailPolicy(null)}/>}
    </div>;
}

export default App;
