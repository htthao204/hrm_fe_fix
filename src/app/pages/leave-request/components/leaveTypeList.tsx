import {
  List,
  ListItemButton,
  ListItemText,
  Collapse,
  Box,
  Typography,
  CircularProgress,
} from "@mui/material";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { useState, useEffect, useRef } from "react";
import { useLayout } from "../../../theme/layout";
import { theme, typography } from "../../../theme";
import TextIcon from "../../../components/text-icon";
import HomeIcon from "@mui/icons-material/Home";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import { leaveTypeApi } from "../service/leaveTypeApi";
import "./LeaveTypeList.css";

type LeaveTypeListProps = {
  selectedLeaveTypeId: number | null;
  onSelect: (id: number | null) => void;
};

export default function LeaveTypeList({
  selectedLeaveTypeId,
  onSelect,
}: LeaveTypeListProps) {
  const [open, setOpen] = useState(true);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const loader = useRef<HTMLDivElement | null>(null);
  const { width } = useLayout();
  const pageSize = 10;

  const fetchLeaveTypes = async (pageNum: number) => {
    setLoading(true);
    try {
      const res = await leaveTypeApi.getAllPaging(pageNum, pageSize);
      console.log("data:", res.data);
      const newLeaveTypes = res.data.data || [];

      if (pageNum === 1) {
        setLeaveTypes(newLeaveTypes);
      } else {
        setLeaveTypes((prev) => {
          const ids = new Set(prev.map((item) => item.id));
          const filteredNew = newLeaveTypes.filter(
            (item: any) => !ids.has(item.id)
          );
          return [...prev, ...filteredNew];
        });
      }

      if (newLeaveTypes.length < pageSize) setHasMore(false);
    } catch (error) {
      console.error("Failed to fetch leave types:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveTypes(page);
  }, [page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1 }
    );
    if (loader.current) observer.observe(loader.current);
    return () => {
      if (loader.current) observer.unobserve(loader.current);
    };
  }, [hasMore, loading]);

  return (
    <Box className="leave-type-list-container">
      <Box className="leave-type-list">
        {/* Header */}
        <Box className="leave-type-list-header">
          <TextIcon label="Loại nghỉ phép" iconLeft={<LocationCityIcon />} />
        </Box>

        {/* List Content */}
        <Box className="leave-type-list-content">
          <List component="nav" sx={{ p: 0 }}>
            {/* All Leave Types */}
            <ListItemButton
              className={`leave-type-item ${
                selectedLeaveTypeId === null ? "active" : ""
              }`}
              onClick={() => onSelect(null)}
            >
              <ListItemText primary="Tất cả loại nghỉ phép" />
              {open ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>

            <Collapse in={open} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {leaveTypes.map((item, index) => (
                  <ListItemButton
                    key={`${item.id}-${index}`}
                    className={`leave-type-item ${
                      selectedLeaveTypeId === item.id ? "active" : ""
                    }`}
                    onClick={() => onSelect(item.id)}
                  >
                    <ListItemText primary={item.name} />
                  </ListItemButton>
                ))}

                {/* Loading indicator */}
                {loading && (
                  <Box className="leave-type-loading">
                    <CircularProgress size={20} />
                  </Box>
                )}

                {/* Load more trigger */}
                {hasMore && <div ref={loader} className="load-more-trigger" />}
              </List>
            </Collapse>
          </List>
        </Box>
      </Box>
    </Box>
  );
}
