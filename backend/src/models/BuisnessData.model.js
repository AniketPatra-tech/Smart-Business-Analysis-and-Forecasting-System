import mongoose from "mongoose";

const businessDataSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    orderId: {
      type: String,
      required: true,
    },

    orderDate: {
      type: Date,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      default: "Other",
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    purchaseCost: {
      type: Number,
      required: true,
      min: 0,
    },

    customerId: {
      type: String,
      default: "",
    },

    orderStatus: {
      type: String,
      default: "Completed",
    },
  },
  {
    timestamps: true,
  }
);

const BusinessData = mongoose.model("BusinessData", businessDataSchema);

export default BusinessData;
