import { Navbar as BNavbar, Container, Dropdown, Badge } from 'react-bootstrap';
  import { useAuth } from '../context/AuthContext.jsx';
  import { useNavigate } from 'react-router-dom';

  export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
      logout();
      navigate('/login');
    };

    return (
      <BNavbar bg="primary" variant="dark" className="px-3 shadow-sm">
        <Container fluid>
          <BNavbar.Brand>
            <i className="bi bi-cash-coin me-2"></i>
            Event Budget Management
          </BNavbar.Brand>
          {user && (
            <Dropdown align="end">
              <Dropdown.Toggle variant="outline-light" size="sm">
                <i className="bi bi-person-circle me-1"></i>
                {user.fullName || user.username}{' '}
                <Badge className={`ms-1 badge-role-${user.role}`}>{user.role}</Badge>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Header>{user.email}</Dropdown.Header>
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right me-2"></i>Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          )}
        </Container>
      </BNavbar>
    );
  }
  