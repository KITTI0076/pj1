{records.length === 0 ? (
  <div>ยังไม่มีข้อมูลโครงการ</div>
) : (
  records.map(rec => (
    <div
      key={rec.id}
      style={{
        border: "1px solid #1976d2",
        borderRadius: 8,
        padding: 12,
        marginBottom: 12,
        background: "#f5faff",
        cursor: "pointer"
      }}
    >
      <strong
        style={{ color: "#1976d2", textDecoration: "underline", cursor: "pointer" }}
        onClick={() => navigate(`/files/${encodeURIComponent(rec.name)}`)}
      >
        {rec.name}
      </strong>
      <br />
      {rec.lat && rec.lng ? (
        <img
          src="/marker.png" // ใช้ path จาก public
          alt="marker"
          style={{
            width: 28,
            height: 28,
            objectFit: "contain",
            display: "block"
          }}
        />
      ) : (
        "🗂️"
      )}
    </div>
  ))
)}