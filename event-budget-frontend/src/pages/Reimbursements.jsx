import { useEffect, useState } from 'react';
  import { Table, Button, Modal, Form, Alert } from 'react-bootstrap';
  import { getReimbursements, createReimbursement, updateReimbursementStatus } from '../api/reimbursementApi';
  import { getExpenses, getMyExpenses } from '../api/expenseApi';
  import { useAuth } from '../context/AuthContext.jsx';
  import { formatCurrency, formatDate, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function Reimbursements() {
    const { hasRole } = useAuth();
    const [items, setItems] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [show, setShow] = useState(false);
    const [form, setForm] = useState({ expenseId: '', amount: '', notes: '', bankAccount: '' });
    const [err, setErr] = useState('');

    const load = async () => {
      try {
        const { data } = await getReimbursements();
        setItems(data.data || data || []);
      } catch (e) { toast.error(errMsg(e)); setItems([]); }
    };

    useEffect(() => { load(); }, []);
    useEffect(() => {
      const fn = hasRole('ADMIN','MANAGER') ? getExpenses : getMyExpenses;
      fn().then(({ data }) => {
        const list = (data.data || data || []).filter(e => e.status === 'APPROVED');
        setExpenses(list);
      }).catch(() => {});
    }, [hasRole]);

    const submit = async (e) => {
      e.preventDefault();
      setErr('');
      try {
        await createReimbursement({ ...form, amount: Number(form.amount) });
        toast.success('Reimbursement requested');
        setShow(false);
        setForm({ expenseId: '', amount: '', notes: '', bankAccount: '' });
        load();
      } catch (e) { setErr(errMsg(e)); }
    };

    const updateStatus = async (id, status) => {
      try {
        await updateReimbursementStatus(id, status);
        toast.success('Status updated');
        load();
      } catch (e) { toast.error(errMsg(e)); }
    };

    if (!items) return <LoadingSpinner />;

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-wallet2 me-2"></i>Reimbursements</h3>
          <Button onClick={() => setShow(true)}>
            <i className="bi bi-plus-lg me-1"></i>Request Reimbursement
          </Button>
        </div>
        <div className="table-card">
          <Table hover responsive className="mb-0">
            <thead className="table-light">
              <tr><th>Date</th><th>Expense</th><th>Requested By</th><th>Amount</th><th>Bank Account</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan="7" className="text-center text-muted py-4">No reimbursements</td></tr>}
              {items.map(r => (
                <tr key={r.id}>
                  <td>{formatDate(r.createdAt)}</td>
                  <td>{r.expenseDescription || `Expense #${r.expenseId}`}</td>
                  <td>{r.requestedByName || r.requestedBy}</td>
                  <td>{formatCurrency(r.amount)}</td>
                  <td className="small">{r.bankAccount || '—'}</td>
                  <td><span className={`status-${r.status}`}>{r.status}</span></td>
                  <td>
                    {hasRole('ADMIN') && r.status === 'PENDING' && (
                      <>
                        <Button size="sm" variant="success" className="me-1" onClick={() => updateStatus(r.id, 'PAID')}>Mark Paid</Button>
                        <Button size="sm" variant="danger" onClick={() => updateStatus(r.id, 'REJECTED')}>Reject</Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        <Modal show={show} onHide={() => setShow(false)}>
          <Form onSubmit={submit}>
            <Modal.Header closeButton><Modal.Title>Request Reimbursement</Modal.Title></Modal.Header>
            <Modal.Body>
              {err && <Alert variant="danger">{err}</Alert>}
              <Form.Group className="mb-3">
                <Form.Label>Approved Expense *</Form.Label>
                <Form.Select required value={form.expenseId}
                  onChange={(e) => {
                    const ex = expenses.find(x => String(x.id) === e.target.value);
                    setForm({ ...form, expenseId: e.target.value, amount: ex ? ex.amount : '' });
                  }}>
                  <option value="">Select an approved expense...</option>
                  {expenses.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.description} — {formatCurrency(e.amount)} ({e.eventName})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Amount *</Form.Label>
                <Form.Control type="number" step="0.01" required value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Bank Account</Form.Label>
                <Form.Control value={form.bankAccount}
                  onChange={(e) => setForm({ ...form, bankAccount: e.target.value })} />
              </Form.Group>
              <Form.Group>
                <Form.Label>Notes</Form.Label>
                <Form.Control as="textarea" rows={2} value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShow(false)}>Cancel</Button>
              <Button type="submit">Submit</Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </>
    );
  }
  