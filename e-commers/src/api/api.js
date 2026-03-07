import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

//  Attach access token to every request
API.interceptors.request.use(
  (req) => {
    const accessToken = localStorage.getItem("access_token");

    if (accessToken) {
      req.headers.Authorization = `Bearer ${accessToken}`;
    }

    return req;
  },
  (error) => Promise.reject(error)
);

// Handle expired token (401)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      console.warn("Access token expired. Redirecting to login...");

      // remove stored data
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      // redirect to login page
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default API;