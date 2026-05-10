import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Grid, Paper } from "@mui/material";
import UserList from "../UserList";

function UserLayout() {
  const location = useLocation();
  const isPhotosPage = location.pathname.includes("/photos");

  return (
    <Grid container spacing={2} sx={{ width: "100%" }}>
      
      {/* Cột trái */}
      {!isPhotosPage && (
        <Grid item xs={12} md={4} lg={3}>
          <Paper
            elevation={3}
            sx={{
              p: 2,
              minHeight: "100vh",
            }}
          >
            <UserList />
          </Paper>
        </Grid>
      )}

      {/* Cột phải */}
      <Grid item xs={12} md={isPhotosPage ? 12 : 8} lg={isPhotosPage ? 12 : 9}>
        <Paper
          elevation={3}
          sx={{
            p: isPhotosPage ? 1 : 3,
            minHeight: "100vh",
            overflow: "visible", 
          }}
        >
          <div style={{ width: "100%" }}>
            <Outlet />
          </div>
        </Paper>
      </Grid>
    </Grid>
  );
}

export default UserLayout;