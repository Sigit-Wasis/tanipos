const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET: Mengambil seluruh data pembelian
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.purchase_id,
                p.purchase_date,
                p.total_amount,
                p.status,
                s.name AS supplier_name,
                u.name AS employee_name
            FROM purchases p
            JOIN suppliers s
                ON p.supplier_id = s.supplier_id
            JOIN users u
                ON p.user_id = u.user_id
            ORDER BY p.purchase_date DESC
        `);

        res.json({
            message: 'Data pembelian berhasil diambil',
            data: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data pembelian'
        });
    }
});


// POST: Menambahkan transaksi pembelian
router.post('/', async (req, res) => {
    const client = await pool.connect();

    try {
        const { supplier_id, user_id, items } = req.body;

        // Validasi data utama
        if (!supplier_id || !user_id || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'Supplier, user, dan daftar tembakau wajib diisi'
            });
        }

        // Validasi setiap item
        for (const item of items) {
            if (
                !item.tobacco_id ||
                !Number.isFinite(Number(item.quantity)) ||
                Number(item.quantity) <= 0 ||
                !Number.isFinite(Number(item.unit_price)) ||
                Number(item.unit_price) < 0
            ) {
                return res.status(400).json({
                    message: 'Data tembakau, jumlah, atau harga tidak valid'
                });
            }
        }

        await client.query('BEGIN');

        // Periksa supplier aktif
        const supplier = await client.query(
            `SELECT supplier_id
             FROM suppliers
             WHERE supplier_id = $1
             AND is_active = TRUE`,
            [supplier_id]
        );

        if (supplier.rows.length === 0) {
            throw new Error('Supplier tidak ditemukan atau nonaktif');
        }

        // Periksa user
        const user = await client.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1`,
            [user_id]
        );

        if (user.rows.length === 0) {
            throw new Error('User tidak ditemukan');
        }

        // Buat transaksi utama
        const purchase = await client.query(
            `INSERT INTO purchases
             (supplier_id, user_id, purchase_date, total_amount, status)
             VALUES ($1, $2, CURRENT_DATE, 0, 'completed')
             RETURNING *`,
            [supplier_id, user_id]
        );

        const purchaseId = purchase.rows[0].purchase_id;

        // Proses setiap tembakau yang dibeli
        for (const item of items) {

            // Pastikan tembakau aktif dan stok tersedia
            const tobacco = await client.query(
                `SELECT tobacco_id
                 FROM tobaccos
                 WHERE tobacco_id = $1
                 AND is_active = TRUE`,
                [item.tobacco_id]
            );

            if (tobacco.rows.length === 0) {
                throw new Error(
                    `Tembakau ID ${item.tobacco_id} tidak ditemukan atau nonaktif`
                );
            }

            // Kunci baris stok selama transaksi berlangsung
            const stock = await client.query(
                `SELECT stock_id
                 FROM stocks
                 WHERE tobacco_id = $1
                 FOR UPDATE`,
                [item.tobacco_id]
            );

            if (stock.rows.length === 0) {
                throw new Error(
                    `Data stok tembakau ID ${item.tobacco_id} tidak ditemukan`
                );
            }

            // Simpan rincian pembelian
            const detail = await client.query(
                `INSERT INTO purchase_details
                 (purchase_id, tobacco_id, quantity, unit_price)
                 VALUES ($1, $2, $3, $4)
                 RETURNING *`,
                [
                    purchaseId,
                    item.tobacco_id,
                    item.quantity,
                    item.unit_price
                ]
            );

            const detailId = detail.rows[0].detail_id;

            // Tambahkan stok
            await client.query(
                `UPDATE stocks
                 SET quantity = quantity + $1
                 WHERE tobacco_id = $2`,
                [item.quantity, item.tobacco_id]
            );

            // Catat pergerakan stok masuk
            await client.query(
                `INSERT INTO stock_movements
                 (tobacco_id, movement_type, quantity, purchase_detail_id)
                 VALUES ($1, 'in', $2, $3)`,
                [item.tobacco_id, item.quantity, detailId]
            );
        }

        // Hitung total pembelian dari seluruh detail
        const total = await client.query(
            `UPDATE purchases
             SET total_amount = (
                 SELECT COALESCE(SUM(quantity * unit_price), 0)
                 FROM purchase_details
                 WHERE purchase_id = $1
             )
             WHERE purchase_id = $1
             RETURNING *`,
            [purchaseId]
        );

        await client.query('COMMIT');

        res.status(201).json({
            message: 'Transaksi pembelian berhasil ditambahkan',
            data: total.rows[0]
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error(error.message);

        res.status(400).json({
            message: error.message || 'Gagal menambahkan pembelian'
        });

    } finally {
        client.release();
    }
});

// GET: Mengambil detail transaksi pembelian berdasarkan ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Ambil informasi utama pembelian
        const purchase = await pool.query(`
            SELECT
                p.purchase_id,
                p.purchase_date,
                p.total_amount,
                p.status,
                s.name AS supplier_name,
                u.name AS employee_name
            FROM purchases p
            JOIN suppliers s
                ON p.supplier_id = s.supplier_id
            JOIN users u
                ON p.user_id = u.user_id
            WHERE p.purchase_id = $1
        `, [id]);

        // Periksa apakah pembelian ditemukan
        if (purchase.rows.length === 0) {
            return res.status(404).json({
                message: 'Transaksi pembelian tidak ditemukan'
            });
        }

        // Ambil rincian tembakau yang dibeli
        const details = await pool.query(`
            SELECT
                pd.detail_id,
                pd.tobacco_id,
                t.name AS tobacco_name,
                pd.quantity,
                pd.unit_price,
                (pd.quantity * pd.unit_price) AS subtotal
            FROM purchase_details pd
            JOIN tobaccos t
                ON pd.tobacco_id = t.tobacco_id
            WHERE pd.purchase_id = $1
            ORDER BY pd.detail_id
        `, [id]);

        res.json({
            message: 'Detail pembelian berhasil diambil',
            data: {
                ...purchase.rows[0],
                items: details.rows
            }
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil detail pembelian'
        });
    }
});

// PATCH: Membatalkan transaksi pembelian
router.patch('/:id/cancel', async (req, res) => {
    let client;

    try {
        client = await pool.connect();

        const { id } = req.params;
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({
                message: 'User ID wajib diisi'
            });
        }

        await client.query('BEGIN');

        // Periksa transaksi pembelian
        const purchase = await client.query(
            `SELECT *
             FROM purchases
             WHERE purchase_id = $1
             FOR UPDATE`,
            [id]
        );

        if (purchase.rows.length === 0) {
            throw new Error('Transaksi pembelian tidak ditemukan');
        }

        if (purchase.rows[0].status === 'cancelled') {
            throw new Error('Transaksi pembelian sudah dibatalkan');
        }

        // Periksa pengguna yang membatalkan
        const user = await client.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1`,
            [user_id]
        );

        if (user.rows.length === 0) {
            throw new Error('User tidak ditemukan');
        }

        // Ambil seluruh detail pembelian
        const details = await client.query(
            `SELECT detail_id, tobacco_id, quantity
             FROM purchase_details
             WHERE purchase_id = $1`,
            [id]
        );

        // Kurangi stok dan catat stok keluar
        for (const item of details.rows) {

            const stock = await client.query(
                `SELECT quantity
                 FROM stocks
                 WHERE tobacco_id = $1
                 FOR UPDATE`,
                [item.tobacco_id]
            );

            if (
                stock.rows.length === 0 ||
                Number(stock.rows[0].quantity) < Number(item.quantity)
            ) {
                throw new Error(
                    'Stok tidak mencukupi untuk membatalkan pembelian'
                );
            }

            await client.query(
                `UPDATE stocks
                 SET quantity = quantity - $1
                 WHERE tobacco_id = $2`,
                [item.quantity, item.tobacco_id]
            );

            await client.query(
                `INSERT INTO stock_movements
                 (tobacco_id, movement_type, quantity, purchase_detail_id)
                 VALUES ($1, 'out', $2, $3)`,
                [item.tobacco_id, item.quantity, item.detail_id]
            );
        }

        // Ubah status pembelian
        const cancelled = await client.query(
            `UPDATE purchases
             SET status = 'cancelled',
                 cancelled_at = CURRENT_TIMESTAMP,
                 cancelled_by = $1
             WHERE purchase_id = $2
             RETURNING *`,
            [user_id, id]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Transaksi pembelian berhasil dibatalkan',
            data: cancelled.rows[0]
        });

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }

        console.error(error.message);

        res.status(400).json({
            message: error.message
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

module.exports = router;