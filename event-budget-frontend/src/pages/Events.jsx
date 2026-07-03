import { useEffect, useState } from 'react';
  import { Button, Table, Badge } from 'react-bootstrap';
  import { Link, useNavigate } from 'react-router-dom';
  import { getEvents, deleteEvent } from '../api/eventApi';
  import { useAuth } from '../context/AuthContext.jsx';
  import { formatCurrency, formatDate, errMsg } from '../utils/format';
  import { toast } from 'react-toastify';
  import LoadingSpinner from '../components/LoadingSpinner.jsx';

  export default function Events() {
    const { hasRole } = useAuth();
    const nav = useNavigate();
    const [events, setEvents] = useState(null);

    const load = async () => {
      try {
        const { data } = await getEvents();
        setEvents(data.data || data || []);
      } catch (e) {
        toast.error(errMsg(e));
        setEvents([]);
      }
    };

    useEffect(() => { load(); }, []);

    const remove = async (id) => {
      if (!window.confirm('Delete this event?')) return;
      try {
        await deleteEvent(id);
        toast.success('Event deleted');
        load();
      } catch (e) { toast.error(errMsg(e)); }
    };

    if (!events) return <LoadingSpinner />;

    return (
      <>
        <div className="page-title">
          <h3 className="mb-0"><i className="bi bi-calendar-event me-2"></i>Events</h3>
          {hasRole('ADMIN','MANAGER') && (
            <Button onClick={() => nav('/events/new')}>
              <i className="bi bi-plus-lg me-1"></i>New Event
            </Button>
          )}
        </div>

        <div className="table-card">
          <Table hover responsive className="mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Start</th>
                <th>End</th>
                <th>Total Budget</th>
                <th>Status</th>
                <th>Locked</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr><td colSpan="7" className="text-center text-muted py-4">No events</td></tr>
              )}
              {events.map(e => (
                <tr key={e.id}>
                  <td><Link to={`/events/${e.id}`}>{e.name}</Link></td>
                  <td>{formatDate(e.startDate)}</td>
                  <td>{formatDate(e.endDate)}</td>
                  <td>{formatCurrency(e.totalBudget)}</td>
                  <td><Badge bg={e.status === 'ACTIVE' ? 'success' : e.status === 'COMPLETED' ? 'secondary' : 'warning'}>{e.status}</Badge></td>
                  <td>{e.budgetLocked ? <Badge bg="danger">LOCKED</Badge> : <Badge bg="success">OK</Badge>}</td>
                  <td className="text-end">
                    {hasRole('ADMIN') && (
                      <Button size="sm" variant="outline-danger" onClick={() => remove(e.id)}>
                        <i className="bi bi-trash"></i>
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </>
    );
  }
  