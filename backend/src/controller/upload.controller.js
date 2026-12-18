
import { processCSV } from "../services/upload.service.js";

export const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV file.",
      });
    }

    const userId = req.user.id;

    const result = await processCSV(req.file.path, userId);

    return res.status(200).json({
      success: true,
      message: "CSV processing completed.",
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "CSV processing failed.",
    });
  }
};
