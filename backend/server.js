require('dotenv').config();

const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await pool.query('SELECT NOW()');

        app.listen(PORT, () => {
            console.log(`Server berjalan di http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Gagal menghubungkan database:', error.message);
        process.exit(1);
    }
};

startServer();