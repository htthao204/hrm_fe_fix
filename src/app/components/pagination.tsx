import { Box, Pagination } from "@mui/material";
import type { ChangeEvent } from "react";
import { theme } from "../theme";

type PaginationProps = {
  page: number; // trang hiện tại
  pageSize: number; // số phần tử mỗi trang
  total: number; // tổng số phần tử
  onChange: (page: number) => void; // callback khi đổi trang
  style?: any;
};

export default function PaginationComponent({
  page,
  pageSize,
  total,
  onChange,
  style = {},
}: PaginationProps) {
  const count = Math.ceil(total / pageSize);

  const handleChange = (_: ChangeEvent<unknown>, value: number) => {
    onChange(value);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        height: 40,
        gap: 2,
        p: 1,

        ...style,
      }}
    >
      <Pagination
        count={count}
        page={page}
        onChange={handleChange}
        variant="outlined"
        shape="rounded"
        sx={{
          "& .MuiPaginationItem-root": {
            borderRadius: "8px",
            borderColor: "#d0d0d0", // màu viền
            color: "#333", // màu chữ
            backgroundColor: theme.light.colors.bgWhite,
            fontWeight: 700,
          },
          "& .MuiPaginationItem-root.Mui-selected": {
            backgroundColor: theme.light.colors.bgWhite,
            color: theme.light.colors.main,
            borderColor: theme.light.colors.main,
            fontWeight: 700,
          },
        }}
      />
    </Box>
  );
}
