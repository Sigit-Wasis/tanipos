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

module.exports = router;