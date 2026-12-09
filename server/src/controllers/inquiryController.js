import ContactMessage from '../models/ContactMessage.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// @desc    Submit contact inquiry
// @route   POST /api/v1/inquiries
// @access  Public
const createInquiry = async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({ success: false, message: 'A contact form object is required' });
    }
    const { name, email, subject, message } = req.body;
    if ([name, email, subject, message].some((field) => typeof field !== 'string' || !field.trim())) {
      return res.status(400).json({ success: false, message: 'Please fill in all fields' });
    }
    const normalized = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    };
    if (normalized.name.length > 100) return res.status(400).json({ success: false, message: 'Name must be 100 characters or fewer' });
    if (!emailPattern.test(normalized.email)) return res.status(400).json({ success: false, message: 'A valid email is required' });
    if (normalized.subject.length > 200) return res.status(400).json({ success: false, message: 'Subject must be 200 characters or fewer' });
    if (normalized.message.length > 5000) return res.status(400).json({ success: false, message: 'Message must be 5000 characters or fewer' });

    const inquiry = await ContactMessage.create(normalized);

    res.status(201).json({
      success: true,
      message: 'Your message has been sent successfully',
      data: inquiry,
    });
  } catch (error) {
    if (error?.name === 'ValidationError' || error?.name === 'CastError') {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};

export { createInquiry };
