import { api } from "./api";

export const uploadDoc = async (formData: FormData) =>
  await api.post("/docs", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

export const getAllDocs = async () => await api.get("/docs");
