
const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET: Mengambil seluruh jenis tembakau
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                t.tobacco_id,
                t.name,
                t.description,
                t.unit,
                t.is_active,
                COALESCE(s.quantity, 0) AS stock
            FROM tobaccos t
            LEFT JOIN stocks s
                ON t.tobacco_id = s.tobacco_id
            WHERE t.is_active = TRUE
            ORDER BY t.tobacco_id ASC
        `);

        res.json({
            message: 'Data tembakau berhasil diambil',
            data: result.rows
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            message: 'Gagal mengambil data tembakau'
        });
    }
});

// POST: Menambahkan jenis tembakau
router.post('/', async (req, res) => {
    try {
        const { name, description, unit } = req.body;

        // Validasi input
        if (!name || !unit) {
            return res.status(400).json({
                message: 'Nama tembakau dan satuan wajib diisi'
            });
        }

        // Simpan data ke database
        const result = await pool.query(
            `INSERT INTO tobaccos (name, description, unit)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name.trim(), description || null, unit.trim()]
        );

        // Buat stok awal sebesar 0
        const tobacco = result.rows[0];

        await pool.query(
            `INSERT INTO stocks (tobacco_id, quantity)
             VALUES ($1, 0)`,
            [tobacco.tobacco_id]
        );

        res.status(201).json({
            message: 'Jenis tembakau berhasil ditambahkan',
            data: {
                ...tobacco,
                stock: 0
            }
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menambahkan jenis tembakau'
        });
    }
});

// PUT: Mengubah data jenis tembakau
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, unit } = req.body;

        // Validasi input
        if (!name || !unit) {
            return res.status(400).json({
                message: 'Nama tembakau dan satuan wajib diisi'
            });
        }

        // Perbarui data tembakau
        const result = await pool.query(
            `UPDATE tobaccos
             SET name = $1,
                 description = $2,
                 unit = $3
             WHERE tobacco_id = $4
             RETURNING *`,
            [name.trim(), description || null, unit.trim(), id]
        );

        // Jika data tidak ditemukan
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Data tembakau tidak ditemukan'
            });
        }

        res.json({
            message: 'Data tembakau berhasil diperbarui',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal memperbarui data tembakau'
        });
    }
});

// DELETE: Menonaktifkan jenis tembakau
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE tobaccos
             SET is_active = FALSE
             WHERE tobacco_id = $1
             AND is_active = TRUE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Data tembakau tidak ditemukan atau sudah nonaktif'
            });
        }

        res.json({
            message: 'Jenis tembakau berhasil dinonaktifkan',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal menonaktifkan jenis tembakau'
        });
    }
});

// PATCH: Mengaktifkan kembali jenis tembakau
router.patch('/:id/restore', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `UPDATE tobaccos
             SET is_active = TRUE
             WHERE tobacco_id = $1
             AND is_active = FALSE
             RETURNING *`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Data tembakau tidak ditemukan atau sudah aktif'
            });
        }

        res.json({
            message: 'Jenis tembakau berhasil diaktifkan kembali',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            message: 'Gagal mengaktifkan kembali jenis tembakau'
        });
    }
});

module.exports = router;
