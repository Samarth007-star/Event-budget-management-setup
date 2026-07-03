import { useEffect, useState } from 'react';
  import { Form, Button, Card, Alert } from 'react-bootstrap';
  import { useNavigate } from 'react-router-dom';
  import { createExpense } from '../api/expenseApi';
  import { getEvents, getCategories } from '../api/eventApi';
  import { errMsg } from '../utils/format';
  import { toast } from 'react-toastify';

  export default function CreateExpense() {
    const nav = useNavigate();
    const [events, setEvents] = useState([]);
    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState({
      eventId: '', categoryId: '', amount: '', description: '', vendor: '', expenseDate: ''
    });
    const [file, setFile] = useState(null);
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
      getEvents().then(({ data }) => setEvents(data.data || data || [])).catch(() => {});
    }, []);

    useEffect(() => {
      if (!form.eventId) { setCategories([]); return; }
      getCategories(form.eventId)
        .then(({ data }) => setCategories(data.data || data || []))
        .catch(() => setCategories([]));
    }, [form.eventId]);

    const submit = async (e) => {
      e.preventDefault();
      setErr(''); setLoading(true);
      try {
        const fd = new FormData();
        fd.append('eventId', form.eventId);
        fd.append('categoryId', form.categoryId);
        fd.append('amount', form.amount);
        fd.append('description', form.description);
        fd.append('vendor', form.vendor);
        if (form.expenseDate) fd.append('expenseDate', form.expenseDate);
        if (file) fd.append('receipt', file);
        await createExpense(fd);
        toast.success('Expense submitted for approval');
        nav('/expenses');
      } catch (e) {
        setErr(errMsg(e));
      } finally { setLoading(false); }
    };

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-plus-circle me-2"></i>Submit Expense</h3>
        </div>
        <Card className="stat-card">
          <Card.Body>
            {err && <Alert variant="danger">{err}</Alert>}
            <Form onSubmit={submit}>
              <div className="row">
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Event *</Form.Label>
                  <Form.Select required value={form.eventId}
                    onChange={(e) => setForm({ ...form, eventId: e.target.value, categoryId: '' })}>
                    <option value="">Select event...</option>
                    {events.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                  </Form.Select>
                </Form.Group>
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select required value={form.categoryId} disabled={!categories.length}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                    <option value="">{categories.length ? 'Select category...' : 'Pick an event first'}</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="row">
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Amount *</Form.Label>
                  <Form.Control type="number" step="0.01" required value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </Form.Group>
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Expense Date</Form.Label>
                  <Form.Control type="date" value={form.expenseDate}
                    onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
                </Form.Group>
              </div>
              <Form.Group className="mb-3">
                <Form.Label>Vendor</Form.Label>
                <Form.Control value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description *</Form.Label>
                <Form.Control as="textarea" rows={3} required value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Receipt (optional)</Form.Label>
                <Form.Control type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files[0])} />
                <Form.Text className="text-muted">Max 10 MB. PDF or image.</Form.Text>
              </Form.Group>
              <div className="d-flex gap-2">
                <Button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Expense'}</Button>
                <Button variant="outline-secondary" onClick={() => nav('/expenses')}>Cancel</Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </>
    );
  }
  