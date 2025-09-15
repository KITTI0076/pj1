import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MdLocationOn } from "react-icons/md";

export default function MapRecords() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [records, setRecords] = useState([]);
  const [mapCenter, setMapCenter] = useState({ lat: 16.5, lng: 101.2 });
  const [search, setSearch] = useState(""); // state สำหรับค้นหา

  useEffect(() => {
    const filesDataRaw = localStorage.getItem("files");
    const filesData = filesDataRaw ? JSON.parse(filesDataRaw) : {};
    const allProjects = Object.values(filesData).map((file, idx) => {
      const obj = typeof file === "string" ? JSON.parse(file) : file;
      return {
        id: obj.id || idx,
        name: obj.projectName || obj.name || `โครงการที่ ${idx + 1}`,
        lat: obj.lat,
        lng: obj.lng,
      };
    });
    setRecords(allProjects);
  }, []);

  // ฟิลเตอร์รายการตาม search
  const filteredRecords = records.filter(
    rec =>
      !search ||
      (rec.name && rec.name.toLowerCase().includes(search.toLowerCase()))
  );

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
        L.marker([rec.lat, rec.lng], {
          icon: svgIcon
        }).addTo(mapInstanceRef.current).bindPopup(rec.name);
      }
    });
  }, [filteredRecords, mapCenter]);

  const handleMarkerCenter = (lat, lng) => {
    setMapCenter({ lat, lng });
  };

  return (
    <div style={{ display: "flex", gap: 32, margin: 32, position: "relative" }}>
      {/* กรอบรายชื่องาน */}
      <div style={{
        minWidth: 300,
        background: "#fff",
        border: "1px solid #ccc",
        borderRadius: 12,
        padding: 24,
        boxShadow: "0 2px 8px #eee"
      }}>
        <h2 style={{ marginBottom: 16 }}>รายชื่อโครงการที่บันทึกไว้</h2>
        {/* ช่องค้นหา */}
        <input
          type="text"
          placeholder="ค้นหาชื่อสถานที่/โครงการ..."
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
                alignItems: "center",
                border: "1px solid #1976d2",
                borderRadius: 8,
                padding: 12,
                marginBottom: 12,
                background: "#f5faff",
                cursor: rec.lat && rec.lng ? "pointer" : "default"
              }}
              onClick={() => {
                if (rec.lat && rec.lng) handleMarkerCenter(rec.lat, rec.lng);
              }}
            >
              {/* icon marker */}
              <span style={{
                display: "inline-block",
                width: 28,
                height: 28,
                marginRight: 12,
                verticalAlign: "middle",
                color: "#1976d2"
              }}>
                {rec.lat && rec.lng ? (
                  <MdLocationOn style={{ fontSize: 28, color: "#1976d2" }} />
                ) : (
                  "🗂️"
                )}
              </span>
              <div>
                <strong
                  style={{
                    color: "#1976d2",
                    textDecoration: "underline"
                  }}
                >
                  {rec.name}
                </strong>
                <br />
                {rec.lat && rec.lng ? (
                  <span style={{ color: "#333", fontSize: 14 }}>
                    พิกัด: {rec.lat}, {rec.lng} (คลิกชื่อเพื่อดูตำแหน่งบนแผนที่)
                  </span>
                ) : "ไม่มีพิกัด"}
              </div>
            </div>
          ))
        )}
      </div>
      {/* แผนที่ Leaflet */}
      <div style={{ flex: 1 }}>
        <div
          ref={mapRef}
          style={{
            width: "100%",
            height: "600px",
            borderRadius: 12,
            border: "1px solid #ccc"
          }}
        ></div>
      </div>
      {/* ปุ่มกลับไปหน้า FileList */}
      <button
        onClick={() => window.location.href = "/files"}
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