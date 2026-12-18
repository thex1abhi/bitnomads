import multer from "multer"
import fs from "node:fs"

fs.mkdirSync("uploads", { recursive: true })

const makeUpload = (allowed, maxMB) =>
  multer({
    dest: "uploads/",
    limits: { fileSize: maxMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (allowed.includes(file.mimetype)) return cb(null, true)
      cb(new Error(`Only ${allowed.join(", ")} files are allowed`))
    },
  })

export const pdfUpload = makeUpload(["application/pdf"], 10)
export const imageUpload = makeUpload(
  ["image/png", "image/jpeg", "image/webp"],
  5
)