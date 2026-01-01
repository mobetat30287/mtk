import pb from '../../lib/pocketbase';

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

/**
 * API 錯誤類別
 */
export class ApiError extends Error {
  constructor(message, code, originalError = null) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.originalError = originalError;
  }
}

/**
 * 延遲函數
 */
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 帶重試機制的 API 請求
 */
export async function withRetry(fn, retries = MAX_RETRIES) {
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // 不重試的錯誤類型
      if (error.status === 400 || error.status === 401 || error.status === 403 || error.status === 404) {
        throw new ApiError(error.message || '請求錯誤', error.status, error);
      }

      // 最後一次嘗試，拋出錯誤
      if (attempt === retries) {
        throw new ApiError('請求失敗，請稍後再試', error.status || 500, error);
      }

      // 指數退避
      await delay(RETRY_DELAY * Math.pow(2, attempt));
    }
  }
}

/**
 * 基礎 CRUD 服務類別
 */
export class BaseService {
  constructor(collectionName) {
    this.collection = collectionName;
  }

  async getList(page = 1, perPage = 20, options = {}) {
    return withRetry(() => pb.collection(this.collection).getList(page, perPage, options));
  }

  async getOne(id, options = {}) {
    return withRetry(() => pb.collection(this.collection).getOne(id, options));
  }

  async getFirstListItem(filter, options = {}) {
    return withRetry(() => pb.collection(this.collection).getFirstListItem(filter, options));
  }

  async create(data) {
    return withRetry(() => pb.collection(this.collection).create(data));
  }

  async update(id, data) {
    return withRetry(() => pb.collection(this.collection).update(id, data));
  }

  async delete(id) {
    return withRetry(() => pb.collection(this.collection).delete(id));
  }

  async getFullList(options = {}) {
    return withRetry(() => pb.collection(this.collection).getFullList(options));
  }

  /**
   * 取得檔案 URL
   */
  getFileUrl(record, filename, options = {}) {
    return pb.files.getUrl(record, filename, options);
  }
}

export default BaseService;
