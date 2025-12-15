<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Assignment;
use Telegram\Bot\Laravel\Facades\Telegram;
use Telegram\Bot\Exceptions\TelegramSDKException;

class AssignmentController extends Controller
{
    public function index()
    {
        return Assignment::orderBy('created_at', 'desc')->get();
    }

public function store(Request $request)
    {
        // 1. Validasi tambah 'date'
        $request->validate([
            'title' => 'required',
            'description' => 'required',
            'lecturer_id' => 'required',
            'deadline' => 'required|date' // <--- Validasi Tanggal
        ]);

        // 2. Simpan dengan Deadline
        $assignment = Assignment::create([
            'title' => $request->title,
            'description' => $request->description,
            'lecturer_id' => $request->lecturer_id,
            'deadline' => $request->deadline // <--- Simpan
        ]);

        // 3. Update Pesan Telegram (Format Tanggal agar rapi)
        $deadlineIndo = date('d F Y, H:i', strtotime($request->deadline));

        try {
            $pesan = "🔔 *TUGAS BARU DIBUAT*\n\n" .
                     "📚 *Judul:* " . $request->title . "\n" .
                     "📝 *Deskripsi:* " . $request->description . "\n" .
                     "⏰ *Deadline:* " . $deadlineIndo . " WIB\n\n" . // <--- Info Deadline
                     "✅ _Segera kerjakan sebelum tenggat waktu!_";

            Telegram::sendMessage([
                'chat_id' => $request->lecturer_id,
                'text' => $pesan,
                'parse_mode' => 'Markdown'
            ]);
        } catch (\Exception $e) {
            \Log::error("Telegram Error: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Tugas berhasil dibuat dengan deadline.',
            'data' => $assignment
        ], 201);
    }

    public function destroy($id)
    {
        $assignment = Assignment::find($id);

        if (!$assignment) {
            return response()->json(['message' => 'Tugas tidak ditemukan'], 404);
        }

        $assignment->delete();

        return response()->json(['message' => 'Tugas berhasil dihapus'], 200);
    }

    /**
     * Ambil detail tugas beserta siapa saja yang sudah mengumpul
     */
    public function getSubmissions($id)
    {
        // Cari tugas berdasarkan ID, lalu ikut sertakan data 'submissions'
        $assignment = Assignment::with('submissions')->find($id);

        if (!$assignment) {
            return response()->json(['message' => 'Tugas tidak ditemukan'], 404);
        }

        return response()->json($assignment);
    }

    /**
     * Update tugas yang sudah ada
     */
    public function update(Request $request, $id)
    {
        $assignment = Assignment::find($id);

        if (!$assignment) {
            return response()->json(['message' => 'Tugas tidak ditemukan'], 404);
        }

        // Validasi input
        $request->validate([
            'title' => 'required',
            'description' => 'required',
            'deadline' => 'required|date',
            'lecturer_id' => 'required' // ID Dosen boleh diedit jika perlu
        ]);

        // Update data
        $assignment->update([
            'title' => $request->title,
            'description' => $request->description,
            'deadline' => $request->deadline,
            'lecturer_id' => $request->lecturer_id
        ]);

        return response()->json([
            'message' => '✅ Tugas berhasil diperbarui!',
            'data' => $assignment
        ]);
    }

}