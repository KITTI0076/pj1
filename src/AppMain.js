import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Login";
import FileList from "./FileList";
import AppMain from "./AppMain"; // คือฟอร์มหลักของคุณ (ย้ายโค้ดฟอร์มไปไว้ในนี้)

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/files" element={<FileList />} />
        <Route path="/" element={<AppMain />} />
        {/* เพิ่ม Route อื่นๆ ตามต้องการ */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;