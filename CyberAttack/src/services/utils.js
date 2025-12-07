// src/services/utils.js
/**
 * Utility Functions and Helpers
 */

export const Utils = {
  /**
   * Validate email format
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  },

  /**
   * Validate password strength
   */
  validatePasswordStrength(password) {
    const strength = {
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSpecialChar: /[!@#$%^&*]/.test(password),
      isLongEnough: password.length >= 8
    }

    const score = Object.values(strength).filter(Boolean).length
    
    return {
      strength: ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][score],
      score: score,
      requirements: strength
    }
  },

  /**
   * Generate random string
   */
  generateRandomString(length = 16) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  },

  /**
   * Format date to readable string
   */
  formatDate(date) {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  },

  /**
   * Format datetime to readable string
   */
  formatDateTime(date) {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  },

  /**
   * Calculate time difference
   */
  getTimeDifference(startDate, endDate) {
    const diff = new Date(endDate) - new Date(startDate)
    const hours = Math.floor(diff / 3600000)
    const minutes = Math.floor((diff % 3600000) / 60000)
    return `${hours}h ${minutes}m`
  },

  /**
   * Convert bytes to human readable format
   */
  formatBytes(bytes) {
    const units = ['B', 'KB', 'MB', 'GB', 'TB']
    let size = bytes
    let unitIndex = 0
    
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }
    
    return `${size.toFixed(2)} ${units[unitIndex]}`
  },

  /**
   * Debounce function
   */
  debounce(func, delay) {
    let timeoutId
    return function(...args) {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func(...args), delay)
    }
  },

  /**
   * Throttle function
   */
  throttle(func, limit) {
    let inThrottle
    return function(...args) {
      if (!inThrottle) {
        func(...args)
        inThrottle = true
        setTimeout(() => (inThrottle = false), limit)
      }
    }
  },

  /**
   * Deep clone object
   */
  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj))
  },

  /**
   * Merge objects
   */
  mergeObjects(target, source) {
    return { ...target, ...source }
  },

  /**
   * Group array by property
   */
  groupBy(array, property) {
    return array.reduce((groups, item) => {
      const key = item[property]
      if (!groups[key]) {
        groups[key] = []
      }
      groups[key].push(item)
      return groups
    }, {})
  },

  /**
   * Sort array of objects
   */
  sortByProperty(array, property, ascending = true) {
    return [...array].sort((a, b) => {
      if (a[property] < b[property]) return ascending ? -1 : 1
      if (a[property] > b[property]) return ascending ? 1 : -1
      return 0
    })
  },

  /**
   * Filter array by multiple criteria
   */
  filterByMultiple(array, criteria) {
    return array.filter(item =>
      Object.keys(criteria).every(key =>
        item[key] === criteria[key] || item[key]?.includes?.(criteria[key])
      )
    )
  },

  /**
   * Get unique values from array
   */
  getUnique(array, property) {
    return [...new Set(array.map(item => item[property]))]
  },

  /**
   * Capitalize string
   */
  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  },

  /**
   * Convert string to kebab-case
   */
  toKebabCase(str) {
    return str
      .replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2')
      .toLowerCase()
  },

  /**
   * Convert string to camelCase
   */
  toCamelCase(str) {
    return str
      .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
        index === 0 ? word.toLowerCase() : word.toUpperCase()
      )
      .replace(/\s+/g, '')
  },

  /**
   * Download data as JSON file
   */
  downloadAsJSON(data, filename = 'export.json') {
    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  },

  /**
   * Copy text to clipboard
   */
  copyToClipboard(text) {
    return navigator.clipboard.writeText(text)
  },

  /**
   * Generate UUID
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = (Math.random() * 16) | 0
      const v = c === 'x' ? r : (r & 0x3) | 0x8
      return v.toString(16)
    })
  }
}

export default Utils
