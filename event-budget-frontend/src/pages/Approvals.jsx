import { useEffect, useState } from 'react';
  import { Table, Button, Modal, Form, Badge } from 'react-bootstrap';
  import { getPendingApprovals, approve, reject } from '../api/approvalApi';
  import { formatCurrency, formatDate, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function Approvals() {
    const [items, setItems] = useState(null);
    const [show, setShow] = useState(null); // { type, expense }
    const [comments, setComments] = useState('');

    const load = async () => {
      try {
        const { data } = await getPendingApprovals();
        setItems(data.data || data || []);
      } catch (e) { toast.error(errMsg(e)); setItems([]); }
    };

    useEffect(() => { load(); }, []);

    const submit = async () => {
      try {
        const fn = show.type === 'approve' ? approve : reject;
        await fn(show.expense.id, comments);
        toast.success(show.type === 'approve' ? 'Approved' : 'Rejected');
        setShow(null); setComments('');
        load();
      } catch (e) { toast.error(errMsg(e)); }
    };

    if (!items) return <LoadingSpinner />;

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-check2-square me-2"></i>Pending Approvals</h3>
        </div>
        <div className="table-card">
          <Table hover responsive className="mb-0">
            <thead className="table-light">
              <tr><th>Date</th><th>Event</th><th>Category</th><th>Description</th><th>Submitted By</th><th>Amount</th><th>Level</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan="8" className="text-center text-muted py-4">Nothing waiting on you</td></tr>}
              {items.map(e => (
                <tr key={e.id}>
                  <td>{formatDate(e.expenseDate || e.createdAt)}</td>
                  <td>{e.eventName}</td>
                  <td>{e.categoryName}</td>
                  <td>{e.description}</td>
                  <td>{e.submittedByName || e.submittedBy}</td>
                  <td>{formatCurrency(e.amount)}</td>
                  <td><Badge bg="info">{e.approvalLevel}</Badge></td>
                  <td>
                    <Button size="sm" variant="success" className="me-1"
                      onClick={() => { setShow({ type: 'approve', expense: e }); setComments(''); }}>
                      <i className="bi bi-check-lg"></i> Approve
                    </Button>
                    <Button size="sm" variant="danger"
                      onClick={() => { setShow({ type: 'reject', expense: e }); setComments(''); }}>
                      <i className="bi bi-x-lg"></i> Reject
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>

        <Modal show={!!show} onHide={() => setShow(null)}>
          <Modal.Header closeButton>
            <Modal.Title>{show?.type === 'approve' ? 'Approve' : 'Reject'} Expense</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {show && (
              <>
                <p className="mb-2"><strong>{show.expense.description}</strong></p>
                <p className="text-muted small">{formatCurrency(show.expense.amount)} — {show.expense.eventName}</p>
                <Form.Group>
                  <Form.Label>Comments</Form.Label>
                  <Form.Control as="textarea" rows={3} value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Optional comments..." />
                </Form.Group>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShow(null)}>Cancel</Button>
            <Button variant={show?.type === 'approve' ? 'success' : 'danger'} onClick={submit}>
              {show?.type === 'approve' ? 'Approve' : 'Reject'}
            </Button>
          </Modal.Footer>
        </Modal>
      </>
    );
  }
  