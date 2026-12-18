<?php
header('Content-Type: application/json; charset=utf-8');
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'books';

    if ($action === 'borrowings') {
        $sql = "SELECT br.id, br.borrow_code, br.reader_name, br.phone, br.group_name,
                       b.title AS book_title, b.author AS book_author,
                       br.borrow_date, br.return_date, br.days, br.created_at
                FROM borrowings br
                JOIN books b ON br.book_id = b.id
                ORDER BY br.id DESC";
        $result = $conn->query($sql);
        $borrowings = [];
        while ($row = $result->fetch_assoc()) {
            $borrowings[] = $row;
        }
        echo json_encode(['status' => 'success', 'data' => $borrowings]);
    } else {
        $sql = "SELECT * FROM books ORDER BY id ASC";
        $result = $conn->query($sql);
        $books = [];
        while ($row = $result->fetch_assoc()) {
            $books[] = $row;
        }
        echo json_encode(['status' => 'success', 'data' => $books]);
    }
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $reader_name = trim($input['readerName'] ?? '');
    $phone       = trim($input['phone'] ?? '');
    $group_name  = trim($input['groupName'] ?? '');
    $book_id     = (int)($input['bookId'] ?? 0);
    $borrow_date = trim($input['borrowDate'] ?? '');
    $return_date = trim($input['returnDate'] ?? '');

    if (!$reader_name || !$phone || !$group_name || !$book_id || !$borrow_date || !$return_date) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => "Barcha majburiy maydonlarni to'ldiring!"]);
        exit;
    }

    // Kitob mavjudligini tekshirish
    $stmtBook = $conn->prepare("SELECT title, author, available_copies FROM books WHERE id = ?");
    $stmtBook->bind_param("i", $book_id);
    $stmtBook->execute();
    $bookRes = $stmtBook->get_result();

    if ($bookRes->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => "Tanlangan kitob topilmadi!"]);
        exit;
    }

    $book = $bookRes->fetch_assoc();
    $stmtBook->close();

    if ((int)$book['available_copies'] < 1) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => "Kechirasiz, bu kitobdan hozircha qolmagan!"]);
        exit;
    }

    // Foydalanish kunlarini serverda hisoblash
    $start = new DateTime($borrow_date);
    $end = new DateTime($return_date);
    $diff = $start->diff($end)->days;
    $days = ($end > $start && $diff >= 1) ? $diff : 1;
    $borrow_code = 'EK-' . rand(1000, 9999);

    $stmt = $conn->prepare("INSERT INTO borrowings (borrow_code, reader_name, phone, group_name, book_id, borrow_date, return_date, days) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssissi", $borrow_code, $reader_name, $phone, $group_name, $book_id, $borrow_date, $return_date, $days);

    if ($stmt->execute()) {
        // Mavjud nusxalar sonini 1 taga kamaytirish
        $updateStmt = $conn->prepare("UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0");
        $updateStmt->bind_param("i", $book_id);
        $updateStmt->execute();
        $updateStmt->close();

        echo json_encode([
            'status' => 'success',
            'message' => 'Kitob muvaffaqiyatli band qilindi va bazaga saqlandi!',
            'borrowing' => [
                'borrow_code' => $borrow_code,
                'reader_name' => $reader_name,
                'phone' => $phone,
                'group_name' => $group_name,
                'book_title' => $book['title'],
                'book_author' => $book['author'],
                'borrow_date' => $borrow_date,
                'return_date' => $return_date,
                'days' => $days
            ]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Bazaga yozishda xatolik: ' . $stmt->error]);
    }
    $stmt->close();
    exit;
}

$conn->close();
?>
