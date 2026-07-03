import { useEffect, useState } from 'react';
  import { useParams, Link } from 'react-router-dom';
  import { Card, Row, Col, Table, Button, Modal, Form, Badge, ProgressBar, Alert } from 'react-bootstrap';
  import { getEvent, getEventBudget, addCategory, getCategories } from '../api/eventApi';
  import { getExpensesByEvent } from '../api/expenseApi';
  import { useAuth } from '../context/AuthContext.jsx';
  import { formatCurrency, formatDate, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function EventDetails() {
    const { id } = useParams();
    const { hasRole } = useAuth();
    const [event, setEvent] = useState(null);
    const [summary, setSummary] = useState(null);
    const [categories, setCategories] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [showCat, setShowCat] = useState(false);
    const [catForm, setCatForm] = useState({ name: '', allocatedAmount: '', description: '' });

    const load = async () => {
      try {
        const [evRes, sumRes, catRes, exRes] = await Promise.all([
          getEvent(id),
          getEventBudget(id).catch(() => ({ data: { data: null } })),
          getCategories(id).catch(() => ({ data: { data: [] } })),
          getExpensesByEvent(id).catch(() => ({ data: { data: [] } })),
        ]);
        setEvent(evRes.data.data || evRes.data);
        setSummary(sumRes.data.data || sumRes.data);
        setCategories(catRes.data.data || catRes.data || []);
        setExpenses(exRes.data.data || exRes.data || []);
      } catch (e) {
        toast.error(errMsg(e));
      }
    };

    useEffect(() => { load(); }, [id]);

    const submitCategory = async (e) => {
      e.preventDefault();
      try {
        await addCategory(id, { ...catForm, allocatedAmount: Number(catForm.allocatedAmount) });
        toast.success('Category added');
        setShowCat(false);
        setCatForm({ name: '', allocatedAmount: '', description: '' });
        load();
      } catch (e) { toast.error(errMsg(e)); }
    };

    if (!event) return <LoadingSpinner />;

    const totalAllocated = categories.reduce((s, c) => s + Number(c.allocatedAmount || 0), 0);
    const totalSpent = categories.reduce((s, c) => s + Number(c.spentAmount || 0), 0);
    const pct = event.totalBudget ? Math.min(100, (totalSpent / event.totalBudget) * 100) : 0;

    return (
      <>
        <div className="page-title">
          <div>
            <h3 className="mb-0">{event.name}</h3>
            <small className="text-muted">{event.location}</small>
          </div>
          <Link to="/events" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-arrow-left me-1"></i>Back
          </Link>
        </div>

        {event.budgetLocked && (
          <Alert variant="danger">
            <i className="bi bi-lock-fill me-2"></i>
            This event budget is locked because spending exceeded the allocated total.
          </Alert>
        )}

        <Row className="g-3 mb-4">
          <Col md={3}><Card className="stat-card"><Card.Body>
            <small className="text-muted">Total Budget</small>
            <div className="h4 text-primary mb-0">{formatCurrency(event.totalBudget)}</div>
          </Card.Body></Card></Col>
          <Col md={3}><Card className="stat-card"><Card.Body>
            <small className="text-muted">Allocated</small>
            <div className="h4 mb-0">{formatCurrency(totalAllocated)}</div>
          </Card.Body></Card></Col>
          <Col md={3}><Card className="stat-card"><Card.Body>
            <small className="text-muted">Spent (Approved)</small>
            <div className="h4 text-success mb-0">{formatCurrency(totalSpent)}</div>
          </Card.Body></Card></Col>
          <Col md={3}><Card className="stat-card"><Card.Body>
            <small className="text-muted">Remaining</small>
            <div className="h4 text-info mb-0">{formatCurrency(event.totalBudget - totalSpent)}</div>
          </Card.Body></Card></Col>
        </Row>

        <Card className="stat-card mb-4">
          <Card.Body>
            <div className="d-flex justify-content-between mb-2">
              <strong>Overall Budget Usage</strong>
              <span>{pct.toFixed(1)}%</span>
            </div>
            <ProgressBar now={pct} variant={pct > 90 ? 'danger' : pct > 70 ? 'warning' : 'success'} />
            <div className="d-flex justify-content-between mt-2 small text-muted">
              <span>Start: {formatDate(event.startDate)}</span>
              <span>End: {formatDate(event.endDate)}</span>
              <span>Status: <Badge bg="secondary">{event.status}</Badge></span>
            </div>
          </Card.Body>
        </Card>

        <Card className="stat-card mb-4">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Budget Categories</h5>
              {hasRole('ADMIN','MANAGER') && (
                <Button size="sm" onClick={() => setShowCat(true)}>
                  <i className="bi bi-plus-lg me-1"></i>Add Category
                </Button>
              )}
            </div>
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr><th>Category</th><th>Allocated</th><th>Spent</th><th>Remaining</th><th>Usage</th></tr>
              </thead>
              <tbody>
                {categories.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted py-3">No categories yet</td></tr>
                )}
                {categories.map(c => {
                  const used = c.allocatedAmount ? (Number(c.spentAmount||0) / Number(c.allocatedAmount)) * 100 : 0;
                  return (
                    <tr key={c.id}>
                      <td><strong>{c.name}</strong><div className="small text-muted">{c.description}</div></td>
                      <td>{formatCurrency(c.allocatedAmount)}</td>
                      <td>{formatCurrency(c.spentAmount || 0)}</td>
                      <td>{formatCurrency(Number(c.allocatedAmount||0) - Number(c.spentAmount||0))}</td>
                      <td style={{ minWidth: 150 }}>
                        <ProgressBar now={Math.min(100, used)} variant={used > 90 ? 'danger' : used > 70 ? 'warning' : 'success'} label={`${used.toFixed(0)}%`} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        <Card className="stat-card">
          <Card.Body>
            <h5 className="mb-3">Recent Expenses</h5>
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {expenses.length === 0 && (
                  <tr><td colSpan="5" className="text-center text-muted py-3">No expenses</td></tr>
                )}
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td>{formatDate(e.expenseDate || e.createdAt)}</td>
                    <td>{e.description}</td>
                    <td>{e.categoryName}</td>
                    <td>{formatCurrency(e.amount)}</td>
                    <td><span className={`status-${e.status}`}>{e.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        <Modal show={showCat} onHide={() => setShowCat(false)}>
          <Form onSubmit={submitCategory}>
            <Modal.Header closeButton><Modal.Title>Add Budget Category</Modal.Title></Modal.Header>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label>Name *</Form.Label>
                <Form.Control required value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Allocated Amount *</Form.Label>
                <Form.Control type="number" step="0.01" required value={catForm.allocatedAmount}
                  onChange={(e) => setCatForm({ ...catForm, allocatedAmount: e.target.value })} />
              </Form.Group>
              <Form.Group>
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={2} value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setShowCat(false)}>Cancel</Button>
              <Button type="submit">Add</Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </>
    );
  }
  