const ContactMessage = require('../models/ContactMessage');

// @desc    Submit a contact message
// @route   POST /api/contact
// @access  Public
const submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Please fill out all required fields');
    }

    const contactMessage = await ContactMessage.create({
      name,
      email,
      subject,
      message
    });

    return res.status(201).json({
      success: true,
      message: 'Message saved successfully!',
      data: contactMessage
    });
  } catch (error) {
    return next(error);
  }
};

// @desc    Get all contact messages
// @route   GET /api/contact
// @access  Private (Admin only)
const getMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    return res.status(200).json(messages);
  } catch (error) {
    return next(error);
  }
};

// @desc    Delete a contact message
// @route   DELETE /api/contact/:id
// @access  Private (Admin only)
const deleteMessage = async (req, res, next) => {
  try {
    const message = await ContactMessage.findById(req.params.id);

    if (!message) {
      res.status(404);
      throw new Error('Contact message not found');
    }

    await ContactMessage.deleteOne({ _id: req.params.id });
    return res.status(200).json({
      success: true,
      message: 'Message removed successfully'
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  submitMessage,
  getMessages,
  deleteMessage
};
