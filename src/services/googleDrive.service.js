const drive = require("../config/googleDrive.config");
const { Readable } = require("stream");

const folderId = process.env.DRIVE_FOLDER_ID;
const CONFIG_FOLDER_NAME = "myBookAdventure";
const CONFIG_FILE_NAME = "book-config.json";

function bufferToStream(buffer) {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

async function listImages() {
  const query = `'${folderId}' in parents and mimeType contains 'image/' and trashed=false`;

  const response = await drive.files.list({
    q: query,
    fields: "files(id,name,mimeType)",
  });

  return (response.data.files || []).map((file) => ({
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${file.id}&sz=w400`,
    viewUrl: `https://drive.google.com/file/d/${file.id}/preview`,
  }));
}

async function uploadImage(file) {
  const stream = bufferToStream(file.buffer);

  const response = await drive.files.create({
    requestBody: {
      name: file.originalname,
      parents: [folderId],
    },
    media: {
      mimeType: file.mimetype,
      body: stream,
    },
    fields: "id,name",
  });

  return {
    message: "Imagen subida correctamente",
    fileId: response.data.id,
    fileName: response.data.name,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${response.data.id}&sz=w400`,
  };
}

async function getOrCreateConfigFolder() {
  const response = await drive.files.list({
    q: `mimeType='application/vnd.google-apps.folder' and name='${CONFIG_FOLDER_NAME}' and trashed=false`,
    fields: "files(id)",
  });

  if (response.data.files.length > 0) {
    return response.data.files[0].id;
  }

  const folder = await drive.files.create({
    requestBody: {
      name: CONFIG_FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder",
    },
    fields: "id",
  });

  return folder.data.id;
}

async function saveBookConfig(file) {
  const folderId = await getOrCreateConfigFolder();

  const stream = bufferToStream(file.buffer);

  // buscar si ya existe el archivo
  const existingFiles = await drive.files.list({
    q: `name='${CONFIG_FILE_NAME}' and '${folderId}' in parents and trashed=false`,
    fields: "files(id,name)",
  });

  let response;

  if (existingFiles.data.files.length > 0) {
    const fileId = existingFiles.data.files[0].id;

    // actualizar archivo existente
    response = await drive.files.update({
      fileId: fileId,
      media: {
        mimeType: "application/json",
        body: stream,
      },
      requestBody: {
        description: `Actualizado: ${new Date().toISOString()}`,
      },
      fields: "id,name,description",
    });

    console.log("Config actualizada:", fileId);
  } else {
    // crear archivo nuevo
    response = await drive.files.create({
      requestBody: {
        name: CONFIG_FILE_NAME,
        parents: [folderId],
        description: `Creado: ${new Date().toISOString()}`,
      },
      media: {
        mimeType: "application/json",
        body: stream,
      },
      fields: "id,name,description",
    });

    console.log("Config creada:", response.data.id);
  }

  return {
    id: response.data.id,
    name: response.data.name,
    description: response.data.description,
  };
}
async function getLatestBookConfig() {
  const folderId = await getOrCreateConfigFolder();

  const response = await drive.files.list({
    q: `name='${CONFIG_FILE_NAME}' and '${folderId}' in parents and trashed=false`,
    orderBy: "modifiedTime desc",
    pageSize: 1,
    fields: "files(id,name,modifiedTime)",
  });

  if (response.data.files.length === 0) {
    return null;
  }

  const file = response.data.files[0];

  const content = await drive.files.get({
    fileId: file.id,
    alt: "media",
  });

  return content.data;
}

async function listConfigVersions() {
  const folderId = await getOrCreateConfigFolder();

  const response = await drive.files.list({
    q: `'${folderId}' in parents and trashed=false`,
    fields: "files(id,name,description,modifiedTime,size)",
    orderBy: "modifiedTime desc",
  });

  return response.data.files;
}

async function getConfigVersion(fileId) {
  const fileContent = await drive.files.get({
    fileId,
    alt: "media",
  });

  return fileContent.data;
}

module.exports = {
  listImages,
  uploadImage,
  saveBookConfig,
  getLatestBookConfig,
  listConfigVersions,
  getConfigVersion,
};
