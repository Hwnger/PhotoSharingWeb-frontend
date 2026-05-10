import React from "react";
import { Box, Typography } from "@mui/material";

function UserDetailDefault() {
  return (
    <Box textAlign="center" py={10}>
      <Typography variant="h4" color="text.secondary" gutterBottom>
        Chọn một người dùng từ danh sách bên trái
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Nhấp vào tên bất kỳ để xem thông tin chi tiết và ảnh của họ
      </Typography>
    </Box>
  );
}

export default UserDetailDefault;