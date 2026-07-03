import { useState } from 'react';
  import { Form, Button, Card, Alert } from 'react-bootstrap';
  import { useNavigate } from 'react-router-dom';
  import { createEvent } from '../api/eventApi';
  import { errMsg } from '../utils/format';
  import { toast } from 'react-toastify';

  export default function CreateEvent() {
    const nav = useNavigate();
    const [form, setForm] = useState({
      name: '', description: '', startDate: '', endDate: '',
      totalBudget: '', location: '', status: 'PLANNED'
    });
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
      e.preventDefault();
      setErr(''); setLoading(true);
      try {
        const { data } = await createEvent({ ...form, totalBudget: Number(form.totalBudget) });
        toast.success('Event created');
        const id = data.data?.id || data.id;
        nav(id ? `/events/${id}` : '/events');
      } catch (e) {
        setErr(errMsg(e));
      } finally { setLoading(false); }
    };

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-plus-circle me-2"></i>Create Event</h3>
        </div>
        <Card className="stat-card">
          <Card.Body>
            {err && <Alert variant="danger">{err}</Alert>}
            <Form onSubmit={submit}>
              <Form.Group className="mb-3">
                <Form.Label>Event Name *</Form.Label>
                <Form.Control required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control as="textarea" rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Form.Group>
              <div className="row">
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Start Date *</Form.Label>
                  <Form.Control type="date" required value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                </Form.Group>
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>End Date *</Form.Label>
                  <Form.Control type="date" required value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                </Form.Group>
              </div>
              <div className="row">
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Total Budget *</Form.Label>
                  <Form.Control type="number" step="0.01" required value={form.totalBudget}
                    onChange={(e) => setForm({ ...form, totalBudget: e.target.value })} />
                </Form.Group>
                <Form.Group className="col-md-6 mb-3">
                  <Form.Label>Location</Form.Label>
                  <Form.Control value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </Form.Group>
              </div>
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PLANNED">Planned</option>
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </Form.Select>
              </Form.Group>
              <div className="d-flex gap-2">
                <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create Event'}</Button>
                <Button variant="outline-secondary" onClick={() => nav('/events')}>Cancel</Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </>
    );
  }
  