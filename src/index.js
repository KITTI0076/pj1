import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import App from './App';
import FileList from './FileList';
import FileView from './FileView';
import User from './User';
import UserDetail from './UserDetail';
import Login from './Login';
import MapRecords from './MapRecords';
import ManagerPage from './ManagerPage'; // เพิ่ม import
import EditAccount from './EditAccount'; // เพิ่ม import

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<App />} />
      <Route path="/files" element={<FileList />} />
      <Route path="/files/:filename" element={<FileView />} />
      <Route path="/user" element={<User />} />
      <Route path="/user/:fileName" element={<UserDetail />} />
      <Route path="/map-records" element={<MapRecords />} />
      <Route path="/manager" element={<ManagerPage />} /> {/* เพิ่ม Route สำหรับ ManagerPage */}
      <Route path="/edit-account" element={<EditAccount />} /> {/* เพิ่ม Route สำหรับ EditAccount */}
    </Routes>
  </BrowserRouter>
);
