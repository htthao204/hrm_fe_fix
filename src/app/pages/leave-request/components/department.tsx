import {
  List,
  ListItemButton,
  ListItemText,
  Collapse,
  Box,
} from "@mui/material";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { useState, useEffect, useRef } from "react";
import { useLayout } from "../../../theme/layout";
import { theme, typography } from "../../../theme";
import TextIcon from "../../../components/text-icon";
import HomeIcon from "@mui/icons-material/Home";

import departmentApi from "../../../../api/departmentApi";

export default function DepartmentList() {
  const [open, setOpen] = useState(true);
  const [departments, setDepartments] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const loader = useRef<HTMLDivElement | null>(null);
  const { width } = useLayout();
  const pageSize = 10;

  // 🟢 Lấy dữ liệu từ API
  const fetchDepartments = async (pageNum: number) => {
    try {
      const res = await departmentApi.getAll(pageNum, pageSize);
      console.log("department:", res.data);
      const newDepartments = res.data.data || [];
      setDepartments((prev) => [...prev, ...newDepartments]);
      if (newDepartments.length < pageSize) setHasMore(false);
    } catch (error) {
      console.error("Failed to fetch departments:", error);
    }
  };

  useEffect(() => {
    fetchDepartments(page);
  }, [page]);

  // 🟢 Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => {
      if (loader.current) observer.unobserve(loader.current);
    };
  }, [hasMore]);

  return (
    <Box
      style={{
        width: width * 0.15,
        height: "100%",
        minWidth: 150,
        borderRadius: 5,
        background: theme.light.colors.bgWhite,
        border: `1px solid ${theme.light.colors.borderLightGray}`,
      }}
    >
      <TextIcon
        label="Phòng ban"
        iconLeft={<HomeCityOutline />}
        textStyle={{
          ...typography.text_fb_s16,
          color: theme.light.colors.textWhite,
        }}
        containerStyle={{
          backgroundColor: theme.light.colors.main,
          borderTopLeftRadius: 5,
          color: theme.light.colors.white,
          borderTopRightRadius: 5,
        }}
      />
      <List component="nav">
        <ListItemButton onClick={() => setOpen(!open)}>
          <ListItemText primary="Tất cả" />
          {open ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={open} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ ml: 2 }}>
            {departments.map((item, index) => (
              <ListItemButton key={item.id || index} sx={{ pl: 4 }}>
                <ListItemText primary={item.name} />
              </ListItemButton>
            ))}
            {/* div để observer detect */}
            <div ref={loader} />
          </List>
        </Collapse>
      </List>
    </Box>
  );
}
