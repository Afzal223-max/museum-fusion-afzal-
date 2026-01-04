
export const logActivity = (userId, username, action, details = '') => {
  const logs = JSON.parse(localStorage.getItem('activityLogs') || '[]')
  const newLog = {
    id: Date.now().toString(),
    userId,
    username,
    action,
    details,
    timestamp: new Date().toISOString()
  }
  
  // Keep only last 1000 logs to prevent storage bloat
  const updatedLogs = [newLog, ...logs].slice(0, 1000)
  localStorage.setItem('activityLogs', JSON.stringify(updatedLogs))
  return newLog
}

export const getLogs = () => {
  return JSON.parse(localStorage.getItem('activityLogs') || '[]')
}

export const getUserLogs = (userId) => {
  const logs = getLogs()
  return logs.filter(log => log.userId === userId)
}

export const clearLogs = () => {
  localStorage.removeItem('activityLogs')
  return []
}
