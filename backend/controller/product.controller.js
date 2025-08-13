import Product from "../models/product.model.js";
import HandleErrors from "../utils/handleError.js";
import handleAsyncError from "../middleware/handleAsyncError.js";
import APIFunctionality from "../utils/apiFunctionality.js";

// http://localhost:8000/api/v1/product/
// 688b541dd32755946766abf3?keyword=shirt

// 1️⃣ Creating Products
export const createProducts = handleAsyncError(async (req, res, next) => {
  req.body.user = req.user.id;
  console.log(req.body);
  console.log(req.user);
  console.log(req.body.user);
  const product = await Product.create(req.body);
  res.status(201).json({
    success: true,
    product,
  });
});

//2️⃣ Get all products
export const getAllProducts = handleAsyncError(async (req, res, next) => {
  const resultPerPage = 3;
  const apiFeatures = new APIFunctionality(Product.find(), req.query)
    .search()
    .filter();

  //Geting filter query before pagination
  const filterQuery = apiFeatures.query.clone();
  const productCount = await filterQuery.countDocuments();

  // Calculate Total page based on the filterd count
  const totalPages = Math.ceil(productCount / resultPerPage);
  const page = Number(req.query.page) || 1;

  if (page > totalPages && productCount > 0) {
    return next(new HandleErrors("This page doesnot exists", 404));
  }

  //Apply Pagination
  apiFeatures.pagination(resultPerPage);

  const products = await apiFeatures.query;

  if (!products || products.length === 0) {
    return next(new HandleErrors("No Product Found", 404));
  }

  res.status(200).json({
    success: true,
    products,
    productCount,
    resultPerPage,
    totalPages,
    currentpage: page,
  });
});

//3️⃣ Update Products
export const updateProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new HandleErrors("Product not found", 404));
  }

  res.status(200).json({ success: true, product });
});

// 4️⃣ Delete Product
export const deleteProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new HandleErrors("Product not found", 404));
  }

  res
    .status(200)
    .json({ success: true, message: "Product Deleted Successfully" });
});

//5️⃣Accessing single product
export const getSingleProduct = handleAsyncError(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new HandleErrors("Product not found", 404));
  }

  res.status(200).json({ success: true, product });
});

///6️⃣ Creating and Updating reviews
export const createReviewForProduct = handleAsyncError(
  async (req, res, next) => {
    const { rating, comment, productId } = req.body;
    const reviews = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    };

    const product = await Product.findById(productId);
    const reviewExists = product.reviews.find(
      (review) => review.user.toString() === req.user.id.toString()
    );

    if (reviewExists) {
      product.reviews.forEach((review) => {
        if (review.user.toString() === req.user.id.toString()) {
          review.rating = rating;
          review.comment = comment;
        }
      });
    } else {
      product.reviews.push(reviews);
    }
    product.numbersOfReviews = product.reviews.length;

    let avg = 0;
    product.reviews.forEach((review) => {
      avg += review.rating;
    });
    product.ratings =
      product.reviews.length > 0 ? avg / product.reviews.length : 0;

    await product.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: "Review added successfully",
      product,
    });
  }
);

/// 7️⃣ Admin - Geting all Products
export const getAdminProducts = handleAsyncError(async (req, res, next) => {
  const products = await Product.find();

  res.status(200).json({ success: true, products });
});
