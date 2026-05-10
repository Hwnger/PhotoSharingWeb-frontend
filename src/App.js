import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Components
import Home from "./components/Home/index";
import AdminDashboard from "./components/AdminDashboard/AdminDashboard";
import LoginRegister from "./components/Login/Login";
import Topbar from "./components/Topbar/Topbar";
import UploadPhoto from "./components/UploadPhoto/index";

// User components
import UserDetail from "./components/UserDetail/index";
import UserPhotos from "./components/UserPhotos/index";
import UserLayout from "./components/UserLayout/index";
import UserDetailDefault from "./components/UserLayoutDefault/index";

import "./App.css";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppContent() {
  const { user, loading } = useAuth();
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  
  
  const handleOpenUpload = () => {
    setUploadDialogOpen(true);
  };
  
  const handleCloseUpload = () => {
    setUploadDialogOpen(false);
  };
  
  const handlePhotoUploaded = (newPhoto) => {
    console.log("Photo uploaded:", newPhoto);
    setRefreshKey(prev => prev + 1);
  };
  
  if (loading) {
    return <div>Loading application...</div>;
  }
  
  return (
    <div className="App">
      <Topbar onAddPhotoClick={user ? handleOpenUpload : null} />
      <div className="container">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginRegister />} />
          <Route path="/" element={<Home />} />
          
          {/* Protected routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <UserLayout key={refreshKey} />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDetailDefault />} />
            <Route path=":userId" element={<UserDetail />} />
            <Route path=":userId/photos" element={<UserPhotos key={refreshKey} />} />
          </Route>
          
          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      
      {/* Upload Dialog */}
      <UploadPhoto
        open={uploadDialogOpen}
        onClose={handleCloseUpload}
        onPhotoUploaded={handlePhotoUploaded}
      />
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;