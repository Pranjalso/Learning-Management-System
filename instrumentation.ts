

export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { default: connectDB } = await import('./lib/db/mongodb');
    console.log('🚀 Next.js Server is starting...');
    try {
      await connectDB();
    } catch (error) {
      console.error('❌ Failed to connect to database during startup:', error);
    }
  }
}
