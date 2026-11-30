import React from 'react';
import {X} from 'lucide-react';
import {Info, Status} from '../common/UI';
import {date, money} from '../../utils/formatters';

export default function PolicyDetail({policy, onClose}) {
    return <div className="modal-backdrop" onClick={onClose}>
        <section className="detail-modal" onClick={e => e.stopPropagation()}>
            <header>
                <div><span className="eyebrow">POLICY DETAILS</span><h2>{policy.policyName}</h2>
                    <p>{policy.policyIdentifier} · {policy.policyType}</p></div>
                <button className="icon-button" onClick={onClose}><X size={20}/></button>
            </header>
            <div className="detail-status"><Status status={policy.policyStatus}/><span>Registered cover details</span>
            </div>
            <div className="detail-grid"><Info label="Policy term" value={`${policy.policyTerm} years`}/><Info
                label="Sum insured" value={money(policy.sumInsured)}/><Info label="Premium amount"
                                                                            value={`${money(policy.premiumAmount)} / ${policy.premiumFrequency.toLowerCase()}`}/><Info
                label="Total premium payable" value={money(policy.totalPremiumPayable)}/><Info label="Policy start date"
                                                                                               value={date(policy.policyStartDate)}/><Info
                label="Policy maturity date" value={date(policy.policyMaturityDate)}/></div>
            <button className="button outline full" onClick={onClose}>Done</button>
        </section>
    </div>;
}
