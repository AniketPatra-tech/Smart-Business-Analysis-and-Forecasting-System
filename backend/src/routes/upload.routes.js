
import express from "express";

import { uploadCSV } from "../controller/upload.controller.js";
import upload from "../middleware/upload.middleware.js";


const router = express.Router();

router.post(
  "/upload",
  upload.single("file"),
  uploadCSV
);

export default router;
