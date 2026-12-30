const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET: Mengambil seluruh transaksi penjualan
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                s.sale_id,
                s.sale_date,
                s.total_amount,
                s.status,
                c.name AS customer_name,
                u.name AS user_name
             FROM sales s
             LEFT JOIN customers c
                ON s.customer_id = c.customer_id
             JOIN users u
                ON s.user_id = u.user_id
             ORDER BY s.sale_id DESC`
        );

        res.json({
            message: 'Data penjualan berhasil diambil',
            data: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data penjualan'
        });
    }
});

// POST: Menambahkan transaksi penjualan
router.post('/', async (req, res) => {
    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();

        const { user_id, customer_id, items } = req.body;

        // Validasi data transaksi
        if (!user_id || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: 'User ID dan daftar barang wajib diisi'
            });
        }

        await client.query('BEGIN');
        transactionStarted = true;

        // Periksa pengguna
        const user = await client.query(
            `SELECT user_id
             FROM users
             WHERE user_id = $1`,
            [user_id]
        );

        if (user.rows.length === 0) {
            throw new Error('User tidak ditemukan');
        }

        // Periksa pelanggan jika dipilih
        if (customer_id) {
            const customer = await client.query(
                `SELECT customer_id
                 FROM customers
                 WHERE customer_id = $1
                 AND is_active = TRUE`,
                [customer_id]
            );

            if (customer.rows.length === 0) {
                throw new Error('Pelanggan tidak ditemukan atau tidak aktif');
            }
        }

        // Menyiapkan daftar barang yang akan dijual
        const saleItems = [];

        for (const item of items) {
            const { tobacco_id, quantity } = item;

            if (
                !tobacco_id ||
                !Number.isFinite(Number(quantity)) ||
                Number(quantity) <= 0
            ) {
                throw new Error('Data barang atau jumlah tidak valid');
            }

            // Periksa tembakau
            const tobacco = await client.query(
                `SELECT tobacco_id, name
                 FROM tobaccos
                 WHERE tobacco_id = $1
                 AND is_active = TRUE`,
                [tobacco_id]
            );

            if (tobacco.rows.length === 0) {
                throw new Error('Tembakau tidak ditemukan atau tidak aktif');
            }

            // Ambil harga jual yang sedang berlaku
            const price = await client.query(
                `SELECT selling_price
                 FROM tobacco_prices
                 WHERE tobacco_id = $1
                 AND effective_from <= CURRENT_TIMESTAMP
                 AND (
                     effective_to IS NULL
                     OR effective_to > CURRENT_TIMESTAMP
                 )
                 ORDER BY effective_from DESC
                 LIMIT 1`,
                [tobacco_id]
            );

            if (price.rows.length === 0) {
                throw new Error(
                    `Harga jual ${tobacco.rows[0].name} belum tersedia`
                );
            }

            saleItems.push({
                tobacco_id,
                quantity: Number(quantity),
                unit_price: Number(price.rows[0].selling_price)
            });
        }

        // Membuat transaksi penjualan
        const sale = await client.query(
            `INSERT INTO sales (
                customer_id,
                user_id,
                total_amount
            )
            VALUES ($1, $2, 0)
            RETURNING *`,
            [customer_id || null, user_id]
        );

        const saleId = sale.rows[0].sale_id;

        // Memproses detail penjualan
        let totalAmount = 0;

        for (const item of saleItems) {
            const { tobacco_id, quantity, unit_price } = item;

            // Periksa dan kunci stok
            const stock = await client.query(
                `SELECT quantity
                 FROM stocks
                 WHERE tobacco_id = $1
                 FOR UPDATE`,
                [tobacco_id]
            );

            if (stock.rows.length === 0) {
                throw new Error('Data stok tidak ditemukan');
            }

            if (Number(stock.rows[0].quantity) < quantity) {
                throw new Error('Stok tembakau tidak mencukupi');
            }

            // Menyimpan detail penjualan
            const detail = await client.query(
                `INSERT INTO sale_details (
                    sale_id,
                    tobacco_id,
                    quantity,
                    unit_price
                )
                VALUES ($1, $2, $3, $4)
                RETURNING detail_id`,
                [saleId, tobacco_id, quantity, unit_price]
            );

            const detailId = detail.rows[0].detail_id;

            // Mengurangi stok tembakau
            await client.query(
                `UPDATE stocks
                 SET quantity = quantity - $1
                 WHERE tobacco_id = $2`,
                [quantity, tobacco_id]
            );

            // Mencatat pergerakan stok keluar
            await client.query(
                `INSERT INTO stock_movements (
                    tobacco_id,
                    movement_type,
                    quantity,
                    sale_detail_id
                )
                VALUES ($1, 'out', $2, $3)`,
                [tobacco_id, quantity, detailId]
            );

            // Menghitung subtotal barang
            totalAmount += quantity * unit_price;
        }

        // Menyimpan total transaksi
        const updatedSale = await client.query(
            `UPDATE sales
             SET total_amount = $1
             WHERE sale_id = $2
             RETURNING *`,
            [totalAmount, saleId]
        );

        // Menyelesaikan transaksi database
        await client.query('COMMIT');
        transactionStarted = false;

        res.status(201).json({
            message: 'Transaksi penjualan berhasil ditambahkan',
            data: updatedSale.rows[0]
        });

    } catch (error) {
        if (client && transactionStarted) {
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