import { useEffect, useState } from 'react';
  import { Row, Col, Card } from 'react-bootstrap';
  import { Link } from 'react-router-dom';
  import { useAuth } from '../context/AuthContext.jsx';
  import { getEvents } from '../api/eventApi';
  import { getExpenses, getMyExpenses } from '../api/expenseApi';
  import { getPendingApprovals } from '../api/approvalApi';
  import { getReimbursements } from '../api/reimbursementApi';
  import { formatCurrency } from '../utils/format';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function Dashboard() {
    const { user, hasRole } = useAuth();
    const [stats, setStats] = useState(null);

    useEffect(() => {
      (async () => {
        try {
          const [evRes, exRes, apRes, rbRes] = await Promise.all([
            getEvents().catch(() => ({ data: { data: [] } })),
            (hasRole('ADMIN','MANAGER') ? getExpenses() : getMyExpenses()).catch(() => ({ data: { data: [] } })),
            getPendingApprovals().catch(() => ({ data: { data: [] } })),
            getReimbursements().catch(() => ({ data: { data: [] } })),
          ]);
          const events = evRes.data.data || evRes.data || [];
          const expenses = exRes.data.data || exRes.data || [];
          const approvals = apRes.data.data || apRes.data || [];
          const reimbs = rbRes.data.data || rbRes.data || [];
          const totalSpent = expenses
            .filter(e => e.status === 'APPROVED')
            .reduce((s, e) => s + Number(e.amount || 0), 0);
          setStats({ events, expenses, approvals, reimbs, totalSpent });
        } catch (e) {
          setStats({ events: [], expenses: [], approvals: [], reimbs: [], totalSpent: 0 });
        }
      })();
    }, [hasRole]);

    if (!stats) return <LoadingSpinner />;

    const cards = [
      { title: 'Events', value: stats.events.length, icon: 'calendar-event', color: 'primary', to: '/events' },
      { title: 'Expenses', value: stats.expenses.length, icon: 'receipt', color: 'success', to: '/expenses' },
      { title: 'Pending Approvals', value: stats.approvals.length, icon: 'check2-square', color: 'warning', to: '/approvals' },
      { title: 'Reimbursements', value: stats.reimbs.length, icon: 'wallet2', color: 'info', to: '/reimbursements' },
    ];

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0">Welcome back, {user?.fullName || user?.username}!</h3>
        </div>
        <Row className="g-3 mb-4">
          {cards.map(c => (
            <Col md={6} lg={3} key={c.title}>
              <Link to={c.to} className="text-decoration-none">
                <Card className="stat-card h-100">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div className="text-muted small">{c.title}</div>
                        <div className={`display-6 text-${c.color}`}>{c.value}</div>
                      </div>
                      <i className={`bi bi-${c.icon} text-${c.color}`} style={{ fontSize: 40, opacity: .35 }}></i>
                    </div>
                  </Card.Body>
                </Card>
              </Link>
            </Col>
          ))}
        </Row>

        <Row className="g-3">
          <Col md={6}>
            <Card className="stat-card">
              <Card.Body>
                <h6 className="text-muted">Total Approved Spending</h6>
                <div className="display-5 text-success">{formatCurrency(stats.totalSpent)}</div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card className="stat-card">
              <Card.Body>
                <h6 className="text-muted">Recent Events</h6>
                {stats.events.slice(0, 5).map(e => (
                  <div key={e.id} className="d-flex justify-content-between border-bottom py-2">
                    <Link to={`/events/${e.id}`}>{e.name}</Link>
                    <span className="text-muted">{formatCurrency(e.totalBudget)}</span>
                  </div>
                ))}
                {stats.events.length === 0 && <div className="text-muted">No events yet.</div>}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </>
    );
  }
  