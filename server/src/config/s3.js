import { S3Client } from "@aws-sdk/client-s3";

// S3 Client ko configure karna - AWS ke sath connect karne ke liye
// Environment variables se AWS credentials lenge
const s3Config = {
  region: process.env.AWS_REGION || "us-east-1" // Default region agar missing ho
};

// Agar dono credentials available hain tabhi explicit credentials pass karo.
// Warna SDK default provider chain use karega (env/shared config/role, etc).
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  s3Config.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  };
}

const s3 = new S3Client(s3Config);

export default s3;