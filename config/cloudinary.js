const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Cloudinary Configuration
cloudinary.config({
    cloud_name: 'da0ahyc0a',
    api_key: '279459982587287',
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage for product images
const imageStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'petal-and-loop/products',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
        transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }]
    }
});

// Storage for document files (manual.docx, pdf etc.)
const documentStorage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'petal-and-loop/documents',
        resource_type: 'raw',
        allowed_formats: ['docx', 'doc', 'pdf']
    }
});

// Multer upload instances
const uploadImage = multer({ storage: imageStorage });
const uploadDocument = multer({
    storage: documentStorage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB max
});

module.exports = {
    cloudinary,
    uploadImage,
    uploadDocument
};
