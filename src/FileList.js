import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function FileList() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [budgetYearSearch, setBudgetYearSearch] = useState(''); // เพิ่ม state สำหรับค้นหาปีงบประมาณ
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

  useEffect(() => {
    const storedFiles = JSON.parse(localStorage.getItem('files') || '{}');
    setFilesData(storedFiles);
    setIsLoading(false);
  }, []);

  // ดึงปีงบประมาณจากแต่ละไฟล์
  const fileNames = Object.keys(filesData);
  const fileInfos = fileNames.map((name) => {
    let budgetYear = "-";
    try {
      const obj = JSON.parse(filesData[name]);
      budgetYear = obj.budgetYear || "-";
    } catch {
      budgetYear = "-";
    }
    return { name, budgetYear };
  });

  // ฟิลเตอร์ชื่อไฟล์และปีงบประมาณ
  const filteredFileInfos = fileInfos.filter((info) => {
    const nameMatch = info.name.toLowerCase().includes(search.toLowerCase());
    const yearMatch = budgetYearSearch
      ? (info.budgetYear + "").includes(budgetYearSearch)
      : true;
    return nameMatch && yearMatch;
  });

  const handleDelete = (fileName) => {
    if (window.confirm(`ต้องการลบไฟล์ "${fileName}" หรือไม่?`)) {
      const updatedFiles = { ...filesData };
      delete updatedFiles[fileName];
      localStorage.setItem('files', JSON.stringify(updatedFiles));
      setFilesData(updatedFiles);
    }
  };

  const loginUser = localStorage.getItem('loginUser') || 'ผู้ใช้ไม่ระบุ';
  const userType = localStorage.getItem('userType') || '';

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

  return (
    <div
      style={{
        padding: '24px 16px',
        maxWidth: '1400px',
        margin: '0 auto',
        fontFamily: '"Segoe UI", "Roboto", sans-serif',
        background: '#f4f6f9',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Sidebar Blue Bar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: '240px',
          background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
          color: '#fff',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px 16px 16px 16px',
          zIndex: 1100,
          boxShadow: '2px 0 12px rgba(0,0,0,0.08)',
        }}
      >
        <h2 style={{
          fontSize: '22px',
          fontWeight: 'bold',
          marginBottom: '32px',
          lineHeight: 1.3,
          textShadow: '0 2px 8px #1976d2',
        }}>
          เมนูหลัก
        </h2>
        <button
          onClick={() => navigate('/')}
          style={{
            ...sidebarButtonStyle,
            background: '#4caf50',
            marginBottom: '16px',
          }}
        >
          + เพิ่มข้อมูลโครงการ
        </button>
        <button
          onClick={() => navigate('/user')}
          style={{
            ...sidebarButtonStyle,
            background: '#ff9800',
            marginBottom: '16px',
          }}
        >
          รายชื่อผู้ดำเนินโครงการ
        </button>
        <button
          onClick={() => navigate('/map-records')}
          style={{
            ...sidebarButtonStyle,
            background: '#ff0000ff',
            color: '#fff',
            marginBottom: '16px',
          }}
        >
          พื้นที่ดำเนินโครงการ
        </button>
      </div>

      {/* Header */}
      <header
        style={{
          width: '100%',
          background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
          color: '#fff',
          padding: '10px',
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '32px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          marginLeft: '260px',
        }}
      >
        <h1 style={{ fontSize: 'clamp(22px, 4vw, 28px)', marginBottom: '8px' }}>
          ระบบจัดการฐานข้อมูลโครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏเลย
        </h1>
        <p style={{ fontSize: '16px', opacity: 0.9 }}>
          กรณีศึกษา: คณะวิทยาศาสตร์และเทคโนโลยี
        </p>
      </header>

      {/* Menu Button */}
      <div style={{ position: 'fixed', top: '10px', right: '16px', zIndex: 1000 }} ref={menuRef}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={buttonStyle}
          aria-label="เปิด/ปิดเมนู"
        >
          ☰
        </button>
        {menuOpen && (
          <div
            style={{
              position: 'absolute',
              top: '48px',
              right: 0,
              background: '#fff',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              borderRadius: '10px',
              padding: '16px',
              minWidth: '260px',
              zIndex: 1000,
              animation: 'fadeIn 0.3s ease-in',
            }}
          >
            <div style={{ marginBottom: '12px', fontWeight: 600, fontSize: '16px', color: '#1976d2' }}>
              👤 {loginUser} {userType === 'guest' && '(ผู้เข้าใช้ทั่วไป)'}
            </div>
            {userType !== 'guest' && (
              <button onClick={handleGuestLogin} style={menuButtonStyle}>
                <span style={{ marginRight: '8px' }}>👤</span> เข้าสู่ระบบผู้เข้าใช้ทั่วไป
              </button>
            )}
            <button onClick={handleLoginOrLogout} style={menuButtonStyle}>
              <span style={{ marginRight: '8px' }}>
                {location.pathname === '/user' ? '🚪' : '🔑'}
              </span>
              {location.pathname === '/user' ? 'ออกจากระบบ' : 'เข้าสู่ระบบ'}
            </button>
            <button
              onClick={() => setMenuOpen(false)}
              style={{
                ...menuButtonStyle,
                background: '#e0e0e0',
                color: '#333',
              }}
            >
              <span style={{ marginRight: '8px' }}>✖</span> ปิดเมนู
            </button>
          </div>
        )}
      </div>

      {/* Search */}
      <div style={{ marginLeft: '260px', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="🔍 ค้นหาชื่อไฟล์..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '320px',
            padding: '12px 18px',
            fontSize: '16px',
            borderRadius: '12px',
            border: '1px solid #ccc',
            margin: '0 0 24px 0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            outline: 'none',
            display: 'block',
          }}
          aria-label="ค้นหาชื่อไฟล์"
        />
        <input
          type="text"
          placeholder="ค้นหาปีงบประมาณ เช่น 2567"
          value={budgetYearSearch}
          onChange={e => setBudgetYearSearch(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '180px',
            padding: '12px 18px',
            fontSize: '16px',
            borderRadius: '12px',
            border: '1px solid #ccc',
            margin: '0 0 24px 0',
            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            outline: 'none',
            display: 'block',
          }}
          aria-label="ค้นหาปีงบประมาณ"
        />
      </div>

      {/* File Table */}
      <div style={{ marginLeft: '260px' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '24px', color: '#1976d2', fontSize: '18px' }}>
            กำลังโหลดข้อมูล...
          </div>
        ) : filteredFileInfos.length === 0 ? (
          <p style={{ color: '#555', fontSize: '16px', textAlign: 'center', padding: '24px' }}>
            ไม่พบไฟล์ที่ตรงกับคำค้นหา
          </p>
        ) : (
          <div
            style={{
              overflowX: 'auto',
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 3px 10px rgba(0,0,0,0.1)',
              padding: '12px',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '15px',
                color: '#333',
              }}
            >
              <thead>
                <tr style={{ background: '#1976d2', color: '#fff' }}>
                  <th style={thStyle}>ลำดับ</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>ชื่อไฟล์</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>ปีงบประมาณ</th>
                  <th style={{ ...thStyle, textAlign: 'left' }}>เนื้อหา</th>
                  {userType === 'admin' && <th style={thStyle}>การดำเนินการ</th>}
                </tr>
              </thead>
              <tbody>
                {filteredFileInfos.map((info, idx) => {
                  let content = filesData[info.name];
                  try {
                    const obj = JSON.parse(content);
                    content = obj.projectName || JSON.stringify(obj);
                  } catch {
                    content = content.slice(0, 100);
                  }
                  return (
                    <tr key={info.name} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ ...tdStyle, textAlign: 'center' }}>{idx + 1}</td>
                      <td style={tdStyle}>
                        <span
                          style={{
                            color: '#1976d2',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                          onClick={() => navigate(`/files/${encodeURIComponent(info.name)}`)}
                          aria-label={`ดูไฟล์ ${info.name}`}
                        >
                          {info.name}
                        </span>
                      </td>
                      <td style={tdStyle}>{info.budgetYear}</td>
                      <td style={{ ...tdStyle, color: '#555' }}>{content}</td>
                      {userType === 'admin' && (
                        <td
                          style={{
                            ...tdStyle,
                            display: 'flex',
                            gap: '8px',
                            justifyContent: 'center',
                          }}
                        >
                          <button
                            onClick={() => navigate(`/?filename=${encodeURIComponent(info.name)}`)}
                            style={actionButtonStyle}
                            aria-label={`แก้ไขไฟล์ ${info.name}`}
                          >
                            ✏️ แก้ไข
                          </button>
                          <button
                            onClick={() => handleDelete(info.name)}
                            style={{ ...actionButtonStyle, background: '#e53935', color: '#fff' }}
                            aria-label={`ลบไฟล์ ${info.name}`}
                          >
                            🗑️ ลบ
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Animation */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </div>
  );
}

// ปุ่มใน sidebar
const sidebarButtonStyle = {
  width: '100%',
  padding: '12px 0',
  fontSize: '16px',
  background: '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  marginBottom: '8px',
  fontWeight: 'bold',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  transition: 'all 0.2s',
  textAlign: 'left',
  paddingLeft: '18px',
};

// Base button style
const buttonStyle = {
  background: '#1976d2',
  color: '#ffffffff',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 20px',
  fontSize: '16px',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  transition: 'all 0.2s',
};

// Menu button style
const menuButtonStyle = {
  width: '100%',
  padding: '10px',
  fontSize: '15px',
  background: '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  marginBottom: '8px',
  transition: 'all 0.2s',
  display: 'flex',
  alignItems: 'center',
};

// Action button style
const actionButtonStyle = {
  background: '#ffb300',
  color: '#000',
  border: 'none',
  borderRadius: '6px',
  padding: '6px 12px',
  cursor: 'pointer',
  fontSize: '14px',
  transition: 'all 0.2s',
};

// Table header style
const thStyle = {
  padding: '12px 16px',
  textAlign: 'center',
  fontWeight: 600,
};

// Table cell style
const tdStyle = {
  padding: '12px 16px',
  border: '1px solid #eee',
};
