document.addEventListener('DOMContentLoaded', () => {
    const booksGrid = document.getElementById('booksGrid');
    const bookSelect = document.getElementById('bookSelect');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const borrowDateInput = document.getElementById('borrowDate');
    const returnDateInput = document.getElementById('returnDate');
    const daysCountEl = document.getElementById('daysCount');
    const borrowForm = document.getElementById('borrowForm');
    const borrowResult = document.getElementById('borrowResult');
    const borrowingsTableBody = document.getElementById('borrowingsTableBody');

    let currentFilter = 'all';

    // 1. Sanalarni avtomatik o'rnatish (standart 14 kun)
    const today = new Date();
    const twoWeeksLater = new Date(today);
    twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);

    borrowDateInput.value = today.toISOString().split('T')[0];
    returnDateInput.value = twoWeeksLater.toISOString().split('T')[0];

    // 2. Kunlar sonini hisoblash
    function calculateDays() {
        const start = new Date(borrowDateInput.value);
        const end = new Date(returnDateInput.value);
        let diffTime = end - start;
        let days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (isNaN(days) || days < 1) {
            days = 1;
        }
        daysCountEl.textContent = days + ' kun';
    }

    borrowDateInput.addEventListener('change', calculateDays);
    returnDateInput.addEventListener('change', calculateDays);
    calculateDays();

    // 3. Kitoblarni PHP/MySQL dan yuklash
    async function loadBooks() {
        try {
            const res = await fetch('api.php?action=books');
            const json = await res.json();
            if (json.status === 'success' && Array.isArray(json.data)) {
                renderBooks(json.data);
                populateBookSelect(json.data);
            }
        } catch (err) {
            console.error('Kitoblarni yuklashda xatolik:', err);
        }
    }

    function renderBooks(books) {
        booksGrid.innerHTML = '';
        books.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.setAttribute('data-category', book.category);
            if (currentFilter !== 'all' && book.category !== currentFilter) {
                card.style.display = 'none';
            }

            const disabledAttr = book.available_copies < 1 ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : '';
            const btnText = book.available_copies < 1 ? 'Tugagan' : 'Tanlash';

            card.innerHTML = `
                <img src="${book.image_url}" alt="${book.title}">
                <div class="book-info">
                    <span class="badge ${book.badge_class || ''}">${book.badge_text}</span>
                    <h3>${book.title}</h3>
                    <div class="book-author">${book.author} (${book.publish_year})</div>
                    <p class="book-desc">${book.description}</p>
                    <div class="book-footer">
                        <span class="copies">${book.available_copies} dona <small>mavjud</small></span>
                        <button class="btn btn-outline select-book-btn" data-id="${book.id}" ${disabledAttr}>${btnText}</button>
                    </div>
                </div>
            `;
            booksGrid.appendChild(card);
        });

        document.querySelectorAll('.select-book-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                bookSelect.value = btn.getAttribute('data-id');
                document.getElementById('borrow').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    function populateBookSelect(books) {
        bookSelect.innerHTML = '';
        books.forEach(book => {
            const opt = document.createElement('option');
            opt.value = book.id;
            opt.textContent = `${book.title} — ${book.author} (${book.available_copies} dona mavjud)`;
            if (book.available_copies < 1) {
                opt.disabled = true;
            }
            bookSelect.appendChild(opt);
        });
    }

    // 4. Filtrlash tugmalari
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');

            document.querySelectorAll('.book-card').forEach(card => {
                if (currentFilter === 'all' || card.getAttribute('data-category') === currentFilter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // 5. Band qilingan kitoblar ro'yxatini yuklash
    async function loadBorrowings() {
        try {
            const res = await fetch('api.php?action=borrowings');
            const json = await res.json();
            if (json.status === 'success') {
                if (json.data.length === 0) {
                    borrowingsTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Hozircha buyurtmalar mavjud emas.</td></tr>';
                    return;
                }
                borrowingsTableBody.innerHTML = json.data.map(br => `
                    <tr>
                        <td><strong>#${br.borrow_code}</strong></td>
                        <td>${br.reader_name}</td>
                        <td>${br.group_name}</td>
                        <td>${br.book_title} (${br.book_author})</td>
                        <td>${br.borrow_date} — ${br.return_date}</td>
                        <td><strong>${br.days} kun</strong></td>
                    </tr>
                `).join('');
            }
        } catch (err) {
            borrowingsTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:red;">XAMPP / MySQL ulanishini tekshiring!</td></tr>';
        }
    }

    // 6. Band qilish formasini PHP/MySQL ga yuborish
    borrowForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            readerName: document.getElementById('readerName').value,
            phone: document.getElementById('phone').value,
            groupName: document.getElementById('groupName').value,
            bookId: bookSelect.value,
            borrowDate: borrowDateInput.value,
            returnDate: returnDateInput.value
        };

        try {
            const response = await fetch('api.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (result.status === 'success') {
                const br = result.borrowing;
                borrowResult.innerHTML = `
                    <h4>✅ ${result.message}</h4>
                    <p><strong>Buyurtma kodi:</strong> #${br.borrow_code}</p>
                    <p><strong>O‘quvchi:</strong> ${br.reader_name} (${br.group_name})</p>
                    <p><strong>Kitob:</strong> ${br.book_title} — ${br.book_author}</p>
                    <p><strong>Sana:</strong> ${br.borrow_date} dan ${br.return_date} gacha (${br.days} kun)</p>
                `;
                borrowResult.classList.remove('hidden');
                borrowForm.reset();
                borrowDateInput.value = today.toISOString().split('T')[0];
                returnDateInput.value = twoWeeksLater.toISOString().split('T')[0];
                calculateDays();
                loadBooks();
                loadBorrowings();
            } else {
                alert('Xatolik: ' + result.message);
            }
        } catch (err) {
            alert("Server bilan aloqa o'rnatilmadi. XAMPP da Apache va MySQL yoqilganligini tekshiring.");
        }
    });

    // Dastlabki yuklash
    loadBooks();
    loadBorrowings();
});
