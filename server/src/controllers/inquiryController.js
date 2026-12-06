import ContactMessage from '../models/ContactMessage.js';

// @desc    Submit contact inquiry
// @route   POST /api/v1/inquiries
// @access  Public
const createInquiry = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Please fill in all fields');
    }

    const inquiry = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully',
      data: inquiry,
    });
  } catch (error) {
    next(error);
  }
};

export { createInquiry };