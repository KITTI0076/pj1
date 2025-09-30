import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

export default function FileView() {
  const { filename } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const mapDivRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // โหลดข้อมูลโครงการ
  useEffect(() => {
    setIsLoading(true);
    fetch('http://localhost:5000/api/projects')
      .then(res => res.json())
      .then(projects => {
        const found = projects.find(p => p.filename === filename);
        setData(found || null);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Fetch projects error:", err);
        setIsLoading(false);
      });
  }, [filename]);

  const parseArray = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      try {
        const arr = JSON.parse(val);
        return Array.isArray(arr) ? arr : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  const handleHome = () => {
    navigate('/');
  };

  // โหลดและสร้างแผนที่ Leaflet
  useEffect(() => {
    if (!data || !data.lat || !data.lng || !mapDivRef.current) return;

    const createMap = () => {
      if (mapInstanceRef.current) return;
      const map = window.L.map(mapDivRef.current).setView([data.lat, data.lng], 13);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const markerIcon = window.L.icon({
        iconUrl: "/marker.png",
        iconSize: [40, 40],
        iconAnchor: [20, 40],
      });

      window.L.marker([data.lat, data.lng], { icon: markerIcon })
        .addTo(map)
        .bindPopup(`<b>${data.projectName || 'โครงการ'}</b>`).openPopup();

      mapInstanceRef.current = map;
      setIsLoading(false);
    };

    if (!window.L) {
      if (!document.querySelector('link[href="https://unpkg.com/leaflet/dist/leaflet.css"]')) {
        const leafletCss = document.createElement("link");
        leafletCss.rel = "stylesheet";
        leafletCss.href = "https://unpkg.com/leaflet/dist/leaflet.css";
        document.head.appendChild(leafletCss);
      }
      if (!document.querySelector('script[src="https://unpkg.com/leaflet/dist/leaflet.js"]')) {
        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet/dist/leaflet.js";
        script.async = true;
        script.onload = () => createMap();
        document.body.appendChild(script);
      }
    } else {
      createMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [data]);

  // แสดง Loading Spinner
  if (isLoading) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        flexDirection: "column",
        background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)"
      }}>
        <div className="spinner"></div>
        <p style={{ marginTop: 16, fontSize: 20, color: "#1976d2" }}>กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div style={{ padding: 20, textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <h1 style={{ color: '#1976d2', fontSize: 28, marginBottom: 16 }}>ดูไฟล์: {filename}</h1>
        <p style={{ fontSize: 18, color: '#d32f2f', marginBottom: 16 }}>ไม่พบข้อมูลหรือข้อมูลผิดรูปแบบ</p>
        <div>
          <button onClick={handleHome} style={buttonStyle}>กลับไปหน้าแบบฟอร์ม</button>
          <Link to="/files" style={buttonStyle}>กลับไปหน้ารายชื่อไฟล์</Link>
        </div>
      </div>
    );
  }

  const userType = localStorage.getItem("userType") || "";
  const loginUser = localStorage.getItem("loginUser") || "";

  return (
    <div
      style={{
        padding: '32px 16px',
        fontFamily: '"Roboto", Tahoma, sans-serif',
        fontSize: 18,
        background: 'linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div style={{ width: '100%' }}>
        {(userType === "manager" && loginUser === "manager") ? (
          <button onClick={() => navigate(-1)} style={buttonStyle}>← ย้อนกลับ</button>
        ) : (
          <button onClick={() => navigate("/files")} style={buttonStyle}>← กลับไปหน้ารายชื่อไฟล์</button>
        )}

        <h1 style={{
          color: '#1976d2',
          marginBottom: 20,
          fontWeight: 'bold',
          fontSize: 'clamp(24px, 5vw, 32px)',
          textAlign: 'center',
        }}>
          ดูไฟล์: {filename}
        </h1>

        {/* 🔹 กล่องรวมทั้งหมด Full Screen */}
        <div
          style={{
            background: "#fff",
            borderRadius: "12px",
            boxShadow: "0 4px 16px rgba(25,118,210,0.12)",
            padding: "32px",
            width: "100%",
            animation: "fadeIn 0.5s ease-in",
          }}
        >
          {/* ข้อมูลโครงการ */}
          <h2 style={sectionTitle}>ข้อมูลโครงการ</h2>
          <Table data={[
            { label: 'ชื่อโครงการ', value: data.projectName || '-' },
            { label: 'ปีงบประมาณ', value: data.budgetYear || '-' },
          ]} />

          {/* หัวหน้าโครงการ */}
          <h2 style={sectionTitle}>หัวหน้าโครงการ</h2>
          <Table data={[
            { label: 'ชื่อหัวหน้าโครงการ', value: data.leaderName || '-' },
            { label: 'ตำแหน่ง', value: data.leaderPosition || '-' },
            { label: 'คณะ/สำนัก/ศูนย์/สถานี', value: data.department || '-' },
            { label: 'โทรศัพท์', value: data.phone || '-' },
            { label: 'Email', value: data.email || '-' },
          ]} />

          {/* รายละเอียดโครงการ */}
          <h2 style={sectionTitle}>รายละเอียดโครงการ</h2>
          <Table data={[
            { label: 'ยุทธศาสตร์ที่', value: data.strategy || '-' },
            { label: 'หมายเลขโครงการ', value: data.projectCode || '-' },
            { label: 'ปี พ.ร.บ.', value: data.lawYear || '-' },
            { label: 'สถานภาพโครงการ', value: parseArray(data.projectStatus).length > 0 ? parseArray(data.projectStatus).join(', ') : '-' },
            { label: 'เป้าหมาย', value: data.goal || '-' },
            { label: 'พื้นที่เป้าหมาย', value: data.targetArea || '-' },
            { label: 'ตัวชี้วัดเชิงปริมาณ', value: data.indicatorQuant || '-' },
            { label: 'ตัวชี้วัดเชิงคุณภาพ', value: data.indicatorQual || '-' },
            { label: 'ความสำคัญของโครงการ', value: data.indicatorQual || '-' },
            { label: 'วัตถุประสงค์ของโครงการ', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.objectives).map((obj, idx) => <li key={idx}>{obj}</li>)}</ol> },
            { label: 'ผลผลิตโครงการ (Output)', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.outputs).map((out, idx) => <li key={idx}>{out}</li>)}</ol> },
            { label: 'ผลลัพธ์โครงการ (Outcome)', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.outcomes).map((out, idx) => <li key={idx}>{out}</li>)}</ol> },
            { label: 'งบประมาณรวมทั้งโครงการ', value: data.totalBudget ? Number(data.totalBudget).toLocaleString() + ' บาท' : '-' },
          ]} />

          {/* หน่วยงานที่เกี่ยวข้อง */}
          <h2 style={sectionTitle}>หน่วยงานที่เกี่ยวข้อง</h2>
          <Table data={[
            { label: 'หน่วยงานที่รับผิดชอบ', value: <ul style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.internalUnits).map((unit, idx) => <li key={idx}>{unit}</li>)}</ul> },
            { label: 'หน่วยงานร่วม', value: <ul style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.externalUnits).map((unit, idx) => <li key={idx}>{unit}</li>)}</ul> },
          ]} />

          {/* แผนที่ */}
          <h2 style={sectionTitle}>แผนที่โครงการ</h2>
          <div
            ref={mapDivRef}
            style={{ width: "100%", height: "400px", borderRadius: 12, marginTop: 12 }}
          />
        </div>
      </div>

      {/* ปุ่มกลับ */}
      {!(userType === "manager" && loginUser === "manager") && (
        <button
          onClick={() => navigate("/files")}
          style={{
            position: "fixed",
            left: 32,
            bottom: 32,
            background: "#1976d2",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "12px 28px",
            fontSize: 18,
            cursor: "pointer",
            boxShadow: "0 2px 8px #bcd",
            zIndex: 1000
          }}
        >
          ← กลับไปหน้ารายชื่อไฟล์
        </button>
      )}
    </div>
  );
}

// Table component
const Table = ({ data }) => (
  <table style={{
    width: "100%",
    borderCollapse: "collapse",
    background: "#fff",
  }}>
    <tbody>
      {data.map((row, idx) => (
        <tr key={idx} style={{ borderBottom: "1px solid #eee" }}>
          <th style={idx === 0 ? thStyleMain : thStyle}>{row.label}</th>
          <td style={{
            ...tdStyle,
            fontWeight: row.label === "งบประมาณรวมทั้งโครงการ" ? "bold" : "normal",
            color: row.label === "งบประมาณรวมทั้งโครงการ" ? "#1976d2" : "inherit"
          }}>
            {row.value}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

// Styles
const thStyleMain = {
  textAlign: "left",
  background: "#1976d2",
  color: "#fff",
  padding: "14px",
  width: "25%",
  fontWeight: "bold",
  verticalAlign: "top",
};

const thStyle = {
  textAlign: "left",
  background: "#f8f9fc",
  padding: "14px",
  fontWeight: "normal",
  verticalAlign: "top",
};

const tdStyle = {
  padding: "14px",
  verticalAlign: "top",
};

const buttonStyle = {
  marginBottom: 24,
  background: '#1976d2',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  padding: '10px 24px',
  fontSize: 18,
  cursor: 'pointer',
  boxShadow: '0 2px 8px #bcd',
  display: 'inline-block',
  textDecoration: 'none',
};

const sectionTitle = {
  color: "#1976d2",
  fontWeight: "bold",
  fontSize: "clamp(20px, 4vw, 24px)",
  borderBottom: "2px solid #1976d2",
  paddingBottom: 8,
  marginBottom: 16,
  marginTop: 32,
};

// เพิ่ม keyframes สำหรับ animation
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .spinner {
    border: 6px solid #f3f3f3;
    border-top: 6px solid #1976d2;
    border-radius: 50%;
    width: 60px;
    height: 60px;
    animation: spin 1s linear infinite;
  }
  @keyframes spin {
    0% { transform: rotate(0deg);}
    100% { transform: rotate(360deg);}
  }
`;
document.head.appendChild(styleSheet);
