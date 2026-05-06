const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'tu_base_de_datos'
});

db.connect(err => {
    if (err) throw err;
    console.log('MySQL conectado');
});

// Última lectura por sensor
app.get('/api/humedad/:sensorId', (req, res) => {
    const id = req.params.sensorId;

    const sql = `
        SELECT * FROM lecturas 
        WHERE sensor_id = ? 
        ORDER BY fecha DESC 
        LIMIT 1
    `;

    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json(result[0] || {});
    });
});

// Historial por sensor
app.get('/api/humedad/historial/:sensorId', (req, res) => {
    const id = req.params.sensorId;

    const sql = `
        SELECT valor FROM lecturas 
        WHERE sensor_id = ? 
        ORDER BY fecha DESC 
        LIMIT 10
    `;

    db.query(sql, [id], (err, result) => {
        if (err) return res.status(500).send(err);
        const valores = result.map(r => r.valor).reverse();
        res.json(valores);
    });
});

app.listen(3000, () => console.log('Servidor en puerto 3000'));