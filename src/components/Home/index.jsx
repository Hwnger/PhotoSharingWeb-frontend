import React from "react";
import { Box, Container, Typography, Paper } from "@mui/material";

function Home() {
  return (
    <Container maxWidth="md" sx={{ mt: 8 }}>
      <Paper
        elevation={3}
        sx={{
          p: 6,
          textAlign: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          borderRadius: 4,
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom sx={{ color: "white" }}>
          Final project
        </Typography>
        <Typography variant="h2" component="h1" gutterBottom sx={{ color: "white", fontWeight: "bold" }}>
          Photo Sharing Web
        </Typography>
      </Paper>
    </Container>
  );
}

export default Home;