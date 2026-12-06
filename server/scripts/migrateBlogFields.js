import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { EJSON } from 'bson';
import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

dotenv.config();

const apply = process.argv.includes('--apply');

const migrateBlogFields = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not configured');
  await mongoose.connect(process.env.MONGO_URI);
  const collection = mongoose.connection.db.collection('blogs');

  try {
    const documentCount = await collection.countDocuments();
    const legacyFeaturedCount = await collection.countDocuments({ featured: { $exists: true } });
    const legacyViewsCount = await collection.countDocuments({ views: { $exists: true } });
    const missingFeaturedCount = await collection.countDocuments({ isFeatured: { $exists: false } });
    const missingViewsCount = await collection.countDocuments({ viewsCount: { $exists: false } });

    console.log(JSON.stringify({
      documentCount,
      legacyFeaturedCount,
      legacyViewsCount,
      missingFeaturedCount,
      missingViewsCount,
      mode: apply ? 'apply' : 'check-only',
    }));

    if (!apply) return;

    // Preserve a BSON-safe snapshot outside the repository before any writes.
    const documents = await collection.find({}).toArray();
    const backupDir = join(tmpdir(), 'BlogSphere-audit-backups');
    await mkdir(backupDir, { recursive: true });
    const timestamp = new Date().toISOString().replaceAll(':', '-');
    const backupPath = join(backupDir, `blogs-before-field-migration-${timestamp}.ejson`);
    await writeFile(backupPath, EJSON.stringify({
      collection: 'blogs',
      backedUpAt: new Date(),
      documentCount: documents.length,
      documents,
    }, null, 2), { flag: 'wx' });
    console.log(`Backup created at ${backupPath} (${documents.length} documents)`);

    const result = await collection.updateMany({}, [{
      $set: {
        isFeatured: { $ifNull: ['$isFeatured', { $ifNull: ['$featured', false] }] },
        viewsCount: { $ifNull: ['$viewsCount', { $ifNull: ['$views', 0] }] },
      },
    }]);
    const remaining = {
      missingFeatured: await collection.countDocuments({ isFeatured: { $exists: false } }),
      missingViewsCount: await collection.countDocuments({ viewsCount: { $exists: false } }),
    };
    console.log(JSON.stringify({ matched: result.matchedCount, modified: result.modifiedCount, remaining }));
    if (remaining.missingFeatured || remaining.missingViewsCount) throw new Error('Migration verification failed');
  } finally {
    await mongoose.disconnect();
  }
};

migrateBlogFields().catch((error) => {
  console.error(`Blog field migration failed: ${error.message}`);
  process.exitCode = 1;
});
