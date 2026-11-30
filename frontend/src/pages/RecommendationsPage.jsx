import React from 'react';
import {ShieldCheck, Sparkles} from 'lucide-react';
import {Empty, PageTitle} from '../components/common/UI';
import {localToday, money} from '../utils/formatters';

export default function RecommendationsPage({customer, recommendDob, setRecommendDob, recommendForm, setRecommendForm, getRecommendations, loading, recommendations, setSelected}) {
    return <>
        <PageTitle eyebrow="A LITTLE HELP FINDING YOUR FIT" title="Smart suggestions"
                   subtitle="Tell us a little about what matters to you. We'll help narrow things down."/>
        <section className="recommend-layout">
            <form className="panel recommend-form" onSubmit={getRecommendations}>
                <div className="form-head"><span className="ai-icon"><Sparkles size={20}/></span>
                    <div><h3>What are you looking for?</h3><p>Your answers help us find cover that feels
                        right.</p></div>
                </div>
                <label>Date of birth <span className="optional">optional</span><input type="date"
                                                                                      value={recommendDob}
                                                                                      max={localToday()}
                                                                                      onChange={e => setRecommendDob(e.target.value)}
                                                                                      placeholder={customer.dateOfBirth}/><small>We’ll
                    use this to check the entry age for each plan.</small></label><label>What would you like
                to protect?<span className="optional">optional</span><textarea rows="3" maxLength="1000"
                                                                               value={recommendForm.insuranceGoalsAndPreferences}
                                                                               onChange={e => setRecommendForm({
                                                                                   ...recommendForm,
                                                                                   insuranceGoalsAndPreferences: e.target.value
                                                                               })}
                                                                               placeholder="For example: family healthcare, long-term financial security…"/></label>
                <div className="form-row"><label>Preferred policy term <span
                    className="optional">optional</span><select value={recommendForm.preferredPolicyTerm}
                                                                onChange={e => setRecommendForm({
                                                                    ...recommendForm,
                                                                    preferredPolicyTerm: e.target.value
                                                                })}>
                    <option value="">Any term</option>
                    {[1, 5, 10, 15, 20, 25, 30].map(n => <option key={n} value={n}>{n} years</option>)}
                </select></label><label>Insurance type <span className="optional">optional</span><select
                    value={recommendForm.insuranceType}
                    onChange={e => setRecommendForm({...recommendForm, insuranceType: e.target.value})}>
                    <option value="">Any type</option>
                    {['Health', 'Life', 'Accident', 'Critical Illness'].map(t => <option
                        key={t}>{t}</option>)}</select></label></div>
                <div className="privacy-note"><ShieldCheck size={16}/><span>Your details stay private and are only used to help tailor suggestions.</span>
                </div>
                <button className="button primary full" disabled={loading}><Sparkles
                    size={16}/>{loading ? 'Finding your fit…' : 'Show my suggestions'}<span>→</span>
                </button>
            </form>
            <div className="recommend-side">
                <div className="recommend-art">
                    <div className="recommend-sun"/>
                    <div className="recommend-spark">✦</div>
                    <div className="recommend-plant">✳</div>
                    <div className="recommend-speech"><Sparkles size={16}/><span>Made with<br/><b>you in mind</b></span>
                    </div>
                </div>
                <div className="reassure"><ShieldCheck size={17}/><span><b>Thoughtful suggestions</b><small>Only active products you haven’t registered will appear here.</small></span>
                </div>
            </div>
        </section>
        <section className="panel table-panel recommendations-panel">
            <div className="table-toolbar">
                <div><h3>Your recommendations</h3><span>Personalized ideas based on your needs</span></div>
                <span className="ai-generated"><Sparkles size={14}/> PERSONALIZED</span></div>
            {recommendations.length ? <div className="table-wrap">
                <table>
                    <thead>
                    <tr><th>PRODUCT</th><th>TYPE & TERM</th><th>SUM INSURED</th><th>PREMIUM</th><th>WHY IT MAY FIT</th><th/></tr>
                    </thead>
                    <tbody>{recommendations.map(r => <tr key={r.productCode}>
                        <td><b>{r.policyName}</b><small>{r.productCode}</small></td>
                        <td>{r.policyType}<small>{r.policyTerm} years</small></td>
                        <td className="amount">{money(r.sumInsured)}</td>
                        <td className="amount">{money(r.premiumAmount)}<small>{r.premiumFrequency}</small></td>
                        <td className="reason-cell"><span>{r.recommendationReason}</span><small>{r.suitability}</small></td>
                        <td><button className="button mini-button" onClick={() => setSelected(r)}>Register</button></td>
                    </tr>)}</tbody>
                </table>
            </div> : <Empty message="Your suggestions will appear here."
                            detail="Share a few preferences above and we'll find a place to start."/>}
        </section>
    </>;
}
