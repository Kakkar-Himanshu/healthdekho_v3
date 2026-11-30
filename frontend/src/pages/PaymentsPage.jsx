import React from 'react';
import {CalendarDays, WalletCards} from 'lucide-react';
import {Empty, PageTitle, Status} from '../components/common/UI';
import {date, money} from '../utils/formatters';

export default function PaymentsPage({payments, upcoming, dueTotal, markPaid, setPage}) {
    const schedulePayments = payments.filter(p => p.paymentStatus === 'PAID' || p.id === upcoming[0]?.id);

    return <>
        <PageTitle eyebrow="KEEPING THINGS ON TRACK" title="Premiums & payments"
                   subtitle="Your upcoming installments and payment history, all together."/>
        <div className="payment-summary">
            <div className="panel payment-summary-card"><span className="payment-icon peach"><CalendarDays
                size={19}/></span>
                <div><small>UPCOMING INSTALLMENTS</small><b>{upcoming.length}</b><span>{upcoming.length ? 'Across your registered policies' : 'No pending installments'}</span>
                </div>
            </div>
            <div className="panel payment-summary-card"><span className="payment-icon mint"><WalletCards
                size={19}/></span>
                <div><small>TOTAL PENDING PREMIUMS</small><b>{money(dueTotal)}</b><span>Across pending installments</span>
                </div>
            </div>
        </div>
        <div className="panel table-panel">
            <div className="table-toolbar">
                <div><h3>Installment schedule</h3><span>Payments for your registered policies</span></div>
            </div>
            {schedulePayments.length ? <div className="table-wrap">
                <table>
                    <thead><tr><th>POLICY</th><th>INSTALLMENT</th><th>DUE DATE</th><th>AMOUNT</th><th>STATUS</th><th/></tr></thead>
                    <tbody>{schedulePayments.map(p => <tr key={p.id}>
                        <td><b>{p.policyIdentifier}</b></td><td>#{p.installmentNumber}</td><td>{date(p.dueDate)}</td>
                        <td className="amount">{money(p.premiumAmount)}</td><td><Status status={p.paymentStatus}/></td>
                        <td>{p.paymentStatus === 'PENDING' &&
                            <button className="button pay-button" onClick={() => markPaid(p.id)}>Mark paid</button>}</td>
                    </tr>)}</tbody>
                </table>
            </div> : <Empty message="No installments yet."
                            detail="Once you register a policy, your premium schedule will show up here."
                            action="Explore cover" onClick={() => setPage('discover')}/>}</div>
    </>;
}
