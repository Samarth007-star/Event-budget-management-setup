import { NavLink } from 'react-router-dom';
  import { useAuth } from '../context/AuthContext.jsx';

  export default function Sidebar() {
    const { hasRole } = useAuth();

    const link = (to, icon, label) => (
      <NavLink to={to} end>
        <i className={`bi bi-${icon} me-2`}></i>{label}
      </NavLink>
    );

    return (
      <nav className="sidebar">
        {link('/', 'speedometer2', 'Dashboard')}
        {link('/events', 'calendar-event', 'Events')}
        {link('/expenses', 'receipt', 'Expenses')}
        {link('/approvals', 'check2-square', 'Approvals')}
        {link('/reimbursements', 'wallet2', 'Reimbursements')}
        {hasRole('ADMIN') && link('/audit-logs', 'journal-text', 'Audit Logs')}
      </nav>
    );
  }
  