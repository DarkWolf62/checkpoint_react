import axios from "axios";

const API_KEY = (process.env.REACT_APP_API_KEY ?? "http://localhost:8080") 
const BASE_ENDPOINT = (process.env.REACT_APP_BASE_ENDPOINT ?? "/api")
export const instance = axios.create({
    baseURL: API_KEY + BASE_ENDPOINT,
});