const { 
  sendNotificationToAll, 
  sendNotificationToSegment, 
  sendNotificationToUsers 
} = require('../utils/oneSignalAPI');

// @desc    Send notification to all users
// @route   POST /api/notifications/all
// @access  Private (Admin only)
const notifyAllUsers = async (req, res) => {
  try {
    const { title, message, data } = req.body;

    if (!title || !message) {
      return res.status(400).json({ 
        message: 'Please provide title and message' 
      });
    }

    const result = await sendNotificationToAll(title, message, data);
    
    if (result.success) {
      res.json({
        message: 'Notification sent successfully',
        notificationId: result.id,
        recipients: result.recipients
      });
    } else {
      res.status(500).json({
        message: 'Failed to send notification',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ 
      message: 'Error sending notification',
      error: error.message 
    });
  }
};

// @desc    Send notification to specific user segment
// @route   POST /api/notifications/segment
// @access  Private (Admin only)
const notifyUserSegment = async (req, res) => {
  try {
    const { segment, title, message, data } = req.body;

    if (!segment || !title || !message) {
      return res.status(400).json({ 
        message: 'Please provide segment, title and message' 
      });
    }

    const result = await sendNotificationToSegment(segment, title, message, data);
    
    if (result.success) {
      res.json({
        message: `Notification sent to ${segment} segment successfully`,
        notificationId: result.id,
        recipients: result.recipients
      });
    } else {
      res.status(500).json({
        message: `Failed to send notification to ${segment} segment`,
        error: result.error
      });
    }
  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ 
      message: 'Error sending notification',
      error: error.message 
    });
  }
};

// @desc    Send notification to specific users
// @route   POST /api/notifications/users
// @access  Private (Admin only)
const notifySpecificUsers = async (req, res) => {
  try {
    const { userIds, title, message, data } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ 
        message: 'Please provide an array of userIds' 
      });
    }

    if (!title || !message) {
      return res.status(400).json({ 
        message: 'Please provide title and message' 
      });
    }

    const result = await sendNotificationToUsers(userIds, title, message, data);
    
    if (result.success) {
      res.json({
        message: `Notification sent to ${userIds.length} users successfully`,
        notificationId: result.id,
        recipients: result.recipients
      });
    } else {
      res.status(500).json({
        message: 'Failed to send notification to specific users',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ 
      message: 'Error sending notification',
      error: error.message 
    });
  }
};

module.exports = {
  notifyAllUsers,
  notifyUserSegment,
  notifySpecificUsers
};