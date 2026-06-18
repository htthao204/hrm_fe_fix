import PageToolbar from "../../../../components/PageToolbar";
import { Button } from "@mui/material";
import {
  Add,
  Download,
  Upload,
  Delete,
  Description,
} from "@mui/icons-material";

interface Props {
  onAdd: () => void;
  onImport?: () => void;
  onExport?: () => void;
  onDeleteMultiple?: () => void;
  onDownloadTemplate?: () => void;
  selectedCount?: number;
}

export default function ShiftAssignmentToolbar({
  onAdd,
  onImport,
  onExport,
  onDeleteMultiple,
  onDownloadTemplate,
  selectedCount = 0,
}: Props) {
  const actions = (
    <>
      <Button
        variant="outlined"
        startIcon={<Description />}
        size="medium"
        onClick={onDownloadTemplate}
      >
        Template
      </Button>
      <Button
        variant="outlined"
        startIcon={<Upload />}
        size="medium"
        onClick={onImport}
      >
        Nhập file
      </Button>
      <Button
        variant="outlined"
        startIcon={<Download />}
        size="medium"
        onClick={onExport}
      >
        Xuất file
      </Button>

      {selectedCount > 0 && (
        <Button
          variant="outlined"
          startIcon={<Delete />}
          color="error"
          onClick={onDeleteMultiple}
        >
          Xóa ({selectedCount})
        </Button>
      )}

      <Button
        variant="contained"
        startIcon={<Add />}
        onClick={onAdd}
        className="add-button"
      >
        Thêm phân ca
      </Button>
    </>
  );

  return (
    <PageToolbar
      breadcrumbs={[
        { label: "Trang chủ", href: "/" },
        { label: "Chấm công", href: "/attendance" },
        { label: "Phân ca", active: true },
      ]}
      actions={actions}
    />
  );
}
