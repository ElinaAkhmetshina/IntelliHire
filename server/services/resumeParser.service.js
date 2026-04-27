const axios   = require('axios');
const pdfParse = require('pdf-parse');
const mammoth  = require('mammoth');


const extractText = async (source, fileType) => {
  try {
    let buffer;

    // If source is a Buffer (from memory storage), use it directly
    if (Buffer.isBuffer(source)) {
      buffer = source;
    } 
    // If source is a URL string, download it (fallback for old records)
    else if (typeof source === 'string' && source.startsWith('http')) {
      const response = await axios.get(source, { 
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      buffer = Buffer.from(response.data);
    } else {
      throw new Error('Invalid source provided to extractText');
    }

    if (fileType === 'pdf') {
      const data = await pdfParse(buffer);
      return data.text.trim() || '';
    }

    if (fileType === 'docx' || fileType === 'doc') {
      const result = await mammoth.extractRawText({ buffer });
      return result.value.trim() || '';
    }

    return '';
  } catch (err) {
    // This is where your 401 is likely being caught
    console.error('Resume text extraction failed:', err.message);
    return '';
  }
};

module.exports = { extractText };

module.exports = { extractText };

module.exports = { extractText };
