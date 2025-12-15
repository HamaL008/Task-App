import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Container, Navbar, Nav, Card, Button, Row, Col, Modal, Form } from 'react-bootstrap';
import AssignmentForm from './components/AssignmentForm'; 
import SubmissionForm from './components/SubmissionForm'; 
import AssignmentList from './components/AssignmentList'; // <--- 1. IMPORT INI

function App() {
  const [currentView, setCurrentView] = useState('home');
  
  // === STATE LOGIN DOSEN ===
  const [showLogin, setShowLogin] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const DOSEN_PASSWORD = "admin"; 

  const goHome = () => {
    setCurrentView('home');
    setLoginError('');
    setPasswordInput('');
  };

  const handleDosenClick = () => {
    setShowLogin(true);
    setPasswordInput('');
    setLoginError('');
  };

  const handleLoginSubmit = (e) => {
    if (e) e.preventDefault();
    if (passwordInput === DOSEN_PASSWORD) {
      setShowLogin(false);
      setCurrentView('dosen');
      setPasswordInput(''); 
      setLoginError('');
    } else {
      setLoginError('Password salah! Akses ditolak.');
    }
  };

  return (
    <div className="bg-light min-vh-100">
      <Navbar bg="dark" variant="dark" expand="lg" className="mb-4 shadow-sm">
        <Container>
          <Navbar.Brand href="#" onClick={goHome} style={{ cursor: 'pointer' }}>
            TASK APP
          </Navbar.Brand>
          <Nav className="ms-auto">
            {currentView !== 'home' && (
              <Button variant="outline-light" size="sm" onClick={goHome}>
                &larr; Menu Utama
              </Button>
            )}
          </Nav>
        </Container>
      </Navbar>

      <Container>
        {/* === 1. TAMPILAN MENU UTAMA (HOME) === */}
        {currentView === 'home' && (
          <div className="text-center mt-5">
            <h2 className="mb-4 text-secondary">Selamat Datang! </h2>
            <Row className="justify-content-center">
              <Col md={5} lg={4} className="mb-3">
                <Card className="h-100 shadow-sm border-primary">
                  <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5">
                    <div className="display-4 mb-3">👨‍🏫</div>
                    <h3 className="text-primary mb-3">Dosen</h3>
                    <p className="text-muted">Area terbatas untuk Dosen.</p>
                    <Button variant="primary" size="lg" className="w-100 mt-auto" onClick={handleDosenClick}>
                      Masuk
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={5} lg={4} className="mb-3">
                <Card className="h-100 shadow-sm border-success">
                  <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5">
                    <div className="display-4 mb-3">🎓</div>
                    <h3 className="text-success mb-3">Mahasiswa</h3>
                    <p className="text-muted">Akses terbuka untuk Mahasiswa.</p>
                    <Button variant="success" size="lg" className="w-100 mt-auto" onClick={() => setCurrentView('mahasiswa')}>
                      Masuk
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </div>
        )}

        {/* === 2. TAMPILAN KHUSUS DOSEN === */}
        {currentView === 'dosen' && (
          <div>

            <div className="alert alert-info border-primary">
               <strong>Panel Dosen:</strong> Buat tugas baru atau kelola tugas yang sudah ada.
            </div>
            
            <Row>
                <Col md={5}>
                    {/* Form Buat Tugas */}
                    <AssignmentForm />
                </Col>
                <Col md={7}>
                    {/* 2. PASANG DAFTAR TUGAS DI SINI */}
                    <div className="my-4">
                        <AssignmentList />
                    </div>
                </Col>
            </Row>
          </div>
        )}

        {/* === 3. TAMPILAN KHUSUS MAHASISWA === */}
        {currentView === 'mahasiswa' && (
          <div>

             <div className="alert alert-success border-success">
               <strong>Mode Mahasiswa:</strong> Silakan pilih tugas dan upload file Anda.
            </div>
            <SubmissionForm />
          </div>
        )}
      </Container>

      {/* MODAL LOGIN */}
      <Modal show={showLogin} onHide={() => setShowLogin(false)} centered>
        <Modal.Header closeButton><Modal.Title>Login Dosen</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleLoginSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Masukkan Password Akses</Form.Label>
              <Form.Control type="password" placeholder="Password..." value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} autoFocus />
            </Form.Group>
            {loginError && <div className="text-danger small mb-3">{loginError}</div>}
            <button type="submit" style={{ display: 'none' }}></button>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowLogin(false)}>Batal</Button>
          <Button variant="primary" onClick={handleLoginSubmit}>Masuk</Button>
        </Modal.Footer>
      </Modal>
      
      <footer className="text-center mt-5 py-4 text-muted small">
        &copy; AAA   GridCloud Project
      </footer>
    </div>
  );
}

export default App;