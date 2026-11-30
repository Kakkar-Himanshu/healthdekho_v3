import React from 'react';
import {
    ArrowUpRight,
    CalendarDays,
    Check,
    Clock3,
    HeartPulse,
    Shield,
    ShieldCheck,
    Sparkles
} from 'lucide-react';
import {Empty} from '../components/common/UI';
import {date, money, todayLabel} from '../utils/formatters';

export default function DashboardPage({customer, policies, upcoming, setPage, setDetailPolicy}) {
    return <>
        <section className="welcome-row">
            <div><span className="eyebrow">{todayLabel}</span><h1>Good to see
                you, {customer.customerName.split(' ')[0]} <span className="wave">✳</span></h1><p>Here’s a
                little overview of your cover and what’s next.</p></div>
            <button className="button outline" onClick={() => setPage('discover')}>
                <span>Explore cover</span><ArrowUpRight size={17}/></button>
        </section>
        <section className="hero-banner">
            <div className="hero-copy"><span className="hero-pill"><Sparkles size={14}/> YOUR WELLBEING, YOUR WAY</span>
                <h2>Peace of mind looks<br/>good on you.</h2><p>Find cover that fits your life today<br/>and
                    the plans you have for tomorrow.</p>
                <button className="button white" onClick={() => setPage('recommendations')}>Get my smart
                    suggestions <span>→</span></button>
            </div>
            <div className="hero-visual">
                <div className="hero-circle">
                    <div className="shield-art"><ShieldCheck size={71}/></div>
                    <div className="spark spark-a">✦</div>
                    <div className="spark spark-b">✧</div>
                    <div className="spark spark-c">·</div>
                </div>
                <div className="orbit-tag">
                    <div className="orbit-dot"><Check size={13}/></div>
                    <span><b>It's good to be covered</b><small>One less thing to worry about.</small></span>
                </div>
            </div>
            <div className="hero-decoration"/>
        </section>
        <section className="stat-grid">
            <div className="stat-card">
                <div className="stat-top"><span>Active policies</span><span
                    className="stat-icon lavender"><Shield size={17}/></span></div>
                <strong>{policies.filter(p => p.policyStatus === 'ACTIVE').length.toString().padStart(2, '0')}</strong><small><span
                className="stat-good"><ArrowUpRight size={13}/> All in one place</span></small></div>
            <div className="stat-card">
                <div className="stat-top"><span>Cover at a glance</span><span
                    className="stat-icon mint"><HeartPulse size={17}/></span></div>
                <strong className="stat-currency">{money(policies.reduce((s, p) => s + Number(p.sumInsured), 0))}</strong><small>Total
                sum insured</small></div>
            <div className="stat-card">
                <div className="stat-top"><span>Next premium due</span><span
                    className="stat-icon peach"><CalendarDays size={17}/></span></div>
                <strong className="stat-currency">{upcoming.length ? money(upcoming[0].premiumAmount) : '—'}</strong><small>{upcoming.length ? `Due ${date(upcoming[0].dueDate)}` : 'You’re all caught up'}</small>
            </div>
        </section>
        <section className="content-grid">
            <div className="panel policy-panel">
                <div className="panel-heading">
                    <div><span className="eyebrow">YOUR COVER</span><h3>My policies <span
                        className="count-pill">{policies.length}</span></h3></div>
                    <button className="text-link" onClick={() => setPage('policies')}>View
                        all <span>→</span></button>
                </div>
                {policies.length ?
                    <div className="compact-policy-list">{policies.slice(0, 3).map((p, i) => <button
                        className="compact-policy" key={p.policyIdentifier}
                        onClick={() => setDetailPolicy(p)}><span
                        className={`policy-symbol sym-${i % 3}`}><ShieldCheck size={19}/></span><span
                        className="compact-title"><b>{p.policyName}</b><small>{p.policyIdentifier} · {p.policyType}</small></span><span
                        className="policy-state"><i/>{p.policyStatus.toLowerCase()}</span><span
                        className="row-arrow">↗</span></button>)}</div> :
                    <Empty message="Your cover story starts here."
                           detail="Explore our plans and find the right protection for you."
                           action="Explore cover" onClick={() => setPage('discover')}/>}</div>
            <div className="panel next-panel">
                <div className="panel-heading">
                    <div><span className="eyebrow">A LITTLE REMINDER</span><h3>Coming up</h3></div>
                    <span className="tiny-calendar"><CalendarDays size={17}/></span></div>
                {upcoming[0] ? <div className="upcoming-card">
                        <div className="upcoming-date">
                            <small>{new Date(`${upcoming[0].dueDate}T00:00:00`).toLocaleString('en-IN', {month: 'short'}).toUpperCase()}</small><b>{new Date(`${upcoming[0].dueDate}T00:00:00`).getDate()}</b>
                        </div>
                        <div><b>Premium
                            payment</b><small>{upcoming[0].policyIdentifier} · {money(upcoming[0].premiumAmount)}</small><span
                            className="due-soon"><Clock3 size={12}/> Due {date(upcoming[0].dueDate)}</span>
                        </div>
                    </div> :
                    <div className="all-caught"><span>✦</span><b>All clear for now</b><small>We'll let you
                        know when something's coming up.</small></div>}
                <button className="panel-bottom-link" onClick={() => setPage('payments')}>See payment
                    schedule <span>→</span></button>
            </div>
        </section>
        <section className="bottom-cta">
            <div className="cta-icon"><Sparkles size={20}/></div>
            <div><b>A little more cover can go a long
                way.</b><span>See what else might fit your life.</span></div>
            <button className="button primary" onClick={() => setPage('recommendations')}>Find my
                fit <span>→</span></button>
        </section>
    </>;
}
