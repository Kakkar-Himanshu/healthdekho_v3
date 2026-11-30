import React from 'react';
import {ArrowUpRight, Search} from 'lucide-react';
import {Empty, PageTitle, Status} from '../components/common/UI';
import {date, money} from '../utils/formatters';

export default function PoliciesPage({policies, query, runSearch, setPage, setDetailPolicy}) {
    return <>
        <PageTitle eyebrow="YOUR COVER, ALL TOGETHER" title="My policies"
                   subtitle="Everything you’re covered for, in one handy place."
                   action={<button className="button outline" onClick={() => setPage('discover')}>Explore more
                       cover <ArrowUpRight size={16}/></button>}/>
        <div className="panel table-panel">
            <div className="table-toolbar">
                <div><h3>Your registered cover</h3>
                    <span>{policies.length} {policies.length === 1 ? 'policy' : 'policies'} on your account</span>
                </div>
                <div className="search-field"><Search size={17}/><input value={query}
                                                                         onChange={e => runSearch(e.target.value)}
                                                                         placeholder="Search policies..."/>
                </div>
            </div>
            {policies.length ? <div className="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>POLICY</th><th>TYPE & TERM</th><th>COVER</th><th>PREMIUM</th><th>POLICY PERIOD</th><th>STATUS</th>
                    </tr>
                    </thead>
                    <tbody>{policies.map(p => <tr key={p.policyIdentifier} className="click-row"
                                                  onClick={() => setDetailPolicy(p)}>
                        <td><b>{p.policyName}</b><small>{p.policyIdentifier}</small></td>
                        <td>{p.policyType}<small>{p.policyTerm} years</small></td>
                        <td className="amount">{money(p.sumInsured)}</td>
                        <td className="amount">{money(p.premiumAmount)}<small>{p.premiumFrequency}</small></td>
                        <td>{date(p.policyStartDate)}<small>to {date(p.policyMaturityDate)}</small></td>
                        <td><Status status={p.policyStatus}/></td>
                    </tr>)}</tbody>
                </table>
            </div> : <Empty message="No policies found."
                            detail={query ? 'Try another search.' : 'Explore cover to find a plan that feels right.'}
                            action={query ? 'Clear search' : 'Explore cover'}
                            onClick={() => query ? runSearch('') : setPage('discover')}/>}</div>
    </>;
}
