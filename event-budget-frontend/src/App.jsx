import { Routes, Route, Navigate } from 'react-router-dom';
  import Login from './pages/Login.jsx';
  import Register from './pages/Register.jsx';
  import Layout from './components/Layout.jsx';
  import ProtectedRoute from './components/ProtectedRoute.jsx';
  import Dashboard from './pages/Dashboard.jsx';
  import Events from './pages/Events.jsx';
  import CreateEvent from './pages/CreateEvent.jsx';
  import EventDetails from './pages/EventDetails.jsx';
  import Expenses from './pages/Expenses.jsx';
  import CreateExpense from './pages/CreateExpense.jsx';
  import Approvals from './pages/Approvals.jsx';
  import Reimbursements from './pages/Reimbursements.jsx';
  import AuditLogs from './pages/AuditLogs.jsx';
  import NotFound from './pages/NotFound.jsx';

  export default function App() {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<Events />} />
          <Route path="events/new" element={
            <ProtectedRoute roles={['ADMIN','MANAGER']}><CreateEvent /></ProtectedRoute>
          } />
          <Route path="events/:id" element={<EventDetails />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="expenses/new" element={<CreateExpense />} />
          <Route path="approvals" element={
            <ProtectedRoute roles={['ADMIN','MANAGER','COORDINATOR']}><Approvals /></ProtectedRoute>
          } />
          <Route path="reimbursements" element={<Reimbursements />} />
          <Route path="audit-logs" element={
            <ProtectedRoute roles={['ADMIN']}><AuditLogs /></ProtectedRoute>
          } />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }
  