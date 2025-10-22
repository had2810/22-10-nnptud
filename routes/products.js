var express = require("express");
var router = express.Router();
let productModel = require("../schemas/product");
let { Response } = require("../utils/responseHandler");
let { Authentication, Authorization } = require("../utils/authHandler");

/* GET users listing. */
router.get(
  "/",
  Authentication,
  Authorization("ADMIN", "MOD", "USER"),
  async function (req, res, next) {
    let products = await productModel.find({ isDelete: false });
    Response(res, 200, true, products);
  }
);

router.get(
  "/:id",
  Authentication,
  Authorization("ADMIN", "MOD", "USER"),
  async function (req, res, next) {
    try {
      let item = await productModel.findById(req.params.id);
      Response(res, 200, true, item);
    } catch (error) {
      Response(res, 404, false, error);
    }
  }
);

router.post(
  "/",
  Authentication,
  Authorization("ADMIN", "MOD"),
  async function (req, res, next) {
    try {
      let newItem = new productModel({
        name: req.body.name,
        price: req.body.price,
        description: req.body.description,
        category: req.body.category,
      });
      await newItem.save();
      Response(res, 201, true, newItem);
    } catch (error) {
      Response(res, 404, false, error);
    }
  }
);

router.put(
  "/:id",
  Authentication,
  Authorization("ADMIN", "MOD"),
  async function (req, res, next) {
    try {
      let updatedItem = await productModel.findByIdAndUpdate(
        req.params.id,
        {
          name: req.body.name,
          price: req.body.price,
          description: req.body.description,
          category: req.body.category,
        },
        {
          new: true,
        }
      );
      if (!updatedItem) {
        return Response(res, 404, false, "Product not found");
      }
      Response(res, 200, true, updatedItem);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);

router.delete(
  "/:id",
  Authentication,
  Authorization("ADMIN"),
  async function (req, res, next) {
    try {
      let deletedItem = await productModel.findByIdAndUpdate(
        req.params.id,
        { isDelete: true },
        { new: true }
      );
      if (!deletedItem) {
        return Response(res, 404, false, "Product not found");
      }
      Response(res, 200, true, deletedItem);
    } catch (error) {
      Response(res, 400, false, error.message);
    }
  }
);

module.exports = router;
