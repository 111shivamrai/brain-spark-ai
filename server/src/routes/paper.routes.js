import { Router } from 'express';
import {
  uploadPaper,
  analyzePaper,
  getPaperSummary,
  askPaperQuestion,
  listPapers,
  deletePaper,
  downloadPaperSummaryPdf,
} from '../controllers/paper.controller.js';
import { verifyAuth } from '../middleware/auth.js';
import { uploadPdf } from '../middleware/upload.js';

const router = Router();

// Protect all paper endpoints
router.use(verifyAuth);

router.post('/upload', uploadPdf.single('paper'), uploadPaper);
router.post('/analyze/:paperId', analyzePaper);
router.get('/summary/:paperId', getPaperSummary);
router.post('/ask', askPaperQuestion);
router.get('/history/:uid', listPapers);
router.delete('/:paperId', deletePaper);
router.get('/download/:paperId', downloadPaperSummaryPdf);

export default router;
