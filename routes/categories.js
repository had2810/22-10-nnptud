const express = require("express");
const router = express.Router();
const Category = require("../schemas/category");
const { Response } = require("../utils/responseHandler");
const { Authentication, Authorization } = require("../utils/authHandler");

/* GET all categories (only non-deleted) */
router.get(
  "/",
  Authentication,
  Authorization("ADMIN", "MOD", "USER"),
  async function (req, res, next) {
    try {
      const categories = await Category.find({ isDelete: false });
      Response(res, 200, true, categories);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);

/* GET category by ID */
router.get(
  "/:id",
  Authentication,
  Authorization("ADMIN", "MOD", "USER"),
  async function (req, res, next) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category || category.isDelete) {
        return Response(
          res,
          404,
          false,
          "Category not found or has been deleted"
        );
      }
      Response(res, 200, true, category);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);

/* POST create  */
router.post(
  "/",
  Authentication,
  Authorization("ADMIN", "MOD"),
  async function (req, res, next) {
    try {
      const newCategory = new Category({
        name: req.body.name,
      });
      await newCategory.save();
      Response(res, 201, true, newCategory);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);

/* PUT update */
router.put(
  "/:id",
  Authentication,
  Authorization("ADMIN", "MOD"),
  async function (req, res, next) {
    try {
      const updatedCategory = await Category.findByIdAndUpdate(
        req.params.id,
        { name: req.body.name },
        { new: true }
      );
      if (!updatedCategory || updatedCategory.isDelete) {
        return Response(
          res,
          404,
          false,
          "Category not found or has been deleted"
        );
      }
      Response(res, 200, true, updatedCategory);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);


module.exports = router;
