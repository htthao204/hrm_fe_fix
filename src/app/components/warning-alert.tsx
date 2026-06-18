import { Alert, AlertTitle } from "@mui/material";
import React from "react";

export default function WarningAlertComponent() {
  return (
    <div>
      <Alert severity="warning">
        <AlertTitle>Warning</AlertTitle>
        This is a warning Alert with a cautious title.
      </Alert>
    </div>
  );
}
