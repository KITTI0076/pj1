import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';

const userType = localStorage.getItem("userType");

export default function FileList() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [budgetYearSearch, setBudgetYearSearch] = useState('');
  const [filesData, setFilesData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchFiles = () => {
    setIsLoading(true);
    fetch('http://localhost:5000/api/projects')
      .then(res => res.json())
      .then(data => {
        const filesObj = {};
        data.forEach(project => {
          filesObj[project.filename] = JSON.stringify(project);
        });
        setFilesData(filesObj);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const fileInfos = Object.keys(filesData).map((filename) => {
    let budgetYear = "-";
    let projectName = filename;
    try {
      const obj = JSON.parse(filesData[filename]);
      budgetYear = obj.budgetYear || "-";
      projectName = obj.projectName || filename;
    } catch {}
    return { filename, projectName, budgetYear };
  });

  const filteredFileInfos = fileInfos.filter(info => {
    const nameMatch = info.projectName.toLowerCase().includes(search.toLowerCase());
    const yearMatch = budgetYearSearch ? info.budgetYear.includes(budgetYearSearch) : true;
    return nameMatch && yearMatch;
  });

  const handleDelete = async (filename) => {
    if (!window.confirm("ยืนยันการลบไฟล์นี้?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/projects/${encodeURIComponent(filename)}`);
      setFilesData(prev => {
        const newData = { ...prev };
        delete newData[filename];
        return newData;
      });
      alert("ลบข้อมูลสำเร็จ");
    } catch (err) {
      console.error("Error deleting file:", err);
      if (err.response && err.response.status === 404) {
        alert("ไม่พบไฟล์นี้ในระบบ (404 Not Found)");
      } else {
        alert("ลบข้อมูลไม่สำเร็จ กรุณาลองใหม่หรือแจ้งผู้ดูแลระบบ");
      }
    }
  };

  const loginUser = localStorage.getItem('loginUser') || 'ผู้ใช้ไม่ระบุ';

  const handleGuestLogin = () => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('loginUser', 'guest');
    localStorage.setItem('userType', 'guest');
    navigate('/files');
    setMenuOpen(false);
  };

  const handleLoginOrLogout = () => {
    if (location.pathname === '/user') {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('loginUser');
      localStorage.removeItem('userType');
      navigate('/login');
    } else {
      navigate('/login');
    }
    setMenuOpen(false);
  };

  const handleAddFile = () => navigate("/", { state: null });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Segoe UI, Roboto, sans-serif' }}>
      {/* Sidebar */}
      <aside style={sidebarStyle}>
        <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>เมนูหลัก</h2>

        {/* ปุ่ม + เพิ่มข้อมูลโครงการ (ย้ายกลับมาไว้ที่ Sidebar ตำแหน่งเดิม) */}
        {userType !== "guest" && (
          <button
            onClick={handleAddFile}
            style={{
              ...sidebarButtonStyle,
              background: '#4caf50', // สีเขียว
              color: '#fff'
            }}
          >
            + เพิ่มข้อมูลโครงการ
          </button>
        )}

        <button onClick={() => navigate('/map-records')} style={{ ...sidebarButtonStyle, background: '#e53935' }}>
          พื้นที่ดำเนินโครงการ
        </button>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '20px 32px', background: '#f4f6f9' }}>
        {/* Header */}
        <header style={headerStyle}>
          <h1 style={{ fontSize: '24px', marginBottom: '6px' }}>
            ระบบจัดการฐานข้อมูลโครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏเลย
          </h1>
          <p style={{ fontSize: '16px' }}>กรณีศึกษา: คณะวิทยาศาสตร์และเทคโนโลยี</p>
        </header>

        {/* Top Right Menu */}
        <div style={{ position: 'absolute', top: '12px', right: '20px' }} ref={menuRef}>
          <button onClick={() => setMenuOpen(!menuOpen)} style={buttonStyle}>☰</button>
          {menuOpen && (
            <div style={menuDropdownStyle}>
              <div style={{ marginBottom: '12px', fontWeight: 'bold', color: '#1976d2' }}>
                👤 {loginUser} {userType === 'guest' && '(ผู้เข้าใช้ทั่วไป)'}
              </div>

              {/* ปุ่มแก้ไขบัญชี แสดงเฉพาะ staff เท่านั้น */}
              {userType === 'staff' && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/edit-account');
                  }}
                  style={menuButtonStyle}
                >
                  ⚙️ แก้ไขบัญชี
                </button>
              )}

              {userType !== 'guest' && (
                <button onClick={handleGuestLogin} style={menuButtonStyle}>👤 เข้าสู่ระบบผู้เข้าใช้ทั่วไป</button>
              )}

              <button onClick={handleLoginOrLogout} style={menuButtonStyle}>
                {location.pathname === '/user' ? '🚪 ออกจากระบบ' : '🔑 เข้าสู่ระบบ'}
              </button>

              <button onClick={() => setMenuOpen(false)} style={{ ...menuButtonStyle, background: '#eee', color: '#333' }}>✖ ปิดเมนู</button>
            </div>
          )}
        </div>

        {/* Search Section */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '20px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="🔍 ค้นหาชื่อโครงการ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={searchInputStyle}
          />
          <input
            type="text"
            placeholder="ปีงบประมาณ เช่น 2567"
            value={budgetYearSearch}
            onChange={(e) => setBudgetYearSearch(e.target.value)}
            style={budgetInputStyle}
          />
        </div>

        {/* Table Section */}
        <div style={{ background: '#fff', padding: '16px', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: '#1976d2' }}>กำลังโหลดข้อมูล...</div>
          ) : filteredFileInfos.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#777' }}>ไม่พบไฟล์ที่ตรงกับคำค้นหา</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px' }}>
              <thead>
                <tr style={{ background: '#1976d2', color: '#fff' }}>
                  <th style={thStyle}>ลำดับ</th>
                  <th style={thStyle}>ชื่อไฟล์</th>
                  <th style={thStyle}>ปีงบประมาณ</th>
                  <th style={thStyle}>เนื้อหา</th>
                  {userType === 'admin' && <th style={thStyle}>การดำเนินการ</th>}
                </tr>
              </thead>
              <tbody>
                {filteredFileInfos.map((info, idx) => {
                  let content = filesData[info.filename];
                  try {
                    const obj = JSON.parse(content);
                    content = obj.projectName || JSON.stringify(obj);
                  } catch {
                    content = content.slice(0, 100);
                  }

                  return (
                    <tr key={info.filename} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={tdStyle}>{idx + 1}</td>
                      <td style={{ ...tdStyle, color: '#1976d2', cursor: 'pointer' }} onClick={() => navigate(`/files/${encodeURIComponent(info.filename)}`)}>
                        {info.projectName}
                      </td>
                      <td style={tdStyle}>{info.budgetYear}</td>
                      <td style={tdStyle}>{content}</td>
                      {/* เฉพาะ admin และ staff เท่านั้นที่เห็นปุ่มแก้ไข/ลบ */}
                      {(userType === 'admin' || userType === 'staff') && (
                        <td style={{ ...tdStyle, textAlign: 'center' }}>
                          <button
                            style={actionButtonStyle}
                            onClick={() => navigate('/', { state: { fileData: filesData[info.filename] } })}
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            style={{ ...actionButtonStyle, background: '#e53935', color: '#fff' }}
                            onClick={() => handleDelete(info.filename)}
                          >
                            🗑️ ลบ
                          </button>
                        </td>
                      )}

                      {/* ถ้าเป็น userType อื่น (เช่น guest, manager) ไม่แสดงปุ่มนี้ */}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

/* === Styles === */
const sidebarStyle = {
  width: '240px',
  background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
  color: '#fff',
  padding: '24px 16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  boxShadow: '2px 0 6px rgba(0,0,0,0.1)'
};

const sidebarButtonStyle = {
  width: '100%',
  padding: '12px',
  border: 'none',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '15px',
  marginBottom: '12px',
  cursor: 'pointer',
  textAlign: 'left'
};

const headerStyle = {
  background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
  color: '#fff',
  padding: '16px',
  borderRadius: '8px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
  marginBottom: '20px'
};

const buttonStyle = {
  background: '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  padding: '8px 16px',
  cursor: 'pointer'
};

const menuDropdownStyle = {
  position: 'absolute',
  right: 0,
  marginTop: '8px',
  background: '#fff',
  borderRadius: '10px',
  boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
  padding: '12px',
  minWidth: '220px'
};

const menuButtonStyle = {
  width: '100%',
  padding: '8px 10px',
  fontSize: '14px',
  borderRadius: '6px',
  border: 'none',
  cursor: 'pointer',
  marginBottom: '8px',
  background: '#1976d2',
  color: '#fff'
};

const actionButtonStyle = {
  padding: '6px 10px',
  margin: '0 4px',
  borderRadius: '6px',
  border: 'none',
  cursor: 'pointer',
  background: '#ffb300',
  color: '#000'
};

const thStyle = { padding: '10px', textAlign: 'center' };
const tdStyle = { padding: '10px', borderBottom: '1px solid #eee' };

const searchInputStyle = {
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid #ccc',
  flex: '1',
  minWidth: '240px'
};

const budgetInputStyle = {
  padding: '10px 14px',
  borderRadius: '8px',
  border: '1px solid #ccc',
  minWidth: '160px'
};
