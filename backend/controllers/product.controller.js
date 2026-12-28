
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";

// CREATE PRODUCT (ADMIN ONLY)
export const createProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      category,
      stock,
      image,
    } = req.body || {};

    if (!name || price === undefined || price === "") {
      return res.status(400).json({
        success: false,
        message: "Name and price are required",
      });
    }

    const productImage = req.file
      ? `/uploads/${req.file.filename}`
      : image || "";

    const product = await Product.create({
      name,
      price: Number(price),
      description,
      category,
      stock: stock === "" || stock === undefined ? 0 : Number(stock),
      image: productImage,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Product created",
      product,
    });
  } catch (error) {
    console.error("Create product error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to create product",
    });
  }
};

// GET ALL PRODUCTS (PUBLIC)
// Supports pagination, search, category, price range and sorting.
export const getProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(
      1,
      Math.min(50, parseInt(req.query.limit) || 12)
    );

    const {
      category,
      search,
      minPrice,
      maxPrice,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const filter = {};

    // Category filter
    if (category && category !== "all") {
      filter.category = category;
    }

    // Search by product name
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.name = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};

      if (minPrice !== undefined && minPrice !== "") {
        filter.price.$gte = Number(minPrice);
      }

      if (maxPrice !== undefined && maxPrice !== "") {
        filter.price.$lte = Number(maxPrice);
      }
    }

    // Only allow valid sorting fields
    const allowedSortFields = [
      "name",
      "price",
      "createdAt",
      "stock",
    ];

    const selectedSort = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortDirection = sortOrder === "asc" ? 1 : -1;

    const sort = {
      [selectedSort]: sortDirection,
    };

    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalProducts / limit);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get products error:", error);

    res.status(500).json({
      success: false,
      message: "Error fetching products",
      error: error.message,
    });
  }
};

// UPDATE PRODUCT (ADMIN ONLY)
export const updateProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      description,
      category,
      stock,
      image,
    } = req.body || {};

    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (price !== undefined && price !== "") {
      updateData.price = Number(price);
    }
    if (description !== undefined) {
      updateData.description = description;
    }
    if (category !== undefined) updateData.category = category;
    if (stock !== undefined && stock !== "") {
      updateData.stock = Number(stock);
    }

    // Newly uploaded image takes priority over the URL.
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    } else if (image !== undefined) {
      updateData.image = image;
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Failed to update product",
    });
  }
};

// DELETE PRODUCT (ADMIN ONLY)
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await product.deleteOne();

    res.status(200).json({
      success: true,
      message: "Product deleted",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE PRODUCT BY ID (PUBLIC)
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    res.status(500).json({
      success: false,
      message: "Error fetching product",
      error: error.message,
    });
  }
};

// GET NEW ARRIVALS
export const getNewArrivals = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(
      1,
      Math.min(50, parseInt(req.query.limit) || 4)
    );

    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      Product.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
        hasNextPage: page < Math.ceil(totalProducts / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get new arrivals error:", error);

    res.status(500).json({
      success: false,
      message: "Error fetching new arrivals",
      error: error.message,
    });
  }
};

// GET PRODUCTS BY CATEGORY
export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(
      1,
      Math.min(50, parseInt(req.query.limit) || 12)
    );

    const skip = (page - 1) * limit;

    const [products, totalProducts] = await Promise.all([
      Product.find({ category })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments({ category }),
    ]);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalProducts / limit),
        totalProducts,
        limit,
        category,
      },
    });
  } catch (error) {
    console.error("Get products by category error:", error);

    res.status(500).json({
      success: false,
      message: "Error fetching products by category",
      error: error.message,
    });
  }
};

// GET ALL CATEGORIES
export const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $match: {
          category: {
            $nin: [null, ""],
          },
        },
      },
      {
        $group: {
          _id: "$category",
          productCount: { $sum: 1 },
          image: { $first: "$image" },
        },
      },
      {
        $project: {
          name: "$_id",
          productCount: 1,
          image: 1,
          _id: 0,
        },
      },
      {
        $sort: { name: 1 },
      },
    ]);

    if (!categories || categories.length === 0) {
      return res.status(200).json([]);
    }

    res.status(200).json(categories);
  } catch (error) {
    console.error("Get categories error:", error);

    res.status(500).json({
      message: "Error fetching categories",
      error: error.message,
    });
  }
};

// ADD NEW CATEGORY (ADMIN ONLY)
export const addCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    const trimmedName = name.trim();

    const exists = await Product.findOne({
      category: trimmedName,
    });

    if (exists) {
      return res.status(409).json({
        message: "Category already exists",
      });
    }

    res.status(201).json({
      message: "Category added successfully",
      category: {
        name: trimmedName,
        productCount: 0,
      },
    });
  } catch (error) {
    console.error("Add category error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DELETE CATEGORY (ADMIN ONLY)
export const deleteCategory = async (req, res) => {
  try {
    const { name } = req.params;
    const decodedName = decodeURIComponent(name);

    const result = await Product.updateMany(
      { category: decodedName },
      { $set: { category: "Uncategorized" } }
    );

    res.status(200).json({
      message: `Category "${decodedName}" removed from ${result.modifiedCount} products`,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Delete category error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// DASHBOARD STATS (ADMIN ONLY)
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalUsers,
      categories,
      outOfStock,
      lowStock,
      totalValueResult,
      recentProducts,
      recentUsers,
    ] = await Promise.all([
      Product.countDocuments(),

      User.countDocuments(),

      Product.distinct("category"),

      Product.countDocuments({ stock: 0 }),

      Product.countDocuments({
        stock: { $gt: 0, $lte: 5 },
      }),

      Product.aggregate([
        {
          $group: {
            _id: null,
            totalValue: {
              $sum: {
                $multiply: ["$price", "$stock"],
              },
            },
          },
        },
      ]),

      Product.find()
        .select("name image price stock category createdAt")
        .sort({ createdAt: -1 })
        .limit(2)
        .lean(),

      User.find()
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .limit(2)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      totalProducts,
      totalUsers,
      totalCategories: categories.filter(
        (category) => category && category.trim() !== ""
      ).length,
      outOfStock,
      lowStock,
      totalValue: totalValueResult[0]?.totalValue || 0,
      recentProducts,
      recentUsers,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};
