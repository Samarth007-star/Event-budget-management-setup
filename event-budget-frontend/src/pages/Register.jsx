import { useState } from 'react';
  import { Form, Button, Alert } from 'react-bootstrap';
  import { Link, useNavigate } from 'react-router-dom';
  import { useAuth } from '../context/AuthContext.jsx';
  import { errMsg } from '../utils/format.js';
  import { toast } from 'react-toastify';

  export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
      username: '', email: '', password: '', fullName: '', role: 'COORDINATOR'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
      e.preventDefault();
      setError(''); setLoading(true);
      try {
        await register(form);
        toast.success('Registered successfully. Please log in.');
        navigate('/login');
      } catch (err) {
        setError(errMsg(err));
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="auth-card">
        <div className="text-center mb-4">
          <h3>Create Account</h3>
          <p className="text-muted">Register to manage event budgets</p>
        </div>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={submit}>
          <Form.Group className="mb-3">
            <Form.Label>Full Name</Form.Label>
            <Form.Control value={form.fullName} required
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Username</Form.Label>
            <Form.Control value={form.username} required
              onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={form.email} required
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" value={form.password} required minLength={6}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Role</Form.Label>
            <Form.Select value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="COORDINATOR">Coordinator</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </Form.Select>
          </Form.Group>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? 'Creating...' : 'Register'}
          </Button>
        </Form>
        <div className="text-center mt-3">
          <small>Already have an account? <Link to="/login">Sign in</Link></small>
        </div>
      </div>
    );
  }
  