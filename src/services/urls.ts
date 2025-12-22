import { api } from "./api";

export const uploadUrl = (data: { url: string }) =>
  api.post("/urls/process", data);

export const getUrls = () => api.get("/urls");
