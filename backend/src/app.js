
const express = require('express');
const cors = require('cors');

const app = express();

// Import routes
const tobaccoRoutes = require('./routes/tobaccoRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const customerRoutes = require('./routes/customerRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const salesRoutes = require('./routes/salesRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Halaman utama API
app.get('/', (req, res) => {
    res.json({
        message: 'API Sistem Manajemen Transaksi Tembakau',
        status: 'Backend berjalan'
    });
});

// Route data tembakau
app.use('/api/tobaccos', tobaccoRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/sales', salesRoutes);

module.exports = app;
