import React, { useEffect, useRef, useState } from "react";

// ใช้ OpenStreetMap ผ่าน Leaflet.js
function MapComponent({ lat, setLat, lng, setLng }) {
  const mapRef = useRef(null);
  const leafletRef = useRef(null);
  const [place, setPlace] = useState("");
  const [searching, setSearching] = useState(false);

  // ฟังก์ชันสำหรับวาง marker
  const setMarker = (lat, lng) => {
    if (leafletRef.current) {
      // ลบ marker เดิมถ้ามี
      if (leafletRef.current._marker) {
        leafletRef.current.removeLayer(leafletRef.current._marker);
      }
      // วาง marker ใหม่
      leafletRef.current._marker = window.L.marker([lat, lng]).addTo(leafletRef.current);
      leafletRef.current.setView([lat, lng]);
    }
  };

  useEffect(() => {
    // โหลด Leaflet CSS
    const leafletCss = document.createElement("link");
    leafletCss.rel = "stylesheet";
    leafletCss.href = "https://unpkg.com/leaflet/dist/leaflet.css";
    document.head.appendChild(leafletCss);

    // โหลด Leaflet JS
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      if (mapRef.current && !leafletRef.current) {
        leafletRef.current = window.L.map(mapRef.current).setView([lat, lng], 11);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(leafletRef.current);

        // วาง marker เริ่มต้น
        setMarker(lat, lng);

        // เพิ่ม event คลิกเพื่อวาง marker
        leafletRef.current.on("click", function (e) {
          setLat(e.latlng.lat);
          setLng(e.latlng.lng);
          setMarker(e.latlng.lat, e.latlng.lng);
        });
      }
    };
    document.body.appendChild(script);

    // ล้าง map เมื่อ unmount
    return () => {
      if (leafletRef.current) {
        leafletRef.current.remove();
        leafletRef.current = null;
      }
      document.head.removeChild(leafletCss);
      document.body.removeChild(script);
    };
    // eslint-disable-next-line
  }, []);

  // เมื่อ lat/lng เปลี่ยนจาก input ให้วาง marker ใหม่
  useEffect(() => {
    setMarker(lat, lng);
    // eslint-disable-next-line
  }, [lat, lng]);

  // ฟังก์ชันค้นหาชื่อสถานที่
  const handleSearch = async () => {
    if (!place.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(place)}`
      );
      const data = await res.json();
      if (data && data.length > 0) {
        setLat(Number(data[0].lat));
        setLng(Number(data[0].lon));
      } else {
        alert("ไม่พบสถานที่นี้");
      }
    } catch {
      alert("เกิดข้อผิดพลาดในการค้นหา");
    }
    setSearching(false);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <h2>OpenStreetMap</h2>
      <div
        ref={mapRef}
        id="map"
        style={{
          width: "320px",
          height: "240px",
          margin: "0 auto",
          borderRadius: "8px",
          border: "1px solid #ccc",
        }}
      ></div>
      <div style={{ marginTop: 12, color: "#1976d2", fontSize: 14 }}>
        คลิกที่แผนที่, กรอกพิกัด หรือค้นหาชื่อสถานที่เพื่อมาร์คจุด
      </div>
      <div style={{ marginTop: 12 }}>
        <label>
          Lat:{" "}
          <input
            type="number"
            value={lat}
            step="0.000001"
            onChange={e => setLat(Number(e.target.value))}
            style={{ width: 120, marginRight: 8 }}
          />
        </label>
        <label>
          Lng:{" "}
          <input
            type="number"
            value={lng}
            step="0.000001"
            onChange={e => setLng(Number(e.target.value))}
            style={{ width: 120 }}
          />
        </label>
      </div>
      <div style={{ marginTop: 12 }}>
        <input
          type="text"
          value={place}
          onChange={e => setPlace(e.target.value)}
          placeholder="ค้นหาชื่อสถานที่ เช่น เลย, มหาวิทยาลัยราชภัฏเลย"
          style={{ width: 220, marginRight: 8 }}
        />
        <button onClick={handleSearch} disabled={searching}>
          {searching ? "กำลังค้นหา..." : "ค้นหา"}
        </button>
      </div>
    </div>
  );
}

export default MapComponent;