import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import {
  appendUploadedPaper,
  getUploadedPapers,
  getUploadedPaperById,
  updatePaperSummary,
  deleteUploadedPaper,
} from '../services/firebase.service.js';
import {
  extractTextFromPdf,
  extractAcademicSections,
  chunkText,
  retrieveRelevantChunks,
} from '../services/rag.service.js';
import {
  analyzePaperWithGemini,
  answerPaperQuestionWithRAG,
} from '../services/gemini.service.js';
import { generateSummaryPdf } from '../services/pdf.service.js';
import { paperAskZodSchema } from '../validation/schemas.js';
import { logger } from '../config/logger.js';

export const uploadPaper = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No PDF file uploaded. Please attach a valid PDF file.',
      });
    }

    const uid = req.user?.uid;
    const filePath = req.file.path;
    const fileName = req.file.originalname;

    // Extract text from PDF
    const parsedPdf = await extractTextFromPdf(filePath);
    const sections = extractAcademicSections(parsedPdf.text);
    const paperId = `paper_${uuidv4()}`;

    const paperEntry = await appendUploadedPaper(uid, {
      id: paperId,
      fileName,
      filePath,
      storageUrl: `/uploads/${req.file.filename}`,
      extractedText: parsedPdf.text,
      sections,
      summary: null,
    });

    logger.info(`PDF uploaded and parsed: ${fileName} (${parsedPdf.numpages} pages) for user ${uid}`);

    return res.status(201).json({
      success: true,
      message: 'PDF uploaded and parsed successfully.',
      paperId,
      fileName,
      numPages: parsedPdf.numpages,
      sectionsDetected: Object.keys(sections).filter((k) => sections[k].length > 0),
    });
  } catch (error) {
    next(error);
  }
};

export const analyzePaper = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const paperId = req.params.paperId;

    const paper = await getUploadedPaperById(uid, paperId);
    if (!paper) {
      return res.status(404).json({
        success: false,
        error: 'Paper not found in user library.',
      });
    }

    // Run deep Gemini analysis with 8-part schema
    const summary = await analyzePaperWithGemini(paper.extractedText, paper.fileName);

    // Save summary in Firestore
    await updatePaperSummary(uid, paperId, summary);

    logger.info(`Paper analyzed with Gemini: ${paperId} (${summary.title || paper.fileName})`);

    return res.status(200).json({
      success: true,
      paperId,
      summary,
    });
  } catch (error) {
    next(error);
  }
};

export const getPaperSummary = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const paperId = req.params.paperId;

    const paper = await getUploadedPaperById(uid, paperId);
    if (!paper) {
      return res.status(404).json({
        success: false,
        error: 'Paper not found.',
      });
    }

    return res.status(200).json({
      success: true,
      paper: {
        id: paper.id,
        fileName: paper.fileName,
        summary: paper.summary,
        createdAt: paper.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const askPaperQuestion = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const validated = paperAskZodSchema.parse(req.body);

    const paper = await getUploadedPaperById(uid, validated.paperId);
    if (!paper) {
      return res.status(404).json({
        success: false,
        error: 'Paper not found in library.',
      });
    }

    // Chunk text for RAG retrieval
    const chunks = chunkText(paper.extractedText, 1200, 250);
    const relevantChunks = retrieveRelevantChunks(validated.question, chunks, 4);

    const answer = await answerPaperQuestionWithRAG({
      question: validated.question,
      contextChunks: relevantChunks,
      paperTitle: paper.summary?.title || paper.fileName,
    });

    return res.status(200).json({
      success: true,
      answer,
      question: validated.question,
      chunksUsed: relevantChunks.length,
    });
  } catch (error) {
    next(error);
  }
};

export const listPapers = async (req, res, next) => {
  try {
    const uid = req.params.uid || req.user?.uid;
    const papers = await getUploadedPapers(uid);

    const mapped = papers.map((p) => ({
      id: p.id,
      fileName: p.fileName,
      hasSummary: Boolean(p.summary),
      title: p.summary?.title || p.fileName,
      plainSummary: p.summary?.plain_summary || '',
      createdAt: p.createdAt,
    }));

    return res.status(200).json({
      success: true,
      papers: mapped,
    });
  } catch (error) {
    next(error);
  }
};

export const deletePaper = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const paperId = req.params.paperId;

    const paper = await getUploadedPaperById(uid, paperId);
    if (paper && paper.filePath && fs.existsSync(paper.filePath)) {
      try {
        fs.unlinkSync(paper.filePath);
      } catch (e) {
        logger.warn(`Could not delete file ${paper.filePath}: ${e.message}`);
      }
    }

    await deleteUploadedPaper(uid, paperId);
    return res.status(200).json({
      success: true,
      message: 'Paper deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const downloadPaperSummaryPdf = async (req, res, next) => {
  try {
    const uid = req.user?.uid;
    const paperId = req.params.paperId;

    const paper = await getUploadedPaperById(uid, paperId);
    if (!paper || !paper.summary) {
      return res.status(404).json({
        success: false,
        error: 'Paper summary not found or analysis has not been performed yet.',
      });
    }

    const pdfBuffer = await generateSummaryPdf(paper.summary, paper.fileName);
    const safeFilename = `${(paper.summary.title || 'Paper_Summary').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    return res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};
