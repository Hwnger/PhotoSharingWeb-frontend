import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Grid, Paper } from "@mui/material";

import BlogList from "./components/BlogList/BlogList";
import BlogDetail from "./components/BlogDetail/BlogDetail";
import AdminDashboard from "./components/AdminDashboard/AdminDashboard";
import Login from "./components/Login/Login";
import Navbar from "./components/Topbar/Topbar";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";

import UserLayout from "./components/UserLayout/index";
import UserDetail from "./components/UserDetail/index";
import UserPhotos from "./components/UserPhotos/index";

import "./App.css";

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container">
            <Routes>
              {/* Blog Routes */}
              <Route path="/" element={<BlogList />} />
              <Route path="/post/:slug" element={<BlogDetail />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/admin"
                element={
                  <PrivateRoute>
                    <AdminDashboard />
                  </PrivateRoute>
                }
              />

              {/* User Routes - Layout 2 cột */}
              <Route path="/users" element={<UserLayout />}>
                <Route index element={<Navigate to="/users/list" />} />
                <Route path="list" element={<UserDetail />} />
                <Route path="user/:userId" element={<UserDetail />} />
                <Route path="photos/:userId" element={<UserPhotos />} />
              </Route>

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;