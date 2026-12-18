# Edu-Kutubxona — Elektron va An'anaviy Kutubxona Tizimi (HTML, CSS, JS, PHP, MySQL)

**Fan:** Web dasturlashga kirish  
**Mavzu:** Edu-Kutubxona web-saytini ishlab chiqish

## Fayllar tuzilmasi
- `index.html` — Asosiy interfeys
- `style.css` — Dizayn va moslashuvchan uslublar
- `script.js` — Dinamik saralash, muddat hisoblash va `fetch()` orqali PHP API bilan ishlash
- `db.php` — MySQL ma'lumotlar bazasiga ulanish moduli
- `api.php` — Backend REST API (kitoblarni olish, buyurtmalarni saqlash va nusxalar sonini yangilash)
- `database.sql` — Ma'lumotlar bazasi va jadvallar skripti

## XAMPP orqali ishga tushirish
1. `edu-kutubxona` papkasini `C:\xampp\htdocs\` ichiga joylashtiring.
2. **XAMPP Control Panel** da **Apache** va **MySQL** ni ishga tushiring (**Start**).
3. `http://localhost/phpmyadmin` ga kirib, **Import** bo‘limidan `database.sql` faylini yuklang.
4. Brauzerda `http://localhost/edu-kutubxona/` manzilini oching.
