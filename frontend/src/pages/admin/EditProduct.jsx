
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ProductForm from "../../components/ProductForm";
import toast from "react-hot-toast";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/products/${id}`, {
          withCredentials: true,
        });

        if (res.data.success && res.data.product) {
          setProduct(res.data.product);
        } else if (res.data._id) {
          setProduct(res.data);
        } else {
          toast.error("Product not found");
          navigate("/admin/products");
        }
      } catch (error) {
        console.error("Fetch product error:", error);

        toast.error(
          error.response?.data?.message || "Failed to load product"
        );

        navigate("/admin/products");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate]);

  const handleUpdate = async (data) => {
    try {
      await axios.put(`/products/${id}`, data, {
        withCredentials: true,
      });

      toast.success("Product updated successfully");
      navigate("/admin/products");
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
      console.error("Update error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-10 text-center text-gray-500">
        😕 Product not found
      </div>
    );
  }

  return (
    <ProductForm
      product={product}
      onSave={handleUpdate}
      onClose={() => navigate("/admin/products")}
    />
  );
}
