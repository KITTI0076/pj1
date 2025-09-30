import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';

export default function ProjectForm() {
  const location = useLocation();
  const [projectName, setProjectName] = useState('');
  const [budgetYear, setBudgetYear] = useState('');
  const [filename, setFilename] = useState(null);

  useEffect(() => {
    if (location.state && location.state.fileData) {
      try {
        const data = JSON.parse(location.state.fileData);
        setProjectName(data.projectName || '');
        setBudgetYear(data.budgetYear || '');
        setFilename(data.filename || null); // เก็บ filename เดิม
      } catch {}
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!filename) {
      alert('ไม่สามารถแก้ไขได้: ไม่พบชื่อไฟล์เดิม');
      return;
    }
    const payload = { projectName, budgetYear };

    try {
      await axios.put(`http://localhost:5000/api/projects/${encodeURIComponent(filename)}`, payload);
      alert('แก้ไขข้อมูลสำเร็จ');
      // ...redirect หรือรีเฟรช...
    } catch (err) {
      alert('เกิดข้อผิดพลาด กรุณาลองใหม่');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="ชื่อโครงการ" />
      <input value={budgetYear} onChange={e => setBudgetYear(e.target.value)} placeholder="ปีงบประมาณ" />
      <button type="submit" disabled={!filename}>บันทึกการแก้ไข</button>
    </form>
  );
}