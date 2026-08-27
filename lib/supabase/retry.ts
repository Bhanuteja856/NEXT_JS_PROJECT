/**
 * Executes an asynchronous Supabase query or database transaction with retry logic.
 * Incorporates exponential backoff to handle connection timeouts and transient network errors.
 * 
 * @param fn The asynchronous operation to execute.
 * @param retries Number of retries remaining (default: 3).
 * @param delay Initial delay before retry in milliseconds (default: 1000).
 */
export async function executeWithRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    // Detect transient network timeout, serverless gateway, or database overload errors
    const errorMessage = error.message?.toLowerCase() || '';
    const isTimeout =
      errorMessage.includes('timeout') ||
      errorMessage.includes('fetch failed') ||
      error.status === 504 || // Gateway Timeout
      error.status === 408 || // Request Timeout
      error.code === 'ETIMEDOUT' ||
      error.code === 'ECONNRESET';

    if (isTimeout && retries > 0) {
      console.warn(
        `[Supabase Client] Network/Connection error detected: "${error.message}". Retrying in ${delay}ms... (${retries} attempts left)`
      );
      // Wait for the specified delay period
      await new Promise((resolve) => setTimeout(resolve, delay));
      // Recursively attempt execution with backoff
      return executeWithRetry(fn, retries - 1, delay * 2);
    }

    // Rethrow if not a timeout or if all retries are exhausted
    throw error;
  }
}
