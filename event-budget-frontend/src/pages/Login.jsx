import { useState } from 'react';
  import { Form, Button, Alert, Card } from 'react-bootstrap';
  import { Link, useNavigate } from 'react-router-dom';
  import { useAuth } from '../context/AuthContext.jsx';
  import { errMsg } from '../utils/format.js';

  export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
      e.preventDefault();
      setError(''); setLoading(true);
      try {
        await login(form.username, form.password);
        navigate('/');
      } catch (err) {
        setError(errMsg(err));
      } finally {
        setLoading(false);
      }
    };

    const fillDemo = (role) => {
      if (role === 'admin') setForm({ username: 'admin', password: 'admin123' });
      if (role === 'manager') setForm({ username: 'manager', password: 'manager123' });
      if (role === 'coordinator') setForm({ username: 'coordinator', password: 'coord123' });
    };

    return (
      <div className="auth-card">
        <div className="text-center mb-4">
          <i className="bi bi-cash-coin text-primary" style={{ fontSize: 48 }}></i>
          <h3 className="mt-2 mb-0">Event Budget Management</h3>
          <p className="text-muted">Sign in to your account</p>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={submit}>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required autoFocus
            />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </Form.Group>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </Form>
        <div className="text-center mt-3">
          <small>No account? <Link to="/register">Register</Link></small>
        </div>
        <Card className="mt-4 bg-light border-0">
          <Card.Body className="py-2 px-3">
            <small className="text-muted d-block mb-2">Demo accounts (click to fill):</small>
            <div className="d-flex gap-1 flex-wrap">
              <Button size="sm" variant="outline-danger" onClick={() => fillDemo('admin')}>Admin</Button>
              <Button size="sm" variant="outline-warning" onClick={() => fillDemo('manager')}>Manager</Button>
              <Button size="sm" variant="outline-primary" onClick={() => fillDemo('coordinator')}>Coordinator</Button>
            </div>
          </Card.Body>
        </Card>
      </div>
    );
  }
  