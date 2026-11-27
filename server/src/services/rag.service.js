import fs from 'fs';
import pdfParse from 'pdf-parse';
import stringSimilarity from 'string-similarity';
import natural from 'natural';
import { logger } from '../config/logger.js';

const TfIdf = natural.TfIdf;

/**
 * Extract full text from a PDF file
 */
export const extractTextFromPdf = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text || '';
    logger.info(`Extracted ${text.length} characters from PDF: ${filePath} (${pdfData.numpages} pages)`);
    return {
      text,
      numpages: pdfData.numpages,
      info: pdfData.info,
    };
  } catch (err) {
    logger.error(`Error parsing PDF at ${filePath}: ${err.message}`);
    throw new Error(`Failed to parse PDF document: ${err.message}`);
  }
};

/**
 * Split research paper text into canonical academic sections
 */
export const extractAcademicSections = (fullText) => {
  const sections = {
    abstract: '',
    introduction: '',
    methodology: '',
    results: '',
    discussion: '',
    conclusion: '',
    other: '',
  };

  if (!fullText) return sections;

  const lines = fullText.split('\n');
  let currentSection = 'abstract';
  let buffer = [];

  const sectionRegexes = [
    { key: 'abstract', regex: /^\s*(abstract|executive summary)\b/i },
    { key: 'introduction', regex: /^\s*(1\.?\s*)?(introduction|background|motivation)\b/i },
    { key: 'methodology', regex: /^\s*(2|3\.?\s*)?(methodology|methods|materials and methods|system design|approach|architecture)\b/i },
    { key: 'results', regex: /^\s*(3|4\.?\s*)?(results|findings|evaluation|experiments|experimental results)\b/i },
    { key: 'discussion', regex: /^\s*(4|5\.?\s*)?(discussion|analysis|implications)\b/i },
    { key: 'conclusion', regex: /^\s*(5|6|7\.?\s*)?(conclusion|concluding remarks|future work|summary)\b/i },
    { key: 'other', regex: /^\s*(references|bibliography|acknowledgments|appendix)\b/i },
  ];

  for (const line of lines) {
    const trimmed = line.trim();
    let matchedSection = null;

    if (trimmed.length > 0 && trimmed.length < 60) {
      for (const { key, regex } of sectionRegexes) {
        if (regex.test(trimmed)) {
          matchedSection = key;
          break;
        }
      }
    }

    if (matchedSection) {
      if (buffer.length > 0) {
        sections[currentSection] = (sections[currentSection] + '\n' + buffer.join('\n')).trim();
        buffer = [];
      }
      currentSection = matchedSection;
    } else {
      buffer.push(line);
    }
  }

  if (buffer.length > 0) {
    sections[currentSection] = (sections[currentSection] + '\n' + buffer.join('\n')).trim();
  }

  // Fallback: If sections were too sparse (e.g. no explicit headings detected), chunk evenly
  if (!sections.abstract && !sections.methodology) {
    const totalLen = fullText.length;
    sections.abstract = fullText.substring(0, Math.floor(totalLen * 0.15));
    sections.introduction = fullText.substring(Math.floor(totalLen * 0.15), Math.floor(totalLen * 0.35));
    sections.methodology = fullText.substring(Math.floor(totalLen * 0.35), Math.floor(totalLen * 0.60));
    sections.results = fullText.substring(Math.floor(totalLen * 0.60), Math.floor(totalLen * 0.85));
    sections.conclusion = fullText.substring(Math.floor(totalLen * 0.85));
  }

  return sections;
};

/**
 * Split text into overlapping chunks for RAG
 */
export const chunkText = (text, chunkSize = 1000, overlap = 200) => {
  if (!text) return [];
  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + chunkSize;
    if (endIndex >= text.length) {
      endIndex = text.length;
    } else {
      // Seek boundary (period or newline)
      const lastPeriod = text.lastIndexOf('.', endIndex);
      const lastNewline = text.lastIndexOf('\n', endIndex);
      const splitPoint = Math.max(lastPeriod, lastNewline);
      if (splitPoint > startIndex + chunkSize / 2) {
        endIndex = splitPoint + 1;
      }
    }

    const chunkContent = text.substring(startIndex, endIndex).trim();
    if (chunkContent.length > 50) {
      chunks.push({
        id: `chunk_${chunks.length}`,
        content: chunkContent,
        startIndex,
        endIndex,
      });
    }

    startIndex = endIndex - overlap;
    if (startIndex >= text.length - overlap) break;
  }

  return chunks;
};

/**
 * Retrieve top relevant chunks for a question using TF-IDF and string similarity
 */
export const retrieveRelevantChunks = (question, chunks, topK = 4) => {
  if (!chunks || chunks.length === 0) return [];
  if (chunks.length <= topK) return chunks.map((c) => c.content);

  const tfidf = new TfIdf();
  chunks.forEach((chunk) => {
    tfidf.addDocument(chunk.content);
  });

  const scoredChunks = chunks.map((chunk, idx) => {
    let tfidfScore = 0;
    tfidf.tfidfs(question, (dIdx, measure) => {
      if (dIdx === idx) {
        tfidfScore = measure;
      }
    });

    const simScore = stringSimilarity.compareTwoStrings(question.toLowerCase(), chunk.content.toLowerCase().substring(0, 300));
    const compositeScore = tfidfScore * 2 + simScore * 5;

    return {
      chunk: chunk.content,
      score: compositeScore,
    };
  });

  scoredChunks.sort((a, b) => b.score - a.score);
  return scoredChunks.slice(0, topK).map((item) => item.chunk);
};
