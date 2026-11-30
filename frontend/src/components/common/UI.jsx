import React from 'react';
import {Shield} from 'lucide-react';

export function PageTitle({eyebrow, title, subtitle, action}) {
    return <section className="page-title">
        <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>
        {action}
    </section>;
}

export function Status({status}) {
    return <span className={`status status-${String(status).toLowerCase()}`}><i/>{status}</span>;
}

export function Empty({message, detail, action, onClick}) {
    return <div className="empty-state"><span className="empty-icon"><Shield size={22}/></span><b>{message}</b>
        <p>{detail}</p>{action && <button className="button outline" onClick={onClick}>{action}<span>→</span></button>}
    </div>;
}

export function Info({label, value}) {
    return <div className="info-row"><span>{label}</span><b>{value || '—'}</b></div>;
}
