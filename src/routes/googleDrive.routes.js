const express = require("express");
const router = express.Router();

const controller = require("../controllers/googleDrive.controller");
const upload = require("../midlewares/upload.middleware");

router.get("/images", controller.listImages);

router.post("/images", upload.single("image"), controller.uploadImage);

router.post(
  "/images/config",
  upload.single("config"),
  controller.saveBookConfig,
);

router.get("/images/config/latest", controller.getLatestConfig);

router.get("/images/config/versions", controller.listConfigVersions);

router.get("/images/config/version/:fileId", controller.getConfigVersion);

module.exports = router;
