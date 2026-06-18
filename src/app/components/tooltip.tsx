import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
type TooltipProps = {
  title: string;
  name: string;
};
export default function TooltipDemo({ title, name }: TooltipProps) {
  return (
    <Tooltip title="title" placement="bottom-end">
      <Button>{name}</Button>
    </Tooltip>
  );
}
