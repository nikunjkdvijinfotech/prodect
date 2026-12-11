const multer = require("multer");
const path = require("path");

// Photo kaha ane kaya naam thi save thase te set karo
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
  cb(null, path.join(__dirname, "../../public"));
  },
  filename: function (req, file, cb) {
    // Aagal timestamp (Date.now) lagavyu jethi same naam no photo overwrite na thay
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

module.exports = upload;