const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET: Mengambil seluruh data supplier aktif
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                supplier_id,
                name,
                phone,
                address,
                is_active
            FROM suppliers
            WHERE is_active = TRUE
            ORDER BY supplier_id ASC
        `);

        res.json({
            message: 'Data supplier berhasil diambil',
            data: result.rows
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengambil data supplier'
        });
    }
});

// POST: Menambahkan supplier baru
router.post('/', async (req, res) => {
    try {
        const { name, phone, address } = req.body;

        // Validasi input
        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Nama supplier wajib diisi'
            });
        }

        // Simpan data supplier
        const result = await pool.query(
            `INSERT INTO suppliers (name, phone, address)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [
                name.trim(),
                phone || null,
                address || null
            ]
        );

        res.status(201).json({
            message: 'Supplier berhasil ditambahkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menambahkan supplier'
        });
    }
});

// PUT: Mengubah data supplier
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, address } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Nama supplier wajib diisi'
            });
        }

        const result = await pool.query(
            `UPDATE suppliers
             SET name = $1,
                 phone = $2,
                 address = $3
             WHERE supplier_id = $4
             AND is_active = TRUE
             RETURNING *`,
            [name.trim(), phone || null, address || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Supplier tidak ditemukan atau sudah nonaktif'
            });
        }

        res.json({
            message: 'Data supplier berhasil diperbarui',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal memperbarui data supplier'
        });
    }
});

// DELETE: Menonaktifkan supplier
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE suppliers
             SET is_active = FALSE
             WHERE supplier_id = $1
             AND is_active = TRUE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Supplier tidak ditemukan atau sudah nonaktif'
            });
        }

        res.json({
            message: 'Supplier berhasil dinonaktifkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menonaktifkan supplier'
        });
    }
});

// PATCH: Mengaktifkan kembali supplier
router.patch('/:id/restore', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE suppliers
             SET is_active = TRUE
             WHERE supplier_id = $1
             AND is_active = FALSE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Supplier tidak ditemukan atau sudah aktif'
            });
        }

        res.json({
            message: 'Supplier berhasil diaktifkan kembali',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengaktifkan kembali supplier'
        });
    }
});

module.exports = router;