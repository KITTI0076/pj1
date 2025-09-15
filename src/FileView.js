import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

export default function FileView() {
  const { filename } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const mapDivRef = useRef(null); // ใช้ ref สำหรับ div map
  const mapInstanceRef = useRef(null); // เก็บ instance ของแผนที่

  // อ่านข้อมูลจาก localStorage
  const files = JSON.parse(localStorage.getItem("files") || "{}");
  let data = null;
  try {
    data = files[filename] ? JSON.parse(files[filename]) : null;
  } catch {
    data = null;
  }

  function parseArray(val) {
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
  }

  const handleHome = () => {
    navigate('/');
  };

  useEffect(() => {
    if (!data || !data.lat || !data.lng || !mapDivRef.current) return;

    // โหลด Leaflet ถ้ายังไม่มี
    const loadLeaflet = () => {
      if (!window.L) {
        const leafletCss = document.createElement("link");
        leafletCss.rel = "stylesheet";
        leafletCss.href = "https://unpkg.com/leaflet/dist/leaflet.css";
        document.head.appendChild(leafletCss);

        const script = document.createElement("script");
        script.src = "https://unpkg.com/leaflet/dist/leaflet.js";
        script.async = true;
        script.onload = () => createMap();
        document.body.appendChild(script);

        return () => {
          document.head.removeChild(leafletCss);
          document.body.removeChild(script);
        };
      } else {
        createMap();
      }
    };

    // สร้างแผนที่แค่ครั้งเดียว
    const createMap = () => {
      if (mapInstanceRef.current) return; // ไม่สร้างซ้ำ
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

    loadLeaflet();

    // cleanup เฉพาะตอน unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [data]); // ไม่ต้องใส่ isLoading ใน dependency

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

  // กำหนดค่า userType และ loginUser จาก localStorage หรือค่าเริ่มต้น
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
      <div style={{ maxWidth: 900, width: '100%' }}>
        <button
          onClick={() => navigate("/files")}
          style={buttonStyle}
        >
          ← กลับไปหน้ารายชื่อไฟล์
        </button>
        <h1 style={{
          color: '#1976d2',
          marginBottom: 12,
          fontWeight: 'bold',
          fontSize: 'clamp(24px, 5vw, 32px)',
          letterSpacing: 1,
          textAlign: 'center',
        }}>
          ดูไฟล์: {filename}
        </h1>

        {/* ข้อมูลโครงการ */}
        <Section title="ข้อมูลโครงการ">
          <Table data={[
            { label: 'ชื่อโครงการ', value: data.projectName || '-' },
            { label: 'ปีงบประมาณ', value: data.budgetYear || '-' },
          ]} />
        </Section>

        {/* หัวหน้าโครงการ */}
        <Section title="หัวหน้าโครงการ">
          <Table data={[
            { label: 'ชื่อหัวหน้าโครงการ', value: data.leaderName || '-' },
            { label: 'ตำแหน่ง', value: data.leaderPosition || '-' },
            { label: 'คณะ/สำนัก/ศูนย์/สถานี', value: data.department || '-' },
            { label: 'โทรศัพท์', value: data.phone || '-' },
            { label: 'Email', value: data.email || '-' },
          ]} />
        </Section>

        {/* รายละเอียดโครงการ */}
        <Section title="รายละเอียดโครงการ">
          <Table data={[
            { label: 'ยุทธศาสตร์ที่', value: data.strategy || '-' },
            { label: 'หมายเลขโครงการ', value: data.projectCode || '-' },
            { label: 'ปี พ.ร.บ.', value: data.lawYear || '-' },
            { label: 'สถานภาพโครงการ', value: parseArray(data.projectStatus).length > 0 ? parseArray(data.projectStatus).join(', ') : '-' },
            { label: 'เป้าหมาย', value: data.goal || '-' },
            { label: 'พื้นที่เป้าหมาย', value: data.targetArea || '-' },
            { label: 'ตัวชี้วัดเชิงปริมาณ', value: data.indicatorQuant || '-' },
            { label: 'ตัวชี้วัดเชิงคุณภาพ', value: data.indicatorQual || '-' },
            { label: 'ความสำคัญของโครงการ', value: data.importance || '-' },
            { label: 'วัตถุประสงค์ของโครงการ', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.objectives).map((obj, idx) => <li key={idx}>{obj}</li>)}</ol> },
            { label: 'ผลผลิตโครงการ (Output)', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.outputs).map((out, idx) => <li key={idx}>{out}</li>)}</ol> },
            { label: 'ผลลัพธ์โครงการ (Outcome)', value: <ol style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.outcomes).map((out, idx) => <li key={idx}>{out}</li>)}</ol> },
            { label: 'งบประมาณรวมทั้งโครงการ', value: data.totalBudget ? Number(data.totalBudget).toLocaleString() + ' บาท' : '-' },
          ]} />
        </Section>

        {/* หน่วยงานที่เกี่ยวข้อง */}
        <Section title="หน่วยงานที่เกี่ยวข้อง">
          <Table data={[
            { label: 'หน่วยงานที่รับผิดชอบ', value: <ul style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.internalUnits).map((unit, idx) => <li key={idx}>{unit}</li>)}</ul> },
            { label: 'หน่วยงานร่วม', value: <ul style={{ margin: 0, paddingLeft: 20 }}>{parseArray(data.externalUnits).map((unit, idx) => <li key={idx}>{unit}</li>)}</ul> },
          ]} />
        </Section>

        <Link
          to="/files"
          style={buttonStyle}
        >
          ← กลับไปหน้ารายชื่อไฟล์
        </Link>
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

// คอมโพเนนต์สำหรับ Section
const Section = ({ title, children }) => (
  <div style={{ marginTop: 32, animation: 'fadeIn 0.5s ease-in' }}>
    <h2 style={{
      color: '#1976d2',
      fontWeight: 'bold',
      fontSize: 'clamp(20px, 4vw, 24px)', // responsive font size
      borderBottom: '2px solid #1976d2',
      paddingBottom: 4,
      marginBottom: 12,
    }}>
      {title}
    </h2>
    {children}
  </div>
);

// คอมโพเนนต์สำหรับ Table
const Table = ({ data }) => (
  <table style={{
    width: '100%',
    maxWidth: 800,
    borderCollapse: 'collapse',
    background: '#fff',
    boxShadow: '0 2px 12px rgba(25,118,210,0.08)',
    marginBottom: 32,
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'transform 0.3s ease', // เพิ่ม animation
  }}>
    <tbody>
      {data.map((row, idx) => (
        <tr key={idx} style={{ '&:hover': { background: '#f0f4f8' } }}>
          <th style={idx === 0 ? thStyleMain : thStyle}>{row.label}</th>
          <td style={{ ...tdStyle, fontWeight: row.label === 'งบประมาณรวมทั้งโครงการ' ? 'bold' : 'normal', color: row.label === 'งบประมาณรวมทั้งโครงการ' ? '#1976d2' : 'inherit' }}>
            {row.value}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);

// สไตล์สำหรับปุ่ม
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
  transition: 'background 0.3s, transform 0.2s', // เพิ่ม transition
  display: 'inline-block',
  textDecoration: 'none',
  '&:hover': {
    background: '#1565c0', // สีเข้มขึ้นเมื่อ hover
    transform: 'scale(1.05)', // ขยายเล็กน้อยเมื่อ hover
  },
};

// สไตล์สำหรับหัวตาราง
const thStyleMain = {
  textAlign: 'left',
  background: '#1976d2',
  color: '#fff',
  padding: '12px',
  width: '30%',
  border: '1px solid #ccc',
  fontWeight: 'bold',
};
const thStyle = {
  textAlign: 'left',
  background: '#f0f4f8',
  padding: '12px',
  border: '1px solid #ccc',
  fontWeight: 'normal',
};
const tdStyle = {
  padding: '12px',
  border: '1px solid #ccc',
};

// เพิ่ม keyframes สำหรับ animation
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(styleSheet);