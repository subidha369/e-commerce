import api from "./api";

export const getCart         = ()            => api.get("/cart");
export const addToCart       = (productId)   => api.post("/cart/add", { productId });
export const increaseQty     = (productId)   => api.put("/cart/increase", { productId });
export const decreaseQty     = (productId)   => api.put("/cart/decrease", { productId });
export const deleteCartItem  = (productId)   => api.delete("/cart/delete", { data: { productId } });