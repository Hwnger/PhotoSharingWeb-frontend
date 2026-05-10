import React, { useState, useEffect } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Divider,
  Paper,
  Box,
  Link,
  CircularProgress,
  TextField,
  Button,
  Alert,
  IconButton,
} from "@mui/material";
import { useParams, Link as RouterLink } from "react-router-dom";
import AddCommentIcon from "@mui/icons-material/AddComment";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";
import { useAuth } from "../../context/AuthContext";

const getImageUrl = (fileName) => {
  return `http://localhost:8080/images/${fileName}`;
};

function UserPhotos() {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [commentText, setCommentText] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentError, setCommentError] = useState({});
  const [commentSuccess, setCommentSuccess] = useState({});
  
  const { user: currentUser } = useAuth();
  const isLoggedIn = !!currentUser;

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

  // Fetch photos và user data
  const fetchData = () => {
    setLoading(true);
    setError(null);
    
    Promise.all([
      fetchModel(`/user/${userId}`),
      fetchModel(`/photosOfUser/${userId}`)
    ])
      .then(([userData, photosData]) => {
        setUser(userData);
        
        const photosWithImages = photosData.map((photo) => ({
          ...photo,
          imageSrc: getImageUrl(photo.file_name),
          
        }));

        const sortedPhotos = [...photosWithImages].sort(
          (a, b) => new Date(b.date_time) - new Date(a.date_time)
        );

        setPhotos(sortedPhotos);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching user/photos:", err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  // Handle comment text change
  const handleCommentChange = (photoId, value) => {
    setCommentText(prev => ({ ...prev, [photoId]: value }));
    // Clear error when user starts typing
    if (commentError[photoId]) {
      setCommentError(prev => ({ ...prev, [photoId]: null }));
    }
  };

  // Handle comment submission
  const handleAddComment = async (photoId) => {
    const text = commentText[photoId]?.trim();
    
    if (!text) {
      setCommentError(prev => ({ ...prev, [photoId]: "Comment cannot be empty" }));
      return;
    }

    setCommentLoading(prev => ({ ...prev, [photoId]: true }));
    setCommentError(prev => ({ ...prev, [photoId]: null }));
    setCommentSuccess(prev => ({ ...prev, [photoId]: null }));

    try {
      const response = await fetch(`http://localhost:8080/commentsOfPhoto/${photoId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ comment: text }),
      });

      const data = await response.json();

      if (response.ok || response.status === 201) {
        // Comment added successfully
        setCommentSuccess(prev => ({ ...prev, [photoId]: "Comment added successfully!" }));
        setCommentText(prev => ({ ...prev, [photoId]: "" }));
        
        // Refresh photos to show new comment
        fetchData();
        
        // Clear success message after 3 seconds
        setTimeout(() => {
          setCommentSuccess(prev => ({ ...prev, [photoId]: null }));
        }, 3000);
      } else {
        setCommentError(prev => ({ ...prev, [photoId]: data.error || "Failed to add comment" }));
      }
    } catch (err) {
      console.error("Error adding comment:", err);
      setCommentError(prev => ({ ...prev, [photoId]: "Network error. Please try again." }));
    } finally {
      setCommentLoading(prev => ({ ...prev, [photoId]: false }));
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Loading photos...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Typography sx={{ p: 2, color: "error.main" }}>
        Error: {error}
      </Typography>
    );
  }

  if (!user) {
    return (
      <Typography sx={{ p: 2, color: "error.main" }}>
        User not found with ID: {userId}
      </Typography>
    );
  }

  if (!photos.length) {
    return (
      <Typography sx={{ p: 2 }}>
        No photos found for {user.first_name} {user.last_name}
      </Typography>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" gutterBottom>
        Photos of {user.first_name} {user.last_name}
      </Typography>

      <Grid container spacing={3}>
        {photos.map((photo) => (
          <Grid item xs={12} key={photo._id}>
            <Card>
              <CardMedia
                component="img"
                image={photo.imageSrc}
                alt={`Photo by ${user.first_name}`}
                sx={{
                  maxHeight: 500,
                  objectFit: "contain",
                  bgcolor: "#f5f5f5"
                }}
              />

              <CardContent>
                <Typography variant="caption" color="text.secondary">
                  Posted on: {formatDate(photo.date_time)}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="h6" gutterBottom>
                  Comments ({photo.comments?.length || 0})
                </Typography>

                {/* === PHẦN THÊM COMMENT === */}
                {isLoggedIn && (
                  <Box sx={{ mb: 3 }}>
                    <TextField
                      fullWidth
                      multiline
                      rows={2}
                      variant="outlined"
                      placeholder="Write a comment..."
                      value={commentText[photo._id] || ""}
                      onChange={(e) => handleCommentChange(photo._id, e.target.value)}
                      disabled={commentLoading[photo._id]}
                      sx={{ mb: 1 }}
                    />
                    {commentError[photo._id] && (
                      <Alert severity="error" sx={{ mb: 1 }}>
                        {commentError[photo._id]}
                      </Alert>
                    )}
                    {commentSuccess[photo._id] && (
                      <Alert severity="success" sx={{ mb: 1 }}>
                        {commentSuccess[photo._id]}
                      </Alert>
                    )}
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={<AddCommentIcon />}
                      onClick={() => handleAddComment(photo._id)}
                      disabled={commentLoading[photo._id] || !commentText[photo._id]?.trim()}
                    >
                      {commentLoading[photo._id] ? "Adding..." : "Add Comment"}
                    </Button>
                  </Box>
                )}

                {!isLoggedIn && (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Please login to add comments
                  </Alert>
                )}

                {/* Hiển thị comments */}
                {!photo.comments || photo.comments.length === 0 ? (
                  <Typography color="text.secondary">
                    No comments yet.
                  </Typography>
                ) : (
                  photo.comments.map((comment) => (
                    <Paper
                      key={comment._id}
                      sx={{
                        p: 2,
                        mb: 2,
                        bgcolor: "#f9f9f9",
                        "&:hover": { bgcolor: "#f0f0f0" },
                      }}
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                      >
                        {formatDate(comment.date_time)}
                      </Typography>

                      <Typography sx={{ mt: 1 }}>
                        <Link
                          component={RouterLink}
                          to={`/users/${comment.user._id}`}
                          underline="hover"
                          sx={{ fontWeight: "bold" }}
                        >
                          {comment.user.first_name} {comment.user.last_name}
                        </Link>
                        : {comment.comment}
                      </Typography>
                    </Paper>
                  ))
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default UserPhotos;