const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET: Mengambil seluruh data customer aktif
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                customer_id,
                name,
                phone,
                address,
                is_active
            FROM customers
            WHERE is_active = TRUE
            ORDER BY customer_id ASC
        `);

        res.json({
            message: 'Data customer berhasil diambil',
            data: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data customer'
        });
    }
});

// POST: Menambahkan customer baru
router.post('/', async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        // Validasi input
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Nama customer wajib diisi'
            });
        }

        const result = await pool.query(
            `INSERT INTO customers (name, phone, address)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name.trim(), phone || null, address || null]
        );

        res.status(201).json({
            message: 'Customer berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal menambahkan customer'
        });
    }
});

// PUT: Mengubah data customer
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, address } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Nama customer wajib diisi'
            });
        }

        const result = await pool.query(
            `UPDATE customers
             SET name = $1,
                 phone = $2,
                 address = $3
             WHERE customer_id = $4
             AND is_active = TRUE
             RETURNING *`,
            [name.trim(), phone || null, address || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer tidak ditemukan atau sudah nonaktif'
            });
        }

        res.json({
            message: 'Data customer berhasil diperbarui',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal memperbarui data customer'
        });
    }
});

// DELETE: Menonaktifkan customer
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE customers
             SET is_active = FALSE
             WHERE customer_id = $1
             AND is_active = TRUE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer tidak ditemukan atau sudah nonaktif'
            });
        }

        res.json({
            message: 'Customer berhasil dinonaktifkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal menonaktifkan customer'
        });
    }
});

// PATCH: Mengaktifkan kembali customer
router.patch('/:id/restore', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE customers
             SET is_active = TRUE
             WHERE customer_id = $1
             AND is_active = FALSE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Customer tidak ditemukan atau sudah aktif'
            });
        }

        res.json({
            message: 'Customer berhasil diaktifkan kembali',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal mengaktifkan kembali customer'
        });
    }
});

module.exports = router;