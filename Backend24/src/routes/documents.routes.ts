import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware";
import {
  uploadDocument,
  listDocuments,
  getDocument,
  getDocumentContent,
  updateDocument,
  updateDocumentStatus,
  deleteDocumentController,
} from "../controllers/documents.controller";
import { upload } from "../config/multer";

const documentsRouter = Router();

documentsRouter.use(authMiddleware);

documentsRouter.post("/", upload.single("file"), uploadDocument);
documentsRouter.get("/", listDocuments);

documentsRouter.get("/:documentId/content", getDocumentContent);
documentsRouter.patch("/:documentId/status", updateDocumentStatus);

documentsRouter.get("/:documentId", getDocument);
documentsRouter.patch("/:documentId", updateDocument);
documentsRouter.delete("/:documentId", deleteDocumentController);

export default documentsRouter;