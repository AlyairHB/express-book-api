const service = require("../services/googleDrive.service");

exports.listImages = async (req, res) => {
  try {
    const data = await service.listImages();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.uploadImage = async (req, res) => {
  try {
    const result = await service.uploadImage(req.file);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.saveBookConfig = async (req, res) => {
  try {
    const result = await service.saveBookConfig(req.file);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLatestConfig = async (req, res) => {
  try {
    const config = await service.getLatestBookConfig();
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.listConfigVersions = async (req, res) => {
  try {
    const versions = await service.listConfigVersions();
    res.json(versions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getConfigVersion = async (req, res) => {
  try {
    const config = await service.getConfigVersion(req.params.fileId);
    res.json(config);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
