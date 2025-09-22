# Alert Grader Backend API

This backend API handles file uploads to Azure Blob Storage and retrieves processing results.

## 🚀 Features

- **File Upload**: Uploads CSV files to Azure Blob Storage with unique IDs
- **Result Polling**: Retrieves JSON results from blob storage
- **Azure Integration**: Uses Azure Blob Storage for input/output data
- **CORS Enabled**: Supports frontend integration

## 🛠 Setup

### Prerequisites
- Node.js (v16 or higher)
- Azure account with blob storage access
- Azure CLI configured with proper credentials

### Installation

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```

2. **Configure Azure credentials**:
   ```bash
   az login
   ```

3. **Start the server**:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## 📡 API Endpoints

### POST /api/upload
Uploads a CSV file to blob storage.

**Request**: Multipart form data with `file` field
**Response**: 
```json
{
  "job_id": "unique-uuid",
  "filename": "unique-uuid.csv",
  "message": "File uploaded successfully"
}
```

### GET /api/result/:jobId
Retrieves processing results for a job.

**Response** (pending):
```json
{
  "status": "pending"
}
```

**Response** (completed):
```json
{
  "Best Prompt": "Your generated prompt here",
  "Grading Metrics": {
    "Match %": 87.5,
    "Accuracy": 92.3,
    "Completeness": 89.1,
    "Relevance": 85.7
  }
}
```

### GET /api/health
Health check endpoint.

## 🔧 Configuration

The API uses these Azure Blob Storage containers:
- **Input**: `input-data` - Stores uploaded CSV files
- **Output**: `output-data` - Stores processed JSON results

## 🌐 Blob Storage URLs

- **Input Container**: `https://alertgradersyn.blob.core.windows.net/input-data`
- **Output Container**: `https://alertgradersyn.blob.core.windows.net/output-data`

## 🔄 Workflow

1. **Upload**: Frontend uploads CSV → Backend stores as `{uniqueId}.csv` in input-data
2. **Processing**: External system processes the file
3. **Results**: External system stores JSON as `{uniqueId}.json` in output-data
4. **Polling**: Frontend polls for results until available

## 🚀 Deployment

The backend can be deployed to:
- Azure App Service
- Azure Container Instances
- Azure Functions
- Any Node.js hosting platform

## 📝 Environment Variables

- `PORT`: Server port (default: 3001)
- Azure credentials are handled via DefaultAzureCredential
