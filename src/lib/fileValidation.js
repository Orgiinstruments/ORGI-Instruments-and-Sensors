import path from 'path';

const SIGNATURES = {
  'image/jpeg': {
    extensions: ['.jpg', '.jpeg'],
    matches: (buf) => buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  'image/png': {
    extensions: ['.png'],
    matches: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a,
  },
  'image/webp': {
    extensions: ['.webp'],
    matches: (buf) =>
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  'application/pdf': {
    extensions: ['.pdf'],
    matches: (buf) => buf.length >= 5 && buf.subarray(0, 5).toString('ascii') === '%PDF-',
  },
  'application/msword': {
    extensions: ['.doc'],
    matches: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0xd0 &&
      buf[1] === 0xcf &&
      buf[2] === 0x11 &&
      buf[3] === 0xe0 &&
      buf[4] === 0xa1 &&
      buf[5] === 0xb1 &&
      buf[6] === 0x1a &&
      buf[7] === 0xe1,
  },
  'application/vnd.ms-excel': {
    extensions: ['.xls'],
    matches: (buf) =>
      buf.length >= 8 &&
      buf[0] === 0xd0 &&
      buf[1] === 0xcf &&
      buf[2] === 0x11 &&
      buf[3] === 0xe0 &&
      buf[4] === 0xa1 &&
      buf[5] === 0xb1 &&
      buf[6] === 0x1a &&
      buf[7] === 0xe1,
  },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': {
    extensions: ['.docx'],
    matches: (buf) =>
      buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07),
  },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
    extensions: ['.xlsx'],
    matches: (buf) =>
      buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07),
  },
};

export function validateUploadedFile(fileName, mimeType, buffer, allowedMimes) {
  if (!allowedMimes.includes(mimeType)) {
    return { ok: false, error: 'Invalid file type.' };
  }

  const rule = SIGNATURES[mimeType];
  if (!rule) {
    return { ok: false, error: 'Unsupported file type.' };
  }

  const ext = path.extname(String(fileName || '')).toLowerCase();
  if (!rule.extensions.includes(ext)) {
    return { ok: false, error: 'File extension does not match file type.' };
  }

  if (!rule.matches(buffer)) {
    return { ok: false, error: 'File content does not match declared file type.' };
  }

  return { ok: true };
}
