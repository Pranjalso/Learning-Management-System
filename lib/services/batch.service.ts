import Batch from '@/lib/models/Batch';

/**
 * Generates the next batch name for the current month.
 * Format: "JUN-2026-B1", "JUN-2026-B2", etc.
 */
export async function batchNameGenerator(): Promise<string> {
  const now = new Date();
  const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase(); // "JUN"
  const year = now.getFullYear();

  const pattern = `^${month}-${year}-B\\d+$`;
  const allBatchesThisMonth = await Batch.find({
    batchName: { $regex: pattern },
  }).select('batchName');

  if (allBatchesThisMonth.length === 0) {
    return `${month}-${year}-B1`;
  }

  const maxNumber = Math.max(
    ...allBatchesThisMonth.map((b) => {
      const match = b.batchName.match(/B(\d+)$/);
      return match ? parseInt(match[1], 10) : 0;
    })
  );

  return `${month}-${year}-B${maxNumber + 1}`;
}
