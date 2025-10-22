var express = require("express");
var router = express.Router();
let users = require("../schemas/users");
let roles = require("../schemas/roles");
let { Response } = require("../utils/responseHandler");

/* GET users listing. */
router.get("/", async function (req, res, next) {
  let allUsers = await users.find({ isDeleted: false }).populate({
    path: "role",
    select: "name",
  });
  Response(res, 200, true, allUsers);
});
const multer = require("multer");
const path = require("path");
const User = require("../schemas/users");
const { Authentication } = require("../utils/authHandler");


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../resources/images"));
  },
  filename: function (req, file, cb) {
    let extensionName = path.extname(file.originalname);
    cb(null, Date.now() + extensionName);
  },
});
const upload = multer({ storage });


router.post(
  "/upload-avatar",
  Authentication,
  upload.single("avatar"),
  async (req, res) => {
    try {
      const userId = req.user._id;
      const avatarURL = "/files/" + req.file.filename;
      await User.findByIdAndUpdate(userId, { avatarURL });
      res.json({ success: true, avatarURL });
    } catch (err) {
      res.status(500).json({ success: false, message: "Upload failed" });
    }
  }
);
router.get("/:id", async function (req, res, next) {
  try {
    let getUser = await users.findById(req.params.id);
    getUser = getUser.isDeleted ? new Error("ID not found") : getUser;
    Response(res, 200, true, getUser);
  } catch (error) {
    Response(res, 500, false, error);
  }
});

router.post("/", async function (req, res, next) {
  let role = req.body.role ? req.body.role : "USER";
  let roleId;
  role = await roles.findOne({ name: role });
  roleId = role._id;
  let newUser = new users({
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: roleId,
  });
  await newUser.save();
  Response(res, 201, true, newUser);
});
router.put("/:id", async function (req, res, next) {
  let user = await users.findById(req.params.id);
  user.email = req.body.email ? req.body.email : user.email;
  user.fullName = req.body.fullName ? req.body.fullName : user.fullName;
  user.password = req.body.password ? req.body.password : user.password;
  await user.save();
  Response(res, 200, true, user);
});

module.exports = router;
