import express from "express";

import {
  createProducts,
  createReviewForProduct,
  deleteProduct,
  getAdminProducts,
  getAllProducts,
  getSingleProduct,
  updateProduct,
} from "../controller/product.controller.js";

import { roleBaseAccess, verifyUserAuth } from "../middleware/userAuth.js";

const router = express.Router();

//Routes
router.route("/products").get(verifyUserAuth, getAllProducts);
router
  .route("/admin/products")
  .get(verifyUserAuth, roleBaseAccess("admin"), getAdminProducts);

router
  .route("/admin/product/create")
  .post(verifyUserAuth, roleBaseAccess("admin"), createProducts);

router
  .route("/admin/product/:id")
  .put(verifyUserAuth, roleBaseAccess("admin"), updateProduct)
  .delete(verifyUserAuth, roleBaseAccess("admin"), deleteProduct);

router.route("/product/:id").get(getSingleProduct);
router.route("/review").put(verifyUserAuth, createReviewForProduct);

export default router;
