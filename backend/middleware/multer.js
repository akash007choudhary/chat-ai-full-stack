const multer = require("multer");
const path = require("path");

// 1. Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

//   cb(error, result);
//  fomrat - null → No error. Continue with the Second argument: What result or instruction should be passed?
//  new Error("message") → An error occurred. Handle/report it.

//   We save it with a unique timestamp-based filename, to avoid overwrite
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// 2. Allow only PDF files , baisc validation (mime type mean kis type ka document hai)
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed!"), false);
  }
};

// 3. Configure Multer
const upload = multer({
  storage: storage,

  fileFilter: fileFilter,

  limits: {
    fileSize: 10 * 1024 * 1024,      //10mb only 
  },
});

module.exports = upload;
