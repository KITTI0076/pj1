import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MdLocationOn } from "react-icons/md";
import { Link, useNavigate } from "react-router-dom";

export default function ManagerPage() {
  const loginUser = localStorage.getItem("loginUser") || "";
  const userType = localStorage.getItem("userType") || "";

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [records, setRecords] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: 16.5, lng: 101.2 });
  const [search, setSearch] = useState("");
  const [budgetYearSearch, setBudgetYearSearch] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/api/projects")
      .then(res => res.json())
      .then(data => {
        const allProjects = data.map((obj, idx) => ({
          id: obj.filename || idx,
          name: obj.projectName || obj.name || `โครงการที่ ${idx + 1}`,
          lat: obj.lat,
          lng: obj.lng,
          budgetYear: obj.budgetYear || "",
        }));
        setRecords(allProjects);
      });
  }, []);

  const filteredRecords = records.filter(rec => {
    const matchesName = search ? rec.name.includes(search) : true;
    const matchesYear = budgetYearSearch
      ? rec.budgetYear && rec.budgetYear.toString().includes(budgetYearSearch)
      : true;
    return matchesName && matchesYear;
  });

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView([mapCenter.lat, mapCenter.lng], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView([mapCenter.lat, mapCenter.lng], 11);
    }

    mapInstanceRef.current.eachLayer(layer => {
      if (layer instanceof L.Marker) mapInstanceRef.current.removeLayer(layer);
    });

    const svgIcon = L.divIcon({
      html: `<svg width="32" height="32" viewBox="0 0 32 32">
        <circle cx="16" cy="13" r="7" fill="#1976d2"/>
        <path d="M16 2C9.82 2 4 7.82 4 15c0 7.18 12 15 12 15s12-7.82 12-15c0-7.18-5.82-13-12-13zm0 18a5 5 0 1 1 0-10 5 5 0 0 1 0 10z" fill="#1976d2" stroke="#fff" stroke-width="2"/>
      </svg>`,
      className: "",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    filteredRecords.forEach(rec => {
      if (rec.lat && rec.lng) {
        L.marker([rec.lat, rec.lng], { icon: svgIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`${rec.name} (${rec.budgetYear || "ไม่ระบุปี"})`);
      }
    });
  }, [filteredRecords, mapCenter]);

  function handleMarkerCenter(lat, lng) {
    setMapCenter({ lat, lng });
  }

  if (userType !== "manager" || loginUser !== "manager") {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "2rem",
        color: "#e53935",
        background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)"
      }}>
        ไม่อนุญาตให้เข้าถึงหน้านี้
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "linear-gradient(135deg, #e3f0fc 0%, #f8fafc 100%)",
        margin: 0,
        padding: 0,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ปุ่มออกจากระบบ (DEBUG) */}
      <button
        onClick={() => {
          localStorage.clear();
          navigate("/login");
        }}
        style={{
          position: "fixed",
          right: "20px",
          top: "20px",
          background: "red",
          outline: "3px solid yellow",
          color: "#fff",
          border: "none",
          padding: "15px 25px",
          fontSize: "18px",
          fontWeight: "bold",
          borderRadius: "8px",
          cursor: "pointer",
          zIndex: 99999,
        }}
      >
        ออกจากระบบ
      </button>

      {/* หัวข้อ */}
      <div style={{ margin: "32px 0 24px 0", textAlign: "center" }}>
        <h1 style={{
          color: "#1976d2",
          fontWeight: "bold",
          fontSize: "clamp(22px, 4vw, 32px)",
          marginBottom: 0,
          lineHeight: 1.3
        }}>
          ระบบจัดการฐานข้อมูลโครงการยุทธศาสตร์มหาวิทยาลัยราชภัฏเลย
        </h1>
        <div style={{ color: "#1976d2", fontSize: "clamp(18px, 3vw, 24px)", fontWeight: "bold" }}>
          เพื่อการพัฒนาท้องถิ่น<br />
          กรณีศึกษาคณะวิทยาศาสตร์และเทคโนโลยี
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", gap: 32, margin: 32, position: "relative" }}>
        {/* รายชื่อโครงการ */}
        <div style={{
          background: "#fff",
          borderRadius: 16,
          padding: 24,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          border: "1px solid #e0e0e0",
          flex: "0 0 350px",
        }}>
          <h2 style={{
            marginBottom: 20,
            fontSize: 20,
            fontWeight: "bold",
            color: "#1976d2"
          }}>
            📋 รายชื่อโครงการ
          </h2>

          {/* ช่องค้นหา */}
          <input
            type="text"
            placeholder="🔍 ค้นหาชื่อโครงการ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              marginBottom: 12,
              borderRadius: 10,
              border: "1.5px solid #bbb",
              fontSize: 15,
              outline: "none",
              transition: "0.3s",
            }}
            onFocus={e => e.target.style.border = "1.5px solid #1976d2"}
            onBlur={e => e.target.style.border = "1.5px solid #bbb"}
          />

          <input
            type="text"
            placeholder="📅 ปีงบประมาณ เช่น 2567"
            value={budgetYearSearch}
            onChange={e => setBudgetYearSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 14px",
              marginBottom: 20,
              borderRadius: 10,
              border: "1.5px solid #bbb",
              fontSize: 15,
              outline: "none",
              transition: "0.3s",
            }}
            onFocus={e => e.target.style.border = "1.5px solid #1976d2"}
            onBlur={e => e.target.style.border = "1.5px solid #bbb"}
          />

          {filteredRecords.length === 0 ? (
            <div style={{ textAlign: "center", color: "#777" }}>ไม่พบข้อมูลโครงการ</div>
          ) : (
            filteredRecords.map(rec => (
              <div
                key={rec.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  border: "1px solid #e0e0e0",
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 12,
                  background: "#fafafa",
                  transition: "0.3s",
                  cursor: rec.lat && rec.lng ? "pointer" : "default"
                }}
                onMouseOver={e => e.currentTarget.style.background = "#f0f7ff"}
                onMouseOut={e => e.currentTarget.style.background = "#fafafa"}
              >
                <MdLocationOn style={{ fontSize: 26, color: "#1976d2", marginRight: 12 }} />
                <div style={{ flex: 1 }}>
                  <Link
                    to={`/files/${encodeURIComponent(rec.id)}`}
                    style={{
                      color: "#1976d2",
                      cursor: "pointer",
                      fontSize: 15,
                      fontWeight: "bold",
                      textDecoration: "underline"
                    }}
                  >
                    {rec.name}
                  </Link>
                  <br />
                  <span style={{ fontSize: 13, color: "#666" }}>
                    {rec.budgetYear ? `ปีงบ: ${rec.budgetYear}` : "ไม่ระบุปี"}
                  </span>
                  <br />
                  {rec.lat && rec.lng && (
                    <button
                      onClick={() => handleMarkerCenter(rec.lat, rec.lng)}
                      style={{
                        marginTop: 6,
                        padding: "6px 14px",
                        borderRadius: 8,
                        background: "#1976d2",
                        color: "#fff",
                        border: "none",
                        fontSize: 13,
                        cursor: "pointer",
                        transition: "0.3s"
                      }}
                      onMouseOver={e => e.target.style.background = "#125aa0"}
                      onMouseOut={e => e.target.style.background = "#1976d2"}
                    >
                      ดูบนแผนที่
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* แผนที่ */}
        <div style={{
          background: "#fff",
          borderRadius: 16,
          padding: 12,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          border: "1px solid #e0e0e0",
          flex: 1,
        }}>
          <div
            ref={mapRef}
            style={{
              width: "100%",
              height: "650px",
              borderRadius: 12
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
