CREATE DATABASE IF NOT EXISTS edu_kutubxona_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE edu_kutubxona_db;

CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category VARCHAR(50) NOT NULL,
    badge_text VARCHAR(50) NOT NULL,
    badge_class VARCHAR(50) DEFAULT '',
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    available_copies INT NOT NULL DEFAULT 5,
    publish_year INT NOT NULL,
    image_url VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS borrowings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    borrow_code VARCHAR(20) NOT NULL UNIQUE,
    reader_name VARCHAR(150) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    group_name VARCHAR(50) NOT NULL,
    book_id INT NOT NULL,
    borrow_date DATE NOT NULL,
    return_date DATE NOT NULL,
    days INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO books (category, badge_text, badge_class, title, author, description, available_copies, publish_year, image_url) VALUES
('it', 'Dasturlash', '', 'Web Dasturlash Asoslari (HTML, CSS, JS)', 'A. Karimov', 'Zamonaviy veb-saytlar yaratish, moslashuvchan dizayn va JavaScript asoslari bo‘yicha qo‘llanma.', 12, 2025, 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80'),
('darslik', 'Darslik', 'badge-gold', 'Oliy Matematika', 'Sh. Alimov', 'Universitet talabalari uchun matematik analiz, algebra va geometriya fanlaridan darslik.', 20, 2024, 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80'),
('badiiy', 'Badiiy', 'badge-badiiy', 'O‘tkan Kunlar', 'Abdulla Qodiriy', 'O‘zbek adabiyotining durdona romani, tarixiy voqealar va insoniy qadriyatlar haqida.', 15, 2023, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80'),
('it', 'Dasturlash', '', 'Ma’lumotlar Bazasi va SQL', 'D. Tursunov', 'MySQL, jadvallar tuzish, murakkab so‘rovlar va ma’lumotlar bazasini loyihalash.', 10, 2025, 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80'),
('ilmiy', 'Ilmiy', 'badge-ilmiy', 'Kiberxavfsizlik Asoslari', 'M. Rustamov', 'Tarmoq xavfsizligi, shifrlash usullari va axborotni himoyalash tamoyillari.', 8, 2026, 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80'),
('darslik', 'Darslik', 'badge-gold', 'Ingliz Tili Grammatikasi (B1-B2)', 'R. Murphy', 'Talabalar va mustaqil o‘rganuvchilar uchun amaliy mashqlar to‘plami.', 18, 2024, 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80');
