import { Alert, AlertTitle } from "@mui/material";
import React from "react";

export default function ErrorAlertComponent() {
  return (
    <div>
      <Alert severity="success">
        <AlertTitle>Success</AlertTitle>
        This is a success Alert with an encouraging title.
      </Alert>
    </div>
  );
}
