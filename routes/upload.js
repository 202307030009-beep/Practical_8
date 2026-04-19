const express = require('express');
const router = express.Router();
const path = require('path');
const { cloudinary, uploadDocument } = require('../config/cloudinary');

// POST /api/upload — Upload a file to Cloudinary
router.post('/', uploadDocument.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        res.status(201).json({
            message: 'File uploaded successfully to Cloudinary!',
            file: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                url: req.file.path,
                size: req.file.size
            }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ message: 'Server error uploading file' });
    }
});

// GET /api/upload/:publicId — Get file info from Cloudinary
router.get('/:publicId', async (req, res) => {
    try {
        const result = await cloudinary.api.resource(
            'petal-and-loop/documents/' + req.params.publicId,
            { resource_type: 'raw' }
        );
        res.json({
            url: result.secure_url,
            filename: result.public_id,
            size: result.bytes,
            created: result.created_at
        });
    } catch (error) {
        console.error('Get file error:', error);
        res.status(404).json({ message: 'File not found' });
    }
});

module.exports = router;
