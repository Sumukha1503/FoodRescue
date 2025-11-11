const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

// OneSignal API configuration
const ONESIGNAL_APP_ID = process.env.ONESIGNAL_APP_ID;
const ONESIGNAL_API_KEY = process.env.ONESIGNAL_API_KEY;
const ONESIGNAL_API_URL = 'https://onesignal.com/api/v1';

// Initialize axios with default config for OneSignal
const oneSignalAPI = axios.create({
  baseURL: ONESIGNAL_API_URL,
  headers: {
    'Authorization': `Bearer ${ONESIGNAL_API_KEY}`,
    'Content-Type': 'application/json; charset=utf-8'
  }
});

/**
 * Send push notification to all users
 */
async function sendNotificationToAll(title, message, data = {}) {
  try {
    const response = await oneSignalAPI.post('/notifications', {
      app_id: ONESIGNAL_APP_ID,
      included_segments: ['All'],
      headings: { en: title },
      contents: { en: message },
      data: data
    });

    console.log('Notification sent successfully:', response.data);
    return {
      success: true,
      id: response.data.id,
      recipients: response.data.recipients
    };
  } catch (error) {
    console.error('OneSignal API Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send targeted push notification to specific user segment
 */
async function sendNotificationToSegment(segment, title, message, data = {}) {
  try {
    const response = await oneSignalAPI.post('/notifications', {
      app_id: ONESIGNAL_APP_ID,
      included_segments: [segment],
      headings: { en: title },
      contents: { en: message },
      data: data
    });

    console.log(`Notification sent to ${segment} segment:`, response.data);
    return {
      success: true,
      id: response.data.id,
      recipients: response.data.recipients
    };
  } catch (error) {
    console.error(`OneSignal API Error for ${segment} segment:`, error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send push notification to specific users by external user IDs
 */
async function sendNotificationToUsers(userIds, title, message, data = {}) {
  try {
    const response = await oneSignalAPI.post('/notifications', {
      app_id: ONESIGNAL_APP_ID,
      include_external_user_ids: userIds,
      headings: { en: title },
      contents: { en: message },
      data: data
    });

    console.log(`Notification sent to ${userIds.length} users:`, response.data);
    return {
      success: true,
      id: response.data.id,
      recipients: response.data.recipients
    };
  } catch (error) {
    console.error('OneSignal API Error for specific users:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Create a new segment based on user tags
 */
async function createSegment(name, filters) {
  try {
    const response = await oneSignalAPI.post('/apps', {
      app_id: ONESIGNAL_APP_ID,
      name: name,
      filters: filters
    });

    console.log('Segment created successfully:', response.data);
    return {
      success: true,
      segment_id: response.data.id
    };
  } catch (error) {
    console.error('OneSignal Segment Creation Error:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
    return {
      success: false,
      error: error.message
    };
  }
}

module.exports = {
  sendNotificationToAll,
  sendNotificationToSegment,
  sendNotificationToUsers,
  createSegment
};