import axios from "axios";

const API_URL = 'http://localhost:5000/api';

const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {'Content-Type': 'application/json',},
})

axiosInstance.interceptors.request.use((config) => {
    const userInfo = localStorage.getItem("userInfo");
    if(userInfo) {
        const user = JSON.parse(userInfo);
        config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default axiosInstance;