import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Form, Button, Card, Alert } from 'react-bootstrap';

function SubmissionForm() {
    const [assignments, setAssignments] = useState([]);
    const [selectedAssignment, setSelectedAssignment] = useState('');
    const [studentName, setStudentName] = useState('');
    const [nim, setNim] = useState('');
    const [file, setFile] = useState(null);
    const [msg, setMsg] = useState(null);

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const response = await axios.get('http://localhost:8000/api/assignments');
                setAssignments(response.data);
            } catch (error) {
                console.error("Gagal memuat tugas:", error);
            }
        };
        fetchAssignments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!selectedAssignment || !file) {
            setMsg({ type: 'warning', text: 'Pilih tugas dan upload file terlebih dahulu.' });
            return;
        }

        const formData = new FormData();
        formData.append('assignment_id', selectedAssignment);
        formData.append('student_name', studentName);
        formData.append('nim', nim);
        formData.append('file', file);

        try {
            const response = await axios.post('http://localhost:8000/api/submissions', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            const serverMsg = response.data.message;
            const telegramMsg = response.data.telegram_status || '';

            setMsg({ 
                type: 'success', 
                text: `${serverMsg} ${telegramMsg ? '(' + telegramMsg + ')' : ''}` 
            });

            setStudentName('');
            setNim('');
            setFile(null);
        } catch (error) {
            console.error("Upload error:", error);
            // Menangkap pesan error dari Backend (misal: Deadline lewat)
            const errorMsg = error.response?.data?.message || 'Gagal mengupload tugas.';
            setMsg({ type: 'danger', text: `❌ ${errorMsg}` });
        }
    };

    return (
        <Card className="my-4 shadow-sm">
            <Card.Header className="bg-success text-white">
                <h5>Pengumpulan Tugas (Mahasiswa)</h5>
            </Card.Header>
            <Card.Body>
                {msg && <Alert variant={msg.type}>{msg.text}</Alert>}
                
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Pilih Tugas</Form.Label>
                        <Form.Select 
                            onChange={(e) => setSelectedAssignment(e.target.value)} 
                            value={selectedAssignment}
                        >
                            <option value="">--- Pilih Tugas ---</option>
                            {assignments.map((task) => {
                                // Cek apakah tugas sudah expired
                                const isExpired = new Date(task.deadline) < new Date();
                                
                                return (
                                    <option 
                                        key={task.id} 
                                        value={task.id} 
                                        disabled={isExpired} // <--- KUNCI: Disable jika expired
                                        style={{ color: isExpired ? 'red' : 'black' }}
                                    >
                                        {task.title} 
                                        {isExpired ? ' (⛔ SUDAH DITUTUP)' : ` (Deadline: ${new Date(task.deadline).toLocaleString('id-ID')})`}
                                    </option>
                                );
                            })}
                        </Form.Select>
                        <Form.Text className="text-muted">
                            Tugas yang sudah melewati deadline tidak dapat dipilih.
                        </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Nama Mahasiswa</Form.Label>
                        <Form.Control type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>NIM</Form.Label>
                        <Form.Control type="text" value={nim} onChange={(e) => setNim(e.target.value)} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>File Tugas</Form.Label>
                        <Form.Control type="file" onChange={(e) => setFile(e.target.files[0])} required />
                    </Form.Group>

                    <Button variant="success" type="submit">Kirim Tugas</Button>
                </Form>
            </Card.Body>
        </Card>
    );
}

export default SubmissionForm;