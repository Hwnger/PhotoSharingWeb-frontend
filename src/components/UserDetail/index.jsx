import React, { useState, useEffect } from "react";
import { 
  Typography, 
  Card, 
  CardContent, 
  Button, 
  Grid, 
  Divider, 
  Avatar, 
  CircularProgress,
  Box
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";

import "./styles.css";
import fetchModel from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetchModel(`/user/${userId}`)
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching user detail:", err);
        setError(err.message);
        setLoading(false);
      });
  }, [userId]);

  const handleViewPhotos = () => {
    navigate(`/users/${userId}/photos`);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography variant="body1" sx={{ p: 2, color: "error.main" }}>
        Error: {error}
      </Typography>
    );
  }

  if (!user) {
    return (
      <Typography variant="body1" sx={{ p: 2, color: "error.main" }}>
        User not found with ID: {userId}
      </Typography>
    );
  }

  return (
    <Card sx={{ 
      width: 700,
      minWidth: 700,
      maxWidth: 700,
      height: 500,
      m: 2, 
      mx: 'auto',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <CardContent sx={{ flex: 1, overflow: 'auto' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <Avatar sx={{ width: 80, height: 80, bgcolor: "primary.main" }}>
              {user.first_name.charAt(0).toUpperCase()}
            </Avatar>
          </Grid>
          <Grid item xs>
            <Typography variant="h4" gutterBottom noWrap>
              {user.first_name} {user.last_name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              User ID: {user._id}
            </Typography>
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="h6" gutterBottom>
          Contact Information
        </Typography>
        
        {user.location && (
          <Typography variant="body1" sx={{ mt: 1 }}>
            Location: {user.location}
          </Typography>
        )}
        
        {user.occupation && (
          <Typography variant="body1" sx={{ mt: 1 }}>
            Occupation: {user.occupation}
          </Typography>
        )}
        
        {user.description && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              About
            </Typography>
            <Typography variant="body1" sx={{ fontStyle: 'italic' }}>
              "{user.description}"
            </Typography>
          </>
        )}
        
        <Divider sx={{ my: 2 }} />
        
        <Button 
          variant="contained" 
          color="primary" 
          onClick={handleViewPhotos}
          sx={{ mt: 2 }}
          fullWidth
        >
          View Photos
        </Button>
      </CardContent>
    </Card>
  );
}

export default UserDetail;