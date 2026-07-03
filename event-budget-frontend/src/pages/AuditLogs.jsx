import { useEffect, useState } from 'react';
  import { Table, Form, Row, Col, Card } from 'react-bootstrap';
  import { getAuditLogs } from '../api/auditApi';
  import { formatDateTime, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function AuditLogs() {
    const [items, setItems] = useState(null);
    const [filter, setFilter] = useState('');

    useEffect(() => {
      getAuditLogs()
        .then(({ data }) => setItems(data.data || data || []))
        .catch(e => { toast.error(errMsg(e)); setItems([]); });
    }, []);

    if (!items) return <LoadingSpinner />;

    const filtered = items.filter(i =>
      !filter ||
      (i.action || '').toLowerCase().includes(filter.toLowerCase()) ||
      (i.username || '').toLowerCase().includes(filter.toLowerCase()) ||
      (i.entityName || '').toLowerCase().includes(filter.toLowerCase())
    );

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-journal-text me-2"></i>Audit Logs</h3>
        </div>
        <Card className="stat-card mb-3">
          <Card.Body className="py-2">
            <Row>
              <Col md={6}>
                <Form.Control placeholder="Filter by user, action, or entity..."
                  value={filter} onChange={(e) => setFilter(e.target.value)} />
              </Col>
              <Col md={6} className="text-md-end small text-muted pt-1">
                Showing {filtered.length} of {items.length}
              </Col>
            </Row>
          </Card.Body>
        </Card>
        <div className="table-card">
          <Table hover responsive className="mb-0">
            <thead className="table-light">
              <tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Details</th><th>IP</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan="6" className="text-center text-muted py-4">No logs</td></tr>}
              {filtered.map(l => (
                <tr key={l.id}>
                  <td className="text-nowrap small">{formatDateTime(l.timestamp || l.createdAt)}</td>
                  <td>{l.username}</td>
                  <td><code>{l.action}</code></td>
                  <td>{l.entityName} {l.entityId ? `#${l.entityId}` : ''}</td>
                  <td className="small">{l.details}</td>
                  <td className="small text-muted">{l.ipAddress}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </>
    );
  }
  