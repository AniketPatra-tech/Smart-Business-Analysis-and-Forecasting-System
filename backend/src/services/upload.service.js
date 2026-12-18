
import fs from "fs";
import csv from "csv-parser";

import { saveBusinessData } from "../repositories/businessdata.repository.js";

const requiredColumns = [
  "orderid",
  "orderdate",
  "productname",
  "quantity",
  "sellingprice",
  "purchasecost",
];

const readCSVFile = (filePath) => {
  return new Promise((resolve, reject) => {
    const rows = [];
    let headers = [];

    fs.createReadStream(filePath)
      .pipe(
        csv({
          mapHeaders: ({ header }) =>
            header.trim().toLowerCase().replace(/[^a-z0-9]/g, ""),
        })
      )
      .on("headers", (headerList) => {
        headers = headerList;
      })
      .on("data", (row) => {
        rows.push(row);
      })
      .on("end", () => {
        resolve({ headers, rows });
      })
      .on("error", reject);
  });
};

export const processCSV = async (filePath, userId) => {
  try {
    const { headers, rows } = await readCSVFile(filePath);

    if (rows.length === 0) {
      throw new Error("CSV file is empty.");
    }

    const missingColumns = requiredColumns.filter(
      (column) => !headers.includes(column)
    );

    if (missingColumns.length > 0) {
      throw new Error(
        `Missing required columns: ${missingColumns.join(", ")}`
      );
    }

    const validRecords = [];
    const errors = [];
    const orderIds = new Set();

    rows.forEach((row, index) => {
      const rowNumber = index + 2;

      const orderId = row.orderid?.trim();
      const productName = row.productname?.trim();
      const orderDate = new Date(row.orderdate);
      const quantity = Number(row.quantity);
      const sellingPrice = Number(row.sellingprice);
      const purchaseCost = Number(row.purchasecost);

      let error = "";

      if (!orderId || !productName) {
        error = "Order ID and Product Name are required.";
      } else if (orderIds.has(orderId)) {
        error = "Duplicate Order ID in CSV file.";
      } else if (isNaN(orderDate.getTime())) {
        error = "Invalid Order Date.";
      } else if (!Number.isInteger(quantity) || quantity < 1) {
        error = "Quantity must be a positive whole number.";
      } else if (
        !Number.isFinite(sellingPrice) ||
        sellingPrice < 0
      ) {
        error = "Invalid Selling Price.";
      } else if (
        !Number.isFinite(purchaseCost) ||
        purchaseCost < 0
      ) {
        error = "Invalid Purchase Cost.";
      }

      if (error) {
        errors.push({
          row: rowNumber,
          message: error,
        });
        return;
      }

      orderIds.add(orderId);

      validRecords.push({
        userId,
        orderId,
        orderDate,
        productName,
        category: row.category?.trim() || "Other",
        quantity,
        sellingPrice,
        purchaseCost,
        customerId: row.customerid?.trim() || "",
        orderStatus: row.orderstatus?.trim() || "Completed",
      });
    });

    let savedRecords = [];

    if (validRecords.length > 0) {
      savedRecords = await saveBusinessData(validRecords);
    }

    return {
      totalRows: rows.length,
      successfulRows: savedRecords.length,
      failedRows: errors.length,
      errors,
    };
  } finally {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};
