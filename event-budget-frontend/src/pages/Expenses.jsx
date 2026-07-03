import { useEffect, useState } from 'react';
  import { Button, Table, Badge } from 'react-bootstrap';
  import { Link, useNavigate } from 'react-router-dom';
  import { getExpenses, getMyExpenses } from '../api/expenseApi';
  import { useAuth } from '../context/AuthContext.jsx';
  import { formatCurrency, formatDate, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function Expenses() {
    const { hasRole } = useAuth();
    const nav = useNavigate();
    const [data, setData] = useState(null);
    const [scope, setScope] = useState(hasRole('ADMIN','MANAGER') ? 'all' : 'my');

    const load = async () => {
      try {
        const fn = scope === 'all' ? getExpenses : getMyExpenses;
        const { data } = await fn();
        setData(data.data || data || []);
      } catch (e) { toast.error(errMsg(e)); setData([]); }
    };

    useEffect(() => { load(); }, [scope]);

    if (!data) return <LoadingSpinner />;

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-receipt me-2"></i>Expenses</h3>
          <div className="d-flex gap-2">
            {hasRole('ADMIN','MANAGER') && (
              <div className="btn-group">
                <Button variant={scope === 'all' ? 'primary' : 'outline-primary'} size="sm" onClick={() => setScope('all')}>All</Button>
                <Button variant={scope === 'my' ? 'primary' : 'outline-primary'} size="sm" onClick={() => setScope('my')}>Mine</Button>
              </div>
            )}
            <Button onClick={() => nav('/expenses/new')}>
              <i className="bi bi-plus-lg me-1"></i>New Expense
            </Button>
          </div>
        </div>

        <div className="table-card">
          <Table hover responsive className="mb-0">
            <thead className="table-light">
              <tr>
                <th>Date</th><th>Event</th><th>Category</th><th>Description</th>
                <th>Submitted By</th><th>Amount</th><th>Status</th><th>Receipt</th><th>Level</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan="9" className="text-center text-muted py-4">No expenses</td></tr>}
              {data.map(e => (
                <tr key={e.id}>
                  <td>{formatDate(e.expenseDate || e.createdAt)}</td>
                  <td>{e.eventName}</td>
                  <td>{e.categoryName}</td>
                  <td>{e.description}</td>
                  <td>{e.submittedByName || e.submittedBy}</td>
                  <td>{formatCurrency(e.amount)}</td>
                  <td><span className={`status-${e.status}`}>{e.status}</span></td>
                  <td>
                    {e.receiptUrl ? (
                      <a href={`http://localhost:8080${e.receiptUrl}`} target="_blank" rel="noreferrer">
                        <i className="bi bi-paperclip"></i> View
                      </a>
                    ) : <span className="text-muted small">—</span>}
                  </td>
                  <td><Badge bg="secondary">{e.approvalLevel || '-'}</Badge></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </>
    );
  }
  