import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useMatch } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import fetchModel from "../../lib/fetchModelData";
import "./Topbar.css";

function Topbar({ onAddPhotoClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  
  const userMatch = useMatch("/users/:userId");
  const photoMatch = useMatch("/users/:userId/photos");
  const userId = userMatch?.params.userId || photoMatch?.params.userId;

  useEffect(() => {
    if (userId) {
      setLoading(true);
      fetchModel(`/user/${userId}`)
        .then((data) => {
          setCurrentUser(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching user for Topbar:", err);
          setCurrentUser(null);
          setLoading(false);
        });
    } else {
      setCurrentUser(null);
    }
  }, [userId]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const getSubtitle = () => {
    // Blog routes
    if (location.pathname === "/") return "Trang chủ";
    if (location.pathname.startsWith("/post/")) return "Đọc bài viết";
    if (location.pathname === "/login") return "Login";
    if (location.pathname === "/admin") return "Dashboard";
    
    // User routes
    if (location.pathname === "/users") return "Tất cả người dùng";
    
    if (userId) {
      
      if (!currentUser) return `User ${userId} (không tìm thấy)`;
      
      const fullName = `${currentUser.first_name} ${currentUser.last_name}`;
      
      if (location.pathname.includes("/photos")) {
        return `Ảnh của ${fullName}`;
      }
      
      if (location.pathname.startsWith("/users/")) {
        return `${fullName}`;
      }
    }
    
    return "";
  };

  return (
    <nav className="topbar">
      <div className="nav-container">
        {/* Brand / Logo */}
        <Link to="/" className="nav-brand">
          Photo Sharing Web
        </Link>

        {/* Center Navigation Links */}
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/users">Blog</Link>
          
          {/* Thêm nút Login ở gần Blog - chỉ hiển thị khi chưa đăng nhập */}
          {!user && (
            <Link to="/login" className="nav-login-link">
              Login
            </Link>
          )}
          
          {user && <Link to="/admin">Dashboard</Link>}
          
          {/* Subtitle (hiển thị route hiện tại) */}
          <span className="nav-subtitle">{getSubtitle()}</span>
        </div>

        {/* Right section - User info & actions (đáp ứng yêu cầu đồ án) */}
        <div className="nav-right">
          {user ? (
            <>
              {/* Hiển thị greeting: "Hi <firstname>" */}
              <span className="nav-greeting">
                Hi <strong>{user.first_name || user.login_name}</strong>
              </span>
              
              {/* Nút Add Photo - gọi callback từ component cha */}
              {onAddPhotoClick && (
                <button className="add-photo-btn" onClick={onAddPhotoClick}>
                  + Add Photo
                </button>
              )}
              
              {/* Nút Logout */}
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <span className="login-prompt">Please Login</span>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Topbar;