import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import axios from 'axios';

const app = express();
app.use(express.json());
app.use(cors());

// ตั้งค่าตาม phpMyAdmin ของคุณ
const pool = mysql.createPool({
  host: "localhost",
  user: "root", // เปลี่ยนถ้ามี user อื่น
  password: "", // ใส่รหัสผ่านถ้ามี
  database: "projectdb", // ชื่อฐานข้อมูล
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Route: บันทึก Project ใหม่
app.post('/api/projects', async (req, res) => {
  try {
    const { name, description } = req.body;
    const [result] = await pool.query(
      'INSERT INTO projects (name, description) VALUES (?, ?)',
      [name, description]
    );
    res.json({ success: true, projectId: result.insertId });
  } catch (error) {
    console.error('Error inserting project:', error);
    res.status(500).json({ error: 'An error occurred while saving project.' });
  }
});

// Route: ดึง Project ทั้งหมด
app.get('/api/projects', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM projects');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'An error occurred while fetching projects.' });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

  // Example of using axios to post data
  const postData = async () => {
    const data = { name: "My First Project", description: "Test project" };
    try {
      const res = await axios.post("http://localhost:3001/api/projects", data);
      console.log('Project created:', res.data);
    } catch (error) {
      console.error('Error posting data:', error);
    }
  };

  postData();
});

export default pool;
