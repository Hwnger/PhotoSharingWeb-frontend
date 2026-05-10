import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./AdminDashboard.css";

const getImageUrl = (fileName) => {
  return `http://localhost:8080/images/${fileName}`;
};

function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate(); 
  const [photos, setPhotos] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("photos");

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handlePhotoClick = (photoId) => {
    navigate(`/users/${user?._id}/photos#photo-${photoId}`);
  };

  const fetchUserPhotos = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/photosOfUser/${user._id}`);
      
      const photosWithImages = response.data.map((photo) => ({
        ...photo,
        imageSrc: getImageUrl(photo.file_name),
      }));

      const sortedPhotos = [...photosWithImages].sort(
        (a, b) => new Date(b.date_time) - new Date(a.date_time)
      );
      
      setPhotos(sortedPhotos);
      setError("");
    } catch (err) {
      console.error("Lỗi lấy danh sách ảnh:", err);
      setError("Không thể tải danh sách ảnh");
    } finally {
      setLoading(false);
    }
  };

  const getAllCommentsFromPhotos = () => {
    const allComments = [];
    photos.forEach(photo => {
      if (photo.comments && photo.comments.length > 0) {
        photo.comments.forEach(comment => {
          allComments.push({
            ...comment,
            photoId: photo._id,
            photoFileName: photo.file_name,
            formattedDate: formatDate(comment.date_time)
          });
        });
      }
    });
    return allComments.sort((a, b) => new Date(b.date_time) - new Date(a.date_time));
  };

  useEffect(() => {
    if (activeTab === "photos") {
      fetchUserPhotos();
    } else if (activeTab === "comments" && photos.length > 0) {
      const allComments = getAllCommentsFromPhotos();
      setComments(allComments);
      setLoading(false);
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (activeTab === "comments" && photos.length > 0) {
      const allComments = getAllCommentsFromPhotos();
      setComments(allComments);
    }
  }, [photos, activeTab]);

  const handleDeletePhoto = async (photoId, e) => {
    e.stopPropagation(); 
    if (!window.confirm("Bạn có chắc chắn muốn xóa ảnh này?")) return;
    
    try {
      await api.delete(`/photos/${photoId}`);
      fetchUserPhotos();
    } catch (err) {
      console.error("Lỗi xóa ảnh:", err);
      setError("Xóa ảnh thất bại");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bình luận này?")) return;
    
    try {
      await api.delete(`/comments/${commentId}`);
      fetchUserPhotos();
    } catch (err) {
      console.error("Lỗi xóa comment:", err);
      setError("Xóa bình luận thất bại");
    }
  };

  if (loading) {
    return <div className="admin-loading">Đang tải dữ liệu...</div>;
  }

  return (
    <div className="admin-dashboard">
      <h1 className="admin-title">Quản lý nội dung</h1>

      {/* Tab navigation */}
      <div className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === "photos" ? "active" : ""}`}
          onClick={() => setActiveTab("photos")}
        >
          Ảnh của tôi ({photos.length})
        </button>
        <button 
          className={`tab-button ${activeTab === "comments" ? "active" : ""}`}
          onClick={() => setActiveTab("comments")}
        >
          Quản lý bình luận ({comments.length})
        </button>
      </div>

      {error && <div className="admin-error">{error}</div>}

      {/* Photos Tab - No comments section */}
      {activeTab === "photos" && (
        <div className="photos-tab">
          {photos.length === 0 ? (
            <div className="empty-state">Bạn chưa có ảnh nào.</div>
          ) : (
            photos.map((photo) => (
              <div 
                key={photo._id} 
                className="photo-card"
                onClick={() => handlePhotoClick(photo._id)}
                style={{ cursor: "pointer" }} 
              >
                <div className="image-container">
                  <img 
                    src={photo.imageSrc} 
                    alt={`Photo by ${user?.first_name}`}
                    className="photo-image"
                    onError={(e) => {
                      e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'%3E%3C/circle%3E%3Cpolyline points='21 15 16 10 5 21'%3E%3C/polyline%3E%3C/svg%3E";
                    }}
                  />
                  <button 
                    className="delete-photo-btn"
                    onClick={(e) => handleDeletePhoto(photo._id, e)} 
                  >
                    ×
                  </button>
                </div>
                
                <div className="photo-info">
                  <span className="photo-date">Posted on: {formatDate(photo.date_time)}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === "comments" && (
        <div className="comments-tab">
          {comments.length === 0 ? (
            <div className="empty-state">Chưa có bình luận nào.</div>
          ) : (
            comments.map((comment) => (
              <div 
                key={comment._id} 
                className="comment-card"
                onClick={() => handlePhotoClick(comment.photoId)} 
                style={{ cursor: "pointer" }}
              >
                <div className="comment-header">
                  <strong className="comment-author">
                    {comment.user?.first_name} {comment.user?.last_name}
                  </strong>
                  <span className="comment-date">
                    {comment.formattedDate}
                  </span>
                  <button 
                    className="delete-photo-btn"
                    onClick={(e) => {
                      e.stopPropagation(); 
                      handleDeleteComment(comment._id);
                    }}
                  >
                    ×
                  </button>
                </div>
                <div className="comment-body">
                  {comment.comment}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;