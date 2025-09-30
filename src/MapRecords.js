import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MdLocationOn } from "react-icons/md";
import { useNavigate } from "react-router-dom";

export default function MapRecords() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [records, setRecords] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: 16.5, lng: 101.2 });
  const [search, setSearch] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [selectedMarkerIdx, setSelectedMarkerIdx] = useState(0);
  const [selectedPlaceName, setSelectedPlaceName] = useState("");
  const navigate = useNavigate();

  // โหลดข้อมูลจาก backend
  useEffect(() => {
    fetch("http://localhost:5000/api/projects")
      .then(res => res.json())
      .then(data => {
        const allProjects = data.map((obj, idx) => ({
          id: obj.filename || idx,
          name: obj.projectName || obj.name || `โครงการที่ ${idx + 1}`,
          markers: Array.isArray(obj.markers)
            ? obj.markers
            : obj.lat && obj.lng
              ? [{ lat: obj.lat, lng: obj.lng }]
              : [],
          targetArea: Array.isArray(obj.targetArea) ? obj.targetArea : []
        }));
        setRecords(allProjects);
      });
  }, []);

  // ฟิลเตอร์ตาม search
  const filteredRecords = records.filter(
    rec =>
      !search || (rec.name && rec.name.toLowerCase().includes(search.toLowerCase()))
  );

  useEffect(() => {
    if (!mapRef.current) return;

    // สร้างแผนที่ครั้งเดียว
    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView([mapCenter.lat, mapCenter.lng], 11);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);
      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView([mapCenter.lat, mapCenter.lng], 11);
    }

    // ลบ layer เดิม
    mapInstanceRef.current.eachLayer(layer => {
      if (layer instanceof L.Marker || layer instanceof L.Polygon) {
        mapInstanceRef.current.removeLayer(layer);
      }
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
      // วาด marker
      rec.markers.forEach((m, idx) => {
        if (m.lat && m.lng) {
          const marker = L.marker([m.lat, m.lng], { icon: svgIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup(`${rec.name}${rec.markers.length > 1 ? ` (จุดที่ ${idx + 1})` : ""}`);
          marker.on("click", () => setSelectedPlaceName(`${rec.name}${rec.markers.length > 1 ? ` (จุดที่ ${idx + 1})` : ""}`));
        }
      });

      // วาด polygon พื้นที่ดำเนินโครงการ
      if (rec.targetArea && rec.targetArea.length > 2) {
        L.polygon(
          rec.targetArea.map(p => [p.lat, p.lng]),
          { color: "#1976d2", fillColor: "#1976d2", fillOpacity: 0.2 }
        )
        .addTo(mapInstanceRef.current)
        .bindPopup(`<b>${rec.name}</b><br>พื้นที่ดำเนินโครงการ`);
      }
    });
  }, [filteredRecords, mapCenter]);

  const handleMarkerCenter = (projectId, markerIdx) => {
    const project = records.find(r => r.id === projectId);
    if (project && project.markers[markerIdx]) {
      setMapCenter({ lat: project.markers[markerIdx].lat, lng: project.markers[markerIdx].lng });
      setSelectedProjectId(projectId);
      setSelectedMarkerIdx(markerIdx);
    }
  };

  return (
    <div style={{ display: "flex", gap: 32, margin: 32, position: "relative", flexWrap: "wrap" }}>
      {/* รายการโครงการ */}
      <div style={{
        minWidth: 300,
        maxHeight: "80vh",
        overflowY: "auto",
        background: "#fff",
        border: "1px solid #ccc",
        borderRadius: 12,
        padding: 24,
        boxShadow: "0 2px 8px #eee"
      }}>
        <h2 style={{ marginBottom: 16 }}>รายชื่อโครงการ</h2>
        <input
          type="text"
          placeholder="ค้นหา..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "10px 14px",
            marginBottom: 18,
            borderRadius: 8,
            border: "1.5px solid #1976d2",
            fontSize: 16,
            outline: "none",
            boxSizing: "border-box"
          }}
        />
        {filteredRecords.length === 0 ? (
          <div>ไม่พบข้อมูลโครงการ</div>
        ) : (
          filteredRecords.map(rec => (
            <div
              key={rec.id}
              style={{
                display: "flex",
                flexDirection: "column",
                border: "1px solid #1976d2",
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
                background: "#f5faff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                <MdLocationOn style={{ fontSize: 28, color: "#1976d2", marginRight: 12 }} />
                <div>
                  <strong
                    style={{ color: "#1976d2", textDecoration: "underline" }}
                    onClick={() => rec.markers.length === 1 && handleMarkerCenter(rec.id, 0)}
                  >
                    {rec.name}
                  </strong>
                  <br />
                  {rec.markers.length === 1 ? (
                    <span style={{ color: "#333", fontSize: 14 }}>
                      พิกัด: {rec.markers[0].lat}, {rec.markers[0].lng}
                    </span>
                  ) : (
                    <span style={{ color: "#333", fontSize: 14 }}>
                      มี {rec.markers.length} จุด
                    </span>
                  )}
                </div>
              </div>
              {rec.markers.length > 1 && (
                <select
                  style={{
                    marginTop: 8,
                    padding: "8px 12px",
                    borderRadius: 6,
                    border: "1px solid #1976d2",
                    fontSize: 15,
                    background: "#e3f2fd",
                    color: "#1976d2"
                  }}
                  value={selectedProjectId === rec.id ? selectedMarkerIdx : 0}
                  onChange={e => handleMarkerCenter(rec.id, Number(e.target.value))}
                >
                  {rec.markers.map((m, idx) => (
                    <option key={idx} value={idx}>
                      จุดที่ {idx + 1}: {m.lat}, {m.lng}
                    </option>
                  ))}
                </select>
              )}
              {rec.markers.length === 1 && (
                <button
                  style={{
                    marginTop: 8,
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: 6,
                    padding: "6px 16px",
                    fontSize: 15,
                    cursor: "pointer"
                  }}
                  onClick={() => handleMarkerCenter(rec.id, 0)}
                >
                  ดูตำแหน่งบนแผนที่
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* แผนที่ */}
      <div style={{ flex: 1, minWidth: 400, position: "relative" }}>
        <div
          ref={mapRef}
          style={{
            width: "100%",
            height: "80vh",
            borderRadius: 12,
            border: "1px solid #ccc"
          }}
        ></div>
        {selectedPlaceName && (
          <div style={{
            position: "absolute",
            left: 24,
            bottom: 18,
            background: "#fff",
            color: "#1976d2",
            borderRadius: 8,
            padding: "10px 20px",
            fontSize: 18,
            boxShadow: "0 2px 8px #bcd",
            border: "1px solid #1976d2",
            zIndex: 1001
          }}>
            {selectedPlaceName}
          </div>
        )}
      </div>

      {/* ปุ่มกลับ */}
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
    </div>
  );
}
