import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, Table, Button, Alert, Badge, Modal, Form } from 'react-bootstrap';

function AssignmentList() {
    const [assignments, setAssignments] = useState([]);
    const [msg, setMsg] = useState(null);
    
    // === STATE MODAL LIHAT PENGUMPULAN ===
    const [showSubModal, setShowSubModal] = useState(false);
    const [selectedTitle, setSelectedTitle] = useState('');
    const [submissionList, setSubmissionList] = useState([]);

    // === STATE MODAL EDIT TUGAS ===
    const [showEditModal, setShowEditModal] = useState(false);
    const [editId, setEditId] = useState('');
    const [editTitle, setEditTitle] = useState('');
    const [editDesc, setEditDesc] = useState('');
    const [editDeadline, setEditDeadline] = useState('');
    const [editLecturerId, setEditLecturerId] = useState('');

    // --- 1. FUNGSI AMBIL DATA (REFRESH) ---
    const fetchAssignments = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/assignments');
            setAssignments(response.data);
            // Optional: Beri notif kecil console bahwa data terupdate
            console.log("Data direfresh!");
        } catch (error) {
            console.error("Gagal ambil data:", error);
        }
    };

    useEffect(() => { fetchAssignments(); }, []);

    // --- 2. FUNGSI HAPUS ---
    const handleDelete = async (id) => {
        if (!window.confirm("Yakin ingin menghapus tugas ini?")) return;
        try {
            await axios.delete(`http://localhost:8000/api/assignments/${id}`);
            setMsg({ type: 'success', text: '✅ Tugas berhasil dihapus.' });
            fetchAssignments();
        } catch (error) {
            setMsg({ type: 'danger', text: '❌ Gagal menghapus tugas.' });
        }
    };

    // --- 3. FUNGSI LIHAT PENGUMPULAN ---
    const handleViewSubmissions = async (id, title) => {
        try {
            const response = await axios.get(`http://localhost:8000/api/assignments/${id}/submissions`);
            setSubmissionList(response.data.submissions);
            setSelectedTitle(title);
            setShowSubModal(true);
        } catch (error) {
            alert("Gagal memuat data.");
        }
    };

    // --- 4. FUNGSI EDIT (BUKA MODAL) ---
    const handleEditClick = (task) => {
        setEditId(task.id);
        setEditTitle(task.title);
        setEditDesc(task.description);
        setEditLecturerId(task.lecturer_id);
        
        // Format tanggal untuk input datetime-local
        const dateObj = new Date(task.deadline);
        dateObj.setMinutes(dateObj.getMinutes() - dateObj.getTimezoneOffset());
        setEditDeadline(dateObj.toISOString().slice(0, 16));
        
        setShowEditModal(true);
    };

    // --- 5. FUNGSI SIMPAN EDIT ---
    const handleUpdateSubmit = async () => {
        try {
            await axios.put(`http://localhost:8000/api/assignments/${editId}`, {
                title: editTitle,
                description: editDesc,
                deadline: editDeadline,
                lecturer_id: editLecturerId
            });
            setMsg({ type: 'success', text: '✅ Tugas berhasil diperbarui!' });
            setShowEditModal(false);
            fetchAssignments(); // Refresh otomatis setelah edit
        } catch (error) {
            console.error(error);
            alert("Gagal update tugas.");
        }
    };

    // --- LOGIKA FILTER AKTIF VS RIWAYAT ---
    const now = new Date();
    const activeTasks = assignments.filter(task => new Date(task.deadline) > now);
    const historyTasks = assignments.filter(task => new Date(task.deadline) <= now);

    // --- KOMPONEN TABEL ---
    const RenderTable = ({ data, isHistory }) => (
        <Table responsive hover striped className="mb-0">
            <thead className={isHistory ? "bg-secondary text-white" : "bg-primary text-white"}>
                <tr>
                    <th>Judul Tugas</th>
                    <th>Deadline</th>
                    <th>Deskripsi</th>
                    <th className="text-center" style={{minWidth: '180px'}}>Aksi</th>
                </tr>
            </thead>
            <tbody>
                {data.map((task) => (
                    <tr key={task.id} style={{ opacity: isHistory ? 0.7 : 1 }}>
                        <td className="fw-bold">{task.title} {isHistory && <Badge bg="secondary">Selesai</Badge>}</td>
                        <td className={isHistory ? "text-muted" : "text-danger fw-bold"}>
                            {new Date(task.deadline).toLocaleString('id-ID', {
                                day: 'numeric', month: 'short', year: 'numeric',
                                hour: '2-digit', minute:'2-digit'
                            })}
                        </td>
                        <td className="small text-muted">{task.description}</td>
                        <td className="text-center">
                            <Button variant="warning" size="sm" className="me-1" onClick={() => handleEditClick(task)}>✏️</Button>
                            <Button variant="info" size="sm" className="me-1 text-white" onClick={() => handleViewSubmissions(task.id, task.title)}>👀</Button>
                            <Button variant="danger" size="sm" onClick={() => handleDelete(task.id)}>🗑</Button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </Table>
    );

    return (
        <div>
            {msg && <Alert variant={msg.type} onClose={() => setMsg(null)} dismissible>{msg.text}</Alert>}

            {/* === KARTU TUGAS AKTIF (DENGAN TOMBOL REFRESH) === */}
            <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-white border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                        <h5 className="mb-0 text-primary">📑 Tugas Aktif</h5>
                        
                        {/* INI TOMBOL REFRESHNYA */}
                        <Button variant="outline-primary" size="sm" onClick={fetchAssignments}>
                            🔄 Refresh Data
                        </Button>
                    </div>
                </Card.Header>
                <Card.Body className="p-0">
                    {activeTasks.length > 0 ? (
                        <RenderTable data={activeTasks} isHistory={false} />
                    ) : (
                        <div className="p-4 text-center text-muted">Tidak ada tugas aktif.</div>
                    )}
                </Card.Body>
            </Card>

            {/* === KARTU RIWAYAT === */}
            <Card className="shadow-sm border-0">
                <Card.Header className="bg-light border-bottom">
                    <h5 className="mb-0 text-secondary">📂 Riwayat Tugas</h5>
                </Card.Header>
                <Card.Body className="p-0">
                    {historyTasks.length > 0 ? (
                        <RenderTable data={historyTasks} isHistory={true} />
                    ) : (
                        <div className="p-4 text-center text-muted">Belum ada riwayat.</div>
                    )}
                </Card.Body>
            </Card>

            {/* MODAL 1: LIHAT PENGUMPULAN */}
            <Modal show={showSubModal} onHide={() => setShowSubModal(false)} size="lg" centered>
                <Modal.Header closeButton className="bg-success text-white"><Modal.Title>📥 {selectedTitle}</Modal.Title></Modal.Header>
                <Modal.Body>
                    {submissionList.length === 0 ? <div className="text-center py-4">Belum ada pengumpulan.</div> : (
                        <Table striped hover>
                            <thead><tr><th>Nama</th><th>NIM</th><th>Waktu</th><th>File</th></tr></thead>
                            <tbody>
                                {submissionList.map((sub) => (
                                    <tr key={sub.id}>
                                        <td>{sub.student_name}</td><td>{sub.nim}</td>
                                        <td>{new Date(sub.created_at).toLocaleString('id-ID')}</td>
                                        <td><a href={`http://localhost:8000/storage/${sub.file_path}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-success">⬇</a></td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    )}
                </Modal.Body>
            </Modal>

            {/* MODAL 2: EDIT TUGAS */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Modal.Header closeButton className="bg-warning"><Modal.Title>✏️ Edit Tugas</Modal.Title></Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Judul Tugas</Form.Label>
                            <Form.Control type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Deadline</Form.Label>
                            <Form.Control type="datetime-local" value={editDeadline} onChange={(e) => setEditDeadline(e.target.value)} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>ID Dosen</Form.Label>
                            <Form.Control type="text" value={editLecturerId} onChange={(e) => setEditLecturerId(e.target.value)} />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Deskripsi</Form.Label>
                            <Form.Control as="textarea" rows={3} value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowEditModal(false)}>Batal</Button>
                    <Button variant="warning" onClick={handleUpdateSubmit}>Simpan</Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default AssignmentList;