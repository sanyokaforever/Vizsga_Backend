const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors());
app.use(express.json());
//admin jelsz: FaszVeres1.2.3
//a jelszó nem lett túlzásba véve majd később megváltoztatom hisz még ez csak demo
const pool = mysql.createPool({
    host: '127.0.0.1', // változtatás kell majd saját tesztelésre (Ez a Sanyi Docker kusztom link)
    port: 3306,        // ha a Docker más portra van mappelve, írd át!
    user: 'root',
    password: 'titkos_root_jelszo', // változtatásra szorul hisz ez megint Sanyi kusztom
    database: 'backend',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; //email regex validáció

function belepve(token) {       //belépés ellenőrzés és token generálás
}
function admin(token, belepve) {        //admin ellenőrzés
}
//elérési út http://localhost:9000/games
app.get('/games', async (req, res) => {         //a játékok elérési útja frontendhez
    try {
        const [rows] = await pool.execute('SELECT * FROM games');
        return res.status(200).json({ message: rows });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});
//elérési út http://localhost:9000/regisztracio
app.post('/regisztracio', async (req, res) => {    //regisztráció, adatok feltöltése az adatbázisba
    try {
        const { nev, email, jelszo } = req.body ?? {};

        if (typeof nev !== 'string' || typeof email !== 'string' || typeof jelszo !== 'string' ||!nev.trim() || !email.trim() || !jelszo.trim()) //jelszó,email és név validációja
        {
            return res.status(400).json({ error: 'Minden mező kitöltése kötelező.' });
        }

        const tisztaNev = nev.trim();
        const tisztaEmail = email.trim().toLowerCase();

        if (tisztaNev.length > 100) { 
            return res.status(400).json({ error: 'A név legfeljebb 100 karakter lehet.' }); //név hossz validáció
        }
        if (tisztaEmail.length > 190) {
            return res.status(400).json({ error: 'Az email legfeljebb 190 karakter lehet.' }); //email hossz validáció
        }
        if (!EMAIL_REGEX.test(tisztaEmail)) {
            return res.status(400).json({ error: 'Érvénytelen email formátum.' }); //email validáció
        }
        if (jelszo.length < 8) {
            return res.status(400).json({ error: 'A jelszó legalább 8 karakter legyen.' }); //minimum jelszó hossz validáció
        }

        const titkositott = await bcrypt.hash(jelszo, 10);//jelszó titkosítás
        const sql = 'INSERT INTO felhasznalok (felh_nev, email, jelsz, admin, tiltva) VALUES (?, ?, ?, 0, 0)';//SQL feltöltési út
        await pool.execute(sql, [tisztaNev, tisztaEmail, titkositott]);//SQL feltöltés

        return res.status(201).json({ message: 'Siker :)' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Ez az email már foglalt.' });
        }
        return res.status(500).json({ error: error.message });
    }
});
//elérési út http://localhost:9000/bejelentkezes
app.post('/bejelentkezes', async (req,res) => {     //bejelentkezés session token generálásával és admin ellenőrzés
    
})
const port = 9000; // ez is változhat
app.listen(port, 'localhost', () => {
    console.log('A szerver fut itt:', `http://localhost:${port}`);//szerver elérési út
});
//alurírott sanyoka
//trademark @sanyokaforever