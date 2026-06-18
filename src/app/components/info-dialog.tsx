import { Alert, AlertTitle } from "@mui/material";
import React from "react";

export default function ErrorAlertComponent() {
  return (
    <div>
      <Alert severity="info">
        <AlertTitle>Info</AlertTitle>
        This is an info Alert with an informative title.
      </Alert>
    </div>
  );
}
