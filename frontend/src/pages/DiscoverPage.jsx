import React from 'react';
import {BadgeCheck, HeartPulse, ShieldCheck, Sparkles} from 'lucide-react';
import {Empty, PageTitle} from '../components/common/UI';
import {money} from '../utils/formatters';

export default function DiscoverPage({products, setPage, setSelected}) {
    return <>
        <PageTitle eyebrow="FIND YOUR KIND OF COVER" title="Explore cover"
                   subtitle="Thoughtful protection for all the things that matter."/>
        <div className="explore-intro">
            <div className="explore-icon"><HeartPulse size={22}/></div>
            <div><b>Find a plan that feels like you.</b><p>Browse our available plans. You can see the full
                details before you register.</p></div>
            <button className="button secondary" onClick={() => setPage('recommendations')}><Sparkles
                size={16}/> Help me choose
            </button>
        </div>
        {products.length ?
            <div className="product-grid">{products.map((p, i) => <article className="product-card"
                                                                           key={p.productCode}>
                <div className="product-card-top"><span className={`product-art product-${i % 4}`}>{i % 2 ?
                    <ShieldCheck size={24}/> : <HeartPulse size={24}/>}</span><span
                    className="product-type">{p.policyType}</span></div>
                <h3>{p.policyName}</h3><p className="product-code">{p.productCode}
                <span>·</span> {p.policyTerm} year term</p>
                <div className="product-cover"><span>Sum insured</span><b>{money(p.sumInsured)}</b></div>
                <div className="product-price">
                    <div><small>From</small><b>{money(p.premiumAmount)}
                        <small>/ {p.premiumFrequency.toLowerCase()}</small></b></div>
                    <button className="button primary" onClick={() => setSelected(p)}>View &
                        register <span>→</span></button>
                </div>
                <div className="age-note"><BadgeCheck size={14}/> Entry
                    age {p.minimumEntryAge}–{p.maximumEntryAge} years
                </div>
            </article>)}</div> : <div className="panel"><Empty message="You’re all caught up."
                                                                       detail="There are no new products to explore right now."/>
            </div>}
    </>;
}
