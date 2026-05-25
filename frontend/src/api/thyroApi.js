import api from './client'

/**
 * Analyze symptoms via Claude AI
 * @param {Object} payload - { user_id, symptoms, age, gender, additional_notes }
 */
export async function analyzeSymptoms(payload) {
  const { data } = await api.post('/api/analyze/symptoms', payload)
  return data
}

/**
 * Upload and analyze a blood report (PDF or image)
 * @param {File} file
 * @param {string} userId
 */
export async function analyzeBloodReport(file, userId = 'anonymous') {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('user_id', userId)
  const { data } = await api.post('/api/analyze/blood-report', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

/**
 * Get analysis history for a user
 * @param {string} userId
 */
export async function getHistory(userId = 'anonymous') {
  const { data } = await api.get(`/api/history/${userId}`)
  return data
}

/**
 * Delete a history entry
 * @param {string} userId
 * @param {string} entryId
 */
export async function deleteHistoryEntry(userId, entryId) {
  const { data } = await api.delete(`/api/history/${userId}/${entryId}`)
  return data
}

/**
 * Export analysis as PDF
 * @param {Object} payload - { user_id, analysis_type, patient_name, result, inputs }
 */
export async function exportPDF(payload) {
  const response = await api.post('/api/export/pdf', payload, {
    responseType: 'blob',
  })
  return response.data
}
