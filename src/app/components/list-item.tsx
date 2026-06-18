import * as React from "react";
import Box from "@mui/material/Box";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import { theme } from "../theme";

type ListItemType = {
  text: string;
  icon?: React.ReactNode;
};

type ListItemProps = {
  list: ListItemType[];
  style?: any;
  styleIcon?: any;
};

export default function CustomList({
  list,
  style = { width: "100%", bgcolor: theme.light.colors.bgLightGray },
  styleIcon,
}: ListItemProps) {
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);

  const handleListItemClick = (index: number) => {
    setSelectedIndex(index);
  };

  return (
    <Box style={style}>
      <List component="nav">
        {list.map((item, index) => (
          <ListItemButton
            key={index}
            selected={selectedIndex === index}
            onClick={() => handleListItemClick(index)}
          >
            {item.icon && <ListItemIcon>{item.icon}</ListItemIcon>}
            <ListItemText primary={item.text} />
            <Divider />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
