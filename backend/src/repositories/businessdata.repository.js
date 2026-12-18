
import BusinessData from "../models/BuisnessData.model.js";

export const saveBusinessData = async (data) => {
  return await BusinessData.insertMany(data);
};

export const getBusinessDataByUser = async (userId) => {
  return await BusinessData.find({ userId });
};

export const deleteBusinessDataByUser = async (userId) => {
  return await BusinessData.deleteMany({ userId });
};
