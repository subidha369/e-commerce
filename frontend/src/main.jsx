import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import axios from "axios";
import App from "./App.jsx";
import { CartProvider } from "./context/CartContext.jsx"; // ✅ Import CartProvider
import "./index.css";

// ✅ GLOBAL AXIOS CONFIG
axios.defaults.baseURL = "http://localhost:8000/api";
axios.defaults.withCredentials = true; // if using cookies

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <CartProvider> {/* ✅ Wrap App with CartProvider */}
      <App />
      <Toaster 
        position="top-right"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 4000,
          className: '!bg-gray-800 !text-white !rounded-xl !p-3',
          success: {
            className: '!bg-green-500 !text-white',
          },
          error: {
            className: '!bg-red-500 !text-white',
          },
        }}
      />
    </CartProvider>
  </BrowserRouter>
);