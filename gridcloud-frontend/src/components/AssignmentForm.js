import React, { useState } from 'react';
import axios from 'axios';
import { Form, Button, Card, Alert, Row, Col } from 'react-bootstrap';

function AssignmentForm() { // Terima props onSuccess jika nanti mau auto-refresh
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [lecturerId, setLecturerId] = useState(''); 
    const [deadline, setDeadline] = useState(''); 
    const [msg, setMsg] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);

        if (!title || !description || !lecturerId || !deadline) {
            setMsg({ type: 'warning', text: 'Semua field (termasuk deadline) wajib diisi.' });
            return;
        }

        try {
            await axios.post('http://localhost:8000/api/assignments', {
                title,
                description,
                lecturer_id: lecturerId,
                deadline: deadline
            });
            
            setMsg({ type: 'success', text: '✅ Tugas berhasil dibuat!' });
            
            // Kosongkan form agar bisa input lagi
            setTitle(''); 
            setDescription('');
            setDeadline('');
            
            // === BAGIAN INI SAYA HAPUS ===
            // window.location.reload(); 
            // =============================
            
        } catch (error) {
            console.error(error);
            setMsg({ type: 'danger', text: '❌ Gagal membuat tugas.' });
        }
    };

    return (
        <Card className="shadow-sm mb-4">
            <Card.Header className="bg-info text-white">
                <h5>Pembuatan Tugas (Dosen)</h5>
            </Card.Header>
            <Card.Body>
                {msg && <Alert variant={msg.type}>{msg.text}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>ID Dosen</Form.Label>
                                <Form.Control 
                                    type="number" 
                                    value={lecturerId} 
                                    onChange={(e) => setLecturerId(e.target.value)} 
                                    placeholder="Contoh: 5298808777"
                                    required 
                                />
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label>Batas Waktu (Deadline)</Form.Label>
                                <Form.Control 
                                    type="datetime-local" 
                                    value={deadline} 
                                    onChange={(e) => setDeadline(e.target.value)} 
                                    required 
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    <Form.Group className="mb-3">
                        <Form.Label>Judul Tugas</Form.Label>
                        <Form.Control 
                            type="text" 
                            value={title} 
                            onChange={(e) => setTitle(e.target.value)} 
                            placeholder="Contoh: Pemrograman Web Lanjut"
                            required 
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Deskripsi Tugas</Form.Label>
                        <Form.Control 
                            as="textarea" 
                            rows={3} 
                            value={description} 
                            onChange={(e) => setDescription(e.target.value)} 
                            placeholder="Jelaskan detail tugas di sini..."
                            required 
                        />
                    </Form.Group>
                    
                    <Button variant="info" type="submit" className="w-100 text-white fw-bold">
                        Buat Tugas & Simpan
                    </Button>
                </Form>
            </Card.Body>
        </Card>
    );
}
export default AssignmentForm;