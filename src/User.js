import React from "react";
import { useNavigate } from "react-router-dom";

export default function User() {
  const navigate = useNavigate();
  const files = JSON.parse(localStorage.getItem("files") || "{}");

  const leaderEntries = Object.entries(files)
    .map(([fileName, raw]) => {
      try {
        const data = JSON.parse(raw);
        return [fileName, data.leaderName || ""];
      } catch {
        return [fileName, ""];
      }
    })
    .filter(([, leaderName]) => leaderName);

  return (
    <div style={{ padding: 32 }}>
      <button
        onClick={() => navigate("/files")}
        style={{
          marginBottom: 24,
          background: "#1976d2",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          padding: "8px 18px",
          fontSize: 18,
          cursor: "pointer",
        }}
      >
        กลับไปหน้าแรก
      </button>
      <h2 style={{ marginBottom: 24 }}>รายชื่อผู้ดำเนินโครงการ</h2>
      {leaderEntries.length === 0 ? (
        <p>ยังไม่มีข้อมูลหัวหน้าโครงการ</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 20,
            background: "#fff",
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          <thead>
            <tr style={{ background: "#1976d2", color: "#fff" }}>
              <th style={{ padding: "10px", border: "1px solid #ccc" }}>ลำดับ</th>
              <th style={{ padding: "10px", border: "1px solid #ccc" }}>ชื่อหัวหน้าโครงการ</th>
              <th style={{ padding: "10px", border: "1px solid #ccc" }}>ชื่อไฟล์</th>
              <th style={{ padding: "10px", border: "1px solid #ccc" }}>ไปหน้าผู้ดำเนินโครงการ</th>
            </tr>
          </thead>
          <tbody>
            {leaderEntries.map(([fileName, leaderName], idx) => (
              <tr key={fileName}>
                <td style={{ padding: "10px", border: "1px solid #ccc", textAlign: "center" }}>
                  {idx + 1}
                </td>
                <td style={{ padding: "10px", border: "1px solid #ccc" }}>{leaderName}</td>
                <td style={{ padding: "10px", border: "1px solid #ccc", color: "#888" }}>{fileName}</td>
                <td style={{ padding: "10px", border: "1px solid #ccc", textAlign: "center" }}>
                  <button
                    onClick={() => navigate(`/user/${encodeURIComponent(fileName)}`)}
                    style={{
                      background: "#1976d2",
                      color: "#fff",
                      border: "none",
                      borderRadius: "6px",
                      padding: "4px 14px",
                      cursor: "pointer",
                    }}
                  >
                    ดูข้อมูลผู้ดำเนินโครงการ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
