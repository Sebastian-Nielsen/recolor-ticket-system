import express, { Request, Response, Router } from 'express';
import multer from 'multer';
import { supabase } from '../lib/supabase';

const router: Router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

router.post('/', upload.array('images', 4), async (req: Request, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'No files provided' });
    }

    const urls: string[] = [];

    for (const file of files) {
      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname}`;

      const { error: uploadError } = await supabase.storage
        .from('ticket-images')
        .upload(uniqueName, file.buffer, {
          contentType: file.mimetype,
        });

      if (uploadError) {
        return res.status(500).json({ error: `Upload failed: ${uploadError.message}` });
      }

      const { data } = supabase.storage.from('ticket-images').getPublicUrl(uniqueName);
      urls.push(data.publicUrl);
    }

    res.json({ urls });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
