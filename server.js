const express = require('express');
const multer = require('multer');
const { BlobServiceClient } = require('@azure/storage-blob');
const { DefaultAzureCredential } = require('@azure/identity');
const cors = require('cors');
const path = require('path');

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Azure Blob Storage configuration
const blobServiceClient = new BlobServiceClient(
  'https://alertgradersyn.blob.core.windows.net',
  new DefaultAzureCredential()
);

// Upload endpoint
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Generate unique ID
    const uniqueId = require('crypto').randomUUID();
    const filename = `${uniqueId}.csv`;

    // Get container client
    const containerClient = blobServiceClient.getContainerClient('input-data');
    
    // Upload file to blob storage
    const blockBlobClient = containerClient.getBlockBlobClient(filename);
    await blockBlobClient.upload(req.file.buffer, req.file.size);

    console.log(`File uploaded: ${filename}`);
    
    res.json({ 
      job_id: uniqueId,
      filename: filename,
      message: 'File uploaded successfully' 
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Result endpoint
app.get('/api/result/:jobId', async (req, res) => {
  try {
    const jobId = req.params.jobId;
    const filename = `${jobId}.json`;

    // Get container client for output data
    const containerClient = blobServiceClient.getContainerClient('output-data');
    const blobClient = containerClient.getBlobClient(filename);

    // Check if blob exists
    const exists = await blobClient.exists();
    
    if (!exists) {
      return res.json({ status: 'pending' });
    }

    // Download and return the JSON result
    const downloadResponse = await blobClient.download();
    const chunks = [];
    
    for await (const chunk of downloadResponse.readableStreamBody) {
      chunks.push(chunk);
    }
    
    const result = Buffer.concat(chunks).toString();
    const jsonResult = JSON.parse(result);
    
    res.json(jsonResult);

  } catch (error) {
    console.error('Result error:', error);
    res.status(500).json({ error: 'Failed to get result' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
