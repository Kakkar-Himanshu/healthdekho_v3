import React from 'react';
import {BadgeCheck, ShieldCheck} from 'lucide-react';
import {Info, PageTitle} from '../components/common/UI';
import {date} from '../utils/formatters';

export default function ProfilePage({customer, policies}) {
    return <>
        <PageTitle eyebrow="YOUR ACCOUNT DETAILS" title="My account"
                   subtitle="A few details about you and your membership."/>
        <section className="profile-grid">
            <div className="panel profile-summary">
                <div className="large-avatar">{customer.customerName.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
                <h3>{customer.customerName}</h3><span className="member-tag"><BadgeCheck size={14}/> HealthDekho member</span>
                <div className="profile-rule"/>
                <div className="profile-facts">
                    <span>MEMBER SINCE</span><b>2026</b><span>REGISTERED POLICIES</span><b>{policies.length}</b>
                </div>
            </div>
            <div className="panel profile-details"><h3>Personal information</h3><p>Details used to
                personalize your account and eligibility.</p><Info label="Customer name"
                                                                   value={customer.customerName}/><Info
                label="Email address" value={customer.username}/><Info label="Date of birth"
                                                                    value={`${date(customer.dateOfBirth)} · ${customer.age} years old`}/><Info
                label="Contact information" value={customer.contactInformation}/>
                <div className="profile-secure"><ShieldCheck size={17}/><span>Your account is protected with secure sign-in.</span>
                </div>
            </div>
        </section>
    </>;
}
