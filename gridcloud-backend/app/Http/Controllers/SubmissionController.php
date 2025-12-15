<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Submission;
use App\Models\Assignment;
use Telegram\Bot\Laravel\Facades\Telegram;

class SubmissionController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'assignment_id' => 'required',
            'student_name' => 'required',
            'nim' => 'required',
            'file' => 'required|file|max:10240'
        ]);

        // === 1. LOGIKA CEK DEADLINE (BARU) ===
        $assignment = Assignment::find($request->assignment_id);
        
        if (!$assignment) {
            return response()->json(['message' => 'Tugas tidak ditemukan'], 404);
        }

        // Cek apakah sekarang sudah melewati deadline
        // now() adalah fungsi bawaan Laravel untuk waktu saat ini
        if (now()->greaterThan($assignment->deadline)) {
            return response()->json([
                'message' => 'Gagal! Batas waktu pengumpulan (Deadline) sudah berakhir.'
            ], 403); // 403 = Forbidden
        }

        // 1. Upload File
        if ($request->hasFile('file')) {
            $path = $request->file('file')->store('uploads', 'public');
        } else {
            return response()->json(['message' => 'File wajib diupload'], 400);
        }

        // 2. Simpan Data
        $submission = Submission::create([
            'assignment_id' => $request->assignment_id,
            'student_name' => $request->student_name,
            'nim' => $request->nim,
            'file_path' => $path
        ]);

        // 3. LOGIKA NOTIFIKASI DENGAN LAPORAN STATUS
        $statusNotif = "Tidak ada notifikasi (Tugas tidak ditemukan)";
        
        try {
            $assignment = Assignment::find($request->assignment_id);

            if ($assignment) {
                $chatIdDosen = $assignment->lecturer_id;
                
                // Cek apakah ID Dosen valid (bukan angka 1 sembarangan)
                if (strlen($chatIdDosen) < 5) {
                    $statusNotif = "⚠️ Gagal: ID Dosen '$chatIdDosen' tidak valid untuk Telegram.";
                } else {
                    $pesan = "📩 *TUGAS MASUK!*\n\n" .
                             "👤 *Mahasiswa:* " . $request->student_name . "\n" .
                             "📚 *Tugas:* " . $assignment->title . "\n" .
                             "✅ _Segera cek aplikasi._";

                    Telegram::sendMessage([
                        'chat_id' => $chatIdDosen,
                        'text' => $pesan,
                        'parse_mode' => 'Markdown'
                    ]);
                    
                    $statusNotif = "✅ Notifikasi TERKIRIM ke ID: " . $chatIdDosen;
                }
            }

        } catch (\Exception $e) {
            // Tangkap pesan error aslinya
            $statusNotif = "❌ Gagal Kirim Telegram: " . $e->getMessage();
        }

        // 4. Kirim Response JUJUR ke Frontend
        return response()->json([
            'message' => 'Upload Berhasil.',
            'telegram_status' => $statusNotif, // <--- Kita kirim statusnya ke React
            'data' => $submission
        ], 201);
    }
}