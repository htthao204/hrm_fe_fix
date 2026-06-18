import { Alert, AlertTitle } from "@mui/material";
import React from "react";

export default function ErrorAlertComponent() {
  return (
    <div>
      <Alert severity="error">
        <AlertTitle>Error</AlertTitle>
        This is an error Alert with a scary title.
      </Alert>
    </div>
  );
}
