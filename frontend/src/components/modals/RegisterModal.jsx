import React from 'react';
import {CircleHelp, ShieldCheck, X} from 'lucide-react';
import {Info} from '../common/UI';
import {date, localToday, money} from '../../utils/formatters';

export default function Modal({product, onClose, onSubmit, loading, customer}) {
    const frequency = {
        'Monthly': 12,
        'Quarterly': 4,
        'Half-Yearly': 2,
        'Half Yearly': 2,
        'Yearly': 1
    }[product.premiumFrequency] || 1;
    const total = Number(product.premiumAmount) * Number(product.policyTerm) * frequency;
    const start = new Date(`${localToday()}T00:00:00`);
    const maturity = new Date(start);
    maturity.setFullYear(maturity.getFullYear() + Number(product.policyTerm));
    return <div className="modal-backdrop" onClick={onClose}>
        <section className="register-modal" onClick={e => e.stopPropagation()}>
            <header>
                <div><span className="eyebrow">A NEW CHAPTER</span><h2>Register your cover</h2><p>Review your details
                    before you make it official.</p></div>
                <button className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button>
            </header>
            <form onSubmit={onSubmit}>
                <div className="register-product"><span className="product-art product-2"><ShieldCheck
                    size={24}/></span>
                    <div><small>{product.productCode} · {product.policyType}</small><b>{product.policyName}</b></div>
                    <span className="cover-tag">{money(product.sumInsured)} cover</span></div>
                <div className="registration-fields"><Info label="Customer name" value={customer.customerName}/><Info
                    label="Date of birth" value={date(customer.dateOfBirth)}/><Info label="Contact information"
                                                                                    value={customer.contactInformation}/><Info
                    label="Policy term" value={`${product.policyTerm} years`}/><Info label="Policy start date"
                                                                                     value={date(start.toISOString().slice(0, 10))}/><Info
                    label="Policy maturity date" value={date(maturity.toISOString().slice(0, 10))}/><Info
                    label="Premium payment frequency" value={product.premiumFrequency}/><Info label="Premium amount"
                                                                                              value={money(product.premiumAmount)}/><Info
                    label="Sum insured" value={money(product.sumInsured)}/></div>
                <div className="total-box">
                    <span><b>Total premium payable</b><small>{product.policyTerm * frequency} installments over {product.policyTerm} years</small></span><strong>{money(total)}</strong>
                </div>
                <div className="registration-note"><CircleHelp size={15}/><span>By continuing, your policy and premium installment schedule will be created. Please review your cover details.</span>
                </div>
                <button className="button primary full"
                        disabled={loading}>{loading ? 'Registering…' : 'Confirm registration'}<span>→</span></button>
            </form>
        </section>
    </div>;
}
