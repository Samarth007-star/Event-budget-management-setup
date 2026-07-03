import { Outlet } from 'react-router-dom';
  import Navbar from './Navbar.jsx';
  import Sidebar from './Sidebar.jsx';
  import { ToastContainer } from 'react-toastify';

  export default function Layout() {
    return (
      <div className="app-shell">
        <Navbar />
        <div className="d-flex flex-grow-1">
          <div style={{ width: 240 }}>
            <Sidebar />
          </div>
          <div className="main-content flex-grow-1">
            <Outlet />
          </div>
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </div>
    );
  }
  