import { ethers } from 'ethers';
import Tesseract from 'tesseract.js';

const EDITOR_SIGNATURES = [
  'adobe photoshop',
  'photoshop',
  'gimp',
  'canva',
  'photopea',
  'coreldraw',
  'pixlr',
  'paint.net'
];

const OFFICIAL_DOC_KEYWORDS = {
  CNIC: ['PAKISTAN', 'NATIONAL', 'IDENTITY', 'CARD', 'NADRA', 'CNIC', 'NAME', 'FATHER', 'BIRTH', 'EXPIRY', 'ISLAMIC', 'REPUBLIC', 'COUNTRY', 'STAY'],
  Passport: ['PASSPORT', 'REPUBLIC', 'NATIONALITY', 'SURNAME', 'GIVEN', 'AUTHORITY', 'ISSUE', 'EXPIRY', 'BIRTH', 'CODE', 'TYPE'],
  'Driving License': ['DRIVING', 'LICENSE', 'LICENCE', 'DRIVER', 'TRAFFIC', 'POLICE', 'VALID', 'VEHICLE', 'CLASS', 'BIRTH', 'ISSUE', 'EXPIRY']
};

export function normalizeDocNumber(val) {
  return (val || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function normalizeName(val) {
  return (val || '').trim().toUpperCase().replace(/\s+/g, ' ');
}

export function validateIdentityInputs(docType, fullName, docNumber) {
  const cleanName = normalizeName(fullName);
  const cleanNum = normalizeDocNumber(docNumber);

  if (!cleanName || cleanName.length < 4 || !/^[A-Z\s.'-]+$/.test(cleanName)) {
    return { valid: false, error: 'Please enter a valid Full Legal Name (letters only, at least 4 characters).' };
  }

  if (docType === 'CNIC') {
    if (!/^\d{13}$/.test(cleanNum)) {
      return { valid: false, error: 'Invalid CNIC number. Must be 13 digits (e.g. 35201-1234567-8).' };
    }
  } else if (docType === 'Passport') {
    if (!/^[A-Z0-9]{6,12}$/.test(cleanNum)) {
      return { valid: false, error: 'Invalid Passport number. Must be 6 to 12 alphanumeric characters.' };
    }
  } else if (docType === 'Driving License') {
    if (!/^[A-Z0-9]{5,18}$/.test(cleanNum)) {
      return { valid: false, error: 'Invalid Driving License number. Must be 5 to 18 alphanumeric characters.' };
    }
  } else {
    return { valid: false, error: 'Unsupported identity document type.' };
  }

  return { valid: true, cleanName, cleanNum };
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode uploaded image file.'));
    };
    img.src = url;
  });
}

function analyzeVisualForensics(img) {
  const canvas = document.createElement('canvas');
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  canvas.width = Math.max(1, Math.floor(img.width * scale));
  canvas.height = Math.max(1, Math.floor(img.height * scale));

  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  let sumLum = 0;
  let sumLumSq = 0;
  let edgeSum = 0;
  const totalPixels = width * height;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      sumLum += lum;
      sumLumSq += lum * lum;

      if (x > 0) {
        const prevIdx = (y * width + (x - 1)) * 4;
        const prevLum = 0.299 * data[prevIdx] + 0.587 * data[prevIdx + 1] + 0.114 * data[prevIdx + 2];
        edgeSum += Math.abs(lum - prevLum);
      }
    }
  }

  const meanLum = sumLum / totalPixels;
  const variance = Math.max(0, sumLumSq / totalPixels - meanLum * meanLum);
  const stdDev = Math.sqrt(variance);
  const avgEdge = edgeSum / totalPixels;

  // Genuine ID cards have rich print texture, text edges and natural contrast
  const passed = stdDev >= 18 && avgEdge >= 4.5 && meanLum > 20 && meanLum < 245;
  return {
    passed,
    stdDev: Number(stdDev.toFixed(1)),
    avgEdge: Number(avgEdge.toFixed(1))
  };
}

function scanEditorSignatures(arrayBuffer) {
  // Inspect first 64KB of binary header/EXIF for photo editor signatures
  const sliceLen = Math.min(arrayBuffer.byteLength, 65536);
  const bytes = new Uint8Array(arrayBuffer, 0, sliceLen);
  let ascii = '';
  for (let i = 0; i < bytes.length; i++) {
    const ch = bytes[i];
    if (ch >= 32 && ch <= 126) {
      ascii += String.fromCharCode(ch).toLowerCase();
    }
  }
  const detected = EDITOR_SIGNATURES.find((sig) => ascii.includes(sig));
  return {
    clean: !detected,
    detectedEditor: detected || null
  };
}

/**
 * Full Document Authenticity & OCR Verification Pipeline
 * 1. Validates file format, resolution and aspect ratio
 * 2. Scans binary metadata for image-editing/forgery signatures
 * 3. Runs pixel entropy & edge-sharpness forensics
 * 4. Runs real Tesseract.js OCR to verify Document Number, Name & Official Keywords
 */
export async function verifyIdentityDocument({
  file,
  docType,
  fullName,
  docNumber,
  onProgress
}) {
  const inputCheck = validateIdentityInputs(docType, fullName, docNumber);
  if (!inputCheck.valid) {
    throw new Error(inputCheck.error);
  }

  if (!file) {
    throw new Error('Please upload an image of your identity document (CNIC, Passport or Driving License).');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Unsupported file type. Upload a clear JPG, PNG or WEBP image.');
  }

  if (file.size < 12 * 1024 || file.size > 10 * 1024 * 1024) {
    throw new Error('Document image size must be between 12 KB and 10 MB.');
  }

  if (onProgress) onProgress({ stage: 'Reading document fingerprint & metadata...', percent: 10 });

  const arrayBuffer = await file.arrayBuffer();
  const documentHash = ethers.keccak256(new Uint8Array(arrayBuffer));
  const identityHash = ethers.keccak256(
    ethers.toUtf8Bytes(`${docType}:${inputCheck.cleanNum}:${inputCheck.cleanName}`)
  );

  // Check 1: Resolution & Aspect Ratio
  const img = await loadImageElement(file);
  const ratio = img.width / img.height;
  const resolutionOk = img.width >= 300 && img.height >= 180 && ratio >= 0.5 && ratio <= 2.6;

  // Check 2: Binary Editor Signature Check
  const editorCheck = scanEditorSignatures(arrayBuffer);

  // Check 3: Pixel Texture & Edge Forensics
  if (onProgress) onProgress({ stage: 'Running pixel forensics & tampering analysis...', percent: 25 });
  const forensics = analyzeVisualForensics(img);

  // Check 4: Real Browser OCR via Tesseract.js
  if (onProgress) onProgress({ stage: 'Scanning document text with OCR engine...', percent: 35 });
  const ocrResult = await Tesseract.recognize(file, 'eng', {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        const pct = Math.min(95, 35 + Math.round((m.progress || 0) * 60));
        onProgress({ stage: `Scanning ${docType} text (${Math.round((m.progress || 0) * 100)}%)...`, percent: pct });
      }
    }
  });

  const rawText = (ocrResult?.data?.text || '').toUpperCase();
  const normalizedOcr = rawText.replace(/[^A-Z0-9]/g, '');

  // Check Document Number Match (full match or >=8-char core match for noisy scans)
  const docNumExactMatch = normalizedOcr.includes(inputCheck.cleanNum);
  const coreSlice = inputCheck.cleanNum.length >= 9
    ? inputCheck.cleanNum.slice(0, 7)
    : inputCheck.cleanNum;
  const docNumPartialMatch = coreSlice.length >= 5 && normalizedOcr.includes(coreSlice);
  const docNumMatched = docNumExactMatch || docNumPartialMatch;

  // Check Name Match or Official Document Keywords
  const nameTokens = inputCheck.cleanName.split(' ').filter((t) => t.length >= 3);
  const matchedNameTokens = nameTokens.filter((tok) => rawText.includes(tok));
  const nameMatched = matchedNameTokens.length >= 1;

  const keywords = OFFICIAL_DOC_KEYWORDS[docType] || [];
  const matchedKeywords = keywords.filter((kw) => rawText.includes(kw));
  const keywordMatched = matchedKeywords.length >= 1;

  // Compute Weighted Authenticity Score (0-100)
  let score = 0;
  if (resolutionOk) score += 15;
  if (editorCheck.clean) score += 20;
  if (forensics.passed) score += 20;
  if (docNumExactMatch) score += 25;
  else if (docNumPartialMatch) score += 18;
  if (nameMatched && keywordMatched) score += 20;
  else if (nameMatched || keywordMatched) score += 12;

  const checks = [
    {
      label: 'Image Resolution & Dimensions',
      passed: resolutionOk,
      detail: `${img.width}x${img.height}px`
    },
    {
      label: 'Tampering & Editor Signature Scan',
      passed: editorCheck.clean,
      detail: editorCheck.clean ? 'No Photoshop/GIMP/Canva markers' : `Detected editor: ${editorCheck.detectedEditor}`
    },
    {
      label: 'Texture & Edge Entropy Forensics',
      passed: forensics.passed,
      detail: `Contrast σ=${forensics.stdDev}, Edge=${forensics.avgEdge}`
    },
    {
      label: 'OCR Document Number Verification',
      passed: docNumMatched,
      detail: docNumExactMatch
        ? 'Exact ID number matched on scanned document'
        : docNumPartialMatch
        ? 'Partial ID number sequence matched'
        : 'Entered ID number NOT found on uploaded image'
    },
    {
      label: 'OCR Name & Official Document Keywords',
      passed: nameMatched || keywordMatched,
      detail: `Name tokens: ${matchedNameTokens.length}/${nameTokens.length}, Keywords: ${matchedKeywords.slice(0, 3).join(', ') || 'None'}`
    }
  ];

  // Genuine if score >= 60, no editor tampering, and OCR found either ID number or name/keywords
  const isGenuine =
    score >= 60 &&
    editorCheck.clean &&
    forensics.passed &&
    (docNumMatched || (nameMatched && keywordMatched));

  if (onProgress) onProgress({ stage: 'Verification audit complete.', percent: 100 });

  return {
    isGenuine,
    score,
    docType,
    cleanName: inputCheck.cleanName,
    cleanNum: inputCheck.cleanNum,
    identityHash,
    documentHash,
    ocrExcerpt: rawText.slice(0, 220).trim(),
    checks
  };
}
